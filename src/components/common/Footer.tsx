import React from 'react';
import { 
  Heart, 
  Phone, 
  Mail, 
  MapPin, 
  ShieldCheck, 
  ExternalLink,
  Droplet
} from 'lucide-react';
import { PageView } from '../../types';

interface FooterProps {
  onNavigate: (page: PageView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#0b0303] text-slate-400 border-t border-red-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          
          {/* Col 1: Brand & Identity */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <div 
              className="flex items-center gap-3 cursor-pointer group mb-4"
              onClick={() => onNavigate('home')}
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-red-500 to-crimson-800 text-white shadow-md shadow-red-600/30">
                <svg className="w-6 h-6 text-white" viewBox="0 0 32 32" fill="none">
                  <path d="M16 3C16 3 8 13.5 8 20C8 24.4 11.6 28 16 28C20.4 28 24 24.4 24 20C24 13.5 16 3 16 3Z" fill="currentColor" />
                  <path d="M16 14C14.5 12 11.5 12.5 11.5 15C11.5 17.5 16 21 16 21C16 21 20.5 17.5 20.5 15C20.5 12.5 17.5 12 16 14Z" fill="#ffffff" />
                </svg>
              </div>
              <div>
                <span className="text-2xl font-black text-white tracking-tight">RaktKhoj</span>
                <span className="block text-[10px] text-rose-400 font-semibold">Find Blood . Save Lives</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed mb-6 max-w-sm">
              RaktKhoj is a modern voluntary blood donor network connecting patients with generous voluntary donors and certified blood banks in real time across India.
            </p>

            <div className="text-xs text-rose-300 bg-red-950/40 p-3 rounded-2xl border border-red-900/40">
              Emergency National Helpline: <strong>104 / 1910 (24x7)</strong>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200 mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-red-400 transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('find-donors')} className="hover:text-red-400 transition-colors">
                  Find Donors
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('register-donor')} className="hover:text-red-400 transition-colors">
                  Become a Donor
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('hospitals')} className="hover:text-red-400 transition-colors">
                  Blood Banks
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-red-400 transition-colors">
                  About Us
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Support */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200 mb-4">
              Support
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-red-400 transition-colors">
                  Help & FAQ
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('emergency')} className="hover:text-red-400 transition-colors text-rose-400 font-bold">
                  Emergency Request
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-red-400 transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-red-400 transition-colors">
                  Terms & Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact Us */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200 mb-4">
              Contact Us
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-red-500 shrink-0" />
                <span>support@raktkhoj.in</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-red-500 shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={14} className="text-red-500 shrink-0" />
                <span>Bengaluru, Karnataka</span>
              </li>
            </ul>
          </div>

          {/* Col 5: Follow Us */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200 mb-4">
              Follow Us
            </h4>
            <div className="flex items-center gap-2.5">
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-600 hover:text-white flex items-center justify-center transition-colors text-slate-300 text-xs font-bold">
                f
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-600 hover:text-white flex items-center justify-center transition-colors text-slate-300 text-xs font-bold">
                ig
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-600 hover:text-white flex items-center justify-center transition-colors text-slate-300 text-xs font-bold">
                x
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-600 hover:text-white flex items-center justify-center transition-colors text-slate-300 text-xs font-bold">
                yt
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-600 hover:text-white flex items-center justify-center transition-colors text-slate-300 text-xs font-bold">
                in
              </a>
            </div>
          </div>

        </div>

        {/* Bottom copyright bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 RaktKhoj. All rights reserved.</p>
          <p className="text-rose-400 font-medium">
            Donate Blood · Save Lives · Build a Healthier Tomorrow
          </p>
        </div>
      </div>
    </footer>
  );
};
