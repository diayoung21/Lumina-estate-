import React, { useState, useEffect, useRef } from 'react';
import { X, Copy, Check, Download, QrCode, Share2, Globe, Send, Mail, CheckCircle2, Smartphone, ExternalLink } from 'lucide-react';
import QRCode from 'qrcode';
import { Property } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, property }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'link' | 'qr'>('link');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [canNativeShare, setCanNativeShare] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Generate URL safely
  const propertyUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/property/${property.id}`
    : `https://luminaestates.com/property/${property.id}`;

  const shareText = `Explore "${property.title}" in ${property.location} - ${new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(property.price)}${property.listingType === 'rent' ? '/mo' : ''} on Lumina Estates.`;

  useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setCanNativeShare(true);
    }
  }, []);

  // Generate QR Code when modal opens or tab changes
  useEffect(() => {
    if (!isOpen) return;

    // Generate high resolution QR code data URL
    QRCode.toDataURL(propertyUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#0f172a', // slate-900
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H'
    })
      .then((url) => {
        setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('Failed to generate QR code', err);
      });
  }, [isOpen, propertyUrl]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(propertyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = propertyUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const downloadLink = document.createElement('a');
    downloadLink.href = qrDataUrl;
    const sanitizedTitle = property.title.toLowerCase().replace(/[^a-z0-9]/g, '-');
    downloadLink.download = `lumina-${sanitizedTitle}-qr.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: shareText,
          url: propertyUrl,
        });
      } catch (err) {
        // User aborted or unsupported
      }
    }
  };

  const socialChannels = [
    {
      name: 'WhatsApp',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.694.074-2.121-.518-1.745-.724-2.859-2.518-2.946-2.633-.086-.116-.708-.941-.708-1.793s.448-1.273.607-1.446c.159-.175.346-.219.462-.219s.232.002.333.007c.106.005.249-.04.39.297.144.35.491 1.199.534 1.286.043.087.072.188.014.303-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.353.101.174.449.741.964 1.2 1.662.906 1.83.607 2.09.52.26-.087.838-.983.953-1.329.116-.347.116-.318.232-.275.116.043.738.347.865.41.127.064.212.095.243.148.031.054.031.314-.113.719z" />
        </svg>
      ),
      bgClass: 'bg-[#25D366] hover:bg-[#20ba5a] text-white',
      shareUrl: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + propertyUrl)}`,
    },
    {
      name: 'X (Twitter)',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
      bgClass: 'bg-black hover:bg-slate-800 text-white',
      shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(propertyUrl)}`,
    },
    {
      name: 'Signal',
      icon: <Smartphone className="w-4 h-4" />,
      bgClass: 'bg-[#2C6BED] hover:bg-[#1E58D2] text-white',
      shareUrl: `https://signal.me/#eu/6cP4k7FZy7keYG_FQ4UnhptgOlsK5ATjj_F_r7nA5Ef1Y5QBmpNKV7XaxnjjDMd8`,
    },
    {
      name: 'Facebook',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      ),
      bgClass: 'bg-[#1877F2] hover:bg-[#0f6de5] text-white',
      shareUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(propertyUrl)}`,
    },
    {
      name: 'LinkedIn',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
        </svg>
      ),
      bgClass: 'bg-[#0A66C2] hover:bg-[#084e96] text-white',
      shareUrl: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(propertyUrl)}`,
    },
    {
      name: 'Telegram',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
        </svg>
      ),
      bgClass: 'bg-[#229ED9] hover:bg-[#1a80b0] text-white',
      shareUrl: `https://t.me/share/url?url=${encodeURIComponent(propertyUrl)}&text=${encodeURIComponent(shareText)}`,
    },
    {
      name: 'Email',
      icon: <Mail className="w-4 h-4" />,
      bgClass: 'bg-slate-700 hover:bg-slate-800 text-white',
      shareUrl: `mailto:?subject=${encodeURIComponent('Exclusive Property: ' + property.title)}&body=${encodeURIComponent(shareText + '\n\nView details: ' + propertyUrl)}`,
    },
  ];

  return (
    <div 
      className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 flex flex-col transform animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="relative p-6 pb-4 border-b border-slate-100 bg-gradient-to-b from-slate-50/80 to-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary-50 rounded-2xl text-primary-600">
                <Share2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-serif text-slate-900">Share Property</h3>
                <p className="text-xs text-slate-500">Send to clients, colleagues, or social media</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Mini Property Card Preview */}
          <div className="mt-4 flex items-center gap-3.5 p-3 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <img 
              src={property.imageUrl} 
              alt={property.title}
              className="w-14 h-14 rounded-xl object-cover shrink-0" 
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-bold text-slate-900 truncate">{property.title}</h4>
              <p className="text-xs text-slate-500 truncate">{property.address}, {property.location}</p>
              <p className="text-xs font-semibold text-primary-600 mt-0.5">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(property.price)}
                {property.listingType === 'rent' && '/mo'}
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-4 flex rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setActiveTab('link')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                activeTab === 'link' 
                  ? 'bg-white text-slate-900 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Copy className="h-3.5 w-3.5" /> Direct Link & Socials
            </button>
            <button
              onClick={() => setActiveTab('qr')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                activeTab === 'qr' 
                  ? 'bg-white text-slate-900 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <QrCode className="h-3.5 w-3.5" /> QR Code
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {activeTab === 'link' ? (
            <>
              {/* Copy URL Input */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Property URL
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input 
                      type="text" 
                      readOnly 
                      value={propertyUrl}
                      className="w-full text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 pr-9 text-slate-700 select-all focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    />
                    <Globe className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  </div>
                  <button
                    onClick={handleCopyLink}
                    className={`px-4 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-sm shrink-0 active:scale-95 ${
                      copied 
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" /> Copy
                      </>
                    )}
                  </button>
                </div>
                {copied && (
                  <p className="text-xs text-emerald-600 font-medium flex items-center gap-1.5 pt-1 animate-in fade-in">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Link copied to clipboard! Ready to paste anywhere.
                  </p>
                )}
              </div>

              {/* Social Media Sharing */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Share to Social Networks
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {socialChannels.map((channel) => (
                    <a
                      key={channel.name}
                      href={channel.shareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-semibold transition-all shadow-xs active:scale-95 ${channel.bgClass}`}
                    >
                      <span className="shrink-0">{channel.icon}</span>
                      <span className="truncate">{channel.name}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Native Device Share Sheet (if supported) */}
              {canNativeShare && (
                <div className="pt-2 border-t border-slate-100">
                  <button
                    onClick={handleNativeShare}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold transition-all"
                  >
                    <Smartphone className="h-4 w-4 text-slate-600" />
                    Share via Device Share Sheet (AirDrop, Messages, etc.)
                  </button>
                </div>
              )}
            </>
          ) : (
            /* QR Code Tab */
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-white rounded-3xl border-2 border-slate-100 shadow-md flex flex-col items-center">
                {qrDataUrl ? (
                  <img 
                    src={qrDataUrl} 
                    alt="Property QR Code" 
                    className="w-56 h-56 rounded-xl object-contain shadow-xs" 
                  />
                ) : (
                  <div className="w-56 h-56 flex items-center justify-center text-slate-400 bg-slate-50 rounded-xl">
                    Generating QR...
                  </div>
                )}
                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <QrCode className="h-3.5 w-3.5 text-primary-600" /> Scan to view property
                </div>
              </div>

              <div className="max-w-xs space-y-1">
                <p className="text-xs text-slate-600 font-medium">
                  Scan with any smartphone camera or print on open house flyers, yard signs, and marketing brochures.
                </p>
              </div>

              <div className="flex items-center gap-3 w-full max-w-xs pt-2">
                <button
                  onClick={handleDownloadQR}
                  disabled={!qrDataUrl}
                  className="flex-1 py-3 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95"
                >
                  <Download className="h-4 w-4" /> Download PNG
                </button>
                <button
                  onClick={handleCopyLink}
                  className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 active:scale-95"
                  title="Copy link"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 px-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
            <span>Live Listing ID #{property.id}</span>
          </div>
          <button 
            onClick={onClose}
            className="text-xs font-bold text-slate-700 hover:text-slate-900"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
