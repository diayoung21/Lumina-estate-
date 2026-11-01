import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProperties } from '../context/PropertyContext';
import { MapPin, Bed, Bath, Expand, Check, ChevronLeft, Star, X, ZoomIn, ZoomOut, ChevronRight, Maximize2, Trash2, Edit3, ShieldAlert, MessageCircle, Mail, Share2, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AdBanner } from '../components/AdBanner';
import { ShareModal } from '../components/ShareModal';

const PropertyDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProperty, removeProperty } = useProperties();
  const property = id ? getProperty(id) : undefined;
  const { isAuthenticated, openModal, user } = useAuth();

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const SIGNAL_LINK = 'https://signal.me/#eu/6cP4k7FZy7keYG_FQ4UnhptgOlsK5ATjj_F_r7nA5Ef1Y5QBmpNKV7XaxnjjDMd8';
  const allImages = property ? [property.imageUrl, ...(property.images || [])] : [];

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

  const handleSignalChat = () => {
    if (!isAuthenticated) { openModal(); return; }
    if (!property) return;
    const targetLink = property.agent?.phone?.startsWith('http') 
      ? property.agent.phone 
      : SIGNAL_LINK;
    window.open(targetLink, '_blank', 'noopener,noreferrer');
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
        <img src={property.imageUrl} alt={property.title} className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105" />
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
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 pointer-events-none">
          <div className="max-w-7xl mx-auto">
             <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="text-white">
                  <div className="flex items-center gap-2 mb-2">
                     <span className="px-3 py-1 bg-primary-600 rounded-full text-xs font-bold uppercase tracking-wider">{property.listingType === 'buy' ? 'For Sale' : 'For Rent'}</span>
                     <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1"><Star className="h-3 w-3 fill-yellow-400 text-yellow-400" /> {property.rating}</span>
                  </div>
                  <h1 className="text-3xl md:text-5xl font-serif font-bold mb-2 pointer-events-auto">{property.title}</h1>
                  <div className="flex items-center text-slate-300 text-lg"><MapPin className="h-5 w-5 mr-2" /> {property.address}, {property.location}</div>
                </div>
                <div className="text-white md:text-right pointer-events-auto"><p className="text-3xl md:text-5xl font-bold">{formatPrice(property.price)}<span className="text-lg md:text-2xl font-normal opacity-80">{property.listingType === 'rent' && '/mo'}</span></p></div>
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
               <div className="text-center flex-1 border-r border-slate-100 last:border-0"><div className="flex items-center justify-center gap-2 text-slate-400 mb-1"><Expand className="h-5 w-5" /> Sqft</div><span className="text-2xl font-bold text-slate-900">{property.sqft}</span></div>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100"><h2 className="text-xl font-bold text-slate-900 mb-4 font-serif">About this home</h2><p className="text-slate-600 leading-relaxed text-lg">{property.description}</p></div>
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100"><h2 className="text-xl font-bold text-slate-900 mb-6 font-serif">Amenities</h2><div className="grid grid-cols-2 md:grid-cols-3 gap-4">{property.amenities.map((amenity, idx) => (<div key={idx} className="flex items-center gap-3 text-slate-600"><div className="h-8 w-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600"><Check className="h-4 w-4" /></div><span>{amenity}</span></div>))}</div></div>
             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.images?.map((img, idx) => (<div key={idx} className="relative rounded-xl overflow-hidden h-48 group cursor-pointer" onClick={() => openLightbox(idx + 1)}><img src={img} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" /><div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><Maximize2 className="text-white h-6 w-6" /></div></div>))}
             </div>
          </div>
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 sticky top-24 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-4 font-serif">Listing Agent</h3>
                <div className="flex items-center gap-4 mb-6">
                  <img src={property.agent.image} alt="" className="w-16 h-16 rounded-full object-cover border-2 border-slate-100 shadow-sm" />
                  <div>
                    <h4 className="font-bold text-slate-900">{property.agent.name}</h4>
                    <p className="text-xs text-slate-500">Certified Luxury Specialist</p>
                    <div className="flex items-center gap-1.5 mt-1.5 text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200/60">
                      <MessageCircle className="h-3.5 w-3.5 text-blue-600" />
                      <span>Signal: Verified Broker</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                   <button 
                     onClick={handleSignalChat} 
                     className="w-full bg-[#2C6BED] hover:bg-[#1E58D2] text-white font-bold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-md shadow-blue-500/20 active:scale-[0.98]"
                   >
                     <MessageCircle className="h-5 w-5 fill-white/20" /> Chat on Signal
                   </button>
                   <button 
                     onClick={handleSignalChat} 
                     className="w-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-900 font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                   >
                     <MessageCircle className="h-4 w-4 text-[#2C6BED]" /> Direct Signal Inquiry
                   </button>
                   <button 
                     onClick={() => setIsShareModalOpen(true)} 
                     className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm border border-slate-200/80 active:scale-[0.98]"
                   >
                     <Share2 className="h-4 w-4 text-primary-600" /> Share & QR Code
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
              <img src={allImages[activeImageIndex]} alt="" className={`max-w-full max-h-full transition-all duration-500 ease-out select-none shadow-2xl rounded-sm ${isZoomed ? 'scale-[2.0] object-contain overflow-auto' : 'scale-100 object-contain'}`} style={{ transformOrigin: 'center' }} onClick={(e) => e.stopPropagation()} />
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
    </div>
  );
};

export default PropertyDetails;
