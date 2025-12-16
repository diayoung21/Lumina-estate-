import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Shield, Globe, Star } from 'lucide-react';
import { PROPERTIES } from '../constants';
import PropertyCard from '../components/PropertyCard';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = React.useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm) {
      // Pass search term via state or url params. For simplicity, we just nav.
      // In a real app we'd use context or URL query params more robustly.
      navigate('/explore');
    }
  };

  const featuredProperties = PROPERTIES.slice(0, 3);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1600596542815-60c37c663d1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2940&q=80" 
            alt="Luxury Home" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
          <h1 className="text-5xl md:text-6xl font-serif font-bold mb-6 leading-tight drop-shadow-lg">
            Find Your Sanctuary <br />
            <span className="text-primary-300">Live Your Legacy</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-100 mb-10 font-light max-w-2xl mx-auto drop-shadow-md">
            Discover exclusive apartments and luxury homes curated for your lifestyle.
          </p>

          <form onSubmit={handleSearch} className="max-w-2xl mx-auto bg-white p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center px-4 h-14 bg-slate-50 rounded-xl border border-transparent focus-within:border-primary-500 focus-within:bg-white transition-all">
              <Search className="h-5 w-5 text-slate-400 mr-3" />
              <input 
                type="text" 
                placeholder="City, Neighborhood, or Address" 
                className="w-full bg-transparent border-none outline-none text-slate-900 placeholder-slate-400"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              type="submit"
              className="h-14 px-8 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-all flex items-center justify-center gap-2 text-lg shadow-lg hover:shadow-primary-600/25"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-serif font-bold text-slate-900 mb-2">Featured Residences</h2>
              <p className="text-slate-500">Handpicked properties just for you</p>
            </div>
            <button 
              onClick={() => navigate('/explore')}
              className="group flex items-center text-primary-600 font-medium hover:text-primary-700 transition-colors"
            >
              View all listings
              <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProperties.map(prop => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>
      </section>

      {/* Features/Stats */}
      <section className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="p-6 rounded-2xl bg-slate-50">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Verified Listings</h3>
              <p className="text-slate-500">Every home is visited and inspected by our team to ensure quality.</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Global Reach</h3>
              <p className="text-slate-500">Access exclusive real estate opportunities in top cities worldwide.</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Star className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">AI Concierge</h3>
              <p className="text-slate-500">Find your dream home faster with our smart AI-powered assistant.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
