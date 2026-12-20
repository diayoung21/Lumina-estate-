import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AdCampaign,
  AdminAccountConfig,
  AdminWithdrawal,
  CardTokenPayload,
  CryptoNetwork,
  ListingType,
  PaymentMethod,
  PaymentTransaction,
  PropertyPaymentPlan,
  TreasurySummary,
} from '../types';
import { OFFICIAL_TRANSFER_WALLET } from '../constants';
import { useAuth } from './AuthContext';
import { useProperties } from './PropertyContext';

export interface AdminUserSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  walletBalanceUSD: number;
  paymentsEnabled: boolean;
  joinedAt: string;
}

interface DepositInput {
  amountUSD: number;
  paymentMethod: 'card' | 'crypto_wallet';
  cardToken?: CardTokenPayload;
  network?: CryptoNetwork;
  txHash?: string;
}

interface PropertyPaymentInput {
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string;
  listingType: ListingType;
  paymentPlan: PropertyPaymentPlan;
  amountUSD: number;
  paymentMethod: PaymentMethod;
  cardToken?: CardTokenPayload;
  network?: CryptoNetwork;
  txHash?: string;
}

interface AdCampaignPaymentInput {
  advertiserName: string;
  email: string;
  title: string;
  description: string;
  tier: string;
  targetCountry?: string;
  bannerImageUrl: string;
  targetLink: string;
  paymentMethod: PaymentMethod;
  cardToken?: CardTokenPayload;
  network?: CryptoNetwork;
  txHash?: string;
}

interface PaymentContextType {
  walletBalanceUSD: number;
  pendingDepositsUSD: number;
  totalPropertyPaidUSD: number;
  transactions: PaymentTransaction[];
  officialDepositWallet: string;
  isLoadingWallet: boolean;
  refreshWallet: () => Promise<void>;
  submitDeposit: (input: DepositInput) => Promise<PaymentTransaction>;
  submitPropertyPayment: (input: PropertyPaymentInput) => Promise<PaymentTransaction>;
  submitAdPayment: (input: AdCampaignPaymentInput) => Promise<AdCampaign>;
  // Admin Treasury State & Controls
  adminSummary: TreasurySummary | null;
  adminTransactions: PaymentTransaction[];
  adminWithdrawals: AdminWithdrawal[];
  adminUsers: AdminUserSummary[];
  adminAccount: AdminAccountConfig | null;
  isLoadingTreasury: boolean;
  refreshAdminTreasury: () => Promise<void>;
  receiveTransaction: (txId: string) => Promise<void>;
  declineTransaction: (txId: string, reason: string) => Promise<void>;
  withdrawToAdminAccount: (amountUSD: number, destinationType: 'bank_account' | 'crypto_wallet') => Promise<AdminWithdrawal>;
  updateAdminAccount: (config: Omit<AdminAccountConfig, 'updatedAt'>) => Promise<void>;
  setUserPaymentAccess: (userId: string, paymentsEnabled: boolean) => Promise<AdminUserSummary>;
  deleteAdminUser: (userId: string) => Promise<void>;
}

const PaymentContext = createContext<PaymentContextType | undefined>(undefined);

export const PaymentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authToken, isAuthenticated, canAccessPayments, refreshUser } = useAuth();
  const { addAdCampaign, refreshAdCampaigns } = useProperties();

  const [walletBalanceUSD, setWalletBalanceUSD] = useState(0);
  const [pendingDepositsUSD, setPendingDepositsUSD] = useState(0);
  const [totalPropertyPaidUSD, setTotalPropertyPaidUSD] = useState(0);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [officialDepositWallet, setOfficialDepositWallet] = useState(OFFICIAL_TRANSFER_WALLET);
  const [isLoadingWallet, setIsLoadingWallet] = useState(false);

  const [adminSummary, setAdminSummary] = useState<TreasurySummary | null>(null);
  const [adminTransactions, setAdminTransactions] = useState<PaymentTransaction[]>([]);
  const [adminWithdrawals, setAdminWithdrawals] = useState<AdminWithdrawal[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserSummary[]>([]);
  const [adminAccount, setAdminAccount] = useState<AdminAccountConfig | null>(null);
  const [isLoadingTreasury, setIsLoadingTreasury] = useState(false);

  const refreshWallet = useCallback(async () => {
    if (!authToken) {
      setWalletBalanceUSD(0);
      setPendingDepositsUSD(0);
      setTotalPropertyPaidUSD(0);
      setTransactions([]);
      return;
    }
    setIsLoadingWallet(true);
    try {
      const res = await fetch('/api/wallet/me', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setWalletBalanceUSD(Number(data.walletBalanceUSD) || 0);
        setPendingDepositsUSD(Number(data.pendingDepositsUSD) || 0);
        setTotalPropertyPaidUSD(Number(data.totalPropertyPaidUSD) || 0);
        setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
        if (data.officialDepositWallet) {
          setOfficialDepositWallet(data.officialDepositWallet);
        }
      }
    } finally {
      setIsLoadingWallet(false);
    }
  }, [authToken]);

  const refreshAdminTreasury = useCallback(async () => {
    if (!authToken || user?.role !== 'admin') return;
    setIsLoadingTreasury(true);
    try {
      const res = await fetch('/api/admin/treasury', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAdminSummary(data.summary ?? null);
        setAdminTransactions(Array.isArray(data.transactions) ? data.transactions : []);
        setAdminWithdrawals(Array.isArray(data.withdrawals) ? data.withdrawals : []);
        setAdminUsers(Array.isArray(data.users) ? data.users : []);
        setAdminAccount(data.adminAccount ?? null);
      }
    } finally {
      setIsLoadingTreasury(false);
    }
  }, [authToken, user?.role]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshWallet();
      if (user?.role === 'admin') {
        refreshAdminTreasury();
      }
    } else {
      setWalletBalanceUSD(0);
      setPendingDepositsUSD(0);
      setTotalPropertyPaidUSD(0);
      setTransactions([]);
      setAdminSummary(null);
      setAdminTransactions([]);
      setAdminWithdrawals([]);
      setAdminUsers([]);
      setAdminAccount(null);
    }
  }, [isAuthenticated, user?.role, refreshWallet, refreshAdminTreasury]);

  const submitDeposit = async (input: DepositInput): Promise<PaymentTransaction> => {
    if (!authToken) {
      throw new Error('Please sign in to make a deposit.');
    }
    if (!canAccessPayments) {
      throw new Error('Deposit access has not been enabled for your account by the Administrator.');
    }
    const payload: Record<string, unknown> = {
      amountUSD: input.amountUSD,
      paymentMethod: input.paymentMethod,
      network: input.network,
      txHash: input.txHash,
      ...(input.cardToken || {}),
    };
    const res = await fetch('/api/deposits', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Deposit failed.');
    }
    await refreshWallet();
    if (user?.role === 'admin') await refreshAdminTreasury();
    return data.transaction;
  };

  const submitPropertyPayment = async (input: PropertyPaymentInput): Promise<PaymentTransaction> => {
    if (!authToken) {
      throw new Error('Please sign in to complete a property payment.');
    }
    if (!canAccessPayments) {
      throw new Error('Payment access has not been enabled for your account by the Administrator.');
    }
    const payload: Record<string, unknown> = {
      propertyId: input.propertyId,
      propertyTitle: input.propertyTitle,
      propertyLocation: input.propertyLocation,
      listingType: input.listingType,
      paymentPlan: input.paymentPlan,
      amountUSD: input.amountUSD,
      paymentMethod: input.paymentMethod,
      network: input.network,
      txHash: input.txHash,
      ...(input.cardToken || {}),
    };
    const res = await fetch('/api/property-payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Property payment failed.');
    }
    await Promise.all([refreshWallet(), refreshUser()]);
    if (user?.role === 'admin') await refreshAdminTreasury();
    return data.transaction;
  };

  const submitAdPayment = async (input: AdCampaignPaymentInput): Promise<AdCampaign> => {
    if (!authToken) {
      throw new Error('Please sign in to complete advertising payment.');
    }
    if (!canAccessPayments) {
      throw new Error('Payment access has not been enabled for your account by the Administrator.');
    }
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    };
    const payload: Record<string, unknown> = {
      advertiserName: input.advertiserName,
      email: input.email,
      title: input.title,
      description: input.description,
      tier: input.tier,
      targetCountry: input.targetCountry,
      bannerImageUrl: input.bannerImageUrl,
      targetLink: input.targetLink,
      paymentMethod: input.paymentMethod,
      network: input.network,
      txHash: input.txHash,
      ...(input.cardToken || {}),
    };

    const res = await fetch('/api/advertising/campaigns', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Advertising payment failed.');
    }
    if (data.campaign) {
      addAdCampaign(data.campaign);
    }
    if (authToken) {
      await Promise.all([refreshWallet(), refreshUser()]);
    }
    if (user?.role === 'admin') await refreshAdminTreasury();
    return data.campaign;
  };

  const receiveTransaction = async (txId: string) => {
    if (!authToken || user?.role !== 'admin') {
      throw new Error('Only administrators can receive payments.');
    }
    const res = await fetch(`/api/admin/transactions/${encodeURIComponent(txId)}/receive`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Unable to confirm receipt.');
    }
    await Promise.all([refreshAdminTreasury(), refreshAdCampaigns(), refreshWallet()]);
  };

  const declineTransaction = async (txId: string, reason: string) => {
    if (!authToken || user?.role !== 'admin') {
      throw new Error('Only administrators can decline payments.');
    }
    const res = await fetch(`/api/admin/transactions/${encodeURIComponent(txId)}/decline`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ reason }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Unable to decline payment.');
    }
    await Promise.all([refreshAdminTreasury(), refreshAdCampaigns(), refreshWallet()]);
  };

  const withdrawToAdminAccount = async (
    amountUSD: number,
    destinationType: 'bank_account' | 'crypto_wallet'
  ): Promise<AdminWithdrawal> => {
    if (!authToken || user?.role !== 'admin') {
      throw new Error('Only administrators can withdraw funds.');
    }
    const res = await fetch('/api/admin/withdraw', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ amountUSD, destinationType }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Withdrawal failed.');
    }
    await refreshAdminTreasury();
    return data.withdrawal;
  };

  const updateAdminAccount = async (config: Omit<AdminAccountConfig, 'updatedAt'>) => {
    if (!authToken || user?.role !== 'admin') {
      throw new Error('Only administrators can update settlement accounts.');
    }
    const res = await fetch('/api/admin/admin-account', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(config),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update admin account.');
    }
    setAdminAccount(data.adminAccount);
  };

  const setUserPaymentAccess = async (userId: string, paymentsEnabled: boolean): Promise<AdminUserSummary> => {
    if (!authToken || user?.role !== 'admin') {
      throw new Error('Only administrators can change payment visibility permissions.');
    }
    const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/payment-access`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ paymentsEnabled }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update user payment access.');
    }
    if (data.user) {
      setAdminUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
    }
    await refreshAdminTreasury();
    return data.user;
  };

  const deleteAdminUser = async (userId: string) => {
    if (!authToken || user?.role !== 'admin') {
      throw new Error('Only administrators can remove accounts.');
    }
    const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Failed to delete user.');
    }
    await refreshAdminTreasury();
  };

  return (
    <PaymentContext.Provider
      value={{
        walletBalanceUSD,
        pendingDepositsUSD,
        totalPropertyPaidUSD,
        transactions,
        officialDepositWallet,
        isLoadingWallet,
        refreshWallet,
        submitDeposit,
        submitPropertyPayment,
        submitAdPayment,
        adminSummary,
        adminTransactions,
        adminWithdrawals,
        adminUsers,
        adminAccount,
        isLoadingTreasury,
        refreshAdminTreasury,
        receiveTransaction,
        declineTransaction,
        withdrawToAdminAccount,
        updateAdminAccount,
        setUserPaymentAccess,
        deleteAdminUser,
      }}
    >
      {children}
    </PaymentContext.Provider>
  );
};

export const usePayments = () => {
  const ctx = useContext(PaymentContext);
  if (!ctx) {
    throw new Error('usePayments must be used within a PaymentProvider');
  }
  return ctx;
};
