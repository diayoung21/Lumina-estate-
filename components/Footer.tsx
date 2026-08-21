import React from 'react';
import { Building2, Facebook, Instagram, Heart, Mail, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-slate-900 text-slate-300 py-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-6 text-white">
              <Building2 className="h-8 w-8 text-primary-500" />
              <span className="font-serif text-2xl font-bold tracking-tight">Lumina</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              {t('footer.tagline')}
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 hover:text-white transition-all" aria-label="Facebook"><Facebook className="h-4 w-4" /></a>
              <a href="https://www.instagram.com/john284801?igsh=MWFkNW53YTVrcXJzeQ==" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 hover:text-white transition-all" aria-label="Instagram"><Instagram className="h-4 w-4" /></a>
              <a href="mailto:crypttoken9@gmail.com" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 hover:text-white transition-all" aria-label="Email"><Mail className="h-4 w-4" /></a>
            </div>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-6 font-serif">{t('footer.discoveries')}</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">United States & Canada</Link></li>
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">United Kingdom & France</Link></li>
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">Spain & Italy</Link></li>
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">Japan & Australia</Link></li>
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">United Arab Emirates</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 font-serif">{t('footer.partnership')}</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/advertise" className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1.5 transition-colors">
                  <Megaphone className="w-3.5 h-3.5" /> {t('nav.advertisingRoom')}
                </Link>
              </li>
              <li><Link to="/about" className="hover:text-primary-400 transition-colors">{t('footer.aboutUs')}</Link></li>
              <li><Link to="/careers" className="hover:text-primary-400 transition-colors">{t('footer.careers')}</Link></li>
              <li><a href="mailto:crypttoken9@gmail.com" className="hover:text-primary-400 transition-colors">{t('footer.brokerDesk')}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 font-serif">{t('footer.contactUs')}</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#" className="flex items-center gap-2 hover:text-primary-400 transition-colors">
                  <Facebook className="h-4 w-4" /> Facebook
                </a>
              </li>
              <li>
                <a href="https://www.instagram.com/john284801?igsh=MWFkNW53YTVrcXJzeQ==" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary-400 transition-colors">
                  <Instagram className="h-4 w-4" /> Instagram
                </a>
              </li>
              <li>
                <a href="mailto:crypttoken9@gmail.com" className="flex items-center gap-2 hover:text-primary-400 transition-colors">
                  <Mail className="h-4 w-4" /> crypttoken9@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            &copy; {new Date().getFullYear()} Lumina Estates. {t('footer.rights')} 
            <span className="mx-2">|</span> 
            {t('footer.ownedBy')} <span className="text-white font-bold tracking-widest uppercase ml-1">Díã</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            Made with <Heart className="h-3 w-3 text-red-500 fill-current" /> for global property excellence
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
