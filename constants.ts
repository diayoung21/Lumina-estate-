import { Property, AdTier } from './types';
import { US_PROPERTIES } from './data/propertiesUS';
import { UK_PROPERTIES } from './data/propertiesUK';
import { FRANCE_PROPERTIES } from './data/propertiesFrance';
import { JAPAN_PROPERTIES } from './data/propertiesJapan';
import { UAE_PROPERTIES } from './data/propertiesUAE';
import { AUSTRALIA_PROPERTIES } from './data/propertiesAustralia';
import { CANADA_PROPERTIES } from './data/propertiesCanada';
import { SPAIN_PROPERTIES } from './data/propertiesSpain';
import { ITALY_PROPERTIES } from './data/propertiesItaly';
export { COUNTRIES_DATA } from './data/countriesData';

// Combine all 140 verified non-African residential listings sourced from Rightmove, Royal LePage, and Elders Real Estate
export const PROPERTIES: Property[] = [
  ...US_PROPERTIES,
  ...UK_PROPERTIES,
  ...FRANCE_PROPERTIES,
  ...JAPAN_PROPERTIES,
  ...UAE_PROPERTIES,
  ...AUSTRALIA_PROPERTIES,
  ...CANADA_PROPERTIES,
  ...SPAIN_PROPERTIES,
  ...ITALY_PROPERTIES
];

export const AD_TIERS: AdTier[] = [
  {
    id: 'tier-banner',
    name: 'Sidebar & Card Showcase',
    description: 'Promote your property agency or brand across property cards and search filters',
    priceUSDT: 50,
    durationDays: 7,
    features: [
      'Placement in Explore sidebar & card feeds',
      'Targeted non-African international buyers',
      'Direct link to your website / WhatsApp / phone',
      'Detailed click & view analytics'
    ],
    recommended: false
  },
  {
    id: 'tier-spotlight',
    name: 'Featured Spotlight Placement',
    description: 'High-visibility badge and guaranteed top 5 carousel position for 14 days',
    priceUSDT: 120,
    durationDays: 14,
    features: [
      'Top 5 priority position on Home & Explore',
      'Exclusive Gold "Featured Partner" badge',
      'Full-width interactive rich media banner',
      '2x higher click-through engagement',
      'Social media broadcast to Lumina network'
    ],
    recommended: true
  },
  {
    id: 'tier-hero',
    name: 'Global Billboard Hero Banner',
    description: 'Prime homepage header takeover with global reach for luxury brokerages and developers',
    priceUSDT: 250,
    durationDays: 30,
    features: [
      'Homepage Master Banner rotation',
      'Pin to all 8+ country landing views',
      'Direct lead capture form integrated',
      'Dedicated concierge recommendation mentions',
      'Full monthly performance audit'
    ],
    recommended: false
  }
];

export const OFFICIAL_TRANSFER_WALLET = '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71';

export const DEFAULT_WALLET_ADDRESSES = {
  TRC20: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71',
  ERC20: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71',
  BEP20: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71',
  POLYGON: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71',
  ARBITRUM: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71',
  SOLANA: '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71'
};

export const DEFAULT_USDT_WALLETS = DEFAULT_WALLET_ADDRESSES;

