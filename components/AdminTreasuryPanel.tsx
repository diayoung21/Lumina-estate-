import React, { useEffect, useState } from 'react';
import {
  Wallet,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  XCircle,
  Landmark,
  ShieldCheck,
  RefreshCw,
  CheckCheck,
  X,
  AlertCircle,
  Settings,
} from 'lucide-react';
import { usePayments } from '../context/PaymentContext';
import { CryptoNetwork, PaymentTransaction } from '../types';

const NETWORKS: CryptoNetwork[] = ['TRC20', 'ERC20', 'BEP20', 'POLYGON', 'ARBITRUM', 'SOLANA'];

interface AdminTreasuryPanelProps {
  searchTerm: string;
  onNotify: (text: string, type: 'success' | 'error' | 'info') => void;
}

export const AdminTreasuryPanel: React.FC<AdminTreasuryPanelProps> = ({ searchTerm, onNotify }) => {
  const {
    adminSummary,
    adminTransactions,
    adminWithdrawals,
    adminAccount,
    isLoadingTreasury,
    refreshAdminTreasury,
    receiveTransaction,
    declineTransaction,
    withdrawToAdminAccount,
    updateAdminAccount,
  } = usePayments();

  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'pending' | 'deposit' | 'property' | 'advertising'
  >('all');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawDestType, setWithdrawDestType] = useState<'bank_account' | 'crypto_wallet'>('bank_account');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const [isEditingAccount, setIsEditingAccount] = useState(false);
  const [acctForm, setAcctForm] = useState({
    accountHolderName: '',
    bankName: '',
    routingOrSwift: '',
    accountMask: '',
    cryptoWallet: '',
    cryptoNetwork: 'TRC20' as CryptoNetwork,
  });

  const [declineTx, setDeclineTx] = useState<PaymentTransaction | null>(null);
  const [declineReason, setDeclineReason] = useState('Unable to confirm settlement funds');
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (adminAccount) {
      setAcctForm({
        accountHolderName: adminAccount.accountHolderName,
        bankName: adminAccount.bankName,
        routingOrSwift: adminAccount.routingOrSwift,
        accountMask: adminAccount.accountMask,
        cryptoWallet: adminAccount.cryptoWallet,
        cryptoNetwork: adminAccount.cryptoNetwork,
      });
    }
  }, [adminAccount]);

  const formatMoney = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val || 0);

  const filteredTransactions = adminTransactions.filter((tx) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      tx.title.toLowerCase().includes(q) ||
      tx.userName.toLowerCase().includes(q) ||
      tx.userEmail.toLowerCase().includes(q) ||
      (tx.propertyTitle && tx.propertyTitle.toLowerCase().includes(q));
    if (!matchesSearch) return false;

    if (categoryFilter === 'pending') return tx.status === 'pending';
    if (categoryFilter === 'deposit') return tx.category === 'deposit';
    if (categoryFilter === 'property') {
      return tx.category === 'property_purchase' || tx.category === 'property_rent';
    }
    if (categoryFilter === 'advertising') return tx.category === 'advertising';
    return true;
  });

  const handleReceive = async (tx: PaymentTransaction) => {
    setProcessingId(tx.id);
    try {
      await receiveTransaction(tx.id);
      onNotify(`Received ${formatMoney(tx.amountUSD)} from ${tx.userName}.`, 'success');
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : 'Failed to receive payment.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmDecline = async () => {
    if (!declineTx) return;
    setProcessingId(declineTx.id);
    try {
      await declineTransaction(declineTx.id, declineReason);
      onNotify(`Declined payment "${declineTx.title}".`, 'info');
      setDeclineTx(null);
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : 'Failed to decline payment.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(withdrawAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      onNotify('Enter a valid withdrawal amount greater than $0.', 'error');
      return;
    }
    setIsWithdrawing(true);
    try {
      const wd = await withdrawToAdminAccount(amt, withdrawDestType);
      setWithdrawAmount('');
      onNotify(
        `Withdrew ${formatMoney(wd.amountUSD)} to Admin Account (${wd.destinationLabel}). Ref: ${wd.referenceCode}`,
        'success'
      );
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : 'Withdrawal failed.', 'error');
    } finally {
      setIsWithdrawing(false);
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateAdminAccount(acctForm);
      setIsEditingAccount(false);
      onNotify('Admin destination account updated.', 'success');
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : 'Failed to update admin account.', 'error');
    }
  };

  const available = adminSummary?.availableTreasuryUSD ?? 0;

  return (
    <div className="space-y-6 p-6">
      {/* Treasury Balance & Withdrawal Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Summary KPIs */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl bg-slate-900 text-white border border-slate-800">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-400 font-semibold">
              <span>Available to Withdraw (Admin Only)</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-emerald-400">
              {formatMoney(available)}
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Received external inflows minus admin withdrawals
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 font-semibold">
              <span>Pending Admin Receipt</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-amber-600">
              {formatMoney(adminSummary?.totalPendingUSD ?? 0)}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {adminSummary?.pendingCount ?? 0} incoming payment requests
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200">
            <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
              Total External Received
            </div>
            <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
              {formatMoney(adminSummary?.totalExternalReceivedUSD ?? 0)}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Deposits: {formatMoney(adminSummary?.totalDepositVolumeUSD ?? 0)} &middot; Props:{' '}
              {formatMoney(adminSummary?.totalPropertyVolumeUSD ?? 0)}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200">
            <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
              Withdrawn to Admin Account
            </div>
            <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
              {formatMoney(adminSummary?.totalWithdrawnUSD ?? 0)}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {adminWithdrawals.length} completed admin settlements
            </p>
          </div>
        </div>

        {/* Withdraw to Admin Account Box */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Landmark className="w-4 h-4 text-primary-600" />
                Withdraw to Admin Account
              </h3>
              <p className="text-xs text-slate-500">Restricted exclusively to Administrator</p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingAccount(!isEditingAccount)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
            >
              <Settings className="w-3.5 h-3.5" />
              {isEditingAccount ? 'Cancel' : 'Edit Account'}
            </button>
          </div>

          {isEditingAccount ? (
            <form onSubmit={handleSaveAccount} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={acctForm.accountHolderName}
                  onChange={(e) => setAcctForm({ ...acctForm, accountHolderName: e.target.value })}
                  placeholder="Account Holder"
                  className="px-3 py-2 rounded-lg bg-white border border-slate-200"
                />
                <input
                  type="text"
                  required
                  value={acctForm.bankName}
                  onChange={(e) => setAcctForm({ ...acctForm, bankName: e.target.value })}
                  placeholder="Bank Name"
                  className="px-3 py-2 rounded-lg bg-white border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={acctForm.routingOrSwift}
                  onChange={(e) => setAcctForm({ ...acctForm, routingOrSwift: e.target.value })}
                  placeholder="SWIFT / Routing"
                  className="px-3 py-2 rounded-lg bg-white border border-slate-200 font-mono"
                />
                <input
                  type="text"
                  required
                  value={acctForm.accountMask}
                  onChange={(e) => setAcctForm({ ...acctForm, accountMask: e.target.value })}
                  placeholder="Account Mask (****4829)"
                  className="px-3 py-2 rounded-lg bg-white border border-slate-200 font-mono"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={acctForm.cryptoNetwork}
                  onChange={(e) =>
                    setAcctForm({ ...acctForm, cryptoNetwork: e.target.value as CryptoNetwork })
                  }
                  className="px-2 py-2 rounded-lg bg-white border border-slate-200 font-semibold"
                >
                  {NETWORKS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={acctForm.cryptoWallet}
                  onChange={(e) => setAcctForm({ ...acctForm, cryptoWallet: e.target.value })}
                  placeholder="Admin Wallet Address"
                  className="col-span-2 px-3 py-2 rounded-lg bg-white border border-slate-200 font-mono"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-slate-900 text-white font-bold"
              >
                Save Admin Settlement Account
              </button>
            </form>
          ) : (
            <form onSubmit={handleWithdraw} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWithdrawDestType('bank_account')}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                    withdrawDestType === 'bank_account'
                      ? 'bg-white border-slate-900 text-slate-900 font-bold'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  <div>Admin Bank Account</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate">
                    {adminAccount?.bankName} ({adminAccount?.accountMask})
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setWithdrawDestType('crypto_wallet')}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                    withdrawDestType === 'crypto_wallet'
                      ? 'bg-white border-slate-900 text-slate-900 font-bold'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  <div>Admin Crypto Wallet</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate">
                    {adminAccount?.cryptoNetwork}: {adminAccount?.cryptoWallet.slice(0, 10)}...
                  </div>
                </button>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                    $
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={available > 0 ? available : undefined}
                    step="0.01"
                    required
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="Amount USD"
                    className="w-full pl-7 pr-14 py-2.5 rounded-lg bg-white border border-slate-200 text-sm font-mono font-bold text-slate-900 outline-none focus:ring-2 focus:ring-primary-500 tabular-nums"
                  />
                  {available > 0 && (
                    <button
                      type="button"
                      onClick={() => setWithdrawAmount(String(available))}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-primary-600 hover:underline px-1.5 py-0.5"
                    >
                      MAX
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isWithdrawing || available <= 0}
                  className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 disabled:opacity-50 shrink-0 min-h-[42px]"
                >
                  {isWithdrawing ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  )}
                  Withdraw
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${adminTransactions.length})` },
              {
                id: 'pending',
                label: `Pending Receipt (${adminTransactions.filter((t) => t.status === 'pending').length})`,
              },
              {
                id: 'deposit',
                label: `Deposits (${adminTransactions.filter((t) => t.category === 'deposit').length})`,
              },
              {
                id: 'property',
                label: `Buy / Rent (${
                  adminTransactions.filter(
                    (t) => t.category === 'property_purchase' || t.category === 'property_rent'
                  ).length
                })`,
              },
              {
                id: 'advertising',
                label: `Advertising (${adminTransactions.filter((t) => t.category === 'advertising').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                categoryFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={refreshAdminTreasury}
          disabled={isLoadingTreasury}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTreasury ? 'animate-spin' : ''}`} />
          Sync Ledger
        </button>
      </div>

      {/* Incoming Payments Table (Admin Receive / Decline) */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
            <tr>
              <th className="px-5 py-3.5">Date & Category</th>
              <th className="px-5 py-3.5">Payer</th>
              <th className="px-5 py-3.5">Description</th>
              <th className="px-5 py-3.5">Method</th>
              <th className="px-5 py-3.5 text-right">Amount</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Admin Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                  No incoming payments match this filter.
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="text-xs font-bold uppercase text-slate-700">
                      {tx.category.replace('_', ' ')}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {new Date(tx.createdAt).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-900">{tx.userName}</div>
                    <div className="text-xs text-slate-500">{tx.userEmail}</div>
                  </td>
                  <td className="px-5 py-4 max-w-xs">
                    <div className="font-medium text-slate-900 truncate">{tx.title}</div>
                    <div className="text-xs text-slate-500 truncate">{tx.description}</div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-xs font-medium text-slate-700">
                    {tx.paymentMethod === 'card'
                      ? `${tx.cardBrand || 'Card'} •••• ${tx.cardLast4 || ''}`
                      : tx.paymentMethod === 'lumina_wallet'
                      ? 'Lumina Wallet'
                      : `Wallet (${tx.network || 'TRC20'})`}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-right font-mono font-bold text-slate-900 tabular-nums">
                    {formatMoney(tx.amountUSD)}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {tx.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                        <Clock className="w-3.5 h-3.5" /> Pending
                      </span>
                    )}
                    {tx.status === 'received' && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Received
                      </span>
                    )}
                    {tx.status === 'declined' && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                        <XCircle className="w-3.5 h-3.5" /> Declined
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-right">
                    {tx.status === 'pending' ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={processingId === tx.id}
                          onClick={() => handleReceive(tx)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Receive
                        </button>
                        <button
                          type="button"
                          disabled={processingId === tx.id}
                          onClick={() => {
                            setDeclineTx(tx);
                            setDeclineReason('Unable to confirm settlement funds');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" />
                          Decline
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">
                        {tx.reviewedBy ? `By ${tx.reviewedBy}` : 'Settled'}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Admin Withdrawals History */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Admin Withdrawal Ledger</h3>
          <span className="text-xs text-slate-500">{adminWithdrawals.length} transfers</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-white text-slate-700 text-xs uppercase border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Destination Admin Account</th>
                <th className="px-5 py-3 text-right">Amount Withdrawn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adminWithdrawals.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-xs text-slate-400">
                    No withdrawals processed yet. Receive incoming payments above and withdraw to the Admin Account.
                  </td>
                </tr>
              ) : (
                adminWithdrawals.map((wd) => (
                  <tr key={wd.id}>
                    <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(wd.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-800 whitespace-nowrap">
                      {wd.referenceCode}
                    </td>
                    <td className="px-5 py-3 text-xs">
                      <div className="font-semibold text-slate-900">{wd.destinationLabel}</div>
                      <div className="text-slate-500 font-mono truncate max-w-md">{wd.destinationDetails}</div>
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                      {formatMoney(wd.amountUSD)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decline Modal */}
      {declineTx && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600" />
                Decline Payment
              </h4>
              <button type="button" onClick={() => setDeclineTx(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Declining <strong>{declineTx.title}</strong> ({formatMoney(declineTx.amountUSD)}). If paid via Lumina Wallet, funds return automatically to the user&apos;s wallet balance.
            </p>
            <textarea
              rows={3}
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeclineTx(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDecline}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
