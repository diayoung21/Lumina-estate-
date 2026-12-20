import React, { useState, useEffect, useRef } from 'react';
import { Building2, Search, Menu, X, Heart, Clock, User, LogOut, Shield, Megaphone, Globe, ChevronDown, Check, Wallet } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useProperties } from '../context/PropertyContext';
import { Property } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage, LanguageCode } from '../context/LanguageContext';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { properties } = useProperties();
  const { language, setLanguage, t, availableLanguages, currentLanguageOption } = useLanguage();

  const [showRecent, setShowRecent] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [recentItems, setRecentItems] = useState<Property[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  
  const { user, isAuthenticated, canAccessPayments, openModal, logout } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  const loadRecentItems = () => {
    try {
      const stored = localStorage.getItem('lumina_recently_viewed');
      if (stored) {
        const ids: string[] = JSON.parse(stored);
        const items = ids
          .map(id => properties.find(p => p.id === id))
          .filter((p): p is Property => !!p);
        setRecentItems(items);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleRecent = () => {
    if (!showRecent) loadRecentItems();
    setShowRecent(!showRecent);
    if (showLangMenu) setShowLangMenu(false);
  };

  const toggleLangMenu = () => {
    setShowLangMenu(!showLangMenu);
    if (showRecent) setShowRecent(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowRecent(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setShowLangMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => { if (isOpen) loadRecentItems(); }, [isOpen]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
  };

  const handleSelectLanguage = (code: LanguageCode) => {
    setLanguage(code);
    setShowLangMenu(false);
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
            <div className="hidden sm:ml-8 sm:flex sm:space-x-6 lg:space-x-8">
              <Link to="/" className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium whitespace-nowrap shrink-0 ${isActive('/') ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'}`}>
                {t('nav.home')}
              </Link>
              <Link to="/explore" className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium whitespace-nowrap shrink-0 ${isActive('/explore') ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'}`}>
                {t('nav.explore')}
              </Link>
              {canAccessPayments && (
                <Link to="/payments" className={`inline-flex items-center gap-1.5 px-1 pt-1 border-b-2 text-sm font-medium whitespace-nowrap shrink-0 ${isActive('/payments') ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'}`}>
                  <Wallet className="w-3.5 h-3.5 text-primary-600" />
                  <span>{t('nav.payments')}</span>
                </Link>
              )}
              <Link to="/advertise" className={`inline-flex items-center gap-1.5 px-1 pt-1 border-b-2 text-sm font-medium whitespace-nowrap shrink-0 ${isActive('/advertise') ? 'border-emerald-500 text-slate-900' : 'border-transparent text-slate-500 hover:border-emerald-300 hover:text-slate-700'}`}>
                <Megaphone className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('nav.advertise')}</span>
              </Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium whitespace-nowrap shrink-0 ${isActive('/admin') ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'}`}>
                  {t('nav.admin')}
                </Link>
              )}
            </div>
          </div>

          <div className="hidden sm:ml-6 sm:flex sm:items-center gap-3 md:gap-4">
            
            {/* Language Switcher Dropdown */}
            <div className="relative" ref={langDropdownRef}>
              <button
                onClick={toggleLangMenu}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-all ${
                  showLangMenu ? 'bg-slate-100 border-slate-300 shadow-sm' : ''
                }`}
                title={t('nav.language')}
                aria-label="Select Language"
              >
                <span className="text-sm">{currentLanguageOption.flag}</span>
                <span className="font-bold tracking-wide uppercase">{currentLanguageOption.code}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${showLangMenu ? 'rotate-180 text-slate-600' : ''}`} />
              </button>

              {showLangMenu && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
                    {t('nav.language')}
                  </div>
                  <div className="space-y-0.5">
                    {availableLanguages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => handleSelectLanguage(lang.code)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                          language === lang.code
                            ? 'bg-primary-50 text-primary-700 font-bold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-base">{lang.flag}</span>
                          <div className="text-left">
                            <span className="block leading-tight">{lang.nativeLabel}</span>
                            <span className="text-[10px] text-slate-400 font-normal">{lang.label}</span>
                          </div>
                        </div>
                        {language === lang.code && <Check className="w-4 h-4 text-primary-600" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Search */}
            <Link to="/explore" className="text-slate-500 hover:text-primary-600 transition-colors p-1" title={t('nav.search')}>
              <Search className="h-5 w-5" />
            </Link>

            {/* Recently Viewed */}
            <div className="relative" ref={dropdownRef}>
              <button onClick={toggleRecent} className={`text-slate-500 hover:text-primary-600 transition-colors p-1 ${showRecent ? 'text-primary-600' : ''}`} title={t('nav.recentlyViewed')}>
                <Clock className="h-5 w-5" />
              </button>
              {showRecent && (
                <div className="absolute top-full right-0 mt-3 w-80 bg-white rounded-xl shadow-xl border border-slate-100 p-4 z-50 animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                    <h3 className="font-serif font-bold text-slate-900 text-sm">{t('nav.recentlyViewed')}</h3>
                    <button onClick={() => setShowRecent(false)} className="text-slate-400 hover:text-slate-600">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                    {recentItems.length === 0 ? (
                      <p className="text-slate-400 text-sm text-center py-4">{t('nav.noRecent')}</p>
                    ) : (
                      recentItems.map(item => (
                        <Link to={`/property/${item.id}`} key={item.id} onClick={() => setShowRecent(false)} className="flex gap-3 group hover:bg-slate-50 p-2 rounded-lg transition-colors">
                          <img src={item.imageUrl} alt="" referrerPolicy="no-referrer" className="w-16 h-12 object-cover rounded-md" />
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

            {/* Saved Properties */}
            <Link to="/saved" className={`text-slate-500 hover:text-red-500 transition-colors p-1 ${isActive('/saved') ? 'text-red-500' : ''}`} title={t('nav.savedProperties')}>
              <Heart className={`h-5 w-5 ${isActive('/saved') ? 'fill-red-500' : ''}`} />
            </Link>

            {/* Auth / Profile */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                <div className="flex flex-col text-right">
                  <span className="text-sm font-bold text-slate-900">{user?.name}</span>
                  <button onClick={logout} className="text-xs text-slate-500 hover:text-red-600 text-right">
                    {t('nav.signOut')}
                  </button>
                </div>
                <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold border ${user?.role === 'admin' ? 'bg-slate-900 text-white border-slate-900' : 'bg-primary-100 text-primary-600 border-primary-200'}`}>
                  {user?.role === 'admin' ? <Shield className="h-4 w-4" /> : user?.name.charAt(0).toUpperCase()}
                </div>
              </div>
            ) : (
              <button onClick={openModal} className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm hover:shadow">
                {t('nav.signIn')}
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="-mr-2 flex items-center sm:hidden gap-2">
            <div className="relative" ref={langDropdownRef}>
              <button
                onClick={toggleLangMenu}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200"
              >
                <span>{currentLanguageOption.flag}</span>
                <span className="uppercase text-[11px]">{currentLanguageOption.code}</span>
              </button>

              {showLangMenu && (
                <div className="absolute top-full right-0 mt-2 w-44 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in duration-150">
                  {availableLanguages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs ${
                        language === lang.code ? 'bg-primary-50 text-primary-700 font-bold' : 'text-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.nativeLabel}</span>
                      </span>
                      {language === lang.code && <Check className="w-3.5 h-3.5 text-primary-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={() => setIsOpen(!isOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="sm:hidden bg-white border-t border-slate-100 max-h-[calc(100vh-4rem)] overflow-y-auto">
          
          {/* Mobile Language Switcher Selector */}
          <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              {t('nav.language')}:
            </span>
            <div className="flex items-center gap-1">
              {availableLanguages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                    language === lang.code
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{lang.flag}</span>
                  <span className="uppercase">{lang.code}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 pb-3 space-y-1">
            <Link to="/" onClick={() => setIsOpen(false)} className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/') ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'}`}>
              {t('nav.home')}
            </Link>
            <Link to="/explore" onClick={() => setIsOpen(false)} className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/explore') ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'}`}>
              {t('nav.explore')}
            </Link>
            {canAccessPayments && (
              <Link to="/payments" onClick={() => setIsOpen(false)} className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/payments') ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'}`}>
                {t('nav.payments')}
              </Link>
            )}
            <Link to="/advertise" onClick={() => setIsOpen(false)} className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/advertise') ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'}`}>
              {t('nav.advertisingRoom')}
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" onClick={() => setIsOpen(false)} className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${isActive('/admin') ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'}`}>
                {t('nav.adminDashboard')}
              </Link>
            )}
          </div>

          {recentItems.length > 0 && (
            <div className="border-t border-slate-100 pt-4 pb-4">
              <div className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                {t('nav.recentlyViewed')}
              </div>
              <div className="space-y-3 px-4">
                {recentItems.map(item => (
                  <Link key={item.id} to={`/property/${item.id}`} onClick={() => setIsOpen(false)} className="flex items-center gap-3 py-2">
                    <img src={item.imageUrl} alt="" referrerPolicy="no-referrer" className="w-12 h-12 object-cover rounded-lg" />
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
            <Link to="/saved" onClick={() => setIsOpen(false)} className={`flex items-center justify-center gap-2 border border-slate-200 rounded-lg py-2.5 font-medium hover:bg-slate-50 ${isActive('/saved') ? 'bg-slate-50 text-primary-600 border-primary-200' : 'text-slate-600'}`}>
              <Heart className={`h-4 w-4 ${isActive('/saved') ? 'fill-primary-600' : ''}`} /> {t('nav.savedProperties')}
            </Link>
            {isAuthenticated ? (
              <button onClick={() => { logout(); setIsOpen(false); }} className="flex items-center justify-center gap-2 bg-slate-100 text-slate-700 rounded-lg py-2.5 font-medium hover:bg-slate-200">
                <LogOut className="h-4 w-4" /> {t('nav.signOut')} ({user?.name.split(' ')[0]})
              </button>
            ) : (
              <button onClick={() => { openModal(); setIsOpen(false); }} className="bg-primary-600 text-white rounded-lg py-2.5 font-medium hover:bg-primary-700 flex items-center justify-center gap-2">
                <User className="h-4 w-4" /> {t('nav.signInRegister')}
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
