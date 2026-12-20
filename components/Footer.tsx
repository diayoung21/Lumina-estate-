import React from 'react';
import { Building2, Heart, Mail, Megaphone, MessageCircle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const WHATSAPP_URL = 'https://wa.me/15483938726';
const WHATSAPP_DISPLAY = '+1(548)3938726';
const TELEGRAM_URL = 'https://t.me/Luminaestate_bot';
const GMAIL_ADDRESS = 'luminaestateofficial@gmail.com';

const Footer: React.FC = () => {
  const { t } = useLanguage();
  const { isAuthenticated, canAccessPayments, openModal } = useAuth();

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
            <div className="flex space-x-3">
              {isAuthenticated ? (
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-white/5 rounded-lg hover:bg-emerald-500/20 hover:text-emerald-400 transition-all"
                  aria-label="WhatsApp"
                  title={`WhatsApp: ${WHATSAPP_DISPLAY}`}
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={openModal}
                  className="p-2 bg-white/5 rounded-lg hover:bg-emerald-500/20 hover:text-emerald-400 transition-all"
                  aria-label="Sign in to message on WhatsApp"
                  title="Sign in or create an account to message on WhatsApp"
                >
                  <MessageCircle className="h-4 w-4" />
                </button>
              )}
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-white/5 rounded-lg hover:bg-sky-500/20 hover:text-sky-400 transition-all"
                aria-label="Telegram"
                title="Telegram: @Luminaestate_bot"
              >
                <Send className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${GMAIL_ADDRESS}`}
                className="p-2 bg-white/5 rounded-lg hover:bg-white/10 hover:text-white transition-all"
                aria-label="Gmail"
                title={`Gmail: ${GMAIL_ADDRESS}`}
              >
                <Mail className="h-4 w-4" />
              </a>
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
              {canAccessPayments && (
                <li>
                  <Link to="/payments" className="hover:text-primary-400 transition-colors">
                    {t('nav.payments')}
                  </Link>
                </li>
              )}
              <li>
                <Link to="/advertise" className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1.5 transition-colors">
                  <Megaphone className="w-3.5 h-3.5" /> {t('nav.advertisingRoom')}
                </Link>
              </li>
              <li><Link to="/about" className="hover:text-primary-400 transition-colors">{t('footer.aboutUs')}</Link></li>
              <li><Link to="/careers" className="hover:text-primary-400 transition-colors">{t('footer.careers')}</Link></li>
              <li><a href={`mailto:${GMAIL_ADDRESS}`} className="hover:text-primary-400 transition-colors">{t('footer.brokerDesk')}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 font-serif">{t('footer.contactUs')}</h4>
            <ul className="space-y-3 text-sm">
              <li>
                {isAuthenticated ? (
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-emerald-400 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>WhatsApp: {WHATSAPP_DISPLAY}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={openModal}
                    className="flex items-center gap-2 hover:text-emerald-400 transition-colors text-left"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>WhatsApp (Sign in to chat)</span>
                  </button>
                )}
              </li>
              <li>
                <a
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-sky-400 transition-colors"
                >
                  <Send className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>Telegram: @Luminaestate_bot</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${GMAIL_ADDRESS}`}
                  className="flex items-center gap-2 hover:text-primary-400 transition-colors"
                >
                  <Mail className="h-4 w-4 text-primary-400 shrink-0" />
                  <span className="break-all">{GMAIL_ADDRESS}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            &copy; {new Date().getFullYear()} Lumina Estates. {t('footer.rights')} 
            <span className="mx-2">|</span> 
            {t('footer.ownedBy')} <span className="text-white font-bold tracking-widest uppercase ml-1">Isak Hamilton</span>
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
