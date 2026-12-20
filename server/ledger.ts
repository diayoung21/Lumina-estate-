import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '..', '.data');
const LEDGER_PATH = path.join(DATA_DIR, 'ledger.json');

export type UserRole = 'user' | 'admin';
export type PaymentMethod = 'card' | 'crypto_wallet' | 'lumina_wallet';
export type TransactionCategory = 'deposit' | 'property_purchase' | 'property_rent' | 'advertising';
export type TransactionStatus = 'pending' | 'received' | 'declined';
export type CryptoNetwork = 'TRC20' | 'ERC20' | 'BEP20' | 'POLYGON' | 'SOLANA' | 'ARBITRUM';

export const OFFICIAL_TRANSFER_WALLET = '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71';

export interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  walletBalanceUSD: number;
  paymentsEnabled: boolean;
  joinedAt: string;
}

export interface SessionRecord {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface PaymentTransactionRecord {
  id: string;
  category: TransactionCategory;
  userId: string;
  userEmail: string;
  userName: string;
  title: string;
  description: string;
  amountUSD: number;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  propertyId?: string;
  propertyTitle?: string;
  propertyLocation?: string;
  listingType?: 'buy' | 'rent';
  paymentPlan?: 'full_purchase' | 'earnest_deposit' | 'monthly_rent_plus_deposit';
  campaignId?: string;
  network?: CryptoNetwork;
  walletAddress?: string;
  txHash?: string;
  cardBrand?: string;
  cardLast4?: string;
  cardholderName?: string;
  declineReason?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  createdAt: string;
}

export interface AdCampaignRecord {
  id: string;
  advertiserName: string;
  email: string;
  userId?: string;
  title: string;
  description: string;
  tier: string;
  targetCountry?: string;
  bannerImageUrl: string;
  targetLink: string;
  priceUSDT: number;
  amountUSD: number;
  durationDays: number;
  paymentMethod: PaymentMethod;
  network: CryptoNetwork;
  walletAddress: string;
  txHash: string;
  cardBrand?: string;
  cardLast4?: string;
  cardholderName?: string;
  transactionId?: string;
  paymentStatus: 'pending' | 'confirmed' | 'declined';
  status: 'active' | 'paused' | 'expired' | 'pending' | 'declined';
  declineReason?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  createdAt: string;
  expiresAt: string;
}

export interface AdminAccountConfig {
  accountHolderName: string;
  bankName: string;
  routingOrSwift: string;
  accountMask: string;
  cryptoWallet: string;
  cryptoNetwork: CryptoNetwork;
  updatedAt: string;
}

export interface AdminWithdrawalRecord {
  id: string;
  amountUSD: number;
  destinationType: 'bank_account' | 'crypto_wallet';
  destinationLabel: string;
  destinationDetails: string;
  referenceCode: string;
  adminEmail: string;
  adminName: string;
  status: 'completed';
  createdAt: string;
}

export interface LedgerDatabase {
  users: StoredUserRecord[];
  sessions: SessionRecord[];
  transactions: PaymentTransactionRecord[];
  campaigns: AdCampaignRecord[];
  withdrawals: AdminWithdrawalRecord[];
  adminAccount: AdminAccountConfig;
}

export function roundUSD(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const computed = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (computed.length !== original.length) return false;
  return crypto.timingSafeEqual(computed, original);
}

function createInitialDatabase(): LedgerDatabase {
  const now = Date.now();
  const sampleCampaigns: AdCampaignRecord[] = [
    {
      id: 'ad-req-101',
      advertiserName: 'Sovereign Heritage Capital',
      email: 'investments@sovereignheritage.com',
      title: 'Geneva & London Prime Commercial Portfolio',
      description: 'Direct institutional off-market acquisition opportunities for prime Mayfair and Lake Geneva private holdings.',
      tier: 'tier-spotlight',
      targetCountry: 'All Non-African Markets',
      priceUSDT: 120,
      amountUSD: 120,
      durationDays: 14,
      paymentMethod: 'crypto_wallet',
      txHash: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71e892d3f7ac419082d3f7a812',
      network: 'TRC20',
      walletAddress: OFFICIAL_TRANSFER_WALLET,
      bannerImageUrl: 'https://i.pinimg.com/736x/9c/b5/fb/9cb5fb727ab62e851e3646d930c1de1a.jpg',
      targetLink: 'https://luminaestates.luxury/sovereign-capital',
      transactionId: 'tx-seed-ad-101',
      paymentStatus: 'pending',
      status: 'pending',
      createdAt: new Date(now - 3600000 * 2).toISOString(),
      expiresAt: new Date(now + 14 * 24 * 3600000).toISOString(),
    },
    {
      id: 'ad-sample-1',
      advertiserName: 'Pacific Rim Luxury Realty Group',
      email: 'partnerships@pacificrimluxury.com',
      title: 'Off-Market Tokyo & Sydney Waterfront Estates',
      description: 'Direct VIP access to private off-market listings across Ginza, Roppongi Hills, and Point Piper. Dedicated private banker desk.',
      tier: 'tier-spotlight',
      targetCountry: 'Japan',
      priceUSDT: 120,
      amountUSD: 120,
      durationDays: 14,
      paymentMethod: 'crypto_wallet',
      txHash: '0x3f8a92b0c11d4e78a46e55cb4713e2f9d8a17684cb32d4b2e8cf3419082d3f7a',
      network: 'TRC20',
      walletAddress: OFFICIAL_TRANSFER_WALLET,
      bannerImageUrl: 'https://i.pinimg.com/736x/08/ff/7c/08ff7ccd349779829f1ee9ef11742585.jpg',
      targetLink: 'https://luminaestates.luxury/exclusive-partners',
      transactionId: 'tx-seed-ad-1',
      paymentStatus: 'confirmed',
      status: 'active',
      reviewedAt: new Date(now - 86400000 * 2).toISOString(),
      reviewedBy: 'Admin Treasury Desk',
      createdAt: '2024-02-01T10:00:00Z',
      expiresAt: new Date(now + 12 * 24 * 3600000).toISOString(),
    },
    {
      id: 'ad-sample-2',
      advertiserName: "Côte d'Azur & Alpine Private Estates",
      email: 'contact@rivieraluxury.fr',
      title: 'Bespoke French Riviera & Courchevel Chalets',
      description: 'Exclusive portfolio of verified luxury chalets in Courchevel 1850 and Saint-Tropez seafront villas with private moorings.',
      tier: 'tier-hero',
      targetCountry: 'France',
      priceUSDT: 250,
      amountUSD: 250,
      durationDays: 30,
      paymentMethod: 'card',
      cardBrand: 'Visa',
      cardLast4: '8812',
      cardholderName: 'Riviera Holdings SAS',
      txHash: 'CARD-AUTH-8812-250',
      network: 'ERC20',
      walletAddress: 'CARD-MERCHANT-GATEWAY',
      bannerImageUrl: 'https://i.pinimg.com/736x/06/d0/c3/06d0c33aae91ae11504e63dbaf20b2a3.jpg',
      targetLink: 'https://luminaestates.luxury/riviera',
      transactionId: 'tx-seed-ad-2',
      paymentStatus: 'confirmed',
      status: 'active',
      reviewedAt: new Date(now - 86400000 * 5).toISOString(),
      reviewedBy: 'Admin Treasury Desk',
      createdAt: '2024-02-05T08:00:00Z',
      expiresAt: new Date(now + 25 * 24 * 3600000).toISOString(),
    },
  ];

  const sampleTransactions: PaymentTransactionRecord[] = [
    {
      id: 'tx-seed-ad-101',
      category: 'advertising',
      userId: 'advertiser-sovereign',
      userEmail: 'investments@sovereignheritage.com',
      userName: 'Sovereign Heritage Capital',
      title: 'Ad Sponsorship: Geneva & London Prime Commercial Portfolio',
      description: 'Featured Spotlight Placement (14 days)',
      amountUSD: 120,
      paymentMethod: 'crypto_wallet',
      status: 'pending',
      campaignId: 'ad-req-101',
      network: 'TRC20',
      walletAddress: OFFICIAL_TRANSFER_WALLET,
      txHash: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71e892d3f7ac419082d3f7a812',
      createdAt: new Date(now - 3600000 * 2).toISOString(),
    },
    {
      id: 'tx-seed-ad-1',
      category: 'advertising',
      userId: 'advertiser-pacific',
      userEmail: 'partnerships@pacificrimluxury.com',
      userName: 'Pacific Rim Luxury Realty Group',
      title: 'Ad Sponsorship: Off-Market Tokyo & Sydney Waterfront Estates',
      description: 'Featured Spotlight Placement (14 days)',
      amountUSD: 120,
      paymentMethod: 'crypto_wallet',
      status: 'received',
      campaignId: 'ad-sample-1',
      network: 'TRC20',
      walletAddress: OFFICIAL_TRANSFER_WALLET,
      txHash: '0x3f8a92b0c11d4e78a46e55cb4713e2f9d8a17684cb32d4b2e8cf3419082d3f7a',
      reviewedAt: new Date(now - 86400000 * 2).toISOString(),
      reviewedBy: 'Admin Treasury Desk',
      createdAt: '2024-02-01T10:00:00Z',
    },
    {
      id: 'tx-seed-ad-2',
      category: 'advertising',
      userId: 'advertiser-riviera',
      userEmail: 'contact@rivieraluxury.fr',
      userName: "Côte d'Azur & Alpine Private Estates",
      title: 'Ad Sponsorship: Bespoke French Riviera & Courchevel Chalets',
      description: 'Global Billboard Hero Banner (30 days)',
      amountUSD: 250,
      paymentMethod: 'card',
      status: 'received',
      campaignId: 'ad-sample-2',
      cardBrand: 'Visa',
      cardLast4: '8812',
      cardholderName: 'Riviera Holdings SAS',
      reviewedAt: new Date(now - 86400000 * 5).toISOString(),
      reviewedBy: 'Admin Treasury Desk',
      createdAt: '2024-02-05T08:00:00Z',
    },
  ];

  const users: StoredUserRecord[] = [];
  const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envAdminPassword = process.env.ADMIN_PASSWORD;
  if (envAdminEmail && envAdminPassword && envAdminPassword.length >= 8) {
    users.push({
      id: 'usr-admin-root',
      name: 'Isak Hamilton',
      email: envAdminEmail,
      role: 'admin',
      passwordHash: hashPassword(envAdminPassword),
      walletBalanceUSD: 0,
      paymentsEnabled: true,
      joinedAt: new Date(now).toISOString(),
    });
  }

  return {
    users,
    sessions: [],
    transactions: sampleTransactions,
    campaigns: sampleCampaigns,
    withdrawals: [],
    adminAccount: {
      accountHolderName: 'Isak Hamilton',
      bankName: 'Lumina Private Treasury Bank',
      routingOrSwift: 'LUMIUS33',
      accountMask: '****4829',
      cryptoWallet: OFFICIAL_TRANSFER_WALLET,
      cryptoNetwork: 'TRC20',
      updatedAt: new Date(now).toISOString(),
    },
  };
}

let cachedDb: LedgerDatabase | null = null;
let lockQueue: Promise<void> = Promise.resolve();

function loadFromDisk(): LedgerDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LEDGER_PATH)) {
    const initial = createInitialDatabase();
    saveToDisk(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(LEDGER_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<LedgerDatabase>;
    const fallback = createInitialDatabase();
    const rawUsers = Array.isArray(parsed.users) ? parsed.users : fallback.users;
    const normalizedUsers: StoredUserRecord[] = rawUsers.map((u) => ({
      ...u,
      paymentsEnabled: u.role === 'admin' ? true : Boolean(u.paymentsEnabled),
    }));
    const db: LedgerDatabase = {
      users: normalizedUsers,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : fallback.transactions,
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : fallback.campaigns,
      withdrawals: Array.isArray(parsed.withdrawals) ? parsed.withdrawals : [],
      adminAccount: parsed.adminAccount ?? fallback.adminAccount,
    };
    syncEnvAdminIfConfigured(db);
    return db;
  } catch {
    const initial = createInitialDatabase();
    saveToDisk(initial);
    return initial;
  }
}

function syncEnvAdminIfConfigured(db: LedgerDatabase): void {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPass = process.env.ADMIN_PASSWORD;
  if (!envEmail || !envPass || envPass.length < 8) return;

  const existing = db.users.find((u) => u.email.toLowerCase() === envEmail);
  if (!existing) {
    db.users.push({
      id: `usr-admin-${crypto.randomBytes(4).toString('hex')}`,
      name: 'Isak Hamilton',
      email: envEmail,
      role: 'admin',
      passwordHash: hashPassword(envPass),
      walletBalanceUSD: 0,
      paymentsEnabled: true,
      joinedAt: new Date().toISOString(),
    });
  } else {
    existing.paymentsEnabled = true;
  }
}

function saveToDisk(db: LedgerDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${LEDGER_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, LEDGER_PATH);
}

export function getDb(): LedgerDatabase {
  if (!cachedDb) {
    cachedDb = loadFromDisk();
  }
  return cachedDb;
}

export async function withLedgerLock<T>(fn: (db: LedgerDatabase, persist: () => void) => T | Promise<T>): Promise<T> {
  let release!: () => void;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  const previous = lockQueue;
  lockQueue = next;
  await previous;

  try {
    const db = getDb();
    const persist = () => saveToDisk(db);
    return await fn(db, persist);
  } finally {
    release();
  }
}

export function createSession(db: LedgerDatabase, userId: string): string {
  const now = Date.now();
  // Prune expired sessions
  db.sessions = db.sessions.filter((s) => new Date(s.expiresAt).getTime() > now);
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions.push({
    token,
    userId,
    expiresAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
  });
  return token;
}

export function findUserByToken(db: LedgerDatabase, token: string): StoredUserRecord | null {
  const now = Date.now();
  const session = db.sessions.find((s) => s.token === token && new Date(s.expiresAt).getTime() > now);
  if (!session) return null;
  return db.users.find((u) => u.id === session.userId) ?? null;
}

export function computeTreasurySummary(db: LedgerDatabase) {
  // Total external cash inflows confirmed by admin (Card or External Crypto Wallet).
  // Internal Lumina Wallet spends re-allocate already-deposited treasury funds, so they are excluded from external cash inflow to prevent double-counting.
  const totalExternalReceivedUSD = roundUSD(
    db.transactions
      .filter(
        (t) =>
          t.status === 'received' &&
          (t.paymentMethod === 'card' || t.paymentMethod === 'crypto_wallet')
      )
      .reduce((sum, t) => sum + t.amountUSD, 0)
  );

  const totalPendingUSD = roundUSD(
    db.transactions
      .filter((t) => t.status === 'pending')
      .reduce((sum, t) => sum + t.amountUSD, 0)
  );

  const totalWithdrawnUSD = roundUSD(
    db.withdrawals.reduce((sum, w) => sum + w.amountUSD, 0)
  );

  const availableTreasuryUSD = roundUSD(Math.max(0, totalExternalReceivedUSD - totalWithdrawnUSD));

  const totalPropertyVolumeUSD = roundUSD(
    db.transactions
      .filter(
        (t) =>
          t.status === 'received' &&
          (t.category === 'property_purchase' || t.category === 'property_rent')
      )
      .reduce((sum, t) => sum + t.amountUSD, 0)
  );

  const totalDepositVolumeUSD = roundUSD(
    db.transactions
      .filter((t) => t.status === 'received' && t.category === 'deposit')
      .reduce((sum, t) => sum + t.amountUSD, 0)
  );

  const totalAdRevenueUSD = roundUSD(
    db.transactions
      .filter((t) => t.status === 'received' && t.category === 'advertising')
      .reduce((sum, t) => sum + t.amountUSD, 0)
  );

  const pendingCount = db.transactions.filter((t) => t.status === 'pending').length;

  return {
    availableTreasuryUSD,
    totalExternalReceivedUSD,
    totalPendingUSD,
    totalWithdrawnUSD,
    totalPropertyVolumeUSD,
    totalDepositVolumeUSD,
    totalAdRevenueUSD,
    pendingCount,
  };
}
