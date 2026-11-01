import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Search, ArrowRight, Shield, Globe, Star, Sparkles, 
  Megaphone, Wallet, CheckCircle2, Building2, MapPin 
} from 'lucide-react';
import { useProperties } from '../context/PropertyContext';
import PropertyCard from '../components/PropertyCard';
import { AdBanner } from '../components/AdBanner';
import { COUNTRIES_DATA } from '../constants';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const { properties } = useProperties();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm) {
      navigate('/explore');
    }
  };

  const featuredProperties = properties.slice(0, 6);

  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* Hero Section */}
      <section className="relative h-[660px] flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/hero-mansion.png" 
            alt="Lumina Luxury Cliffside Estate" 
            className="w-full h-full object-cover scale-105"
            onError={(e) => {
              // Fallback to high-res architectural estate if local image isn't available
              e.currentTarget.src = "https://images.unsplash.com/photo-1600596542815-60c37c663d1e?auto=format&fit=crop&w=2940&q=80";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/30"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 backdrop-blur-md border border-white/20 text-white mb-6 animate-in fade-in duration-300">
            <Globe className="w-3.5 h-3.5 text-primary-300" /> Curated Global Estates &bull; 8+ Premier Destinations
          </div>

          <h1 className="text-4xl sm:text-6xl font-serif font-bold mb-6 leading-tight drop-shadow-lg">
            Find Your Sanctuary <br />
            <span className="text-primary-300">Live Your Legacy</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-200 mb-8 font-light max-w-2xl mx-auto drop-shadow-md">
            Discover verified luxury apartments, penthouses, and private estates across the United States, Europe, Asia, and Oceania.
          </p>

          <form onSubmit={handleSearch} className="max-w-2xl mx-auto bg-white p-2 rounded-2xl shadow-2xl flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center px-4 h-14 bg-slate-50 rounded-xl border border-transparent focus-within:border-primary-500 focus-within:bg-white transition-all">
              <Search className="h-5 w-5 text-slate-400 mr-3 shrink-0" />
              <input 
                type="text" 
                placeholder="Search country, city, street, or property type..." 
                className="w-full bg-transparent border-none outline-none text-slate-900 placeholder-slate-400 text-sm font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              type="submit"
              className="h-14 px-8 bg-slate-900 hover:bg-primary-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm shadow-lg hover:shadow-primary-600/25"
            >
              Explore Catalog
            </button>
          </form>
        </div>
      </section>

      {/* Global Sponsor Banner if active */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <AdBanner placement="hero" />
      </div>

      {/* Global Destinations / Country Hub (All Non-African Countries) */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary-600 mb-1 block">
                International Portfolio
              </span>
              <h2 className="text-3xl font-serif font-bold text-slate-900">
                Explore Premier Destinations
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                At least 20 active live rentals and purchases in each global region
              </p>
            </div>
            <Link 
              to="/explore"
              className="inline-flex items-center text-sm font-bold text-primary-600 hover:text-primary-700 transition-colors"
            >
              View all countries <ArrowRight className="ml-1.5 w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
            {COUNTRIES_DATA.map(country => {
              const count = properties.filter(p => p.location.includes(country.name) || p.address.includes(country.name)).length;
              return (
                <div
                  key={country.name}
                  onClick={() => navigate(`/explore`)}
                  className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-5 hover:border-slate-300 hover:bg-white hover:shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl">{country.flag}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-50 text-primary-700">
                      {count || 20} Listings
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-slate-900 text-base group-hover:text-primary-600 transition-colors">
                    {country.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                    {country.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary-600 mb-1 block">
                Exclusive Selection
              </span>
              <h2 className="text-3xl font-serif font-bold text-slate-900 mb-2">
                Featured Global Residences
              </h2>
              <p className="text-slate-500 text-sm">
                Handpicked luxury apartments, villas, and penthouses
              </p>
            </div>
            <Link 
              to="/explore"
              className="group flex items-center text-primary-600 font-bold text-sm hover:text-primary-700 transition-colors"
            >
              View all listings
              <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProperties.map(prop => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>
      </section>

      {/* Advertising Portal Promotion Room Section */}
      <section className="py-20 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <Megaphone className="w-3.5 h-3.5" /> Advertising & Sponsorship Room
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
                Showcase Your Brand to International Real Estate Buyers
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">
                Connect your brokerage, private development, or architectural studio directly with high-net-worth investors across our global network. Fast, frictionless settlement with USDT stablecoin.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">USDT Crypto Checkout</h4>
                    <p className="text-xs text-slate-400 mt-0.5">TRC20, ERC20, BEP20, Polygon & Solana support</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary-500/10 text-primary-400 rounded-xl border border-primary-500/20">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Non-African Focus</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Direct target reach in US, UK, UAE, EU, Japan, AU</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Link
                  to="/advertise"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl text-sm shadow-xl shadow-emerald-500/25 transition-all hover:scale-105"
                >
                  Enter Advertising Room <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700 shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                  <span className="font-bold text-sm text-slate-200">Advertising Tier Summary</span>
                  <span className="text-xs font-mono text-emerald-400">Flat Rates in USDT</span>
                </div>
                
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700 flex justify-between items-center text-sm">
                  <div>
                    <div className="font-bold text-white">Standard Card Placement</div>
                    <div className="text-xs text-slate-400">7 Days Run</div>
                  </div>
                  <div className="font-serif font-black text-emerald-400 text-base">50 USDT</div>
                </div>

                <div className="p-3 bg-slate-900/80 rounded-xl border border-emerald-500/40 flex justify-between items-center text-sm">
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      Featured Spotlight <span className="px-1.5 py-0.2 bg-emerald-500 text-slate-950 text-[9px] font-black rounded">POPULAR</span>
                    </div>
                    <div className="text-xs text-slate-400">14 Days Run + Top Placement</div>
                  </div>
                  <div className="font-serif font-black text-emerald-400 text-base">120 USDT</div>
                </div>

                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700 flex justify-between items-center text-sm">
                  <div>
                    <div className="font-bold text-white">Global Billboard Hero</div>
                    <div className="text-xs text-slate-400">30 Days Run + Exclusive Hero</div>
                  </div>
                  <div className="font-serif font-black text-emerald-400 text-base">250 USDT</div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Trust and Verification */}
      <section className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100">
              <div className="w-14 h-14 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
                <Shield className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2 font-serif">Verified Live Listings</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Every property is directly sourced and confirmed active in local real estate registries.</p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100">
              <div className="w-14 h-14 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
                <Globe className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2 font-serif">Non-African Global Reach</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Comprehensive datasets across North America, Europe, Asia Pacific, and the Middle East.</p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
                <Wallet className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2 font-serif">Crypto Advertising Gate</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Instant multi-network USDT wallet modal payments for sponsors and brokers.</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
