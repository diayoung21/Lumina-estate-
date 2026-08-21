import React, { createContext, useContext, useState, useEffect } from 'react';
import { Property, AdCampaign } from '../types';
import { PROPERTIES as INITIAL_PROPERTIES } from '../constants';

const DB_VERSION = 'v4_usdt_wallet_0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71';

interface PropertyContextType {
  properties: Property[];
  addProperty: (property: Property) => void;
  updateProperty: (id: string, property: Property) => void;
  removeProperty: (id: string) => void;
  getProperty: (id: string) => Property | undefined;
  adCampaigns: AdCampaign[];
  addAdCampaign: (campaign: AdCampaign) => void;
  updateAdCampaign: (id: string, campaign: Partial<AdCampaign>) => void;
  deleteAdCampaign: (id: string) => void;
  approvePaymentRequest: (id: string, adminName?: string) => void;
  declinePaymentRequest: (id: string, reason?: string, adminName?: string) => void;
  resetToDefaultProperties: () => void;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

const SAMPLE_CAMPAIGNS: AdCampaign[] = [
  {
    id: 'ad-req-101',
    advertiserName: 'Sovereign Heritage Capital',
    email: 'investments@sovereignheritage.com',
    title: 'Geneva & London Prime Commercial Portfolio',
    description: 'Direct institutional off-market acquisition opportunities for prime Mayfair and Lake Geneva private holdings.',
    tier: 'tier-spotlight',
    priceUSDT: 120,
    txHash: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71e892d3f7ac419082d3f7a812',
    network: 'TRC20',
    walletAddress: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71',
    bannerImageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    targetLink: 'https://luminaestates.luxury/sovereign-capital',
    paymentStatus: 'pending',
    status: 'pending',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    expiresAt: new Date(Date.now() + 14 * 24 * 3600000).toISOString()
  },
  {
    id: 'ad-sample-1',
    advertiserName: 'Pacific Rim Luxury Realty Group',
    email: 'partnerships@pacificrimluxury.com',
    title: 'Off-Market Tokyo & Sydney Waterfront Estates',
    description: 'Direct VIP access to private off-market listings across Ginza, Roppongi Hills, and Point Piper. Dedicated private banker desk.',
    tier: 'tier-spotlight',
    priceUSDT: 120,
    txHash: '0x3f8a92b0c11d4e78a46e55cb4713e2f9d8a17684cb32d4b2e8cf3419082d3f7a',
    network: 'TRC20',
    walletAddress: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71',
    bannerImageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
    targetLink: 'https://luminaestates.luxury/exclusive-partners',
    paymentStatus: 'confirmed',
    status: 'active',
    reviewedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    createdAt: '2024-02-01T10:00:00Z',
    expiresAt: new Date(Date.now() + 12 * 24 * 3600000).toISOString()
  },
  {
    id: 'ad-sample-2',
    advertiserName: 'Côte d\'Azur & Alpine Private Estates',
    email: 'contact@rivieraluxury.fr',
    title: 'Bespoke French Riviera & Courchevel Chalets',
    description: 'Exclusive portfolio of verified luxury chalets in Courchevel 1850 and Saint-Tropez seafront villas with private moorings.',
    tier: 'tier-hero',
    priceUSDT: 250,
    txHash: '0x9b4c10aef783b99912cd34ff00192eab8837194ccca4027781013ffab837102e',
    network: 'ERC20',
    walletAddress: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71',
    bannerImageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
    targetLink: 'https://luminaestates.luxury/riviera',
    paymentStatus: 'confirmed',
    status: 'active',
    reviewedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    createdAt: '2024-02-05T08:00:00Z',
    expiresAt: new Date(Date.now() + 25 * 24 * 3600000).toISOString()
  }
];

export const PropertyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [adCampaigns, setAdCampaigns] = useState<AdCampaign[]>([]);

  useEffect(() => {
    const version = localStorage.getItem('lumina_db_version');
    const stored = localStorage.getItem('lumina_properties_db');

    if (version !== DB_VERSION || !stored) {
      // Refresh to new global dataset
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
        console.error("Failed to parse properties data", e);
        setProperties(INITIAL_PROPERTIES);
      }
    }

    // Load Ad Campaigns
    const storedAds = localStorage.getItem('lumina_ad_campaigns');
    if (storedAds) {
      try {
        setAdCampaigns(JSON.parse(storedAds));
      } catch (e) {
        console.error("Failed to parse ad campaigns", e);
        setAdCampaigns(SAMPLE_CAMPAIGNS);
        localStorage.setItem('lumina_ad_campaigns', JSON.stringify(SAMPLE_CAMPAIGNS));
      }
    } else {
      setAdCampaigns(SAMPLE_CAMPAIGNS);
      localStorage.setItem('lumina_ad_campaigns', JSON.stringify(SAMPLE_CAMPAIGNS));
    }
  }, []);

  const addProperty = (property: Property) => {
    const updated = [property, ...properties];
    setProperties(updated);
    localStorage.setItem('lumina_properties_db', JSON.stringify(updated));
  };

  const updateProperty = (id: string, updatedProperty: Property) => {
    const updated = properties.map(p => p.id === id ? updatedProperty : p);
    setProperties(updated);
    localStorage.setItem('lumina_properties_db', JSON.stringify(updated));
  };

  const removeProperty = (id: string) => {
    const updated = properties.filter(p => p.id !== id);
    setProperties(updated);
    localStorage.setItem('lumina_properties_db', JSON.stringify(updated));
  };

  const getProperty = (id: string) => {
    return properties.find(p => p.id === id);
  };

  const addAdCampaign = (campaign: AdCampaign) => {
    const updated = [campaign, ...adCampaigns];
    setAdCampaigns(updated);
    localStorage.setItem('lumina_ad_campaigns', JSON.stringify(updated));
  };

  const updateAdCampaign = (id: string, update: Partial<AdCampaign>) => {
    const updated = adCampaigns.map(c => c.id === id ? { ...c, ...update } : c);
    setAdCampaigns(updated);
    localStorage.setItem('lumina_ad_campaigns', JSON.stringify(updated));
  };

  const deleteAdCampaign = (id: string) => {
    const updated = adCampaigns.filter(c => c.id !== id);
    setAdCampaigns(updated);
    localStorage.setItem('lumina_ad_campaigns', JSON.stringify(updated));
  };

  const approvePaymentRequest = (id: string, adminName: string = 'Admin Desk') => {
    const updated = adCampaigns.map(c => {
      if (c.id === id) {
        return {
          ...c,
          paymentStatus: 'confirmed' as const,
          status: 'active' as const,
          reviewedAt: new Date().toISOString(),
          reviewedBy: adminName,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        };
      }
      return c;
    });
    setAdCampaigns(updated);
    localStorage.setItem('lumina_ad_campaigns', JSON.stringify(updated));
  };

  const declinePaymentRequest = (id: string, reason: string = 'Payment transfer verification could not be confirmed', adminName: string = 'Admin Desk') => {
    const updated = adCampaigns.map(c => {
      if (c.id === id) {
        return {
          ...c,
          paymentStatus: 'declined' as const,
          status: 'declined' as const,
          declineReason: reason,
          reviewedAt: new Date().toISOString(),
          reviewedBy: adminName
        };
      }
      return c;
    });
    setAdCampaigns(updated);
    localStorage.setItem('lumina_ad_campaigns', JSON.stringify(updated));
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
        addAdCampaign,
        updateAdCampaign,
        deleteAdCampaign,
        approvePaymentRequest,
        declinePaymentRequest,
        resetToDefaultProperties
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