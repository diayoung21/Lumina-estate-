import React, { useState, useEffect } from 'react';
import { Property } from '../types';
import { MapPin, Bed, Bath, Expand, Heart, Star, Share2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShareModal } from './ShareModal';

interface PropertyCardProps {
  property: Property;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { isAuthenticated, openModal } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      setIsLiked(false);
      return;
    }

    try {
      const saved = localStorage.getItem('lumina_saved_properties');
      if (saved) {
        const savedIds: string[] = JSON.parse(saved);
        setIsLiked(savedIds.includes(property.id));
      }
    } catch (e) {
      console.error('Error reading saved properties', e);
    }
  }, [property.id, isAuthenticated]);

  const toggleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      openModal();
      return;
    }

    try {
      const saved = localStorage.getItem('lumina_saved_properties');
      let savedIds: string[] = saved ? JSON.parse(saved) : [];

      if (isLiked) {
        savedIds = savedIds.filter(id => id !== property.id);
      } else {
        if (!savedIds.includes(property.id)) {
          savedIds.push(property.id);
        }
      }

      localStorage.setItem('lumina_saved_properties', JSON.stringify(savedIds));
      setIsLiked(!isLiked);
      
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error('Error updating saved properties', e);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <>
      <Link to={`/property/${property.id}`} className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 relative translate-y-0 hover:-translate-y-2">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          {/* Shimmer Effect */}
          {!imageLoaded && (
            <div className="absolute inset-0 z-10 bg-slate-200 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
            </div>
          )}
          
          <img
            src={property.imageUrl}
            alt={property.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageLoaded(true)}
            className={`w-full h-full object-cover transform transition-all duration-700 group-hover:scale-110 ${imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}
          />
          
          <div className="absolute top-4 left-4 z-20 flex gap-2">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-900 shadow-sm">
              {property.listingType === 'buy' ? 'For Sale' : 'For Rent'}
            </span>
          </div>

          <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsShareModalOpen(true);
              }}
              className="p-2.5 bg-white/90 backdrop-blur-md rounded-full shadow-md hover:bg-white text-slate-600 hover:text-primary-600 transition-all transform active:scale-90"
              title="Share Property"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button 
              onClick={toggleLike}
              className="p-2.5 bg-white/90 backdrop-blur-md rounded-full shadow-md hover:bg-white transition-all transform active:scale-90"
              title={isLiked ? "Saved to favorites" : "Save to favorites"}
            >
              <Heart className={`h-4 w-4 transition-colors ${isLiked ? 'fill-red-500 text-red-500' : 'text-slate-400 group-hover:text-red-500'}`} />
            </button>
          </div>

          <div className="absolute bottom-4 left-4 z-20">
            {property.listingStatus === 'verified' ? (
              <div className="bg-slate-900/85 backdrop-blur-sm px-2.5 py-1 rounded-lg text-white flex items-center gap-1.5 text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                <span className="font-semibold">Verified</span>
              </div>
            ) : typeof property.rating === 'number' ? (
              <div className="bg-slate-900/80 backdrop-blur-sm px-2 py-1 rounded-lg text-white flex items-center gap-1 text-xs">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="font-bold">{property.rating}</span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="p-6">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-600 transition-colors line-clamp-1 flex-1">
              {property.title}
            </h3>
          </div>
          
          <div className="flex items-center text-slate-500 text-xs mb-4">
            <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
            <span className="truncate">{property.location}</span>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-50">
            <div className="flex gap-4">
              <div className="flex items-center text-slate-600">
                <Bed className="h-4 w-4 mr-1.5 text-slate-400" />
                <span className="text-sm font-medium">{property.bedrooms}</span>
              </div>
              <div className="flex items-center text-slate-600">
                <Bath className="h-4 w-4 mr-1.5 text-slate-400" />
                <span className="text-sm font-medium">{property.bathrooms}</span>
              </div>
              {property.sqft > 0 ? (
                <div className="flex items-center text-slate-600">
                  <Expand className="h-4 w-4 mr-1.5 text-slate-400" />
                  <span className="text-sm font-medium">{property.displaySize || property.sqft.toLocaleString()}</span>
                </div>
              ) : property.displaySize ? (
                <div className="flex items-center text-slate-600">
                  <Expand className="h-4 w-4 mr-1.5 text-slate-400" />
                  <span className="text-sm font-medium">{property.displaySize}</span>
                </div>
              ) : null}
            </div>
            
            <div className="text-right">
              <p className="text-base sm:text-lg font-bold text-primary-600 leading-tight">
                {property.displayPrice || formatPrice(property.price)}
                {property.listingType === 'rent' && !(property.displayPrice || '').toLowerCase().includes('pcm') && !(property.displayPrice || '').toLowerCase().includes('/mo') && (
                  <span className="text-xs font-normal text-slate-400 ml-0.5">/mo</span>
                )}
              </p>
              {property.currency && property.currency !== 'USD' && (
                <p className="text-[11px] text-slate-400 font-medium">
                  ≈ {formatPrice(property.price)} USD{property.listingType === 'rent' ? '/mo' : ''}
                </p>
              )}
            </div>
          </div>
        </div>
        
        <style>{`
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
        `}</style>
      </Link>

      {/* Share Modal */}
      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        property={property} 
      />
    </>
  );
};

export default PropertyCard;