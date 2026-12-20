import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  walletBalanceUSD: number;
  paymentsEnabled: boolean;
}

interface AuthContextType {
  user: User | null;
  authToken: string | null;
  isAuthenticated: boolean;
  canAccessPayments: boolean;
  isAdminConfigured: boolean;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  setupAdmin: (email: string, name: string, password: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [isAdminConfigured, setIsAdminConfigured] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const checkAdminStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/admin-status');
      if (res.ok) {
        const data = await res.json();
        setIsAdminConfigured(Boolean(data.configured));
      }
    } catch {
      // Ignore initial check failures
    }
  }, []);

  useEffect(() => {
    // Scrub any legacy plaintext credentials from prior client-side storage
    try {
      localStorage.removeItem('lumina_user');
      localStorage.removeItem('lumina_users_db');
    } catch {
      // Ignore storage restrictions
    }
    checkAdminStatus();
  }, [checkAdminStatus]);

  const refreshUser = useCallback(async () => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
      } else if (res.status === 401) {
        setUser(null);
        setAuthToken(null);
      }
    } catch {
      // Network hiccup
    }
  }, [authToken]);

  const login = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Invalid email or password.');
    }
    setAuthToken(data.token);
    setUser(data.user);
    setIsModalOpen(false);
  };

  const register = async (email: string, name: string, password: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Unable to create account.');
    }
    setAuthToken(data.token);
    setUser(data.user);
    setIsModalOpen(false);
  };

  const setupAdmin = async (email: string, name: string, password: string) => {
    const res = await fetch('/api/auth/setup-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Unable to initialize administrator account.');
    }
    setIsAdminConfigured(true);
    setAuthToken(data.token);
    setUser(data.user);
    setIsModalOpen(false);
  };

  const logout = async () => {
    const token = authToken;
    setUser(null);
    setAuthToken(null);
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors during logout
      }
    }
  };

  const canAccessPayments = Boolean(
    user && authToken && (user.role === 'admin' || user.paymentsEnabled)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authToken,
        isAuthenticated: !!user && !!authToken,
        canAccessPayments,
        isAdminConfigured,
        isModalOpen,
        openModal: () => {
          checkAdminStatus();
          setIsModalOpen(true);
        },
        closeModal: () => setIsModalOpen(false),
        login,
        register,
        setupAdmin,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};