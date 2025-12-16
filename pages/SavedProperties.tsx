import React, { useState, useEffect } from 'react';
import { Property } from '../types';
import { PROPERTIES } from '../constants';
import PropertyCard from '../components/PropertyCard';
import { Heart, ChevronLeft, Search, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SavedProperties: React.FC = () => {
  const [savedItems, setSavedItems] = useState<Property[]>([]);
  const { isAuthenticated, openModal } = useAuth();

  const loadSaved = () => {
    try {
      const stored = localStorage.getItem('lumina_saved_properties');
      if (stored) {
        const ids: string[] = JSON.parse(stored);
        const items = ids
          .map(id => PROPERTIES.find(p => p.id === id))
          .filter((p): p is Property => !!p);
        setSavedItems(items);
      } else {
        setSavedItems([]);
      }
    } catch (e) {
      console.error(e);
      setSavedItems([]);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadSaved();
    } else {
      setSavedItems([]);
    }

    const handleStorageChange = () => {
      if (isAuthenticated) loadSaved();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
        <div className="min-h-screen bg-slate-50 pt-8 pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-4 mb-8">
                    <Link to="/" className="p-2 rounded-full hover:bg-slate-200 transition-colors text-slate-500">
                        <ChevronLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-slate-900 flex items-center gap-3">
                            Saved Properties <Heart className="h-6 w-6 text-slate-300" />
                        </h1>
                    </div>
                </div>

                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="bg-slate-100 p-6 rounded-full mb-6">
                        <Heart className="h-10 w-10 text-slate-300" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Sign in to view saved properties</h2>
                    <p className="text-slate-500 max-w-md mb-8">
                        Create an account or log in to save your favorite homes and access them from any device.
                    </p>
                    <button 
                        onClick={openModal}
                        className="bg-primary-600 hover:bg-primary-700 text-white font-medium px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-primary-600/25 flex items-center gap-2"
                    >
                        <User className="h-4 w-4" /> Sign In
                    </button>
                </div>
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center gap-4 mb-8">
            <Link to="/" className="p-2 rounded-full hover:bg-slate-200 transition-colors text-slate-500">
                <ChevronLeft className="h-5 w-5" />
            </Link>
            <div>
                <h1 className="text-3xl font-serif font-bold text-slate-900 flex items-center gap-3">
                    Saved Properties <Heart className="h-6 w-6 text-red-500 fill-red-500" />
                </h1>
                <p className="text-slate-500 mt-1">
                    {savedItems.length} {savedItems.length === 1 ? 'property' : 'properties'} saved
                </p>
            </div>
        </div>

        {savedItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {savedItems.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-slate-100 p-6 rounded-full mb-6">
                <Heart className="h-10 w-10 text-slate-300" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">No saved properties yet</h2>
            <p className="text-slate-500 max-w-md mb-8">
                Start exploring and tap the heart icon on properties you love to save them here for later.
            </p>
            <Link 
                to="/explore" 
                className="bg-primary-600 hover:bg-primary-700 text-white font-medium px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-primary-600/25 flex items-center gap-2"
            >
                <Search className="h-4 w-4" /> Start Exploring
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedProperties;