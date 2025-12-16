import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PROPERTIES } from '../constants';
import { MapPin, Bed, Bath, Expand, Check, Phone, Mail, ChevronLeft, Star, X, Send, Loader2, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PropertyDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const property = PROPERTIES.find(p => p.id === id);
  const { isAuthenticated, openModal, user } = useAuth();

  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  // Hardcoded WhatsApp number for all agent contacts
  const WHATSAPP_NUMBER = '2349074138310';

  // Initialize message and update recently viewed
  useEffect(() => {
    if (property) {
      // Set default message
      setContactForm(prev => ({
        ...prev,
        message: `Hi, I'm interested in ${property.title} located at ${property.address}. Is it still available?`
      }));

      // Pre-fill user details if logged in
      if (user) {
         setContactForm(prev => ({
            ...prev,
            name: user.name,
            email: user.email
         }));
      }

      try {
        const stored = localStorage.getItem('lumina_recently_viewed');
        let recent: string[] = stored ? JSON.parse(stored) : [];
        
        // Remove current if exists (to avoid duplicates and move to top)
        recent = recent.filter(pid => pid !== property.id);
        
        // Add to beginning
        recent.unshift(property.id);
        
        // Limit to 5 items
        recent = recent.slice(0, 5);
        
        localStorage.setItem('lumina_recently_viewed', JSON.stringify(recent));
      } catch (e) {
        console.error('Failed to save recent view', e);
      }
    }
  }, [property, user]);

  const handleWhatsAppClick = () => {
    if (!isAuthenticated) {
      openModal();
      return;
    }
    
    if (!property) return;
    const message = `Hi, I'm interested in ${property.title} located at ${property.address}.`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleOpenContactForm = () => {
    if (!isAuthenticated) {
      openModal();
      return;
    }
    setIsContactOpen(true);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus('submitting');
    
    // Construct WhatsApp message with form details
    const text = `*New Inquiry from Lumina Estates*\n\n*Property:* ${property?.title}\n*Address:* ${property?.address}\n\n*Client Details:*\n*Name:* ${contactForm.name}\n*Email:* ${contactForm.email}\n*Message:* ${contactForm.message}`;
    
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    
    // Open WhatsApp immediately
    window.open(url, '_blank');

    // Show success state in UI
    setSubmitStatus('success');
    
    // Reset and close after showing success
    setTimeout(() => {
      setIsContactOpen(false);
      setSubmitStatus('idle');
      if (property) {
          setContactForm({
              name: user?.name || '',
              email: user?.email || '',
              message: `Hi, I'm interested in ${property.title} located at ${property.address}. Is it still available?`
          });
      }
    }, 2500);
  };

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Property Not Found</h2>
        <Link to="/explore" className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2">
          <ChevronLeft className="h-4 w-4" /> Back to Listings
        </Link>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Image Gallery Header */}
      <div className="h-[50vh] md:h-[60vh] relative bg-slate-900 group">
        <img 
          src={property.imageUrl} 
          alt={property.title} 
          className="w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
        <div className="absolute top-6 left-6 z-10">
           <Link to="/explore" className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md hover:bg-white hover:text-slate-900 text-white rounded-lg transition-all text-sm font-medium">
             <ChevronLeft className="h-4 w-4" />
             Back
           </Link>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="max-w-7xl mx-auto">
             <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="text-white">
                  <div className="flex items-center gap-2 mb-2">
                     <span className="px-3 py-1 bg-primary-600 rounded-full text-xs font-bold uppercase tracking-wider">{property.listingType === 'buy' ? 'For Sale' : 'For Rent'}</span>
                     <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" /> {property.rating}
                     </span>
                  </div>
                  <h1 className="text-3xl md:text-5xl font-serif font-bold mb-2">{property.title}</h1>
                  <div className="flex items-center text-slate-300 text-lg">
                    <MapPin className="h-5 w-5 mr-2" />
                    {property.address}
                  </div>
                </div>
                <div className="text-white md:text-right">
                  <p className="text-3xl md:text-5xl font-bold">{formatPrice(property.price)}<span className="text-lg md:text-2xl font-normal opacity-80">{property.listingType === 'rent' && '/mo'}</span></p>
                </div>
             </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Quick Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex justify-between">
               <div className="text-center flex-1 border-r border-slate-100 last:border-0">
                  <div className="flex items-center justify-center gap-2 text-slate-400 mb-1">
                     <Bed className="h-5 w-5" /> Beds
                  </div>
                  <span className="text-2xl font-bold text-slate-900">{property.bedrooms}</span>
               </div>
               <div className="text-center flex-1 border-r border-slate-100 last:border-0">
                  <div className="flex items-center justify-center gap-2 text-slate-400 mb-1">
                     <Bath className="h-5 w-5" /> Baths
                  </div>
                  <span className="text-2xl font-bold text-slate-900">{property.bathrooms}</span>
               </div>
               <div className="text-center flex-1 border-r border-slate-100 last:border-0">
                  <div className="flex items-center justify-center gap-2 text-slate-400 mb-1">
                     <Expand className="h-5 w-5" /> Sqft
                  </div>
                  <span className="text-2xl font-bold text-slate-900">{property.sqft}</span>
               </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
               <h2 className="text-xl font-bold text-slate-900 mb-4 font-serif">About this home</h2>
               <p className="text-slate-600 leading-relaxed text-lg">
                 {property.description}
               </p>
            </div>

            {/* Amenities */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-900 mb-6 font-serif">Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.amenities.map((amenity, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-slate-600">
                    <div className="h-8 w-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                      <Check className="h-4 w-4" />
                    </div>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Gallery Grid (Small) */}
             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.images.map((img, idx) => (
                  <img key={idx} src={img} alt={`Gallery ${idx}`} className="rounded-xl h-48 w-full object-cover hover:opacity-90 transition-opacity cursor-pointer" />
                ))}
             </div>
          </div>

          {/* Sidebar Agent */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 sticky top-24">
              <h3 className="text-lg font-bold text-slate-900 mb-6 font-serif">Contact Agent</h3>
              
              <div className="flex items-center gap-4 mb-6">
                <img 
                  src={property.agent.image} 
                  alt={property.agent.name} 
                  className="w-16 h-16 rounded-full object-cover border-2 border-slate-100"
                />
                <div>
                  <h4 className="font-bold text-slate-900">{property.agent.name}</h4>
                  <p className="text-sm text-slate-500">Senior Real Estate Agent</p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                 {/* WhatsApp Button */}
                 <button 
                    onClick={handleWhatsAppClick}
                    className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                 >
                    <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
                 </button>
                 
                 <button 
                    onClick={handleOpenContactForm}
                    className="w-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-900 font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                 >
                    <Mail className="h-4 w-4" /> Send Message
                 </button>
              </div>

              <div className="text-xs text-slate-400 text-center">
                Response time: typically within 1 hour
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Contact Form Modal */}
      {isContactOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-serif font-bold text-slate-900">Contact Agent</h3>
                    <button 
                      onClick={() => !submitStatus.includes('submitting') && setIsContactOpen(false)} 
                      className="text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
                
                {submitStatus === 'success' ? (
                    <div className="p-10 text-center animate-in fade-in zoom-in duration-300">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Check className="h-10 w-10" />
                        </div>
                        <h4 className="text-2xl font-serif font-bold text-slate-900 mb-3">Redirecting...</h4>
                        <p className="text-slate-500 mb-2">
                           Opening WhatsApp to send your message.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleContactSubmit} className="p-6 space-y-4">
                        <div className="flex items-center gap-3 mb-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                             <img src={property.agent.image} className="w-12 h-12 rounded-full object-cover" alt="Agent" />
                             <div>
                                <p className="text-sm font-bold text-slate-900">{property.agent.name}</p>
                                <p className="text-xs text-slate-500 line-clamp-1">Inquiry for {property.title}</p>
                             </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Your Name</label>
                            <input 
                                required
                                type="text" 
                                value={contactForm.name}
                                onChange={e => setContactForm({...contactForm, name: e.target.value})}
                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                                placeholder="Enter your full name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
                            <input 
                                required
                                type="email" 
                                value={contactForm.email}
                                onChange={e => setContactForm({...contactForm, email: e.target.value})}
                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                                placeholder="you@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Message</label>
                            <textarea 
                                required
                                rows={4}
                                value={contactForm.message}
                                onChange={e => setContactForm({...contactForm, message: e.target.value})}
                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all resize-none text-slate-600"
                                placeholder="I am interested in this property..."
                            ></textarea>
                        </div>
                        
                        <div className="pt-2">
                          <button 
                              type="submit" 
                              disabled={submitStatus === 'submitting'}
                              className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg hover:shadow-green-600/30"
                          >
                              {submitStatus === 'submitting' ? (
                                  <>
                                      <Loader2 className="h-5 w-5 animate-spin" /> Opening WhatsApp...
                                  </>
                              ) : (
                                  <>
                                      <MessageCircle className="h-5 w-5" /> Continue to WhatsApp
                                  </>
                              )}
                          </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetails;