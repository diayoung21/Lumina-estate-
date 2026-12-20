import React, { createContext, useContext, useState, useEffect } from 'react';

export type LanguageCode = 'en' | 'es' | 'fr' | 'de';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  flag: string;
}

export const AVAILABLE_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', flag: '🇺🇸' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', flag: '🇩🇪' },
];

export const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    // Nav & General
    'nav.home': 'Home',
    'nav.explore': 'Explore',
    'nav.advertise': 'Advertise',
    'nav.payments': 'Wallet & Pay',
    'nav.admin': 'Admin',
    'nav.recentlyViewed': 'Recently Viewed',
    'nav.noRecent': 'No recent properties',
    'nav.savedProperties': 'Saved Properties',
    'nav.signIn': 'Sign In',
    'nav.signInRegister': 'Sign In / Register',
    'nav.signOut': 'Sign out',
    'nav.search': 'Search properties, countries, cities...',
    'nav.language': 'Language',
    'nav.advertisingRoom': 'Advertising Room',
    'nav.adminDashboard': 'Admin Dashboard',

    // Hero & Home
    'hero.title': 'Discover Extraordinary Living',
    'hero.subtitle': 'Explore an exclusive collection of prime real estate across premier non-African destinations.',
    'hero.searchPlaceholder': 'Search by city, country or address...',
    'hero.searchBtn': 'Search Estates',
    'hero.exploreAll': 'Explore All Estates',
    'hero.featured': 'Featured Properties',
    'hero.featuredSub': 'Handpicked premier properties with breathtaking architecture and prime locations.',
    
    // Filters & Labels
    'filter.all': 'All Properties',
    'filter.buy': 'For Sale',
    'filter.rent': 'For Rent',
    'filter.price': 'Price Range',
    'filter.propertyType': 'Property Type',
    'filter.country': 'Country',
    'filter.bedrooms': 'Bedrooms',
    'filter.bathrooms': 'Bathrooms',

    // Property Card & Details
    'property.beds': 'Beds',
    'property.baths': 'Baths',
    'property.sqft': 'sq ft',
    'property.perMonth': '/ month',
    'property.viewDetails': 'View Details',
    'property.requestTour': 'Schedule a Tour',
    'property.contactAgent': 'Contact Listing Broker',

    // Advertising & Payments
    'ad.title': 'Global Advertising Desk',
    'ad.subtitle': 'Promote your luxury real estate developments, private jets, yachts, and high-net-worth services directly to global buyers.',
    'ad.createCampaign': 'Create Campaign',
    'ad.payUSDT': 'Pay with Card or Wallet',

    // Footer
    'footer.tagline': 'Elevating the standard of living with curated luxury properties across international destinations and seamless Card & Wallet settlements.',
    'footer.discoveries': 'Global Discoveries',
    'footer.partnership': 'Partnership & Media',
    'footer.contactUs': 'Contact Us',
    'footer.aboutUs': 'About Us',
    'footer.careers': 'Careers',
    'footer.brokerDesk': 'Broker Desk',
    'footer.rights': 'All rights reserved.',
    'footer.ownedBy': 'Owned and Managed by',
  },
  es: {
    // Nav & General
    'nav.home': 'Inicio',
    'nav.explore': 'Explorar',
    'nav.advertise': 'Publicidad',
    'nav.payments': 'Billetera y Pagos',
    'nav.admin': 'Administración',
    'nav.recentlyViewed': 'Vistos recientemente',
    'nav.noRecent': 'No hay propiedades recientes',
    'nav.savedProperties': 'Propiedades guardadas',
    'nav.signIn': 'Iniciar sesión',
    'nav.signInRegister': 'Iniciar sesión / Registrarse',
    'nav.signOut': 'Cerrar sesión',
    'nav.search': 'Buscar propiedades, países, ciudades...',
    'nav.language': 'Idioma',
    'nav.advertisingRoom': 'Sala de Publicidad',
    'nav.adminDashboard': 'Panel de Administración',

    // Hero & Home
    'hero.title': 'Descubra una Vida Extraordinaria',
    'hero.subtitle': 'Explore una colección exclusiva de bienes raíces de lujo en los principales destinos internacionales.',
    'hero.searchPlaceholder': 'Buscar por ciudad, país o dirección...',
    'hero.searchBtn': 'Buscar Propiedades',
    'hero.exploreAll': 'Explorar Todas las Propiedades',
    'hero.featured': 'Propiedades Destacadas',
    'hero.featuredSub': 'Propiedades exclusivas seleccionadas a mano con arquitectura impresionante y ubicaciones privilegiadas.',

    // Filters & Labels
    'filter.all': 'Todas las Propiedades',
    'filter.buy': 'En Venta',
    'filter.rent': 'En Alquiler',
    'filter.price': 'Rango de Precios',
    'filter.propertyType': 'Tipo de Propiedad',
    'filter.country': 'País',
    'filter.bedrooms': 'Habitaciones',
    'filter.bathrooms': 'Baños',

    // Property Card & Details
    'property.beds': 'Hab.',
    'property.baths': 'Baños',
    'property.sqft': 'pies²',
    'property.perMonth': '/ mes',
    'property.viewDetails': 'Ver Detalles',
    'property.requestTour': 'Programar una Visita',
    'property.contactAgent': 'Contactar al Agente',

    // Advertising & Payments
    'ad.title': 'Portal Global de Publicidad',
    'ad.subtitle': 'Promocione sus desarrollos inmobiliarios de lujo, jets privados, yates y servicios de alto nivel directamente ante compradores globales.',
    'ad.createCampaign': 'Crear Campaña',
    'ad.payUSDT': 'Pagar con Tarjeta o Billetera',

    // Footer
    'footer.tagline': 'Elevando el estándar de vida con propiedades de lujo seleccionadas en destinos internacionales y pagos con tarjeta y billetera.',
    'footer.discoveries': 'Descubrimientos Globales',
    'footer.partnership': 'Alianzas y Medios',
    'footer.contactUs': 'Contáctenos',
    'footer.aboutUs': 'Sobre Nosotros',
    'footer.careers': 'Empleo',
    'footer.brokerDesk': 'Mesa de Corretaje',
    'footer.rights': 'Todos los derechos reservados.',
    'footer.ownedBy': 'Propiedad y Administración de',
  },
  fr: {
    // Nav & General
    'nav.home': 'Accueil',
    'nav.explore': 'Explorer',
    'nav.advertise': 'Publicité',
    'nav.payments': 'Portefeuille & Paiements',
    'nav.admin': 'Administration',
    'nav.recentlyViewed': 'Vus récemment',
    'nav.noRecent': 'Aucune propriété récente',
    'nav.savedProperties': 'Propriétés enregistrées',
    'nav.signIn': 'Se connecter',
    'nav.signInRegister': 'Connexion / Inscription',
    'nav.signOut': 'Déconnexion',
    'nav.search': 'Rechercher des propriétés, pays, villes...',
    'nav.language': 'Langue',
    'nav.advertisingRoom': 'Espace Publicitaire',
    'nav.adminDashboard': 'Tableau de Bord Admin',

    // Hero & Home
    'hero.title': 'Découvrez un Cadre de Vie Extraordinaire',
    'hero.subtitle': 'Explorez une collection exclusive de propriétés immobilières de prestige dans les plus belles destinations mondiales.',
    'hero.searchPlaceholder': 'Rechercher par ville, pays ou adresse...',
    'hero.searchBtn': 'Rechercher',
    'hero.exploreAll': 'Explorer Toutes les Propriétés',
    'hero.featured': 'Propriétés en Vedette',
    'hero.featuredSub': 'Sélection de résidences d’exception alliant architecture raffinée et emplacements de premier ordre.',

    // Filters & Labels
    'filter.all': 'Toutes les Propriétés',
    'filter.buy': 'À Vendre',
    'filter.rent': 'À Louer',
    'filter.price': 'Fourchette de Prix',
    'filter.propertyType': 'Type de Bien',
    'filter.country': 'Pays',
    'filter.bedrooms': 'Chambres',
    'filter.bathrooms': 'Salles de bain',

    // Property Card & Details
    'property.beds': 'Chambres',
    'property.baths': 'Sdb',
    'property.sqft': 'pi²',
    'property.perMonth': '/ mois',
    'property.viewDetails': 'Voir les Détails',
    'property.requestTour': 'Planifier une Visite',
    'property.contactAgent': 'Contacter le Courtier',

    // Advertising & Payments
    'ad.title': 'Pôle Publicitaire International',
    'ad.subtitle': 'Faites la promotion de vos projets immobiliers de luxe, jets privés, yachts et services haut de gamme directement auprès d’acheteurs internationaux.',
    'ad.createCampaign': 'Créer une Campagne',
    'ad.payUSDT': 'Payer par Carte ou Portefeuille',

    // Footer
    'footer.tagline': 'Élever le niveau de vie avec des propriétés de luxe sélectionnées à travers des destinations internationales et des paiements par carte et portefeuille.',
    'footer.discoveries': 'Découvertes Mondiales',
    'footer.partnership': 'Partenariats & Médias',
    'footer.contactUs': 'Contactez-nous',
    'footer.aboutUs': 'À Propos',
    'footer.careers': 'Carrières',
    'footer.brokerDesk': 'Bureau des Courtiers',
    'footer.rights': 'Tous droits réservés.',
    'footer.ownedBy': 'Détenu et Géré par',
  },
  de: {
    // Nav & General
    'nav.home': 'Startseite',
    'nav.explore': 'Entdecken',
    'nav.advertise': 'Werbung',
    'nav.payments': 'Wallet & Zahlungen',
    'nav.admin': 'Verwaltung',
    'nav.recentlyViewed': 'Zuletzt angesehen',
    'nav.noRecent': 'Keine kürzlich angesehenen Immobilien',
    'nav.savedProperties': 'Gespeicherte Immobilien',
    'nav.signIn': 'Anmelden',
    'nav.signInRegister': 'Anmelden / Registrieren',
    'nav.signOut': 'Abmelden',
    'nav.search': 'Immobilien, Länder, Städte suchen...',
    'nav.language': 'Sprache',
    'nav.advertisingRoom': 'Werberaum',
    'nav.adminDashboard': 'Admin-Dashboard',

    // Hero & Home
    'hero.title': 'Entdecken Sie außergewöhnliches Wohnen',
    'hero.subtitle': 'Entdecken Sie eine exklusive Kollektion erstklassiger Luxusimmobilien an internationalen Top-Standorten.',
    'hero.searchPlaceholder': 'Nach Stadt, Land oder Adresse suchen...',
    'hero.searchBtn': 'Immobilien suchen',
    'hero.exploreAll': 'Alle Immobilien ansehen',
    'hero.featured': 'Ausgewählte Immobilien',
    'hero.featuredSub': 'Handverlesene Luxusimmobilien mit atemberaubender Architektur und in bester Lage.',

    // Filters & Labels
    'filter.all': 'Alle Immobilien',
    'filter.buy': 'Kaufen',
    'filter.rent': 'Mieten',
    'filter.price': 'Preisspanne',
    'filter.propertyType': 'Immobilientyp',
    'filter.country': 'Land',
    'filter.bedrooms': 'Schlafzimmer',
    'filter.bathrooms': 'Badezimmer',

    // Property Card & Details
    'property.beds': 'Schlafz.',
    'property.baths': 'Bäder',
    'property.sqft': 'sq ft',
    'property.perMonth': '/ Monat',
    'property.viewDetails': 'Details anzeigen',
    'property.requestTour': 'Besichtigung vereinbaren',
    'property.contactAgent': 'Makler kontaktieren',

    // Advertising & Payments
    'ad.title': 'Globales Werbeportal',
    'ad.subtitle': 'Präsentieren Sie Ihre Luxusimmobilien, Privatjets, Yachten und High-End-Dienstleistungen direkt internationalen Käufern.',
    'ad.createCampaign': 'Kampagne erstellen',
    'ad.payUSDT': 'Mit Karte oder Wallet bezahlen',

    // Footer
    'footer.tagline': 'Exklusiver Lebensstil mit kuratierten Luxusimmobilien an internationalen Destinationen und sicheren Karten- und Wallet-Zahlungen.',
    'footer.discoveries': 'Globale Entdeckungen',
    'footer.partnership': 'Partnerschaften & Medien',
    'footer.contactUs': 'Kontakt',
    'footer.aboutUs': 'Über uns',
    'footer.careers': 'Karriere',
    'footer.brokerDesk': 'Makler-Desk',
    'footer.rights': 'Alle Rechte vorbehalten.',
    'footer.ownedBy': 'Besitz und Verwaltung von',
  },
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
  availableLanguages: LanguageOption[];
  currentLanguageOption: LanguageOption;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('lumina_app_language') as LanguageCode;
    if (saved && ['en', 'es', 'fr', 'de'].includes(saved)) {
      return saved;
    }
    return 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('lumina_app_language', lang);
    } catch (e) {
      console.error('Failed to save language preference:', e);
    }
  };

  const t = (key: string, fallback?: string): string => {
    const currentDict = TRANSLATIONS[language];
    if (currentDict && currentDict[key]) {
      return currentDict[key];
    }
    const defaultDict = TRANSLATIONS.en;
    if (defaultDict && defaultDict[key]) {
      return defaultDict[key];
    }
    return fallback || key;
  };

  const currentLanguageOption = AVAILABLE_LANGUAGES.find(l => l.code === language) || AVAILABLE_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        availableLanguages: AVAILABLE_LANGUAGES,
        currentLanguageOption,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
