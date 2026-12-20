import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  Wallet,
  CreditCard,
  Building2,
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  XCircle,
  Lock,
  Copy,
  Check,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Receipt,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProperties } from '../context/PropertyContext';
import { usePayments } from '../context/PaymentContext';
import { CryptoNetwork, PaymentMethod, Property, PropertyPaymentPlan } from '../types';
import { formatCardNumber, formatExpiry, validateAndTokenizeCard } from '../utils/cardValidation';

const PRESET_DEPOSITS = [500, 2500, 10000, 25000];
const NETWORKS: CryptoNetwork[] = ['TRC20', 'ERC20', 'BEP20', 'POLYGON', 'ARBITRUM', 'SOLANA'];

const PaymentsHub: React.FC = () => {
  const { user, isAuthenticated, canAccessPayments, openModal, refreshUser } = useAuth();
  const { properties } = useProperties();
  const {
    walletBalanceUSD,
    pendingDepositsUSD,
    totalPropertyPaidUSD,
    transactions,
    officialDepositWallet,
    isLoadingWallet,
    refreshWallet,
    submitDeposit,
    submitPropertyPayment,
  } = usePayments();

  const location = useLocation();
  const [searchParams] = useSearchParams();

  const incomingProperty = (location.state as { property?: Property; mode?: 'property' | 'deposit' } | null)?.property;
  const queryPropId = searchParams.get('propertyId');

  const initialProperty = useMemo(() => {
    if (incomingProperty) return incomingProperty;
    if (queryPropId) return properties.find((p) => p.id === queryPropId) || properties[0];
    return properties[0];
  }, [incomingProperty, queryPropId, properties]);

  const [activeTab, setActiveTab] = useState<'deposit' | 'property' | 'ledger'>(
    incomingProperty || queryPropId ? 'property' : 'deposit'
  );

  // Deposit Form State
  const [depositAmount, setDepositAmount] = useState<string>('5000');
  const [depositMethod, setDepositMethod] = useState<'card' | 'crypto_wallet'>('card');
  const [depositNetwork, setDepositNetwork] = useState<CryptoNetwork>('TRC20');
  const [depositTxHash, setDepositTxHash] = useState('');

  // Property Payment Form State
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(initialProperty?.id || '');
  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) || initialProperty,
    [properties, selectedPropertyId, initialProperty]
  );

  const [paymentPlan, setPaymentPlan] = useState<PropertyPaymentPlan>(
    selectedProperty?.listingType === 'rent' ? 'monthly_rent_plus_deposit' : 'earnest_deposit'
  );
  const [propertyPayMethod, setPropertyPayMethod] = useState<PaymentMethod>('card');
  const [propertyNetwork, setPropertyNetwork] = useState<CryptoNetwork>('TRC20');
  const [propertyTxHash, setPropertyTxHash] = useState('');

  // Shared Card Inputs (tokenized on submit; never persisted or transmitted raw)
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const [copiedWallet, setCopiedWallet] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (initialProperty && !selectedPropertyId) {
      setSelectedPropertyId(initialProperty.id);
    }
  }, [initialProperty, selectedPropertyId]);

  useEffect(() => {
    if (incomingProperty || queryPropId) {
      setActiveTab('property');
      if (incomingProperty) {
        setSelectedPropertyId(incomingProperty.id);
        setPaymentPlan(incomingProperty.listingType === 'rent' ? 'monthly_rent_plus_deposit' : 'earnest_deposit');
      } else if (queryPropId) {
        const found = properties.find((p) => p.id === queryPropId);
        if (found) {
          setSelectedPropertyId(found.id);
          setPaymentPlan(found.listingType === 'rent' ? 'monthly_rent_plus_deposit' : 'earnest_deposit');
        }
      }
    }
  }, [incomingProperty, queryPropId, properties]);

  useEffect(() => {
    if (selectedProperty) {
      setPaymentPlan((prev) => {
        if (selectedProperty.listingType === 'rent') {
          return prev === 'monthly_rent_plus_deposit' || prev === 'full_purchase'
            ? prev
            : 'monthly_rent_plus_deposit';
        }
        return prev === 'earnest_deposit' || prev === 'full_purchase' ? prev : 'earnest_deposit';
      });
    }
  }, [selectedProperty?.id, selectedProperty?.listingType]);

  useEffect(() => {
    if (user?.name && !cardholderName) {
      setCardholderName(user.name);
    }
  }, [user?.name, cardholderName]);

  const computedPropertyAmount = useMemo(() => {
    if (!selectedProperty) return 0;
    if (selectedProperty.listingType === 'rent') {
      return paymentPlan === 'monthly_rent_plus_deposit'
        ? selectedProperty.price * 2
        : selectedProperty.price;
    }
    return paymentPlan === 'earnest_deposit'
      ? Math.round(selectedProperty.price * 0.1)
      : selectedProperty.price;
  }, [selectedProperty, paymentPlan]);

  const handleCopyWallet = () => {
    navigator.clipboard.writeText(officialDepositWallet);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 2000);
  };

  const resetCardSensitiveFields = () => {
    setCardNumber('');
    setExpiry('');
    setCvv('');
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const amount = Number(depositAmount);
    if (!Number.isFinite(amount) || amount < 10) {
      setFeedback({ type: 'error', message: 'Minimum deposit amount is $10.00 USD.' });
      return;
    }

    let cardToken;
    if (depositMethod === 'card') {
      const check = validateAndTokenizeCard({ cardholderName, cardNumber, expiry, cvv });
      if ('error' in check) {
        setFeedback({ type: 'error', message: check.error });
        return;
      }
      cardToken = check.token;
    }

    setIsSubmitting(true);
    try {
      await submitDeposit({
        amountUSD: amount,
        paymentMethod: depositMethod,
        cardToken,
        network: depositMethod === 'crypto_wallet' ? depositNetwork : undefined,
        txHash: depositMethod === 'crypto_wallet' ? depositTxHash.trim() : undefined,
      });
      resetCardSensitiveFields();
      setDepositTxHash('');
      setFeedback({
        type: 'success',
        message: `Deposit of $${amount.toLocaleString()} submitted. Funds become available in your wallet once the Administrator receives and confirms payment.`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to submit deposit.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePropertyPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!selectedProperty) {
      setFeedback({ type: 'error', message: 'Please select a property first.' });
      return;
    }
    if (computedPropertyAmount <= 0) {
      setFeedback({ type: 'error', message: 'Invalid payment amount.' });
      return;
    }

    let cardToken;
    if (propertyPayMethod === 'card') {
      const check = validateAndTokenizeCard({ cardholderName, cardNumber, expiry, cvv });
      if ('error' in check) {
        setFeedback({ type: 'error', message: check.error });
        return;
      }
      cardToken = check.token;
    }

    setIsSubmitting(true);
    try {
      await submitPropertyPayment({
        propertyId: selectedProperty.id,
        propertyTitle: selectedProperty.title,
        propertyLocation: selectedProperty.location,
        listingType: selectedProperty.listingType,
        paymentPlan,
        amountUSD: computedPropertyAmount,
        paymentMethod: propertyPayMethod,
        cardToken,
        network: propertyPayMethod === 'crypto_wallet' ? propertyNetwork : undefined,
        txHash: propertyPayMethod === 'crypto_wallet' ? propertyTxHash.trim() : undefined,
      });
      resetCardSensitiveFields();
      setPropertyTxHash('');
      setFeedback({
        type: 'success',
        message: `Payment of $${computedPropertyAmount.toLocaleString()} for "${selectedProperty.title}" submitted for Admin receipt and settlement.`,
      });
      setActiveTab('ledger');
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to process property payment.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatMoney = (value: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  if (!isAuthenticated) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-slate-900">Account Sign-In Required</h1>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Sign in to check your account status. Payment and deposit options become visible once enabled by the Administrator.
            </p>
          </div>
          <button
            type="button"
            onClick={openModal}
            className="w-full py-3 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm transition-colors min-h-[44px]"
          >
            Sign In or Create Account
          </button>
        </div>
      </div>
    );
  }

  if (!canAccessPayments) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-slate-900">Payment &amp; Deposit Access Pending</h1>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Your account (<strong>{user?.email}</strong>) is registered, and deposit and property payment options are hidden until the Administrator enables payment access for you.
            </p>
          </div>
          <button
            type="button"
            onClick={() => refreshUser()}
            className="inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors min-h-[44px]"
          >
            <RefreshCw className="w-4 h-4" />
            Check Access Status
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-slate-900">Wallet & Property Payments</h1>
            <p className="text-sm text-slate-500 mt-1">
              Deposit funds via Card or Wallet and settle apartment or estate purchases and rentals. All settlements are received exclusively by the Administrator.
            </p>
          </div>
          <button
            type="button"
            onClick={refreshWallet}
            disabled={isLoadingWallet}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium self-start min-h-[44px]"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingWallet ? 'animate-spin' : ''}`} />
            Refresh Balance
          </button>
        </div>

        {/* Balance KPI Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
              <span>Confirmed Wallet Balance</span>
              <Wallet className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-3 text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatMoney(walletBalanceUSD)}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">Available for instant property purchase or rent settlement</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
              <span>Pending Admin Receipt</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-3 text-3xl font-bold text-amber-600 font-mono tabular-nums">
              {formatMoney(pendingDepositsUSD)}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">Deposits awaiting Administrator confirmation</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
              <span>Settled Property Volume</span>
              <Home className="w-4 h-4 text-primary-600" />
            </div>
            <div className="mt-3 text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatMoney(totalPropertyPaidUSD)}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">Confirmed apartment & estate payments</p>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <span className="flex-1">{feedback.message}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => { setActiveTab('deposit'); setFeedback(null); }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[44px] ${
              activeTab === 'deposit'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" />
            Deposit Funds
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('property'); setFeedback(null); }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[44px] ${
              activeTab === 'property'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Pay for Property (Buy / Rent)
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('ledger'); setFeedback(null); }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[44px] ${
              activeTab === 'ledger'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Receipt className="w-4 h-4" />
            Transactions ({transactions.length})
          </button>
        </div>

        {/* TAB 1: MAKE A DEPOSIT */}
        {activeTab === 'deposit' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleDepositSubmit}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="text-xl font-serif font-bold text-slate-900">Deposit Funds to Wallet</h2>
                <p className="text-sm text-slate-500 mt-1">
                  Add funds by Card or Crypto Wallet. Once the Administrator confirms receipt, your wallet balance is credited for property payments.
                </p>
              </div>

              {/* Amount Presets & Input */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Deposit Amount (USD)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PRESET_DEPOSITS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDepositAmount(String(preset))}
                      className={`py-2.5 px-3 rounded-xl text-sm font-bold border font-mono tabular-nums transition-colors ${
                        Number(depositAmount) === preset
                          ? 'bg-primary-50 border-primary-600 text-primary-700'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      ${preset.toLocaleString()}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    min={10}
                    step="0.01"
                    required
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-base font-mono font-bold text-slate-900 focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none tabular-nums"
                  />
                </div>
              </div>

              {/* Method Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Deposit Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDepositMethod('card')}
                    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-semibold min-h-[44px] ${
                      depositMethod === 'card'
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    Card Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepositMethod('crypto_wallet')}
                    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-semibold min-h-[44px] ${
                      depositMethod === 'crypto_wallet'
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Wallet className="w-4 h-4" />
                    Crypto Wallet
                  </button>
                </div>
              </div>

              {depositMethod === 'card' ? (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      required
                      autoComplete="cc-name"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
                      placeholder="Full name on card"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Card Number</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      autoComplete="cc-number"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4532 •••• •••• ••••"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        autoComplete="cc-exp"
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                        placeholder="08/28"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">CVV</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        autoComplete="cc-csc"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="•••"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none tabular-nums"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    Tokenized submission — full card numbers and CVV are never stored.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Select Network</label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {NETWORKS.map((net) => (
                        <button
                          key={net}
                          type="button"
                          onClick={() => setDepositNetwork(net)}
                          className={`py-2 px-2 rounded-lg text-xs font-bold border ${
                            depositNetwork === net
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          {net}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Official Admin Receiving Wallet ({depositNetwork})
                    </label>
                    <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs">
                      <span className="break-all select-all">{officialDepositWallet}</span>
                      <button
                        type="button"
                        onClick={handleCopyWallet}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white shrink-0"
                        title="Copy receiving wallet"
                      >
                        {copiedWallet ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Transaction Hash (Optional)
                    </label>
                    <input
                      type="text"
                      value={depositTxHash}
                      onChange={(e) => setDepositTxHash(e.target.value)}
                      placeholder="0x..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 min-h-[48px]"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Submitting Deposit...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Submit Deposit of {formatMoney(Number(depositAmount) || 0)}
                  </>
                )}
              </button>
            </form>

            {/* Right Info Rail */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="font-serif text-lg font-bold text-slate-900">How Deposits & Receipts Work</h3>
              <ol className="space-y-3 text-sm text-slate-600 list-decimal pl-5">
                <li>Submit your deposit using Card or Crypto Wallet.</li>
                <li>Your transfer enters the <strong>Admin Treasury Queue</strong> for verification.</li>
                <li>Only the <strong>Administrator</strong> can receive incoming funds and confirm receipt.</li>
                <li>Once received by Admin, your confirmed wallet balance updates immediately so you can pay for apartments and estates.</li>
              </ol>
            </div>
          </div>
        )}

        {/* TAB 2: PAY FOR PROPERTY (PURCHASE OR RENTAL) */}
        {activeTab === 'property' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handlePropertyPaymentSubmit}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="text-xl font-serif font-bold text-slate-900">
                  Pay for Apartment or Estate (Purchase / Rental)
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Select any residence to submit a purchase escrow, full purchase, or move-in rental payment.
                </p>
              </div>

              {/* Property Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Select Property
                </label>
                <select
                  value={selectedProperty?.id || ''}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.listingType === 'buy' ? 'For Sale' : 'For Rent'}] {p.title} — {p.location} ($
                      {p.price.toLocaleString()}
                      {p.listingType === 'rent' ? '/mo' : ''})
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Plan */}
              {selectedProperty && (
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Settlement Option
                  </label>
                  {selectedProperty.listingType === 'buy' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentPlan('earnest_deposit')}
                        className={`p-3.5 rounded-xl border text-left transition-colors ${
                          paymentPlan === 'earnest_deposit'
                            ? 'bg-primary-50 border-primary-600 text-slate-900'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <div className="text-xs font-bold uppercase text-primary-700">10% Escrow Deposit</div>
                        <div className="text-lg font-bold font-mono tabular-nums mt-0.5">
                          {formatMoney(Math.round(selectedProperty.price * 0.1))}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentPlan('full_purchase')}
                        className={`p-3.5 rounded-xl border text-left transition-colors ${
                          paymentPlan === 'full_purchase'
                            ? 'bg-primary-50 border-primary-600 text-slate-900'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <div className="text-xs font-bold uppercase text-primary-700">Full Purchase Price</div>
                        <div className="text-lg font-bold font-mono tabular-nums mt-0.5">
                          {formatMoney(selectedProperty.price)}
                        </div>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentPlan('monthly_rent_plus_deposit')}
                        className={`p-3.5 rounded-xl border text-left transition-colors ${
                          paymentPlan === 'monthly_rent_plus_deposit'
                            ? 'bg-primary-50 border-primary-600 text-slate-900'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <div className="text-xs font-bold uppercase text-primary-700">Move-In (1st Mo + Deposit)</div>
                        <div className="text-lg font-bold font-mono tabular-nums mt-0.5">
                          {formatMoney(selectedProperty.price * 2)}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentPlan('full_purchase')}
                        className={`p-3.5 rounded-xl border text-left transition-colors ${
                          paymentPlan === 'full_purchase'
                            ? 'bg-primary-50 border-primary-600 text-slate-900'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <div className="text-xs font-bold uppercase text-primary-700">First Month Rent Only</div>
                        <div className="text-lg font-bold font-mono tabular-nums mt-0.5">
                          {formatMoney(selectedProperty.price)}
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Payment Method: Lumina Wallet, Card, Crypto Wallet */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Pay With
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPropertyPayMethod('lumina_wallet')}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      propertyPayMethod === 'lumina_wallet'
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5" /> Lumina Wallet
                    </div>
                    <div className={`text-[11px] font-mono tabular-nums mt-1 ${propertyPayMethod === 'lumina_wallet' ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {formatMoney(walletBalanceUSD)}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPropertyPayMethod('card')}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      propertyPayMethod === 'card'
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" /> Card Payment
                    </div>
                    <div className={`text-[11px] mt-1 ${propertyPayMethod === 'card' ? 'text-slate-300' : 'text-slate-500'}`}>
                      Visa / MC / Amex
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPropertyPayMethod('crypto_wallet')}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      propertyPayMethod === 'crypto_wallet'
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5" /> Crypto Wallet
                    </div>
                    <div className={`text-[11px] mt-1 ${propertyPayMethod === 'crypto_wallet' ? 'text-slate-300' : 'text-slate-500'}`}>
                      Multi-Chain USDT
                    </div>
                  </button>
                </div>
              </div>

              {propertyPayMethod === 'lumina_wallet' && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-sm">
                  <div>
                    <div className="text-xs text-slate-500">Confirmed Lumina Wallet Balance</div>
                    <div className="font-bold font-mono tabular-nums text-slate-900">
                      {formatMoney(walletBalanceUSD)}
                    </div>
                  </div>
                  {walletBalanceUSD < computedPropertyAmount ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab('deposit')}
                      className="text-xs font-bold text-primary-600 hover:underline"
                    >
                      Deposit more funds &rarr;
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-emerald-600">Ready to settle</span>
                  )}
                </div>
              )}

              {propertyPayMethod === 'card' && (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      required
                      autoComplete="cc-name"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
                      placeholder="Full name on card"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Card Number</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      autoComplete="cc-number"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4532 •••• •••• ••••"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        autoComplete="cc-exp"
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                        placeholder="08/28"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">CVV</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        autoComplete="cc-csc"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="•••"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              )}

              {propertyPayMethod === 'crypto_wallet' && (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {NETWORKS.map((net) => (
                      <button
                        key={net}
                        type="button"
                        onClick={() => setPropertyNetwork(net)}
                        className={`py-2 px-2 rounded-lg text-xs font-bold border ${
                          propertyNetwork === net
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {net}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs">
                    <span className="break-all select-all">{officialDepositWallet}</span>
                    <button
                      type="button"
                      onClick={handleCopyWallet}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white shrink-0"
                    >
                      {copiedWallet ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={propertyTxHash}
                    onChange={(e) => setPropertyTxHash(e.target.value)}
                    placeholder="Optional Tx Hash (0x...)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || (propertyPayMethod === 'lumina_wallet' && walletBalanceUSD < computedPropertyAmount)}
                className="w-full py-3.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 min-h-[48px]"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Processing Settlement...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Pay {formatMoney(computedPropertyAmount)} for Property
                  </>
                )}
              </button>
            </form>

            {/* Selected Property Summary Card */}
            {selectedProperty && (
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <img
                  src={selectedProperty.imageUrl}
                  alt={selectedProperty.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-52 object-cover"
                />
                <div className="p-6 space-y-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
                      {selectedProperty.listingType === 'buy' ? 'Property Purchase' : 'Property Rental'} &middot; {selectedProperty.type}
                    </span>
                    <h3 className="text-xl font-serif font-bold text-slate-900 mt-1">{selectedProperty.title}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">{selectedProperty.address}, {selectedProperty.location}</p>
                  </div>

                  <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Listed Rate</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatMoney(selectedProperty.price)}{selectedProperty.listingType === 'rent' ? '/mo' : ''}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Settlement Plan</span>
                      <span className="font-medium text-slate-800">
                        {paymentPlan === 'earnest_deposit'
                          ? '10% Purchase Escrow'
                          : paymentPlan === 'monthly_rent_plus_deposit'
                          ? '1st Month + Security Deposit'
                          : selectedProperty.listingType === 'rent'
                          ? '1st Month Rent'
                          : 'Full Purchase'}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-100 text-base font-bold">
                      <span className="text-slate-900">Amount Due</span>
                      <span className="font-mono text-primary-700 tabular-nums">{formatMoney(computedPropertyAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: USER TRANSACTION LEDGER */}
        {activeTab === 'ledger' && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Your Deposit & Payment Ledger</h2>
                <p className="text-xs text-slate-500">All payments await Administrator confirmation before settlement.</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Type & Reference</th>
                    <th className="px-6 py-3.5">Method</th>
                    <th className="px-6 py-3.5 text-right">Amount</th>
                    <th className="px-6 py-3.5">Admin Receipt Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        No deposits or property payments submitted yet.
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900">{tx.title}</div>
                          <div className="text-xs text-slate-500">{tx.description}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-medium text-slate-700">
                          {tx.paymentMethod === 'card'
                            ? `${tx.cardBrand || 'Card'} •••• ${tx.cardLast4 || ''}`
                            : tx.paymentMethod === 'lumina_wallet'
                            ? 'Lumina Wallet'
                            : `Crypto (${tx.network || 'TRC20'})`}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right font-mono font-bold text-slate-900 tabular-nums">
                          {formatMoney(tx.amountUSD)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {tx.status === 'pending' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
                              <Clock className="w-3.5 h-3.5" /> Pending Admin Receipt
                            </span>
                          )}
                          {tx.status === 'received' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Received by Admin
                            </span>
                          )}
                          {tx.status === 'declined' && (
                            <div>
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700">
                                <XCircle className="w-3.5 h-3.5" /> Declined
                              </span>
                              {tx.declineReason && (
                                <p className="text-[11px] text-rose-600 mt-0.5 max-w-xs truncate" title={tx.declineReason}>
                                  {tx.declineReason}
                                </p>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentsHub;
