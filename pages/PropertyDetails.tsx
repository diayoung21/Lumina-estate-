import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProperties } from '../context/PropertyContext';
import { MapPin, Bed, Bath, Expand, Check, ChevronLeft, Star, X, ZoomIn, ZoomOut, ChevronRight, Maximize2, Trash2, Edit3, ShieldAlert, MessageCircle, Share2, Wallet, Lock, Loader2, ExternalLink, ShieldCheck, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AdBanner } from '../components/AdBanner';
import { ShareModal } from '../components/ShareModal';
import { VirtualTourModal } from '../components/VirtualTourModal';
import { isPremiumListing } from '../utils/propertyTier';

const PropertyDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProperty, removeProperty } = useProperties();
  const property = id ? getProperty(id) : undefined;
  const { user, authToken, isAuthenticated, canAccessPayments, openModal } = useAuth();

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [agentMessage, setAgentMessage] = useState('');
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const [whatsappReadyUrl, setWhatsappReadyUrl] = useState<string | null>(null);
  const allImages = property ? [property.imageUrl, ...(property.images || [])] : [];
  const isPremium = isPremiumListing(property);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (property) {
      try {
        const stored = localStorage.getItem('lumina_recently_viewed');
        let recent: string[] = stored ? JSON.parse(stored) : [];
        recent = recent.filter(pid => pid !== property.id);
        recent.unshift(property.id);
        recent = recent.slice(0, 5);
        localStorage.setItem('lumina_recently_viewed', JSON.stringify(recent));
      } catch (e) {
        console.error('Failed to save recent view', e);
      }
    }
  }, [property]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isLightboxOpen) return;
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowRight') handleNextImage();
      if (e.key === 'ArrowLeft') handlePrevImage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, activeImageIndex, allImages.length]);

  const handleNextImage = () => {
    setIsZoomed(false);
    setActiveImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const handlePrevImage = () => {
    setIsZoomed(false);
    setActiveImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const openLightbox = (index: number) => {
    setActiveImageIndex(index);
    setIsLightboxOpen(true);
    setIsZoomed(false);
  };

  useEffect(() => {
    setWhatsappReadyUrl(null);
    setWhatsappError(null);
  }, [agentMessage, isAuthenticated, property?.id]);

  const handleSendWhatsApp = async () => {
    if (!isAuthenticated || !authToken) {
      openModal();
      return;
    }
    if (!property) return;

    const defaultText = `Hello ${property.agent?.name || 'Lumina Estates'}, I'm interested in "${property.title}" (${property.location}).`;
    const message = (agentMessage.trim() || defaultText).slice(0, 500);

    setIsSendingWhatsApp(true);
    setWhatsappError(null);
    try {
      const res = await fetch('/api/agent-whatsapp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ message }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setWhatsappError('Please sign in again to message the agent.');
        openModal();
        return;
      }
      if (!res.ok || typeof data.url !== 'string') {
        setWhatsappError(data.error || 'Could not start WhatsApp chat. Please try again.');
        return;
      }
      setWhatsappReadyUrl(data.url);
      const link = document.createElement('a');
      link.href = data.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setWhatsappError('Network error. Please try again.');
    } finally {
      setIsSendingWhatsApp(false);
    }
  };

  const handleDeleteProperty = () => {
    if (!property) return;
    if (window.confirm(`Are you sure you want to PERMANENTLY delete "${property.title}"? This action cannot be undone.`)) {
      removeProperty(property.id);
      navigate('/explore');
    }
  };

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Property Not Found</h2>
        <Link to="/explore" className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"><ChevronLeft className="h-4 w-4" /> Back to Listings</Link>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Admin Action Bar */}
      {isAdmin && (
        <div className="bg-slate-900 text-white py-3 px-4 flex items-center justify-between sticky top-16 z-[45] shadow-lg border-b border-slate-700">
           <div className="flex items-center gap-2">
              <div className="p-1.5 bg-primary-600 rounded">
                <ShieldAlert className="h-4 w-4 text-white" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Admin Controls</span>
           </div>
           <div className="flex items-center gap-3">
              <Link 
                to="/admin" 
                state={{ editProperty: property }}
                className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-md transition-all text-xs font-bold"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit Listing
              </Link>
              <button 
                onClick={handleDeleteProperty}
                className="flex items-center gap-2 px-3 py-1.5 bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white rounded-md transition-all text-xs font-bold border border-red-600/30"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Permanently
              </button>
           </div>
        </div>
      )}

      <div className="h-[50vh] md:h-[60vh] relative bg-slate-900 group overflow-hidden">
        <img src={property.imageUrl} alt={property.title} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
        <div className="absolute top-6 left-6 z-10 flex gap-2">
           <Link to="/explore" className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md hover:bg-white hover:text-slate-900 text-white rounded-lg transition-all text-sm font-medium"><ChevronLeft className="h-4 w-4" /> Back</Link>
        </div>
        <div className="absolute top-6 right-6 z-10 flex items-center gap-2.5">
          <button 
            onClick={() => setIsShareModalOpen(true)} 
            className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md hover:bg-white hover:text-slate-900 text-white rounded-lg transition-all text-sm font-medium shadow-lg group active:scale-95" 
            title="Share Property & QR Code"
          >
            <Share2 className="h-4 w-4 transition-transform group-hover:scale-110" />
            <span>Share</span>
          </button>
          <button 
            onClick={() => openLightbox(0)} 
            className="p-2.5 bg-white/20 backdrop-blur-md hover:bg-white hover:text-slate-900 text-white rounded-lg transition-all shadow-lg active:scale-95" 
            title="Inspect Images"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        {/* 360-Degree Virtual Tour Overlay Button (Premium Listings Only) */}
        {isPremium && (
          <div className="absolute top-[42%] md:top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <button
              type="button"
              onClick={() => setIsTourOpen(true)}
              aria-label={`Launch 360-degree virtual tour for ${property.title}`}
              className="group/tour inline-flex items-center gap-3 px-6 py-3.5 min-h-[48px] rounded-xl bg-slate-950/75 hover:bg-slate-950/90 backdrop-blur-md text-white border border-white/25 shadow-2xl transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
            >
              <span className="w-8 h-8 rounded-lg bg-white/15 group-hover/tour:bg-primary-600 transition-colors flex items-center justify-center shrink-0">
                <svg
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 12c0 2.76 4.48 5 10 5s10-2.24 10-5" />
                  <path d="M12 7c5.52 0 10 2.24 10 5" strokeDasharray="2 3" />
                  <path d="M14 14.5l-2 2.5 2 2.5" />
                  <circle cx="12" cy="10" r="2.2" />
                </svg>
              </span>
              <span className="text-sm font-semibold tracking-tight">360° Virtual Tour</span>
              <span className="hidden sm:inline text-xs text-slate-300 font-normal tabular-nums" aria-hidden="true">
                · {allImages.length} {allImages.length === 1 ? 'View' : 'Views'}
              </span>
            </button>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 pointer-events-none">
          <div className="max-w-7xl mx-auto">
             <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="text-white">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                     <span className="px-3 py-1 bg-primary-600 rounded-full text-xs font-bold uppercase tracking-wider">{property.listingType === 'buy' ? 'For Sale' : 'For Rent'}</span>
                     {property.listingStatus === 'verified' ? (
                       <span className="px-3 py-1 bg-emerald-600/90 backdrop-blur-sm rounded-full text-xs font-bold tracking-wide flex items-center gap-1.5">
                         <ShieldCheck className="h-3.5 w-3.5" /> Verified Listing
                       </span>
                     ) : typeof property.rating === 'number' ? (
                       <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1"><Star className="h-3 w-3 fill-yellow-400 text-yellow-400" /> {property.rating}</span>
                     ) : null}
                  </div>
                  <h1 className="text-3xl md:text-5xl font-serif font-bold mb-2 pointer-events-auto">{property.title}</h1>
                  <div className="flex items-center text-slate-300 text-lg"><MapPin className="h-5 w-5 mr-2 flex-shrink-0" /> {property.address}, {property.location}{property.country && !property.location.includes(property.country) && !property.address.includes(property.country) ? `, ${property.country}` : ''}</div>
                </div>
                <div className="text-white md:text-right pointer-events-auto">
                  <p className="text-3xl md:text-5xl font-bold">
                    {property.displayPrice || formatPrice(property.price)}
                    {property.listingType === 'rent' && !(property.displayPrice || '').toLowerCase().includes('pcm') && !(property.displayPrice || '').toLowerCase().includes('/mo') && (
                      <span className="text-lg md:text-2xl font-normal opacity-80">/mo</span>
                    )}
                  </p>
                  {property.currency && property.currency !== 'USD' && (
                    <p className="text-sm text-slate-300 mt-1 font-medium">
                      ≈ {formatPrice(property.price)} USD{property.listingType === 'rent' ? '/mo' : ''} (approx.)
                    </p>
                  )}
                </div>
             </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex justify-between">
               <div className="text-center flex-1 border-r border-slate-100 last:border-0"><div className="flex items-center justify-center gap-2 text-slate-400 mb-1"><Bed className="h-5 w-5" /> Beds</div><span className="text-2xl font-bold text-slate-900">{property.bedrooms}</span></div>
               <div className="text-center flex-1 border-r border-slate-100 last:border-0"><div className="flex items-center justify-center gap-2 text-slate-400 mb-1"><Bath className="h-5 w-5" /> Baths</div><span className="text-2xl font-bold text-slate-900">{property.bathrooms}</span></div>
               {property.sqft > 0 || property.displaySize ? (
                 <div className="text-center flex-1 border-r border-slate-100 last:border-0"><div className="flex items-center justify-center gap-2 text-slate-400 mb-1"><Expand className="h-5 w-5" /> Size</div><span className="text-2xl font-bold text-slate-900">{property.displaySize || `${property.sqft.toLocaleString()} sqft`}</span></div>
               ) : (
                 <div className="text-center flex-1 border-r border-slate-100 last:border-0"><div className="flex items-center justify-center gap-2 text-slate-400 mb-1"><ShieldCheck className="h-5 w-5 text-emerald-500" /> Status</div><span className="text-lg font-bold text-slate-900">Verified</span></div>
               )}
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <h2 className="text-xl font-bold text-slate-900 font-serif">About this home</h2>
                {property.verifiedAt && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/70">
                    <ShieldCheck className="h-3.5 w-3.5" /> Checked {property.verifiedAt}
                  </span>
                )}
              </div>
              <p className="text-slate-600 leading-relaxed text-lg">{property.description}</p>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100"><h2 className="text-xl font-bold text-slate-900 mb-6 font-serif">Amenities</h2><div className="grid grid-cols-2 md:grid-cols-3 gap-4">{property.amenities.map((amenity, idx) => (<div key={idx} className="flex items-center gap-3 text-slate-600"><div className="h-8 w-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600"><Check className="h-4 w-4" /></div><span>{amenity}</span></div>))}</div></div>
             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.images?.map((img, idx) => (<div key={idx} className="relative rounded-xl overflow-hidden h-48 group cursor-pointer" onClick={() => openLightbox(idx + 1)}><img src={img} alt={`${property.title} photo ${idx + 2}`} referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" /><div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><Maximize2 className="text-white h-6 w-6" /></div></div>))}
             </div>
          </div>
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 sticky top-24 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-4 font-serif">Listing Agent</h3>
                <div className="flex items-center gap-4 mb-5">
                  {property.agent.image ? (
                    <img src={property.agent.image} alt={property.agent.name} referrerPolicy="no-referrer" className="w-16 h-16 rounded-full object-cover border-2 border-slate-100 shadow-sm flex-shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center text-slate-500 flex-shrink-0">
                      <Building2 className="h-7 w-7" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 truncate">{property.agent.name}</h4>
                    <p className="text-xs text-slate-500">Certified Luxury Specialist</p>
                    <div className="inline-flex items-center gap-1.5 mt-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/60">
                      <Lock className="h-3 w-3 text-emerald-600" />
                      <span>Direct WhatsApp Only &middot; Number Protected</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                   {canAccessPayments && (
                     <>
                       <button
                         type="button"
                         onClick={() => navigate('/payments', { state: { property } })}
                         className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-md active:scale-[0.98]"
                       >
                         <Wallet className="h-5 w-5 text-emerald-400" />
                         {property.listingType === 'buy' ? 'Purchase / Pay Deposit' : 'Pay Rent & Security Deposit'}
                       </button>
                       <p className="text-[11px] text-center text-slate-500">
                         Card, Lumina Wallet &amp; Crypto Wallet accepted &middot; Admin-verified settlement
                       </p>
                     </>
                   )}
                   <div>
                     <label htmlFor="agent-whatsapp-msg" className="sr-only">
                       Message for {property.agent.name}
                     </label>
                     <textarea
                       id="agent-whatsapp-msg"
                       rows={3}
                       value={agentMessage}
                       onChange={(e) => setAgentMessage(e.target.value)}
                       disabled={!isAuthenticated}
                       placeholder={
                         isAuthenticated
                           ? `Write a message to ${property.agent.name} about ${property.title}...`
                           : 'Create an account or sign in to message this agent on WhatsApp...'
                       }
                       className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none resize-none transition-colors ${
                         isAuthenticated
                           ? 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:bg-white'
                           : 'bg-slate-100 border-slate-200 text-slate-400 placeholder-slate-400 cursor-not-allowed'
                       }`}
                     />
                   </div>
                   {whatsappError && (
                     <p className="text-xs text-red-600 font-medium">{whatsappError}</p>
                   )}
                   {isAuthenticated ? (
                     <>
                       <button
                         type="button"
                         onClick={handleSendWhatsApp}
                         disabled={isSendingWhatsApp}
                         className="w-full bg-[#25D366] hover:bg-[#1ebe5a] disabled:opacity-70 text-white font-bold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-md shadow-emerald-500/20 active:scale-[0.98]"
                       >
                         {isSendingWhatsApp ? (
                           <Loader2 className="h-5 w-5 animate-spin" />
                         ) : (
                           <MessageCircle className="h-5 w-5" />
                         )}
                         {isSendingWhatsApp ? 'Opening WhatsApp...' : 'Send WhatsApp Message'}
                       </button>
                       {whatsappReadyUrl && (
                         <a
                           href={whatsappReadyUrl}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="w-full text-center text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center justify-center gap-1 py-1"
                         >
                           <span>WhatsApp didn&apos;t open? Click here to continue</span>
                           <ExternalLink className="h-3 w-3" />
                         </a>
                       )}
                     </>
                   ) : (
                     <>
                       <button
                         type="button"
                         onClick={openModal}
                         className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-md active:scale-[0.98]"
                       >
                         <Lock className="h-4 w-4 text-emerald-400" /> Sign In to Message on WhatsApp
                       </button>
                       <p className="text-[11px] text-center text-slate-500">
                         An account is required before sending WhatsApp messages to agents.
                       </p>
                     </>
                   )}
                   <button 
                     onClick={() => setIsShareModalOpen(true)} 
                     className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm border border-slate-200/80 active:scale-[0.98]"
                   >
                     <Share2 className="h-4 w-4 text-primary-600" /> Share &amp; QR Code
                   </button>
                </div>
              </div>

              {/* Sidebar Ad Placement */}
              <div className="pt-6 border-t border-slate-100">
                <AdBanner placement="sidebar" />
              </div>
            </div>
          </div>
        </div>
      </div>
      {isLightboxOpen && (
        <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col items-center justify-center animate-in fade-in duration-300">
           <div className="absolute top-0 inset-x-0 h-20 px-6 flex items-center justify-between z-10 bg-gradient-to-b from-black/60 to-transparent">
              <div className="text-white/80 font-medium tracking-wide">{activeImageIndex + 1} / {allImages.length}</div>
              <div className="flex items-center gap-4">
                 <button onClick={() => setIsZoomed(!isZoomed)} className="p-3 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all">{isZoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}</button>
                 <button onClick={() => setIsLightboxOpen(false)} className="p-3 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all"><X className="h-6 w-6" /></button>
              </div>
           </div>
           <div className={`w-full h-full flex items-center justify-center p-4 transition-all duration-300 ${isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`} onClick={() => !isZoomed ? setIsZoomed(true) : setIsZoomed(false)}>
              <img src={allImages[activeImageIndex]} alt="" referrerPolicy="no-referrer" className={`max-w-full max-h-full transition-all duration-500 ease-out select-none shadow-2xl rounded-sm ${isZoomed ? 'scale-[2.0] object-contain overflow-auto' : 'scale-100 object-contain'}`} style={{ transformOrigin: 'center' }} onClick={(e) => e.stopPropagation()} />
           </div>
           <button onClick={(e) => { e.stopPropagation(); handlePrevImage(); }} className="absolute left-4 top-1/2 -translate-y-1/2 p-4 text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all group z-20"><ChevronLeft className="h-8 w-8 transition-transform group-hover:-translate-x-1" /></button>
           <button onClick={(e) => { e.stopPropagation(); handleNextImage(); }} className="absolute right-4 top-1/2 -translate-y-1/2 p-4 text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all group z-20"><ChevronRight className="h-8 w-8 transition-transform group-hover:translate-x-1" /></button>
        </div>
      )}

      {/* Share & QR Code Modal */}
      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        property={property} 
      />

      {/* 360-Degree Virtual Tour Modal */}
      {isPremium && (
        <VirtualTourModal
          isOpen={isTourOpen}
          onClose={() => setIsTourOpen(false)}
          property={property}
        />
      )}
    </div>
  );
};

export default PropertyDetails;
