import React, { useState, useRef } from 'react';
import { 
  Megaphone, Shield, Sparkles, Check, CloudUpload, 
  CreditCard, Wallet, ArrowRight, 
  Eye, CheckCircle2, Layers, Lock, RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProperties } from '../context/PropertyContext';
import { AD_TIERS, COUNTRIES_DATA } from '../constants';
import { AdTier, AdCampaign } from '../types';
import { PaymentCheckoutModal } from '../components/PaymentCheckoutModal';

const AdvertisingRoom: React.FC = () => {
  const { isAuthenticated, canAccessPayments, openModal, refreshUser } = useAuth();
  const { adCampaigns, addAdCampaign } = useProperties();
  const [selectedTier, setSelectedTier] = useState<AdTier>(AD_TIERS[1]); // Default to recommended Spotlight
  const [advertiserName, setAdvertiserName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetLink, setTargetLink] = useState('');
  const [targetCountry, setTargetCountry] = useState('All Non-African Markets');
  const [bannerImageUrl, setBannerImageUrl] = useState('https://i.pinimg.com/736x/75/08/50/750850d82af3bd01489110636ea52d2b.jpg');
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDeviceImageUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setBannerImageUrl(base64);
      setBannerPreview(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleDeviceImageUpload(e.dataTransfer.files);
  };

  const handleFinishRequirements = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAccessPayments) return;
    setIsModalOpen(true);
  };

  const handlePaymentSuccess = (newCampaign: AdCampaign) => {
    addAdCampaign(newCampaign);
    // Reset form
    setAdvertiserName('');
    setEmail('');
    setTitle('');
    setDescription('');
    setTargetLink('');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pt-8 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Hero */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
            <Megaphone className="w-3.5 h-3.5" /> Lumina Global Advertising Room
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white tracking-tight leading-tight">
            Amplify Your Brand to Global Property Investors
          </h1>
          <p className="text-slate-400 mt-4 text-base sm:text-lg leading-relaxed">
            Reach high-net-worth real estate buyers and tenants across premier non-African international markets (US, UK, France, Japan, UAE, Australia, Canada, Spain, Italy). Pay securely by Credit/Debit Card or Wallet.
          </p>
        </div>

        {/* 1. Placement Tiers */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
                <Layers className="w-6 h-6 text-primary-400" />
                1. Select Advertising Placement Tier
              </h2>
              <p className="text-slate-400 text-sm mt-0.5">Transparent flat-rate USD pricing · Pay by Card or Wallet</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {AD_TIERS.map(tier => {
              const isSelected = selectedTier.id === tier.id;
              return (
                <div
                  key={tier.id}
                  onClick={() => setSelectedTier(tier)}
                  className={`relative cursor-pointer rounded-3xl p-6 sm:p-8 transition-all border-2 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-slate-800 border-emerald-400 shadow-2xl shadow-emerald-500/10 ring-2 ring-emerald-400/20'
                      : 'bg-slate-800/60 border-slate-700 hover:border-slate-600 hover:bg-slate-800'
                  }`}
                >
                  {tier.recommended && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-black uppercase tracking-wider shadow-md">
                      Most Popular
                    </div>
                  )}

                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <h3 className="font-serif text-xl font-bold text-white">{tier.name}</h3>
                        <p className="text-xs text-slate-400 mt-1">{tier.description}</p>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-emerald-400 bg-emerald-400 text-slate-950' : 'border-slate-600'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </div>

                    <div className="my-6 pb-6 border-b border-slate-700/80">
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-serif font-black text-emerald-400 tabular-nums">
                          ${tier.priceUSDT}
                        </span>
                        <span className="text-sm font-bold text-slate-300">USD · Card / Wallet</span>
                      </div>
                      <span className="text-xs text-slate-400">For {tier.durationDays} days active guaranteed run</span>
                    </div>

                    <ul className="space-y-3 mb-6">
                      {tier.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
                      isSelected
                        ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                        : 'bg-slate-700 hover:bg-slate-600 text-white'
                    }`}
                  >
                    {isSelected ? 'Tier Selected' : 'Choose This Tier'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Advertising Requirements Form & Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          
          {/* Form */}
          <div className="lg:col-span-7 bg-slate-800/80 rounded-3xl p-6 sm:p-8 border border-slate-700">
            <h2 className="text-2xl font-serif font-bold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-emerald-400" />
              2. Complete Advertising Requirements
            </h2>
            <p className="text-slate-400 text-sm mb-8">
              Configure your creative media and targeting before requesting payment.
            </p>

            <form onSubmit={handleFinishRequirements} className="space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Company / Advertiser Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={advertiserName}
                    onChange={(e) => setAdvertiserName(e.target.value)}
                    placeholder="e.g. Knight Frank Global Luxury"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Business Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ads@agency.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Campaign Title / Headline *
                </label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Exclusive Waterfront Villas & Private Islands"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Campaign Pitch / Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your development, luxury brokerage portfolio, or private advisory desk..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Target Geographic Audience
                  </label>
                  <select
                    value={targetCountry}
                    onChange={(e) => setTargetCountry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="All Non-African Markets">All Global Non-African Markets</option>
                    {COUNTRIES_DATA.map(c => (
                      <option key={c.name} value={c.name}>{c.flag} {c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Destination URL / Landing Link *
                  </label>
                  <input
                    required
                    type="url"
                    value={targetLink}
                    onChange={(e) => setTargetLink(e.target.value)}
                    placeholder="https://yourwebsite.com/listing"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* Direct Device Creative Upload */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Upload Ad Banner Image Directly from Device *
                </label>
                
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`cursor-pointer rounded-2xl p-6 border-2 border-dashed transition-all flex flex-col items-center justify-center text-center gap-3 ${
                    isDragging
                      ? 'border-emerald-400 bg-emerald-500/10'
                      : 'border-slate-700 bg-slate-900/60 hover:border-slate-500 hover:bg-slate-900'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={(e) => handleDeviceImageUpload(e.target.files)}
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <CloudUpload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      Click to choose image from your device or drag & drop
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      High-resolution PNG, JPG, or WEBP (16:9 recommended)
                    </p>
                  </div>
                </div>

                {bannerPreview && (
                  <div className="mt-3 flex items-center gap-3 p-2 bg-slate-900 rounded-xl border border-slate-700">
                    <img src={bannerPreview} alt="Preview" className="w-16 h-10 object-cover rounded-lg" />
                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Device image loaded successfully
                    </span>
                  </div>
                )}
              </div>

              {/* Checkout Button -> Only visible when Admin has enabled payment access */}
              {canAccessPayments ? (
                <div className="pt-4 border-t border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-slate-400 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" /> Card, Lumina Wallet &amp; Crypto Wallet accepted
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95"
                  >
                    <CreditCard className="w-4 h-4" /> Continue to Pay ${selectedTier.priceUSDT}
                  </button>
                </div>
              ) : (
                <div className="pt-4 border-t border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="text-xs text-amber-300 flex items-center gap-2">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>
                      {isAuthenticated
                        ? 'Payment options appear once the Administrator enables payment access on your account.'
                        : 'Sign in and receive Administrator approval to unlock campaign payment options.'}
                    </span>
                  </div>
                  {!isAuthenticated ? (
                    <button
                      type="button"
                      onClick={openModal}
                      className="px-6 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-200 transition-colors shrink-0"
                    >
                      Sign In
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => refreshUser()}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs transition-colors shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Check Access
                    </button>
                  )}
                </div>
              )}

            </form>
          </div>

          {/* Live Preview Box */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-800/80 rounded-3xl p-6 border border-slate-700 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif font-bold text-white flex items-center gap-2 text-base">
                  <Eye className="w-4 h-4 text-emerald-400" />
                  Real-Time Placement Preview
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-700 text-slate-300">
                  {selectedTier.name}
                </span>
              </div>

              {/* Ad Card Mockup */}
              <div className="rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <Megaphone className="w-2.5 h-2.5" /> Sponsored Partner
                  </span>
                  <span className="text-slate-400 font-medium">
                    {advertiserName || 'Your Brand Name'}
                  </span>
                </div>

                <div className="w-full h-40 rounded-xl overflow-hidden relative bg-slate-950">
                  <img
                    src={bannerImageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 text-xs font-bold text-white truncate">
                    {title || 'Headline: Exclusive Waterfront Portfolio'}
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {description || 'Your promotional campaign pitch and value proposition will appear here for targeted high-net-worth real estate buyers.'}
                </p>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500">
                    Target: <strong className="text-slate-300">{targetCountry}</strong>
                  </span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    Visit Link <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Info checklist */}
              <div className="mt-6 space-y-2.5 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Target global luxury property buyers & renters
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Pay via Credit/Debit Card, Lumina Wallet, or Crypto Wallet
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Admin-verified activation & live placement visibility
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* 3. Active Campaigns on Platform */}
        {adCampaigns.length > 0 && (
          <div className="bg-slate-800/40 rounded-3xl p-6 sm:p-8 border border-slate-700/60">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-serif font-bold text-white">
                  Active Real Estate Sponsors
                </h3>
                <p className="text-xs text-slate-400">Current live campaigns broadcasted across Lumina</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {adCampaigns.map(camp => (
                <div key={camp.id} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/80 flex items-start gap-4">
                  {camp.bannerImageUrl && (
                    <img src={camp.bannerImageUrl} alt="" className="w-20 h-16 object-cover rounded-xl shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-white text-sm truncate">{camp.title}</h4>
                      {camp.paymentStatus === 'pending' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-tight flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                          Pending Review
                        </span>
                      ) : camp.paymentStatus === 'declined' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/30 uppercase tracking-tight">
                          Declined
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-tight flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{camp.advertiserName}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                      <span className="tabular-nums">
                        ${camp.amountUSD || camp.priceUSDT} USD &middot;{' '}
                        {camp.paymentMethod === 'card'
                          ? `${camp.cardBrand || 'Card'} •••• ${camp.cardLast4 || ''}`
                          : camp.paymentMethod === 'lumina_wallet'
                          ? 'Lumina Wallet'
                          : `Wallet (${camp.network})`}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500 truncate max-w-[120px]">
                        {camp.txHash?.slice(0, 12)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Card & Wallet Payment Modal */}
      {canAccessPayments && (
        <PaymentCheckoutModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          tier={selectedTier}
          campaignData={{
            advertiserName: advertiserName || 'Independent Luxury Broker',
            email: email || 'contact@brokerage.com',
            title: title || 'Exclusive International Residence Showcase',
            description: description || 'Prime real estate portfolio for high-net-worth investors.',
            bannerImageUrl,
            targetLink: targetLink || 'https://luminaestates.luxury',
            targetCountry
          }}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

export default AdvertisingRoom;
