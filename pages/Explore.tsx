import React, { useState, useEffect } from 'react';
import { useProperties } from '../context/PropertyContext';
import PropertyCard from '../components/PropertyCard';
import MapView from '../components/MapView';
import { AdBanner } from '../components/AdBanner';
import { SearchFilters, PropertyType } from '../types';
import { COUNTRIES_DATA } from '../constants';
import { PINTEREST_INSPIRATION } from '../data/pinterestInspiration';
import { 
  SlidersHorizontal, Map as MapIcon, Grid, ArrowUpDown, 
  X, Check, Search, Globe, Info
} from 'lucide-react';

interface ExploreProps {
  initialFilters?: Partial<SearchFilters>;
}

const Explore: React.FC<ExploreProps> = ({ initialFilters }) => {
  const { properties } = useProperties();
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    minPrice: null,
    maxPrice: null,
    listingType: 'all',
    bedrooms: null,
    propertyType: [],
    sortBy: 'newest',
    country: undefined,
    ...initialFilters
  });

  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>('all');

  useEffect(() => {
    if (initialFilters) {
      setFilters(prev => ({ ...prev, ...initialFilters }));
      if (initialFilters.country) {
        setSelectedCountry(initialFilters.country);
      }
    }
  }, [initialFilters]);

  const handleCountrySelect = (countryName: string) => {
    setSelectedCountry(countryName);
    setFilters(prev => ({
      ...prev,
      country: countryName === 'all' ? undefined : countryName
    }));
  };

  const filteredProperties = properties.filter(property => {
    // Country Filter (Non-African selection)
    if (selectedCountry !== 'all') {
      const propCountry = (property.country || '').toLowerCase();
      const propLoc = (property.location || '').toLowerCase();
      const propAddr = (property.address || '').toLowerCase();
      const targetCountry = selectedCountry.toLowerCase();
      
      const matchesCountry = propCountry === targetCountry || propLoc.includes(targetCountry) || propAddr.includes(targetCountry);
      if (!matchesCountry) return false;
    }

    if (filters.query) {
      const searchTerms = filters.query.toLowerCase().split(' ').filter(t => t.length > 0);
      const searchableText = [
        property.title,
        property.description,
        property.location,
        property.address,
        property.type,
        property.listingType,
        ...property.amenities
      ].join(' ').toLowerCase();

      const matchesSearch = searchTerms.every(term => searchableText.includes(term));
      if (!matchesSearch) return false;
    }

    if (filters.listingType !== 'all' && property.listingType !== filters.listingType) return false;
    if (filters.propertyType.length > 0 && !filters.propertyType.includes(property.type)) return false;
    if (filters.minPrice && property.price < filters.minPrice) return false;
    if (filters.maxPrice && property.price > filters.maxPrice) return false;
    if (filters.bedrooms && property.bedrooms < filters.bedrooms) return false;

    return true;
  }).sort((a, b) => {
    switch (filters.sortBy) {
      case 'price_asc': return a.price - b.price;
      case 'price_desc': return b.price - a.price;
      case 'rating': return (b.rating ?? 0) - (a.rating ?? 0);
      case 'newest':
      default: return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
    }
  });

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const togglePropertyType = (type: PropertyType) => {
    setFilters(prev => {
      const current = prev.propertyType;
      if (current.includes(type)) {
        return { ...prev, propertyType: current.filter(t => t !== type) };
      } else {
        return { ...prev, propertyType: [...current, type] };
      }
    });
  };

  const clearFilters = () => {
    setSelectedCountry('all');
    setFilters({
      query: '',
      minPrice: null,
      maxPrice: null,
      listingType: 'all',
      propertyType: [],
      bedrooms: null,
      sortBy: 'newest',
      country: undefined
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title and Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-slate-900">
              Global Estate Catalog
            </h1>
            <p className="text-slate-500 mt-1">
              Showing {filteredProperties.length} verified residences across global destinations
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-start sm:items-center">
             <div className="relative w-full sm:w-64 lg:w-80">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
               <input 
                 type="text" 
                 value={filters.query}
                 onChange={(e) => handleFilterChange('query', e.target.value)}
                 placeholder="Search city, street, or amenity..."
                 className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none shadow-sm bg-white text-sm"
               />
               {filters.query && (
                 <button onClick={() => handleFilterChange('query', '')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><X className="h-3 w-3" /></button>
               )}
             </div>

             <div className="flex items-center gap-3 self-end sm:self-auto">
                <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 flex items-center">
                    <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} title="Grid View"><Grid className="h-4 w-4" /></button>
                    <button onClick={() => setViewMode('map')} className={`p-2 rounded-lg transition-all ${viewMode === 'map' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} title="Map View"><MapIcon className="h-4 w-4" /></button>
                </div>

                <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-sm transition-all ${showFilters ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'}`}><SlidersHorizontal className="h-4 w-4" /><span className="hidden sm:inline">Filters</span></button>

                <div className="relative">
                    <select value={filters.sortBy} onChange={(e) => handleFilterChange('sortBy', e.target.value)} className="appearance-none bg-white pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer shadow-sm">
                      <option value="newest">Newest</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                      <option value="rating">Top Rated</option>
                    </select>
                    <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>
             </div>
          </div>
        </div>

        {/* Global Country Filter Chips (Non-African Countries) */}
        <div className="mb-8 overflow-x-auto pb-2 scrollbar-none">
          <div className="flex items-center gap-2 min-w-max">
            <button
              onClick={() => handleCountrySelect('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
                selectedCountry === 'all'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> All Global Markets ({properties.length})
            </button>

            {COUNTRIES_DATA.map(country => {
              const count = properties.filter(p => p.country === country.name || p.location.includes(country.name) || p.address.includes(country.name)).length;
              const isSelected = selectedCountry === country.name;
              return (
                <button
                  key={country.name}
                  onClick={() => handleCountrySelect(country.name)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-base">{country.flag}</span>
                  <span>{country.name}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-8 animate-in slide-in-from-top-4 duration-200">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="col-span-1 md:col-span-2 lg:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Price Range ($ USD)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" value={filters.minPrice || ''} onChange={(e) => handleFilterChange('minPrice', e.target.value ? Number(e.target.value) : null)} placeholder="Min" className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none text-sm" />
                    <span className="text-slate-400">-</span>
                    <input type="number" value={filters.maxPrice || ''} onChange={(e) => handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : null)} placeholder="Max" className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none text-sm" />
                  </div>
                </div>

                <div className="lg:col-span-1">
                   <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Listing Category</label>
                   <div className="flex bg-slate-100 p-1 rounded-xl">
                      {[
                        { key: 'all', label: 'All' },
                        { key: 'buy', label: 'For Sale' },
                        { key: 'rent', label: 'For Rent' }
                      ].map((item) => (
                        <button 
                          key={item.key} 
                          onClick={() => handleFilterChange('listingType', item.key)} 
                          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${filters.listingType === item.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                          {item.label}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="lg:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Minimum Bedrooms</label>
                  <select value={filters.bedrooms || ''} onChange={(e) => handleFilterChange('bedrooms', e.target.value ? Number(e.target.value) : null)} className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white text-sm">
                    <option value="">Any Bedrooms</option>
                    <option value="1">1+ Bedroom</option>
                    <option value="2">2+ Bedrooms</option>
                    <option value="3">3+ Bedrooms</option>
                    <option value="4">4+ Bedrooms</option>
                    <option value="5">5+ Bedrooms</option>
                  </select>
                </div>

                <div className="col-span-1 md:col-span-4 border-t border-slate-100 pt-6">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Architectural Type</label>
                  <div className="flex flex-wrap gap-2">
                    {['apartment', 'house', 'loft', 'penthouse'].map((type) => (
                      <button key={type} onClick={() => togglePropertyType(type as PropertyType)} className={`px-4 py-2 rounded-full text-xs font-bold border transition-all flex items-center gap-1.5 ${filters.propertyType.includes(type as PropertyType) ? 'bg-primary-50 border-primary-300 text-primary-800' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}>{type.charAt(0).toUpperCase() + type.slice(1)}{filters.propertyType.includes(type as PropertyType) && <Check className="h-3 w-3" />}</button>
                    ))}
                  </div>
                </div>

                <div className="col-span-1 md:col-span-4 flex justify-end border-t border-slate-100 pt-4">
                  <button onClick={clearFilters} className="text-slate-500 hover:text-slate-800 text-xs font-bold px-4 py-2">Clear All Filters</button>
                </div>
             </div>
          </div>
        )}

        {/* Main Grid View */}
        {viewMode === 'grid' ? (
          <div>
            {filteredProperties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProperties.map((property, index) => (
                  <React.Fragment key={property.id}>
                    <PropertyCard property={property} />
                    {/* Render Sponsored ad card every 6 properties */}
                    {index === 2 && (
                      <div className="col-span-1">
                        <AdBanner placement="card" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-slate-200 p-8">
                <X className="h-10 w-10 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">No properties matched your criteria</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                  Try clearing your filters or selecting a different country to browse our global portfolio.
                </p>
                <button onClick={clearFilters} className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-md hover:bg-slate-800 transition-all">
                  Reset Search Filters
                </button>
              </div>
            )}
          </div>
        ) : (
          <MapView properties={filteredProperties} />
        )}

        {/* Clearly Separated Design Inspiration Section (NOT Available Listings) */}
        <section className="mt-16 pt-12 border-t border-slate-200">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold uppercase tracking-wider mb-3">
                <Info className="h-3.5 w-3.5" /> Inspiration Only · Not Available Listings
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-slate-900">
                Design &amp; Interior Inspiration
              </h2>
              <p className="text-sm text-slate-500 mt-1 max-w-2xl">
                Curated residential reference photographs for visual inspiration only. These images are not active homes for sale or rent — verified available listings appear in the catalog above.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {PINTEREST_INSPIRATION.map((item) => (
              <div
                key={item.id}
                className="group bg-white rounded-xl overflow-hidden border border-slate-200/80 shadow-sm flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-slate-900/75 backdrop-blur-sm text-white text-[10px] font-bold rounded">
                    {item.category}
                  </span>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <p className="text-xs font-bold text-slate-800 line-clamp-1">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Inspiration only
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Explore;
