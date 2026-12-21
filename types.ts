export type PropertyType = 'apartment' | 'house' | 'loft' | 'penthouse';
export type ListingType = 'buy' | 'rent';
export type SortOption = 'price_asc' | 'price_desc' | 'newest' | 'rating';

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  displayPrice?: string;
  country: string;
  location: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  displaySize?: string;
  type: PropertyType;
  listingType: ListingType;
  imageUrl: string;
  images: string[];
  amenities: string[];
  rating?: number;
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
  isPremium?: boolean;
  sourcePlatform?: string;
  originalUrl?: string;
  listingStatus?: 'verified' | 'inspiration' | 'pending';
  verifiedAt?: string;
}

export interface InspirationItem {
  id: string;
  title: string;
  category: 'Exterior' | 'Kitchen' | 'Living Room' | 'Bedroom' | 'Interior' | 'Walkthrough';
  imageUrl: string;
  sourceUrl: string;
  sourceLabel: string;
  note: string;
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
export type PaymentMethod = 'card' | 'crypto_wallet' | 'lumina_wallet';
export type TransactionCategory = 'deposit' | 'property_purchase' | 'property_rent' | 'advertising';
export type TransactionStatus = 'pending' | 'received' | 'declined';
export type PropertyPaymentPlan = 'full_purchase' | 'earnest_deposit' | 'monthly_rent_plus_deposit';

export interface CardTokenPayload {
  cardBrand: string;
  cardLast4: string;
  cardholderName: string;
}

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
  amountUSD?: number;
  priceUSDT: number;
  durationDays?: number;
  paymentMethod?: PaymentMethod;
  cryptoNetwork?: CryptoNetwork;
  network: CryptoNetwork;
  walletAddress: string;
  transactionHash?: string;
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
  views?: number;
  clicks?: number;
  startDate?: string;
  endDate?: string;
  expiresAt: string;
  createdAt: string;
}

export interface PaymentTransaction {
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
  listingType?: ListingType;
  paymentPlan?: PropertyPaymentPlan;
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

export interface AdminAccountConfig {
  accountHolderName: string;
  bankName: string;
  routingOrSwift: string;
  accountMask: string;
  cryptoWallet: string;
  cryptoNetwork: CryptoNetwork;
  updatedAt: string;
}

export interface AdminWithdrawal {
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

export interface TreasurySummary {
  availableTreasuryUSD: number;
  totalExternalReceivedUSD: number;
  totalPendingUSD: number;
  totalWithdrawnUSD: number;
  totalPropertyVolumeUSD: number;
  totalDepositVolumeUSD: number;
  totalAdRevenueUSD: number;
  pendingCount: number;
}

