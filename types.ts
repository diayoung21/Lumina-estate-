export type PropertyType = 'apartment' | 'house' | 'loft' | 'penthouse';
export type ListingType = 'buy' | 'rent';
export type SortOption = 'price_asc' | 'price_desc' | 'newest' | 'rating';

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  country: string;
  location: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  type: PropertyType;
  listingType: ListingType;
  imageUrl: string;
  images: string[];
  amenities: string[];
  rating: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  agent: {
    name: string;
    phone: string;
    image: string;
  };
  postedAt: string;
  isFeatured?: boolean;
}

export interface SearchFilters {
  query: string;
  country?: string | 'all';
  minPrice: number | null;
  maxPrice: number | null;
  listingType: ListingType | 'all';
  propertyType: PropertyType[];
  bedrooms: number | null;
  sortBy: SortOption;
}

export interface AIResponse {
  recommendedFilters?: Partial<SearchFilters>;
  reasoning: string;
}

export type CryptoNetwork = 'TRC20' | 'ERC20' | 'BEP20' | 'POLYGON' | 'SOLANA' | 'ARBITRUM';

export interface AdTier {
  id: string;
  name: string;
  description: string;
  priceUSDT: number;
  durationDays: number;
  features: string[];
  recommended?: boolean;
}

export interface AdCampaign {
  id: string;
  title: string;
  advertiserName?: string;
  companyName?: string;
  email: string;
  tier: string;
  placement?: 'card' | 'sidebar' | 'hero' | 'all';
  targetCountry?: string;
  bannerImageUrl: string;
  targetLink: string;
  buttonText?: string;
  description: string;
  amountUSDT?: number;
  priceUSDT: number;
  durationDays?: number;
  cryptoNetwork?: CryptoNetwork;
  network: CryptoNetwork;
  walletAddress: string;
  transactionHash?: string;
  txHash: string;
  paymentStatus: 'pending' | 'confirmed' | 'declined';
  status: 'active' | 'paused' | 'expired' | 'pending' | 'declined';
  declineReason?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  views?: number;
  clicks?: number;
  startDate?: string;
  endDate?: string;
  expiresAt: string;
  createdAt: string;
}
