export type PropertyType = 'apartment' | 'house' | 'loft' | 'penthouse';
export type ListingType = 'buy' | 'rent';
export type SortOption = 'price_asc' | 'price_desc' | 'newest' | 'rating';

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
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
}

export interface SearchFilters {
  query: string;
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
