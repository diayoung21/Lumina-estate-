import React, { useState, useEffect, useRef } from 'react';
import { Building2, Search, Menu, X, Heart, Clock, User, LogOut, Shield } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { PROPERTIES } from '../constants';
import { Property } from '../types';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const [showRecent, setShowRecent] = useState(false);
  const [recentItems, setRecentItems] = useState<Property[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { user, isAuthenticated, openModal, logout } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  // Load recent items from local storage
  const loadRecentItems = () => {
    try {
      const stored = localStorage.getItem('lumina_recently_viewed');
      if (stored) {
        const ids: string[] = JSON.parse(stored);
        const items = ids
          .map(id => PROPERTIES.find(p => p.id === id))
          .filter((p): p is Property => !!p);
        setRecentItems(items);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleRecent = () => {
    if (!showRecent) {
      loadRecentItems();
    }
    setShowRecent(!showRecent);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowRecent(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Load recent items for mobile menu when it opens
  useEffect(() => {
    if (isOpen) {
      loadRecentItems();
    }
  }, [isOpen]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <Building2 className="h-8 w-8 text-primary-600" />
              <span className="font-serif text-2xl font-bold text-slate-900 tracking-tight">Lumina</span>
            </Link>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
              <Link
                to="/"
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${isActive('/') ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'}`}
              >
                Home
              </Link>
              <Link
                to="/explore"
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${isActive('/explore') ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'}`}
              >
                Explore
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${isActive('/admin') ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'}`}
                >
                  Admin
                </Link>
              )}
            </div>
          </div>
          <div className="hidden sm:ml-6 sm:flex sm:items-center gap-4">
             <Link to="/explore" className="text-slate-500 hover:text-primary-600 transition-colors">
               <Search className="h-5 w-5" />
             </Link>
             
             {/* Recently Viewed Dropdown */}
             <div className="relative" ref={dropdownRef}>
               <button 
                onClick={toggleRecent}
                className={`text-slate-500 hover:text-primary-600 transition-colors ${showRecent ? 'text-primary-600' : ''}`}
                title="Recently Viewed"
               >
                 <Clock className="h-5 w-5" />
               </button>

               {showRecent && (
                 <div className="absolute top-full right-0 mt-3 w-80 bg-white rounded-xl shadow-xl border border-slate-100 p-4 z-50 animate-in fade-in zoom-in-95 duration-200">
                    <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                      <h3 className="font-serif font-bold text-slate-900 text-sm">Recently Viewed</h3>
                      <button onClick={() => setShowRecent(false)} className="text-slate-400 hover:text-slate-600">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                        {recentItems.length === 0 ? (
                            <p className="text-slate-400 text-sm text-center py-4">No recent properties</p>
                        ) : (
                            recentItems.map(item => (
                                <Link 
                                  to={`/property/${item.id}`} 
                                  key={item.id} 
                                  onClick={() => setShowRecent(false)} 
                                  className="flex gap-3 group hover:bg-slate-50 p-2 rounded-lg transition-colors"
                                >
                                    <img src={item.imageUrl} alt="" className="w-16 h-12 object-cover rounded-md" />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-medium text-slate-900 truncate group-hover:text-primary-600">{item.title}</h4>
                                        <p className="text-xs text-slate-500 mt-0.5">{item.location}</p>
                                        <p className="text-xs text-primary-600 font-semibold mt-0.5">{formatPrice(item.price)}</p>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                 </div>
               )}
             </div>

             <Link to="/saved" className={`text-slate-500 hover:text-red-500 transition-colors ${isActive('/saved') ? 'text-red-500' : ''}`}>
               <Heart className={`h-5 w-5 ${isActive('/saved') ? 'fill-red-500' : ''}`} />
             </Link>
             
             {isAuthenticated ? (
                <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                   <div className="flex flex-col text-right">
                      <span className="text-sm font-bold text-slate-900">{user?.name}</span>
                      <button onClick={logout} className="text-xs text-slate-500 hover:text-red-600 text-right">Sign out</button>
                   </div>
                   <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold border ${user?.role === 'admin' ? 'bg-slate-900 text-white border-slate-900' : 'bg-primary-100 text-primary-600 border-primary-200'}`}>
                      {user?.role === 'admin' ? <Shield className="h-4 w-4" /> : user?.name.charAt(0).toUpperCase()}
                   </div>
                </div>
             ) : (
                <button 
                  onClick={openModal}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm hover:shadow"
                >
                  Sign In
                </button>
             )}

          </div>
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="sm:hidden bg-white border-t border-slate-100 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="pt-2 pb-3 space-y-1">
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/') ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'}`}
            >
              Home
            </Link>
            <Link
              to="/explore"
              onClick={() => setIsOpen(false)}
              className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/explore') ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'}`}
            >
              Explore
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/admin') ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'}`}
              >
                Admin Dashboard
              </Link>
            )}
          </div>
          
          {/* Recent Items in Mobile Menu */}
          {recentItems.length > 0 && (
             <div className="border-t border-slate-100 pt-4 pb-4">
                <div className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Recently Viewed</div>
                <div className="space-y-3 px-4">
                  {recentItems.map(item => (
                    <Link 
                      key={item.id} 
                      to={`/property/${item.id}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 py-2"
                    >
                       <img src={item.imageUrl} alt="" className="w-12 h-12 object-cover rounded-lg" />
                       <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                          <p className="text-xs text-primary-600 font-semibold">{formatPrice(item.price)}</p>
                       </div>
                    </Link>
                  ))}
                </div>
             </div>
          )}

          <div className="border-t border-slate-100 pt-4 pb-4 px-4 flex flex-col gap-3">
             <Link 
               to="/saved"
               onClick={() => setIsOpen(false)}
               className={`flex items-center justify-center gap-2 border border-slate-200 rounded-lg py-2.5 font-medium hover:bg-slate-50 ${isActive('/saved') ? 'bg-slate-50 text-primary-600 border-primary-200' : 'text-slate-600'}`}
             >
               <Heart className={`h-4 w-4 ${isActive('/saved') ? 'fill-primary-600' : ''}`} /> Saved Properties
             </Link>
             
             {isAuthenticated ? (
               <button 
                 onClick={() => { logout(); setIsOpen(false); }}
                 className="flex items-center justify-center gap-2 bg-slate-100 text-slate-700 rounded-lg py-2.5 font-medium hover:bg-slate-200"
               >
                 <LogOut className="h-4 w-4" /> Sign Out ({user?.name.split(' ')[0]})
               </button>
             ) : (
               <button 
                 onClick={() => { openModal(); setIsOpen(false); }}
                 className="bg-primary-600 text-white rounded-lg py-2.5 font-medium hover:bg-primary-700 flex items-center justify-center gap-2"
               >
                 <User className="h-4 w-4" /> Sign In / Register
               </button>
             )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;