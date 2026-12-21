import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Property, AdCampaign } from '../types';
import { PROPERTIES as INITIAL_PROPERTIES } from '../constants';
import { useAuth } from './AuthContext';

const DB_VERSION = 'v9_verified_international_listings';

interface PropertyContextType {
  properties: Property[];
  addProperty: (property: Property) => void;
  updateProperty: (id: string, property: Property) => void;
  removeProperty: (id: string) => void;
  getProperty: (id: string) => Property | undefined;
  adCampaigns: AdCampaign[];
  refreshAdCampaigns: () => Promise<void>;
  addAdCampaign: (campaign: AdCampaign) => void;
  updateAdCampaign: (id: string, campaign: Partial<AdCampaign>) => Promise<void>;
  deleteAdCampaign: (id: string) => Promise<void>;
  approvePaymentRequest: (id: string, adminName?: string) => Promise<void>;
  declinePaymentRequest: (id: string, reason?: string, adminName?: string) => Promise<void>;
  resetToDefaultProperties: () => void;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

export const PropertyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authToken } = useAuth();
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [adCampaigns, setAdCampaigns] = useState<AdCampaign[]>([]);

  const refreshAdCampaigns = useCallback(async () => {
    try {
      const res = await fetch('/api/advertising/campaigns');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.campaigns)) {
          setAdCampaigns(data.campaigns);
        }
      }
    } catch (e) {
      console.error('Failed to load ad campaigns from server', e);
    }
  }, []);

  useEffect(() => {
    const version = localStorage.getItem('lumina_db_version');
    const stored = localStorage.getItem('lumina_properties_db');

    if (version !== DB_VERSION || !stored) {
      setProperties(INITIAL_PROPERTIES);
      localStorage.setItem('lumina_properties_db', JSON.stringify(INITIAL_PROPERTIES));
      localStorage.setItem('lumina_db_version', DB_VERSION);
    } else {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProperties(parsed);
        } else {
          setProperties(INITIAL_PROPERTIES);
          localStorage.setItem('lumina_properties_db', JSON.stringify(INITIAL_PROPERTIES));
        }
      } catch (e) {
        console.error('Failed to parse properties data', e);
        setProperties(INITIAL_PROPERTIES);
      }
    }

    refreshAdCampaigns();
  }, [refreshAdCampaigns]);

  const addProperty = (property: Property) => {
    const updated = [property, ...properties];
    setProperties(updated);
    localStorage.setItem('lumina_properties_db', JSON.stringify(updated));
  };

  const updateProperty = (id: string, updatedProperty: Property) => {
    const updated = properties.map((p) => (p.id === id ? updatedProperty : p));
    setProperties(updated);
    localStorage.setItem('lumina_properties_db', JSON.stringify(updated));
  };

  const removeProperty = (id: string) => {
    const updated = properties.filter((p) => p.id !== id);
    setProperties(updated);
    localStorage.setItem('lumina_properties_db', JSON.stringify(updated));
  };

  const getProperty = (id: string) => {
    return properties.find((p) => p.id === id);
  };

  const addAdCampaign = (campaign: AdCampaign) => {
    setAdCampaigns((prev) => [campaign, ...prev.filter((c) => c.id !== campaign.id)]);
  };

  const updateAdCampaign = async (id: string, update: Partial<AdCampaign>) => {
    if (authToken && (update.status === 'active' || update.status === 'paused')) {
      const res = await fetch(`/api/admin/campaigns/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: update.status }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.campaigns)) {
          setAdCampaigns(data.campaigns);
          return;
        }
      }
    }
    setAdCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, ...update } : c)));
  };

  const deleteAdCampaign = async (id: string) => {
    if (authToken) {
      const res = await fetch(`/api/admin/campaigns/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setAdCampaigns((prev) => prev.filter((c) => c.id !== id));
      }
    }
  };

  const approvePaymentRequest = async (id: string) => {
    if (!authToken) throw new Error('Administrator sign-in required.');
    const res = await fetch(`/api/admin/campaigns/${encodeURIComponent(id)}/receive`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Failed to receive campaign payment.');
    }
    if (Array.isArray(data.campaigns)) {
      setAdCampaigns(data.campaigns);
    }
  };

  const declinePaymentRequest = async (
    id: string,
    reason: string = 'Payment verification could not be confirmed'
  ) => {
    if (!authToken) throw new Error('Administrator sign-in required.');
    const res = await fetch(`/api/admin/campaigns/${encodeURIComponent(id)}/decline`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ reason }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Failed to decline campaign payment.');
    }
    if (Array.isArray(data.campaigns)) {
      setAdCampaigns(data.campaigns);
    }
  };

  const resetToDefaultProperties = () => {
    setProperties(INITIAL_PROPERTIES);
    localStorage.setItem('lumina_properties_db', JSON.stringify(INITIAL_PROPERTIES));
    localStorage.setItem('lumina_db_version', DB_VERSION);
  };

  return (
    <PropertyContext.Provider
      value={{
        properties,
        addProperty,
        updateProperty,
        removeProperty,
        getProperty,
        adCampaigns,
        refreshAdCampaigns,
        addAdCampaign,
        updateAdCampaign,
        deleteAdCampaign,
        approvePaymentRequest,
        declinePaymentRequest,
        resetToDefaultProperties,
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperties = () => {
  const context = useContext(PropertyContext);
  if (context === undefined) {
    throw new Error('useProperties must be used within a PropertyProvider');
  }
  return context;
};