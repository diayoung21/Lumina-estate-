import React from 'react';
import { ExternalLink, Sparkles, Megaphone, ArrowUpRight } from 'lucide-react';
import { useProperties } from '../context/PropertyContext';
import { AdCampaign } from '../types';

interface AdBannerProps {
  placement?: 'hero' | 'card' | 'sidebar' | 'spotlight';
  targetCountry?: string;
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  placement = 'card',
  targetCountry,
  className = ''
}) => {
  const { adCampaigns } = useProperties();

  // Find an active campaign that matches
  const activeCampaigns = adCampaigns.filter(ad => ad.status === 'active');

  if (activeCampaigns.length === 0) return null;

  // Select campaign
  const campaign: AdCampaign = activeCampaigns[0];

  if (placement === 'hero') {
    return (
      <div className={`relative overflow-hidden rounded-3xl border border-primary-500/30 bg-gradient-to-r from-slate-900 via-slate-800 to-primary-950 p-6 sm:p-8 text-white shadow-2xl ${className}`}>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex-1 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-primary-500/20 text-primary-300 border border-primary-500/30">
              <Sparkles className="w-3.5 h-3.5" /> Featured Global Sponsor &bull; {campaign.advertiserName}
            </div>
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              {campaign.title}
            </h3>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {campaign.description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0 w-full lg:w-auto">
            {campaign.bannerImageUrl && (
              <img 
                src={campaign.bannerImageUrl} 
                alt={campaign.title}
                className="w-full sm:w-48 h-28 object-cover rounded-2xl border border-white/10 shadow-lg"
              />
            )}
            <a
              href={campaign.targetLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-primary-500 hover:bg-primary-400 text-slate-950 font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition-all hover:scale-105"
            >
              Explore Partner Portfolio <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Standard card / sidebar placement
  return (
    <div className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
          <Megaphone className="w-3 h-3 text-primary-600" /> Sponsored
        </span>
        <span className="text-xs text-slate-400 font-medium">{campaign.advertiserName}</span>
      </div>

      {campaign.bannerImageUrl && (
        <div className="w-full h-36 rounded-xl overflow-hidden mb-3.5 relative">
          <img 
            src={campaign.bannerImageUrl} 
            alt={campaign.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
          <span className="absolute bottom-2 left-2 text-xs font-bold text-white">
            Exclusive Partner Listing
          </span>
        </div>
      )}

      <h4 className="font-serif font-bold text-slate-900 text-base mb-1.5 line-clamp-1 group-hover:text-primary-600 transition-colors">
        {campaign.title}
      </h4>
      <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
        {campaign.description}
      </p>

      <a
        href={campaign.targetLink}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-primary-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
      >
        Visit Showcase <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
};
