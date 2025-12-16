import React, { useState, useEffect } from 'react';
import { Property } from '../types';
import { MapPin, Bed, Bath, Expand, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface PropertyCardProps {
  property: Property;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const [isLiked, setIsLiked] = useState(false);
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
      
      // Dispatch storage event to notify other components if needed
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
    <Link to={`/property/${property.id}`} className="group block bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 relative">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={property.imageUrl}
          alt={property.title}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transform group-hover:scale-105 transition-all duration-700 ease-in-out ${
            imageLoaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'
          }`}
        />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-slate-800 shadow-sm z-10">
          {property.listingType === 'buy' ? 'For Sale' : 'For Rent'}
        </div>
        
        <button 
          onClick={toggleLike}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-200 shadow-sm z-10 ${
            isLiked 
              ? 'bg-white text-red-500 scale-110' 
              : 'bg-white/20 text-white hover:bg-white hover:text-red-500'
          }`}
          aria-label={isLiked ? "Remove from saved" : "Save property"}
        >
          <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 z-10">
          <p className="text-white font-bold text-xl drop-shadow-md">
            {formatPrice(property.price)}
            {property.listingType === 'rent' && <span className="text-sm font-normal opacity-90">/mo</span>}
          </p>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
           <h3 className="font-serif text-lg font-semibold text-slate-900 line-clamp-1 group-hover:text-primary-600 transition-colors">
            {property.title}
          </h3>
        </div>
        
        <div className="flex items-center text-slate-500 text-sm mb-4">
          <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
          <span className="truncate">{property.location}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm text-slate-600 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-1">
            <Bed className="h-4 w-4 text-slate-400" />
            <span className="font-medium">{property.bedrooms}</span> <span className="text-xs">Beds</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="h-4 w-4 text-slate-400" />
            <span className="font-medium">{property.bathrooms}</span> <span className="text-xs">Baths</span>
          </div>
          <div className="flex items-center gap-1">
            <Expand className="h-4 w-4 text-slate-400" />
            <span className="font-medium">{property.sqft}</span> <span className="text-xs">Sqft</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;