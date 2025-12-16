import React, { useState, useEffect } from 'react';
import { PROPERTIES } from '../constants';
import PropertyCard from '../components/PropertyCard';
import MapView from '../components/MapView';
import { SearchFilters, PropertyType } from '../types';
import { SlidersHorizontal, Map as MapIcon, Grid, ArrowUpDown, X, Check, Search } from 'lucide-react';

interface ExploreProps {
  initialFilters?: Partial<SearchFilters>;
}

const Explore: React.FC<ExploreProps> = ({ initialFilters }) => {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    minPrice: null,
    maxPrice: null,
    listingType: 'all',
    bedrooms: null,
    propertyType: [],
    sortBy: 'newest',
    ...initialFilters
  });

  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  // Effect to update filters if initialFilters changes (e.g. from AI)
  useEffect(() => {
    if (initialFilters) {
      setFilters(prev => ({ ...prev, ...initialFilters }));
    }
  }, [initialFilters]);

  const filteredProperties = PROPERTIES.filter(property => {
    // Enhanced Search Query Logic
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

      // Check if every search term is present in the property's data
      const matchesSearch = searchTerms.every(term => searchableText.includes(term));
      if (!matchesSearch) return false;
    }

    // Listing Type
    if (filters.listingType !== 'all' && property.listingType !== filters.listingType) {
      return false;
    }
    // Property Type
    if (filters.propertyType.length > 0 && !filters.propertyType.includes(property.type)) {
      return false;
    }
    // Price
    if (filters.minPrice && property.price < filters.minPrice) return false;
    if (filters.maxPrice && property.price > filters.maxPrice) return false;
    // Bedrooms
    if (filters.bedrooms && property.bedrooms < filters.bedrooms) return false;

    return true;
  }).sort((a, b) => {
    switch (filters.sortBy) {
      case 'price_asc':
        return a.price - b.price;
      case 'price_desc':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
      default:
        return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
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
    setFilters({
      query: '',
      minPrice: null,
      maxPrice: null,
      listingType: 'all',
      propertyType: [],
      bedrooms: null,
      sortBy: 'newest'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-slate-900">Explore Properties</h1>
            <p className="text-slate-500 mt-1">Showing {filteredProperties.length} results</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-start sm:items-center">
             {/* Enhanced Search Bar */}
             <div className="relative w-full sm:w-64 lg:w-80">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
               <input 
                 type="text" 
                 value={filters.query}
                 onChange={(e) => handleFilterChange('query', e.target.value)}
                 placeholder="Search city, type (e.g. Loft), or features..."
                 className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none shadow-sm"
               />
               {filters.query && (
                 <button 
                   onClick={() => handleFilterChange('query', '')}
                   className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                 >
                   <X className="h-3 w-3" />
                 </button>
               )}
             </div>

             <div className="flex items-center gap-3 self-end sm:self-auto">
                <div className="bg-white p-1 rounded-lg shadow-sm border border-slate-200 flex items-center">
                    <button 
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                      title="Grid View"
                    >
                      <Grid className="h-5 w-5" />
                    </button>
                    <button 
                      onClick={() => setViewMode('map')}
                      className={`p-2 rounded-md transition-all ${viewMode === 'map' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                      title="Map View"
                    >
                      <MapIcon className="h-5 w-5" />
                    </button>
                </div>

                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border font-medium transition-all ${showFilters ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'}`}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span className="hidden sm:inline">Filters</span>
                </button>

                <div className="relative">
                    <select 
                      value={filters.sortBy}
                      onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                      className="appearance-none bg-white pl-4 pr-10 py-2.5 rounded-lg border border-slate-200 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer shadow-sm"
                    >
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

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8 animate-in slide-in-from-top-4 duration-200">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                
                {/* Price Range */}
                <div className="col-span-1 md:col-span-2 lg:col-span-1">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Price Range</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number" 
                      value={filters.minPrice || ''}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value ? Number(e.target.value) : null)}
                      placeholder="Min"
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <span className="text-slate-400">-</span>
                    <input 
                      type="number" 
                      value={filters.maxPrice || ''}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : null)}
                      placeholder="Max"
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                  </div>
                </div>

                {/* Listing Type */}
                <div className="lg:col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-2">Listing Type</label>
                   <div className="flex bg-slate-100 p-1 rounded-lg">
                      {['all', 'buy', 'rent'].map((type) => (
                        <button
                          key={type}
                          onClick={() => handleFilterChange('listingType', type)}
                          className={`flex-1 py-1.5 text-sm font-medium rounded-md capitalize transition-all ${filters.listingType === type ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                          {type}
                        </button>
                      ))}
                   </div>
                </div>

                {/* Bedrooms */}
                <div className="lg:col-span-1">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Bedrooms (Min)</label>
                  <select 
                    value={filters.bedrooms || ''}
                    onChange={(e) => handleFilterChange('bedrooms', e.target.value ? Number(e.target.value) : null)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                  >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>

                <div className="hidden lg:block lg:col-span-1">
                  {/* Spacer or additional filter if needed */}
                </div>
                
                {/* Property Type */}
                <div className="col-span-1 md:col-span-4 border-t border-slate-100 pt-6">
                  <label className="block text-sm font-medium text-slate-700 mb-3">Property Type</label>
                  <div className="flex flex-wrap gap-2">
                    {['apartment', 'house', 'loft', 'penthouse'].map((type) => (
                      <button
                        key={type}
                        onClick={() => togglePropertyType(type as PropertyType)}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition-all flex items-center gap-2 ${filters.propertyType.includes(type as PropertyType) ? 'bg-primary-50 border-primary-200 text-primary-700' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                        {filters.propertyType.includes(type as PropertyType) && <Check className="h-3 w-3" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-1 md:col-span-4 flex justify-end border-t border-slate-100 pt-4">
                  <button 
                    onClick={clearFilters}
                    className="text-slate-500 hover:text-slate-700 text-sm font-medium px-4 py-2"
                  >
                    Clear All
                  </button>
                </div>

             </div>
          </div>
        )}

        {/* Content Area */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProperties.length > 0 ? (
              filteredProperties.map(property => (
                <PropertyCard key={property.id} property={property} />
              ))
            ) : (
              <div className="col-span-full py-20 text-center">
                <div className="bg-slate-100 rounded-full h-16 w-16 flex items-center justify-center mx-auto mb-4">
                  <X className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">No properties found</h3>
                <p className="text-slate-500">Try adjusting your filters or search terms.</p>
                <button 
                  onClick={clearFilters}
                  className="mt-4 text-primary-600 font-medium hover:text-primary-700"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        ) : (
          <MapView properties={filteredProperties} />
        )}

      </div>
    </div>
  );
};

export default Explore;