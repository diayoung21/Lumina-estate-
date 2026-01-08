import React from 'react';
import { Building2, Facebook, Twitter, Instagram, Linkedin, Heart, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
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
              Elevating the standard of living with curated luxury properties and AI-driven matchmaking. Experience the future of real estate.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 hover:text-white transition-all" aria-label="Facebook"><Facebook className="h-4 w-4" /></a>
              <a href="https://www.instagram.com/john284801?igsh=MWFkNW53YTVrcXJzeQ==" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 hover:text-white transition-all" aria-label="Instagram"><Instagram className="h-4 w-4" /></a>
              <a href="mailto:crypttoken9@gmail.com" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 hover:text-white transition-all" aria-label="Email"><Mail className="h-4 w-4" /></a>
            </div>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-6 font-serif">Discover</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">Luxury Penthouses</Link></li>
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">Modern Lofts</Link></li>
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">Family Homes</Link></li>
              <li><Link to="/explore" className="hover:text-primary-400 transition-colors">Seaside Villas</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 font-serif">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/about" className="hover:text-primary-400 transition-colors">About Us</Link></li>
              <li><Link to="/careers" className="hover:text-primary-400 transition-colors">Careers</Link></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">Press & Media</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 font-serif">Contact Us</h4>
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
                  <Mail className="h-4 w-4" /> Gmail
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            &copy; {new Date().getFullYear()} Lumina Estates. All rights reserved. 
            <span className="mx-2">|</span> 
            Owned and Managed by <span className="text-white font-bold tracking-widest uppercase ml-1">Díã</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            Made with <Heart className="h-3 w-3 text-red-500 fill-current" /> for the modern homeowner
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;