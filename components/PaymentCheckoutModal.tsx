import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Clock,
  RefreshCw,
  Wallet,
  CreditCard,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { AdCampaign, AdTier, CryptoNetwork } from '../types';
import { DEFAULT_WALLET_ADDRESSES } from '../constants';
import { useAuth } from '../context/AuthContext';
import { usePayments } from '../context/PaymentContext';
import { formatCardNumber, formatExpiry, validateAndTokenizeCard } from '../utils/cardValidation';

interface PaymentCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  tier: AdTier;
  campaignData: {
    advertiserName: string;
    email: string;
    title: string;
    description: string;
    bannerImageUrl: string;
    targetLink: string;
    targetCountry?: string;
  };
  onPaymentSuccess: (campaign: AdCampaign) => void;
}

export const PaymentCheckoutModal: React.FC<PaymentCheckoutModalProps> = ({
  isOpen,
  onClose,
  tier,
  campaignData,
  onPaymentSuccess,
}) => {
  const { isAuthenticated, canAccessPayments, openModal } = useAuth();
  const { walletBalanceUSD, submitAdPayment } = usePayments();

  const [paymentTab, setPaymentTab] = useState<'card' | 'wallet'>('card');
  const [walletMode, setWalletMode] = useState<'lumina_wallet' | 'crypto_wallet'>('lumina_wallet');
  const [network, setNetwork] = useState<CryptoNetwork>('TRC20');
  const [txHash, setTxHash] = useState('');
  const [copiedAddress, setCopiedAddress] = useState(false);

  // Card fields (kept strictly in local component state; PAN & CVV are discarded after tokenization)
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdCampaign, setCreatedCampaign] = useState<AdCampaign | null>(null);

  const amountUSD = tier.priceUSDT;
  const currentWalletAddress = DEFAULT_WALLET_ADDRESSES[network];

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setIsSubmitting(false);
      setIsSuccess(false);
      setCreatedCampaign(null);
      setTxHash('');
      setCardNumber('');
      setExpiry('');
      setCvv('');
      setCardholderName(campaignData.advertiserName || '');
    }
  }, [isOpen, campaignData.advertiserName]);

  if (!isOpen || !canAccessPayments) return null;

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(currentWalletAddress);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (paymentTab === 'card') {
      const check = validateAndTokenizeCard({
        cardholderName,
        cardNumber,
        expiry,
        cvv,
      });
      if ('error' in check) {
        setError(check.error);
        return;
      }

      setIsSubmitting(true);
      try {
        const campaign = await submitAdPayment({
          advertiserName: campaignData.advertiserName,
          email: campaignData.email,
          title: campaignData.title,
          description: campaignData.description,
          tier: tier.id,
          targetCountry: campaignData.targetCountry,
          bannerImageUrl: campaignData.bannerImageUrl,
          targetLink: campaignData.targetLink,
          paymentMethod: 'card',
          cardToken: check.token,
        });
        setCardNumber('');
        setCvv('');
        setCreatedCampaign(campaign);
        setIsSuccess(true);
        onPaymentSuccess(campaign);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Card payment could not be submitted.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Wallet branch
    if (walletMode === 'lumina_wallet') {
      if (!isAuthenticated) {
        setError('Please sign in to pay using your Lumina Account Wallet.');
        return;
      }
      if (walletBalanceUSD < amountUSD) {
        setError(`Your Lumina Wallet balance ($${walletBalanceUSD.toLocaleString()}) is below $${amountUSD}. Please deposit funds or pay with Card / Crypto Wallet.`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const campaign = await submitAdPayment({
        advertiserName: campaignData.advertiserName,
        email: campaignData.email,
        title: campaignData.title,
        description: campaignData.description,
        tier: tier.id,
        targetCountry: campaignData.targetCountry,
        bannerImageUrl: campaignData.bannerImageUrl,
        targetLink: campaignData.targetLink,
        paymentMethod: walletMode,
        network: walletMode === 'crypto_wallet' ? network : undefined,
        txHash: walletMode === 'crypto_wallet' ? txHash.trim() : undefined,
      });
      setCreatedCampaign(campaign);
      setIsSuccess(true);
      onPaymentSuccess(campaign);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Wallet payment could not be submitted.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 text-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden relative animate-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              {paymentTab === 'card' ? <CreditCard className="w-5 h-5" /> : <Wallet className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-white">Advertising Checkout</h3>
              <p className="text-xs text-slate-400">Pay securely with Card or Wallet · Admin-verified settlement</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close payment modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Order Summary */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Selected Ad Package
                  </span>
                  <div className="font-bold text-slate-100 text-base">{tier.name}</div>
                  <div className="text-xs text-slate-400">{tier.durationDays} days active reach</div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block mb-0.5">
                    Total Due
                  </span>
                  <div className="text-2xl font-serif font-extrabold text-emerald-400 tabular-nums">
                    ${amountUSD.toLocaleString()}.00
                  </div>
                </div>
              </div>

              {/* Payment Method Tabs: Card vs Wallet */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950 border border-slate-800">
                <button
                  type="button"
                  onClick={() => { setPaymentTab('card'); setError(null); }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-bold transition-all min-h-[44px] ${
                    paymentTab === 'card'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Card Payment</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setPaymentTab('wallet'); setError(null); }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-bold transition-all min-h-[44px] ${
                    paymentTab === 'wallet'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Wallet className="w-4 h-4" />
                  <span>Wallet Payment</span>
                </button>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {paymentTab === 'card' ? (
                <div className="space-y-4 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="cc-name"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
                      placeholder="Full name on card"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Card Number
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      autoComplete="cc-number"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4532 •••• •••• ••••"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-mono text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none tabular-nums"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        autoComplete="cc-exp"
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                        placeholder="08/28"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-mono text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        Security Code (CVV)
                      </label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        autoComplete="cc-csc"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="•••"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-mono text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
                    <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Tokenized card submission. Full card numbers & CVV are never stored.</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Wallet Type Selector */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => { setWalletMode('lumina_wallet'); setError(null); }}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        walletMode === 'lumina_wallet'
                          ? 'bg-emerald-500/15 border-emerald-500 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">Lumina Account Wallet</div>
                      <div className="text-[11px] text-emerald-400 font-mono tabular-nums mt-0.5">
                        {isAuthenticated ? `Bal: $${walletBalanceUSD.toLocaleString()}` : 'Sign in required'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setWalletMode('crypto_wallet'); setError(null); }}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        walletMode === 'crypto_wallet'
                          ? 'bg-emerald-500/15 border-emerald-500 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">External Crypto Wallet</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        USDT / USDC Multi-Chain
                      </div>
                    </button>
                  </div>

                  {walletMode === 'lumina_wallet' ? (
                    <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                      {!isAuthenticated ? (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="text-xs text-slate-300">
                            Sign in to pay directly from your deposited Lumina Wallet balance.
                          </div>
                          <button
                            type="button"
                            onClick={openModal}
                            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shrink-0"
                          >
                            Sign In
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs text-slate-400">Available Wallet Balance</div>
                            <div className="text-xl font-bold text-white font-mono tabular-nums">
                              ${walletBalanceUSD.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                          </div>
                          <div className="text-right text-xs">
                            {walletBalanceUSD >= amountUSD ? (
                              <span className="text-emerald-400 font-bold">Sufficient balance</span>
                            ) : (
                              <span className="text-amber-400 font-bold">
                                Need ${(amountUSD - walletBalanceUSD).toLocaleString()} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Transfer Network
                        </label>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                          {(['TRC20', 'ERC20', 'BEP20', 'POLYGON', 'ARBITRUM', 'SOLANA'] as CryptoNetwork[]).map((net) => (
                            <button
                              key={net}
                              type="button"
                              onClick={() => setNetwork(net)}
                              className={`px-2 py-2 rounded-lg text-xs font-bold border transition-all ${
                                network === net
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                                  : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                              }`}
                            >
                              {net}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                          <span>Admin Treasury Receiving Address ({network})</span>
                          <span className="text-emerald-400 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Verified
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-between gap-2">
                          <code className="text-xs font-mono text-emerald-300 break-all select-all">
                            {currentWalletAddress}
                          </code>
                          <button
                            type="button"
                            onClick={handleCopyAddress}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0"
                            title="Copy wallet address"
                          >
                            {copiedAddress ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                          Transaction Hash / Reference (Optional)
                        </label>
                        <input
                          type="text"
                          value={txHash}
                          onChange={(e) => setTxHash(e.target.value)}
                          placeholder="0x..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-mono text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-all disabled:opacity-50 min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all disabled:opacity-50 min-h-[44px]"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Pay ${amountUSD.toLocaleString()}.00
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-4 space-y-5 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h3 className="text-2xl font-serif font-bold text-white">Advertising Payment Submitted</h3>
                <p className="text-slate-300 text-sm mt-1.5 max-w-md mx-auto">
                  Your payment of <strong className="text-emerald-400 tabular-nums">${amountUSD.toLocaleString()}.00</strong> via{' '}
                  <strong>
                    {createdCampaign?.paymentMethod === 'card'
                      ? `${createdCampaign.cardBrand} •••• ${createdCampaign.cardLast4}`
                      : createdCampaign?.paymentMethod === 'lumina_wallet'
                      ? 'Lumina Account Wallet'
                      : `Crypto Wallet (${createdCampaign?.network})`}
                  </strong>{' '}
                  has been routed to the Admin Treasury Desk for receipt & campaign activation.
                </p>
                <div className="inline-flex items-center gap-2 mt-3 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
                  <Clock className="w-3.5 h-3.5" /> Pending Admin Receipt & Activation
                </div>
              </div>

              {createdCampaign && (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-left text-xs space-y-2 font-mono">
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Campaign ID:</span>
                    <span className="text-emerald-400 font-bold">{createdCampaign.id}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Advertiser:</span>
                    <span className="text-slate-200">{createdCampaign.advertiserName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Reference:</span>
                    <span className="text-slate-300 truncate max-w-[220px]">{createdCampaign.txHash}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-8 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-all min-h-[44px]"
              >
                Done & Continue
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
