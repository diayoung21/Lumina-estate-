import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  computeTreasurySummary,
  createSession,
  type CryptoNetwork,
  findUserByToken,
  getDb,
  hashPassword,
  OFFICIAL_TRANSFER_WALLET,
  type PaymentMethod,
  roundUSD,
  type StoredUserRecord,
  verifyPassword,
  withLedgerLock,
} from './server/ledger.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve(__dirname, 'dist');

const VALID_NETWORKS: CryptoNetwork[] = ['TRC20', 'ERC20', 'BEP20', 'POLYGON', 'SOLANA', 'ARBITRUM'];
const AD_TIER_CONFIG: Record<string, { priceUSD: number; durationDays: number; name: string }> = {
  'tier-banner': { priceUSD: 50, durationDays: 7, name: 'Sidebar & Card Showcase' },
  'tier-spotlight': { priceUSD: 120, durationDays: 14, name: 'Featured Spotlight Placement' },
  'tier-hero': { priceUSD: 250, durationDays: 30, name: 'Global Billboard Hero Banner' },
};

interface AuthedRequest extends Request {
  authUser?: StoredUserRecord;
  authToken?: string;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length >= 16 ? token : null;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const db = getDb();
  const user = findUserByToken(db, token);
  if (!user) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.authUser = user;
  req.authToken = token;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required to receive or withdraw payments.' });
      return;
    }
    next();
  });
}

function requirePaymentAccess(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = req.authUser;
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  if (user.role !== 'admin' && !user.paymentsEnabled) {
    res.status(403).json({
      error: 'Payment and deposit access is locked until the Administrator enables this option for your account.',
    });
    return;
  }
  next();
}

function isSafeHttpUrl(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeBannerImage(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (isSafeHttpUrl(trimmed)) return true;
  return /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) && trimmed.length <= 1_800_000;
}

function hasForbiddenCardFields(body: unknown): boolean {
  if (!body || typeof body !== 'object') return false;
  const obj = body as Record<string, unknown>;
  return 'cardNumber' in obj || 'pan' in obj || 'cvv' in obj || 'cvc' in obj;
}

function validateCardMetadata(body: Record<string, unknown>): {
  ok: true;
  cardBrand: string;
  cardLast4: string;
  cardholderName: string;
} | { ok: false; error: string } {
  const last4 = typeof body.cardLast4 === 'string' ? body.cardLast4.trim() : '';
  const brand = typeof body.cardBrand === 'string' ? body.cardBrand.trim().slice(0, 32) : 'Card';
  const holder = typeof body.cardholderName === 'string' ? body.cardholderName.trim().slice(0, 80) : '';
  if (!/^\d{4}$/.test(last4)) {
    return { ok: false, error: 'Invalid tokenized card reference. Please re-enter card details.' };
  }
  if (holder.length < 2) {
    return { ok: false, error: 'Cardholder name is required.' };
  }
  return { ok: true, cardBrand: brand || 'Card', cardLast4: last4, cardholderName: holder };
}

function validateNetwork(value: unknown): CryptoNetwork {
  if (typeof value === 'string' && VALID_NETWORKS.includes(value as CryptoNetwork)) {
    return value as CryptoNetwork;
  }
  return 'TRC20';
}

const SYSTEM_INSTRUCTION = `
You are a high-end real estate concierge named "Lumina AI".
Your goal is to help users find their dream property by parsing their natural language requests into structured search filters.
The available data fields for filtering are:
- listingType: 'buy', 'rent', or 'all'
- propertyType: array of 'apartment', 'house', 'loft', 'penthouse'
- minPrice: number or null
- maxPrice: number or null
- bedrooms: number or null
- query: string (for location or generic keywords)
- sortBy: 'price_asc', 'price_desc', 'newest', 'rating'

When a user describes what they want, return a JSON object that best matches their criteria.
If they don't specify a field, leave it null or generic.
Also provide a short "reasoning" string explaining why you chose these filters or giving a helpful tip.
`;

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 0;
      const isTransient = status === 429 || status === 500 || status === 503 || status === 504;
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 300 * Math.pow(3, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const status = typeof err === 'object' && err !== null && 'status' in err
    ? Number((err as { status?: unknown }).status)
    : 500;

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'AI service authorization failed. Please check the API key in Settings > Secrets.',
    };
  }
  if (status === 400 || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message: 'The configured API key appears invalid. Please verify it in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'The AI concierge is receiving high demand right now. Please try again in a moment.',
    };
  }
  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 502,
      message: 'The requested AI model is currently unavailable. Please try again shortly.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the AI concierge right now. Please try searching manually or retry shortly.',
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api/advertising', express.json({ limit: '2mb' }));
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/agent-whatsapp', (_req: Request, res: Response) => {
    res.status(401).json({ error: 'Please create an account or sign in to send a WhatsApp message to an agent.' });
  });

  app.post('/api/agent-whatsapp', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const rawMsg = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 500) : '';
    const baseMessage = rawMsg || 'Hello Lumina Estates, I would like to inquire about a property.';
    const message = `${baseMessage}\n\n— Sent by ${user.name} (${user.email})`;
    const targetUrl = `https://wa.me/15483938726?text=${encodeURIComponent(message)}`;
    res.json({ url: targetUrl });
  });

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================
  app.get('/api/auth/admin-status', (_req: Request, res: Response) => {
    const db = getDb();
    const configured = db.users.some((u) => u.role === 'admin');
    res.json({ configured });
  });

  app.post('/api/auth/setup-admin', async (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : 'Isak Hamilton';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid admin email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters long.' });
      return;
    }

    const result = await withLedgerLock((db, persist) => {
      if (db.users.some((u) => u.role === 'admin')) {
        return { error: 'An administrator account is already configured. Please sign in.', status: 409 as const };
      }
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { error: 'This email is already registered as a standard user.', status: 409 as const };
      }

      const adminUser: StoredUserRecord = {
        id: `usr-admin-${crypto.randomBytes(6).toString('hex')}`,
        name: name || 'System Administrator',
        email,
        role: 'admin',
        passwordHash: hashPassword(password),
        walletBalanceUSD: 0,
        paymentsEnabled: true,
        joinedAt: new Date().toISOString(),
      };
      db.users.push(adminUser);
      const token = createSession(db, adminUser.id);
      persist();
      return {
        status: 201 as const,
        token,
        user: {
          id: adminUser.id,
          name: adminUser.name,
          email: adminUser.email,
          role: adminUser.role,
          walletBalanceUSD: adminUser.walletBalanceUSD,
          paymentsEnabled: true,
        },
      };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ token: result.token, user: result.user });
  });

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (name.split(/\s+/).filter(Boolean).length < 2) {
      res.status(400).json({ error: 'Please enter your full name (first and last name).' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const result = await withLedgerLock((db, persist) => {
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { error: 'An account with this email already exists.', status: 409 as const };
      }

      const newUser: StoredUserRecord = {
        id: `usr-${crypto.randomBytes(6).toString('hex')}`,
        name,
        email,
        role: 'user',
        passwordHash: hashPassword(password),
        walletBalanceUSD: 0,
        paymentsEnabled: false,
        joinedAt: new Date().toISOString(),
      };
      db.users.push(newUser);
      const token = createSession(db, newUser.id);
      persist();
      return {
        status: 201 as const,
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          walletBalanceUSD: newUser.walletBalanceUSD,
          paymentsEnabled: false,
        },
      };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ token: result.token, user: result.user });
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const result = await withLedgerLock((db, persist) => {
      const found = db.users.find((u) => u.email.toLowerCase() === email);
      if (!found || !verifyPassword(password, found.passwordHash)) {
        return { error: 'Invalid email or password.', status: 401 as const };
      }
      const token = createSession(db, found.id);
      persist();
      return {
        status: 200 as const,
        token,
        user: {
          id: found.id,
          name: found.name,
          email: found.email,
          role: found.role,
          walletBalanceUSD: roundUSD(found.walletBalanceUSD),
          paymentsEnabled: found.role === 'admin' ? true : Boolean(found.paymentsEnabled),
        },
      };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ token: result.token, user: result.user });
  });

  app.post('/api/auth/logout', requireAuth, async (req: AuthedRequest, res: Response) => {
    await withLedgerLock((db, persist) => {
      db.sessions = db.sessions.filter((s) => s.token !== req.authToken);
      persist();
    });
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    const u = req.authUser!;
    res.json({
      user: {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        walletBalanceUSD: roundUSD(u.walletBalanceUSD),
        paymentsEnabled: u.role === 'admin' ? true : Boolean(u.paymentsEnabled),
      },
    });
  });

  // ==========================================
  // USER WALLET, DEPOSITS & PROPERTY PAYMENTS
  // ==========================================
  app.get('/api/wallet/me', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const user = req.authUser!;
    const userTxs = db.transactions
      .filter((t) => t.userId === user.id || t.userEmail.toLowerCase() === user.email.toLowerCase())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const pendingDepositsUSD = roundUSD(
      userTxs
        .filter((t) => t.category === 'deposit' && t.status === 'pending')
        .reduce((sum, t) => sum + t.amountUSD, 0)
    );

    const totalPropertyPaidUSD = roundUSD(
      userTxs
        .filter((t) => (t.category === 'property_purchase' || t.category === 'property_rent') && t.status === 'received')
        .reduce((sum, t) => sum + t.amountUSD, 0)
    );

    res.json({
      walletBalanceUSD: roundUSD(user.walletBalanceUSD),
      paymentsEnabled: user.role === 'admin' ? true : Boolean(user.paymentsEnabled),
      pendingDepositsUSD,
      totalPropertyPaidUSD,
      transactions: userTxs,
      officialDepositWallet: OFFICIAL_TRANSFER_WALLET,
    });
  });

  app.post('/api/deposits', requireAuth, requirePaymentAccess, async (req: AuthedRequest, res: Response) => {
    if (hasForbiddenCardFields(req.body)) {
      res.status(400).json({ error: 'Raw card numbers and CVV codes must never be transmitted.' });
      return;
    }

    const amountUSD = roundUSD(Number(req.body?.amountUSD));
    const paymentMethod = req.body?.paymentMethod as PaymentMethod;

    if (!Number.isFinite(amountUSD) || amountUSD < 10 || amountUSD > 50_000_000) {
      res.status(400).json({ error: 'Deposit amount must be between $10 and $50,000,000.' });
      return;
    }
    if (paymentMethod !== 'card' && paymentMethod !== 'crypto_wallet') {
      res.status(400).json({ error: 'Deposits must use Card or Crypto Wallet payment.' });
      return;
    }

    let cardMeta: { cardBrand: string; cardLast4: string; cardholderName: string } | undefined;
    let network: CryptoNetwork | undefined;
    let txHash: string | undefined;

    if (paymentMethod === 'card') {
      const check = validateCardMetadata(req.body);
      if ('error' in check) {
        res.status(400).json({ error: check.error });
        return;
      }
      cardMeta = { cardBrand: check.cardBrand, cardLast4: check.cardLast4, cardholderName: check.cardholderName };
    } else {
      network = validateNetwork(req.body?.network);
      const rawHash = typeof req.body?.txHash === 'string' ? req.body.txHash.trim().slice(0, 128) : '';
      txHash = rawHash || `0xdep${crypto.randomBytes(16).toString('hex')}`;
    }

    const user = req.authUser!;
    const created = await withLedgerLock((db, persist) => {
      const txId = `dep-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
      const record = {
        id: txId,
        category: 'deposit' as const,
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        title: `Wallet Deposit ($${amountUSD.toLocaleString()})`,
        description: paymentMethod === 'card'
          ? `Card deposit (${cardMeta!.cardBrand} •••• ${cardMeta!.cardLast4})`
          : `Crypto wallet deposit (${network})`,
        amountUSD,
        paymentMethod,
        status: 'pending' as const,
        network,
        walletAddress: paymentMethod === 'crypto_wallet' ? OFFICIAL_TRANSFER_WALLET : undefined,
        txHash,
        cardBrand: cardMeta?.cardBrand,
        cardLast4: cardMeta?.cardLast4,
        cardholderName: cardMeta?.cardholderName,
        createdAt: new Date().toISOString(),
      };
      db.transactions.unshift(record);
      persist();
      return record;
    });

    res.status(201).json({ transaction: created });
  });

  app.post('/api/property-payments', requireAuth, requirePaymentAccess, async (req: AuthedRequest, res: Response) => {
    if (hasForbiddenCardFields(req.body)) {
      res.status(400).json({ error: 'Raw card numbers and CVV codes must never be transmitted.' });
      return;
    }

    const amountUSD = roundUSD(Number(req.body?.amountUSD));
    const paymentMethod = req.body?.paymentMethod as PaymentMethod;
    const propertyId = typeof req.body?.propertyId === 'string' ? req.body.propertyId.trim().slice(0, 80) : '';
    const propertyTitle = typeof req.body?.propertyTitle === 'string' ? req.body.propertyTitle.trim().slice(0, 160) : '';
    const propertyLocation = typeof req.body?.propertyLocation === 'string' ? req.body.propertyLocation.trim().slice(0, 120) : '';
    const listingType: 'buy' | 'rent' = req.body?.listingType === 'rent' ? 'rent' : 'buy';
    const paymentPlan: 'full_purchase' | 'earnest_deposit' | 'monthly_rent_plus_deposit' =
      req.body?.paymentPlan === 'earnest_deposit' || req.body?.paymentPlan === 'monthly_rent_plus_deposit'
        ? req.body.paymentPlan
        : 'full_purchase';

    if (!propertyId || !propertyTitle) {
      res.status(400).json({ error: 'Please select a valid property.' });
      return;
    }
    if (!Number.isFinite(amountUSD) || amountUSD < 10 || amountUSD > 100_000_000) {
      res.status(400).json({ error: 'Payment amount must be between $10 and $100,000,000.' });
      return;
    }
    if (paymentMethod !== 'card' && paymentMethod !== 'crypto_wallet' && paymentMethod !== 'lumina_wallet') {
      res.status(400).json({ error: 'Unsupported payment method selected.' });
      return;
    }

    let cardMeta: { cardBrand: string; cardLast4: string; cardholderName: string } | undefined;
    let network: CryptoNetwork | undefined;
    let txHash: string | undefined;

    if (paymentMethod === 'card') {
      const check = validateCardMetadata(req.body);
      if ('error' in check) {
        res.status(400).json({ error: check.error });
        return;
      }
      cardMeta = { cardBrand: check.cardBrand, cardLast4: check.cardLast4, cardholderName: check.cardholderName };
    } else if (paymentMethod === 'crypto_wallet') {
      network = validateNetwork(req.body?.network);
      const rawHash = typeof req.body?.txHash === 'string' ? req.body.txHash.trim().slice(0, 128) : '';
      txHash = rawHash || `0xprop${crypto.randomBytes(16).toString('hex')}`;
    }

    const user = req.authUser!;
    const result = await withLedgerLock((db, persist) => {
      const storedUser = db.users.find((u) => u.id === user.id);
      if (!storedUser) {
        return { error: 'User account not found.', status: 404 as const };
      }

      if (paymentMethod === 'lumina_wallet') {
        if (roundUSD(storedUser.walletBalanceUSD) < amountUSD) {
          return {
            error: `Insufficient confirmed Lumina Wallet balance ($${roundUSD(storedUser.walletBalanceUSD).toLocaleString()}). Deposit funds first or pay with Card / Crypto Wallet.`,
            status: 400 as const,
          };
        }
        storedUser.walletBalanceUSD = roundUSD(storedUser.walletBalanceUSD - amountUSD);
      }

      const planLabel = paymentPlan === 'earnest_deposit'
        ? 'Purchase Escrow Deposit'
        : paymentPlan === 'monthly_rent_plus_deposit'
        ? 'Lease & Security Deposit'
        : 'Full Property Purchase';

      const txId = `prop-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
      const record = {
        id: txId,
        category: listingType === 'rent' ? ('property_rent' as const) : ('property_purchase' as const),
        userId: storedUser.id,
        userEmail: storedUser.email,
        userName: storedUser.name,
        title: `${planLabel}: ${propertyTitle}`,
        description: `${listingType === 'rent' ? 'Rental' : 'Purchase'} settlement for ${propertyTitle} (${propertyLocation})`,
        amountUSD,
        paymentMethod,
        status: 'pending' as const,
        propertyId,
        propertyTitle,
        propertyLocation,
        listingType,
        paymentPlan,
        network,
        walletAddress: paymentMethod === 'crypto_wallet' ? OFFICIAL_TRANSFER_WALLET : undefined,
        txHash,
        cardBrand: cardMeta?.cardBrand,
        cardLast4: cardMeta?.cardLast4,
        cardholderName: cardMeta?.cardholderName,
        createdAt: new Date().toISOString(),
      };
      db.transactions.unshift(record);
      persist();
      return {
        status: 201 as const,
        transaction: record,
        walletBalanceUSD: roundUSD(storedUser.walletBalanceUSD),
      };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ transaction: result.transaction, walletBalanceUSD: result.walletBalanceUSD });
  });

  // ==========================================
  // ADVERTISING CAMPAIGNS (CARD + WALLET)
  // ==========================================
  app.get('/api/advertising/campaigns', (_req: Request, res: Response) => {
    const db = getDb();
    const publicCampaigns = db.campaigns.map((c) => ({
      id: c.id,
      advertiserName: c.advertiserName,
      email: c.email,
      title: c.title,
      description: c.description,
      tier: c.tier,
      targetCountry: c.targetCountry,
      bannerImageUrl: c.bannerImageUrl,
      targetLink: c.targetLink,
      priceUSDT: c.priceUSDT,
      amountUSD: c.amountUSD,
      durationDays: c.durationDays,
      paymentMethod: c.paymentMethod,
      network: c.network,
      walletAddress: c.walletAddress,
      txHash: c.txHash,
      cardBrand: c.cardBrand,
      cardLast4: c.cardLast4,
      paymentStatus: c.paymentStatus,
      status: c.status,
      declineReason: c.declineReason,
      reviewedAt: c.reviewedAt,
      reviewedBy: c.reviewedBy,
      createdAt: c.createdAt,
      expiresAt: c.expiresAt,
    }));
    res.json({ campaigns: publicCampaigns });
  });

  app.post('/api/advertising/campaigns', requireAuth, requirePaymentAccess, async (req: AuthedRequest, res: Response) => {
    if (hasForbiddenCardFields(req.body)) {
      res.status(400).json({ error: 'Raw card numbers and CVV codes must never be transmitted.' });
      return;
    }

    const tierId = typeof req.body?.tier === 'string' ? req.body.tier : '';
    const tierInfo = AD_TIER_CONFIG[tierId];
    if (!tierInfo) {
      res.status(400).json({ error: 'Invalid advertising tier selected.' });
      return;
    }

    const advertiserName = typeof req.body?.advertiserName === 'string' ? req.body.advertiserName.trim().slice(0, 120) : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 120) : '';
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 160) : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 600) : '';
    const targetCountry = typeof req.body?.targetCountry === 'string' ? req.body.targetCountry.trim().slice(0, 80) : 'All Non-African Markets';
    const targetLink = req.body?.targetLink;
    const bannerImageUrl = req.body?.bannerImageUrl;
    const paymentMethod = req.body?.paymentMethod as PaymentMethod;

    if (!advertiserName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !title || !description) {
      res.status(400).json({ error: 'Please complete all required campaign fields.' });
      return;
    }
    if (!isSafeHttpUrl(targetLink)) {
      res.status(400).json({ error: 'Destination URL must start with https:// or http://.' });
      return;
    }
    if (!isSafeBannerImage(bannerImageUrl)) {
      res.status(400).json({ error: 'Banner image must be a valid image upload (PNG/JPG/WEBP) or HTTP(S) URL.' });
      return;
    }
    if (paymentMethod !== 'card' && paymentMethod !== 'crypto_wallet' && paymentMethod !== 'lumina_wallet') {
      res.status(400).json({ error: 'Select Card or Wallet payment method.' });
      return;
    }

    const authedUser = req.authUser!;

    let cardMeta: { cardBrand: string; cardLast4: string; cardholderName: string } | undefined;
    let network: CryptoNetwork = 'TRC20';
    let txHash = '';

    if (paymentMethod === 'card') {
      const check = validateCardMetadata(req.body);
      if ('error' in check) {
        res.status(400).json({ error: check.error });
        return;
      }
      cardMeta = { cardBrand: check.cardBrand, cardLast4: check.cardLast4, cardholderName: check.cardholderName };
      txHash = `CARD-${cardMeta.cardBrand.toUpperCase()}-${cardMeta.cardLast4}-${Date.now().toString(36).toUpperCase()}`;
    } else if (paymentMethod === 'crypto_wallet') {
      network = validateNetwork(req.body?.network);
      const rawHash = typeof req.body?.txHash === 'string' ? req.body.txHash.trim().slice(0, 128) : '';
      txHash = rawHash || `0x${crypto.randomBytes(20).toString('hex')}`;
    } else {
      txHash = `WALLET-${Date.now().toString(36).toUpperCase()}`;
    }

    const result = await withLedgerLock((db, persist) => {
      let updatedWalletBalance: number | undefined;

      if (paymentMethod === 'lumina_wallet') {
        const storedUser = db.users.find((u) => u.id === authedUser!.id);
        if (!storedUser || roundUSD(storedUser.walletBalanceUSD) < tierInfo.priceUSD) {
          return {
            error: `Insufficient Lumina Wallet balance ($${roundUSD(storedUser?.walletBalanceUSD ?? 0).toLocaleString()}). Needed: $${tierInfo.priceUSD}.`,
            status: 400 as const,
          };
        }
        storedUser.walletBalanceUSD = roundUSD(storedUser.walletBalanceUSD - tierInfo.priceUSD);
        updatedWalletBalance = storedUser.walletBalanceUSD;
      }

      const now = Date.now();
      const campaignId = `ad-pay-${now.toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
      const txId = `tx-${campaignId}`;

      const campaign = {
        id: campaignId,
        advertiserName,
        email,
        userId: authedUser?.id,
        title,
        description,
        tier: tierId,
        targetCountry,
        bannerImageUrl,
        targetLink,
        priceUSDT: tierInfo.priceUSD,
        amountUSD: tierInfo.priceUSD,
        durationDays: tierInfo.durationDays,
        paymentMethod,
        network,
        walletAddress: paymentMethod === 'card'
          ? 'CARD-MERCHANT-GATEWAY'
          : paymentMethod === 'lumina_wallet'
          ? 'LUMINA-INTERNAL-WALLET'
          : OFFICIAL_TRANSFER_WALLET,
        txHash,
        cardBrand: cardMeta?.cardBrand,
        cardLast4: cardMeta?.cardLast4,
        cardholderName: cardMeta?.cardholderName,
        transactionId: txId,
        paymentStatus: 'pending' as const,
        status: 'pending' as const,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + tierInfo.durationDays * 24 * 60 * 60 * 1000).toISOString(),
      };

      const txRecord = {
        id: txId,
        category: 'advertising' as const,
        userId: authedUser?.id || `guest-${email}`,
        userEmail: email,
        userName: advertiserName,
        title: `Ad Sponsorship: ${title}`,
        description: `${tierInfo.name} (${tierInfo.durationDays} days)`,
        amountUSD: tierInfo.priceUSD,
        paymentMethod,
        status: 'pending' as const,
        campaignId,
        network: paymentMethod === 'crypto_wallet' ? network : undefined,
        walletAddress: paymentMethod === 'crypto_wallet' ? OFFICIAL_TRANSFER_WALLET : undefined,
        txHash,
        cardBrand: cardMeta?.cardBrand,
        cardLast4: cardMeta?.cardLast4,
        cardholderName: cardMeta?.cardholderName,
        createdAt: new Date(now).toISOString(),
      };

      db.campaigns.unshift(campaign);
      db.transactions.unshift(txRecord);
      persist();

      return { status: 201 as const, campaign, walletBalanceUSD: updatedWalletBalance };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ campaign: result.campaign, walletBalanceUSD: result.walletBalanceUSD });
  });

  // ==========================================
  // ADMIN-ONLY TREASURY, RECEIPT & WITHDRAWAL ENDPOINTS
  // ==========================================
  app.get('/api/admin/treasury', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const db = getDb();
    const summary = computeTreasurySummary(db);
    const transactions = [...db.transactions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const withdrawals = [...db.withdrawals].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const users = db.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      walletBalanceUSD: roundUSD(u.walletBalanceUSD),
      paymentsEnabled: u.role === 'admin' ? true : Boolean(u.paymentsEnabled),
      joinedAt: u.joinedAt,
    }));

    res.json({
      summary,
      transactions,
      withdrawals,
      campaigns: db.campaigns,
      users,
      adminAccount: db.adminAccount,
    });
  });

  app.post('/api/admin/transactions/:id/receive', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const txId = req.params.id;
    const admin = req.authUser!;

    const result = await withLedgerLock((db, persist) => {
      const tx = db.transactions.find((t) => t.id === txId);
      if (!tx) {
        return { error: 'Transaction not found.', status: 404 as const };
      }
      if (tx.status === 'received') {
        return { error: 'Payment has already been received.', status: 409 as const };
      }

      // If re-approving a declined lumina_wallet payment, re-deduct user balance cleanly
      if (tx.status === 'declined' && tx.paymentMethod === 'lumina_wallet') {
        const payer = db.users.find((u) => u.id === tx.userId);
        if (!payer || roundUSD(payer.walletBalanceUSD) < tx.amountUSD) {
          return { error: 'User wallet no longer has sufficient funds to re-approve this order.', status: 400 as const };
        }
        payer.walletBalanceUSD = roundUSD(payer.walletBalanceUSD - tx.amountUSD);
      }

      const reviewedAt = new Date().toISOString();
      tx.status = 'received';
      tx.reviewedAt = reviewedAt;
      tx.reviewedBy = admin.name;
      tx.declineReason = undefined;

      // Credit user wallet on deposit confirmation
      if (tx.category === 'deposit') {
        const depositor = db.users.find((u) => u.id === tx.userId || u.email.toLowerCase() === tx.userEmail.toLowerCase());
        if (depositor) {
          depositor.walletBalanceUSD = roundUSD(depositor.walletBalanceUSD + tx.amountUSD);
        }
      }

      // Activate campaign if advertising payment
      if (tx.category === 'advertising' && tx.campaignId) {
        const campaign = db.campaigns.find((c) => c.id === tx.campaignId);
        if (campaign) {
          campaign.paymentStatus = 'confirmed';
          campaign.status = 'active';
          campaign.reviewedAt = reviewedAt;
          campaign.reviewedBy = admin.name;
          campaign.declineReason = undefined;
          campaign.expiresAt = new Date(Date.now() + (campaign.durationDays || 14) * 24 * 60 * 60 * 1000).toISOString();
        }
      }

      persist();
      return {
        status: 200 as const,
        transaction: tx,
        summary: computeTreasurySummary(db),
        campaigns: db.campaigns,
      };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({
      transaction: result.transaction,
      summary: result.summary,
      campaigns: result.campaigns,
    });
  });

  app.post('/api/admin/transactions/:id/decline', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const txId = req.params.id;
    const reason = typeof req.body?.reason === 'string' && req.body.reason.trim()
      ? req.body.reason.trim().slice(0, 300)
      : 'Payment could not be verified by treasury desk';
    const admin = req.authUser!;

    const result = await withLedgerLock((db, persist) => {
      const tx = db.transactions.find((t) => t.id === txId);
      if (!tx) {
        return { error: 'Transaction not found.', status: 404 as const };
      }
      if (tx.status === 'received') {
        return { error: 'Already received payments cannot be declined.', status: 409 as const };
      }

      // Refund reserved Lumina Wallet funds back to user if pending wallet spend is declined
      if (tx.status === 'pending' && tx.paymentMethod === 'lumina_wallet') {
        const payer = db.users.find((u) => u.id === tx.userId || u.email.toLowerCase() === tx.userEmail.toLowerCase());
        if (payer) {
          payer.walletBalanceUSD = roundUSD(payer.walletBalanceUSD + tx.amountUSD);
        }
      }

      const reviewedAt = new Date().toISOString();
      tx.status = 'declined';
      tx.declineReason = reason;
      tx.reviewedAt = reviewedAt;
      tx.reviewedBy = admin.name;

      if (tx.category === 'advertising' && tx.campaignId) {
        const campaign = db.campaigns.find((c) => c.id === tx.campaignId);
        if (campaign) {
          campaign.paymentStatus = 'declined';
          campaign.status = 'declined';
          campaign.declineReason = reason;
          campaign.reviewedAt = reviewedAt;
          campaign.reviewedBy = admin.name;
        }
      }

      persist();
      return {
        status: 200 as const,
        transaction: tx,
        summary: computeTreasurySummary(db),
        campaigns: db.campaigns,
      };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({
      transaction: result.transaction,
      summary: result.summary,
      campaigns: result.campaigns,
    });
  });

  app.post('/api/admin/campaigns/:id/receive', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const campaignId = req.params.id;
    const admin = req.authUser!;
    const result = await withLedgerLock((db, persist) => {
      const campaign = db.campaigns.find((c) => c.id === campaignId);
      if (!campaign) return { error: 'Campaign not found.', status: 404 as const };

      const reviewedAt = new Date().toISOString();
      campaign.paymentStatus = 'confirmed';
      campaign.status = 'active';
      campaign.reviewedAt = reviewedAt;
      campaign.reviewedBy = admin.name;
      campaign.declineReason = undefined;
      campaign.expiresAt = new Date(Date.now() + (campaign.durationDays || 14) * 24 * 60 * 60 * 1000).toISOString();

      const tx = db.transactions.find((t) => t.campaignId === campaignId);
      if (tx && tx.status !== 'received') {
        tx.status = 'received';
        tx.reviewedAt = reviewedAt;
        tx.reviewedBy = admin.name;
        tx.declineReason = undefined;
      }

      persist();
      return { status: 200 as const, campaign, campaigns: db.campaigns, summary: computeTreasurySummary(db) };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.post('/api/admin/campaigns/:id/decline', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const campaignId = req.params.id;
    const reason = typeof req.body?.reason === 'string' && req.body.reason.trim()
      ? req.body.reason.trim().slice(0, 300)
      : 'Payment could not be verified by treasury desk';
    const admin = req.authUser!;

    const result = await withLedgerLock((db, persist) => {
      const campaign = db.campaigns.find((c) => c.id === campaignId);
      if (!campaign) return { error: 'Campaign not found.', status: 404 as const };

      const reviewedAt = new Date().toISOString();
      campaign.paymentStatus = 'declined';
      campaign.status = 'declined';
      campaign.declineReason = reason;
      campaign.reviewedAt = reviewedAt;
      campaign.reviewedBy = admin.name;

      const tx = db.transactions.find((t) => t.campaignId === campaignId);
      if (tx && tx.status === 'pending') {
        if (tx.paymentMethod === 'lumina_wallet') {
          const payer = db.users.find((u) => u.id === tx.userId);
          if (payer) {
            payer.walletBalanceUSD = roundUSD(payer.walletBalanceUSD + tx.amountUSD);
          }
        }
        tx.status = 'declined';
        tx.declineReason = reason;
        tx.reviewedAt = reviewedAt;
        tx.reviewedBy = admin.name;
      }

      persist();
      return { status: 200 as const, campaign, campaigns: db.campaigns, summary: computeTreasurySummary(db) };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.patch('/api/admin/campaigns/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const campaignId = req.params.id;
    const status = req.body?.status;
    if (status !== 'active' && status !== 'paused') {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const result = await withLedgerLock((db, persist) => {
      const campaign = db.campaigns.find((c) => c.id === campaignId);
      if (!campaign) return { error: 'Campaign not found.', status: 404 as const };
      campaign.status = status;
      persist();
      return { status: 200 as const, campaign, campaigns: db.campaigns };
    });
    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.delete('/api/admin/campaigns/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const campaignId = req.params.id;
    await withLedgerLock((db, persist) => {
      db.campaigns = db.campaigns.filter((c) => c.id !== campaignId);
      persist();
    });
    res.json({ ok: true });
  });

  app.put('/api/admin/admin-account', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const accountHolderName = typeof req.body?.accountHolderName === 'string' ? req.body.accountHolderName.trim().slice(0, 80) : '';
    const bankName = typeof req.body?.bankName === 'string' ? req.body.bankName.trim().slice(0, 80) : '';
    const routingOrSwift = typeof req.body?.routingOrSwift === 'string' ? req.body.routingOrSwift.trim().slice(0, 40) : '';
    const accountMask = typeof req.body?.accountMask === 'string' ? req.body.accountMask.trim().slice(0, 24) : '';
    const cryptoWallet = typeof req.body?.cryptoWallet === 'string' ? req.body.cryptoWallet.trim().slice(0, 128) : '';
    const cryptoNetwork = validateNetwork(req.body?.cryptoNetwork);

    if (!accountHolderName || !bankName || !accountMask || !cryptoWallet) {
      res.status(400).json({ error: 'All admin settlement account fields are required.' });
      return;
    }

    const updated = await withLedgerLock((db, persist) => {
      db.adminAccount = {
        accountHolderName,
        bankName,
        routingOrSwift,
        accountMask,
        cryptoWallet,
        cryptoNetwork,
        updatedAt: new Date().toISOString(),
      };
      persist();
      return db.adminAccount;
    });

    res.json({ adminAccount: updated });
  });

  app.post('/api/admin/withdraw', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const amountUSD = roundUSD(Number(req.body?.amountUSD));
    const destinationType: 'bank_account' | 'crypto_wallet' =
      req.body?.destinationType === 'crypto_wallet' ? 'crypto_wallet' : 'bank_account';
    const admin = req.authUser!;

    if (!Number.isFinite(amountUSD) || amountUSD <= 0) {
      res.status(400).json({ error: 'Withdrawal amount must be greater than $0.' });
      return;
    }

    const result = await withLedgerLock((db, persist) => {
      const summary = computeTreasurySummary(db);
      if (amountUSD > summary.availableTreasuryUSD) {
        return {
          error: `Requested withdrawal ($${amountUSD.toLocaleString()}) exceeds available received treasury balance ($${summary.availableTreasuryUSD.toLocaleString()}).`,
          status: 400 as const,
        };
      }

      const acct = db.adminAccount;
      const withdrawal = {
        id: `wd-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`,
        amountUSD,
        destinationType,
        destinationLabel: destinationType === 'bank_account'
          ? `${acct.bankName} (${acct.accountMask})`
          : `Admin Wallet (${acct.cryptoNetwork})`,
        destinationDetails: destinationType === 'bank_account'
          ? `${acct.accountHolderName} · ${acct.bankName} · ${acct.routingOrSwift} · ${acct.accountMask}`
          : `${acct.cryptoNetwork}: ${acct.cryptoWallet}`,
        referenceCode: `ADM-WD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        adminEmail: admin.email,
        adminName: admin.name,
        status: 'completed' as const,
        createdAt: new Date().toISOString(),
      };

      db.withdrawals.unshift(withdrawal);
      persist();

      return {
        status: 201 as const,
        withdrawal,
        summary: computeTreasurySummary(db),
      };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ withdrawal: result.withdrawal, summary: result.summary });
  });

  app.patch('/api/admin/users/:id/payment-access', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const targetId = req.params.id;
    if (typeof req.body?.paymentsEnabled !== 'boolean') {
      res.status(400).json({ error: 'paymentsEnabled must be a boolean.' });
      return;
    }
    const enabled = Boolean(req.body.paymentsEnabled);

    const result = await withLedgerLock((db, persist) => {
      const target = db.users.find((u) => u.id === targetId || u.email === targetId);
      if (!target) return { error: 'User not found.', status: 404 as const };
      if (target.role === 'admin') {
        return { error: 'Administrator accounts always retain payment access.', status: 400 as const };
      }
      target.paymentsEnabled = enabled;
      persist();
      return {
        status: 200 as const,
        user: {
          id: target.id,
          name: target.name,
          email: target.email,
          role: target.role,
          walletBalanceUSD: roundUSD(target.walletBalanceUSD),
          paymentsEnabled: Boolean(target.paymentsEnabled),
          joinedAt: target.joinedAt,
        },
      };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ user: result.user });
  });

  app.delete('/api/admin/users/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const targetId = req.params.id;
    const result = await withLedgerLock((db, persist) => {
      const target = db.users.find((u) => u.id === targetId || u.email === targetId);
      if (!target) return { error: 'User not found.', status: 404 as const };
      if (target.role === 'admin') {
        return { error: 'Cannot delete the active administrator account.', status: 400 as const };
      }
      db.users = db.users.filter((u) => u.id !== target.id);
      db.sessions = db.sessions.filter((s) => s.userId !== target.id);
      persist();
      return { status: 200 as const };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true });
  });

  // ==========================================
  // GEMINI SMART FILTERS PROXY
  // ==========================================
  app.post('/api/gemini/smart-filters', async (req: Request, res: Response) => {
    const prompt = req.body?.prompt;
    if (typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Please provide a search prompt.' });
      return;
    }

    const sanitizedPrompt = prompt.trim().slice(0, 1000);
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: sanitizedPrompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                filters: {
                  type: Type.OBJECT,
                  properties: {
                    listingType: { type: Type.STRING, enum: ['buy', 'rent', 'all'] },
                    propertyType: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.STRING,
                        enum: ['apartment', 'house', 'loft', 'penthouse'],
                      },
                    },
                    minPrice: { type: Type.NUMBER, nullable: true },
                    maxPrice: { type: Type.NUMBER, nullable: true },
                    bedrooms: { type: Type.NUMBER, nullable: true },
                    query: { type: Type.STRING },
                    sortBy: {
                      type: Type.STRING,
                      enum: ['price_asc', 'price_desc', 'newest', 'rating'],
                    },
                  },
                  required: ['listingType', 'query'],
                },
                reasoning: { type: Type.STRING },
              },
              required: ['filters', 'reasoning'],
            },
          },
        })
      );

      const text = response.text;
      if (!text) {
        res.status(502).json({ error: 'Empty response received from the AI concierge.' });
        return;
      }

      const parsed = JSON.parse(text);
      res.json(parsed);
    } catch (error: unknown) {
      console.error('Server Gemini API error:', error instanceof Error ? error.message : 'Unknown error');
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const isDev = process.env.NODE_ENV === 'development' || (!fs.existsSync(path.join(DIST_DIR, 'index.html')) && process.env.NODE_ENV !== 'production');

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    app.get('/@vite/client', async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const transformed = await vite.transformRequest('/@vite/client');
        if (!transformed) {
          next();
          return;
        }
        const patched = transformed.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.get('/sw.js', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.send(
        "self.addEventListener('install', () => self.skipWaiting());\n" +
        "self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))).then(() => self.registration.unregister())));\n"
      );
    });

    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
