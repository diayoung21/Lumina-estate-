export interface CountryInfo {
  name: string;
  code: string;
  currency: string;
  flag: string;
  description?: string;
  center: { lat: number; lng: number };
  zoom: number;
}

export const COUNTRIES_DATA: CountryInfo[] = [
  { name: 'United States', code: 'US', currency: 'USD', flag: '🇺🇸', description: 'New York, Los Angeles, Miami, Aspen, Chicago', center: { lat: 39.8283, lng: -98.5795 }, zoom: 4 },
  { name: 'United Kingdom', code: 'GB', currency: 'GBP', flag: '🇬🇧', description: 'London, Edinburgh, Oxford, Surrey, Bath', center: { lat: 54.5, lng: -3.0 }, zoom: 6 },
  { name: 'France', code: 'FR', currency: 'EUR', flag: '🇫🇷', description: 'Paris, Nice, Cannes, Saint-Tropez, Bordeaux', center: { lat: 46.603354, lng: 1.888334 }, zoom: 6 },
  { name: 'Japan', code: 'JP', currency: 'JPY', flag: '🇯🇵', description: 'Tokyo, Kyoto, Osaka, Yokohama, Niseko', center: { lat: 36.204824, lng: 138.252924 }, zoom: 5 },
  { name: 'United Arab Emirates', code: 'AE', currency: 'AED', flag: '🇦🇪', description: 'Dubai Downtown, Palm Jumeirah, Abu Dhabi', center: { lat: 24.4539, lng: 54.3773 }, zoom: 7 },
  { name: 'Australia', code: 'AU', currency: 'AUD', flag: '🇦🇺', description: 'Sydney Harbour, Melbourne, Gold Coast, Brisbane', center: { lat: -25.274398, lng: 133.775136 }, zoom: 4 },
  { name: 'Canada', code: 'CA', currency: 'CAD', flag: '🇨🇦', description: 'Vancouver, Toronto, Montreal, Calgary, Whistler', center: { lat: 56.130366, lng: -106.346771 }, zoom: 4 },
  { name: 'Spain', code: 'ES', currency: 'EUR', flag: '🇪🇸', description: 'Madrid, Barcelona, Marbella, Ibiza, Mallorca', center: { lat: 40.463667, lng: -3.74922 }, zoom: 6 },
  { name: 'Italy', code: 'IT', currency: 'EUR', flag: '🇮🇹', description: 'Rome, Milan, Lake Como, Florence, Venice, Amalfi', center: { lat: 41.87194, lng: 12.56738 }, zoom: 6 },
];

export const SUPPORTED_COUNTRIES = COUNTRIES_DATA;
export const NON_AFRICAN_COUNTRY_NAMES = COUNTRIES_DATA.map(c => c.name);
