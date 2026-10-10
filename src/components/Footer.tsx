import React from 'react';
import { Droplet, Heart, Phone, ShieldCheck, MapPin, CheckCircle2 } from 'lucide-react';
import { ALL_BLOOD_GROUPS } from '../types';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-gray-900 text-gray-300 border-t-4 border-red-600">
      {/* Red Helpline Banner */}
      <div className="bg-red-700 text-white py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Phone className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-lg">In Need of Urgent Blood in India?</h4>
              <p className="text-red-100 text-sm">
                National Blood Helpline: <span className="font-mono font-bold text-white">104 / 1910</span> | Emergency Medical: <span className="font-mono font-bold text-white">108</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('emergency')}
              className="bg-white text-red-700 hover:bg-rose-50 px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all hover:scale-105"
            >
              Post Emergency Request
            </button>
            <button
              onClick={() => onNavigate('find-donors')}
              className="bg-red-800 hover:bg-red-900 text-white border border-red-500 px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
            >
              Search Donors Now
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white">
                <Droplet className="w-5 h-5 fill-white" />
              </div>
              <span className="text-xl font-black text-white">Rakt<span className="text-red-500">Khoj</span></span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              A 100% voluntary, non-commercial blood donor platform inspired by RaktKhoj.org to connect altruistic donors with patients in emergency need.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-800/60 p-2.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Strict Zero-Spam & Consent-Based Phone Masking</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h5 className="text-sm font-bold uppercase tracking-wider text-white">Platform Navigation</h5>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-white transition-colors">
                  Home & Compatibility
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('find-donors')} className="hover:text-white transition-colors">
                  Find Voluntary Donors
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('emergency')} className="hover:text-white transition-colors">
                  Active Emergency Requests
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('register-donor')} className="hover:text-white transition-colors">
                  Register as a Donor
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-white transition-colors">
                  Donor & User Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Blood Groups Supported */}
          <div className="space-y-3">
            <h5 className="text-sm font-bold uppercase tracking-wider text-white">All 8 Blood Groups</h5>
            <div className="grid grid-cols-4 gap-2">
              {ALL_BLOOD_GROUPS.map((bg) => (
                <button
                  key={bg}
                  onClick={() => onNavigate('find-donors')}
                  className="bg-gray-800 hover:bg-red-950/80 border border-gray-700 hover:border-red-600/60 rounded-md py-1.5 text-center text-xs font-bold text-rose-300 transition-colors"
                >
                  {bg}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2">
              O- is the universal red cell donor. AB+ is the universal recipient.
            </p>
          </div>

          {/* Standards & Transparency */}
          <div className="space-y-3">
            <h5 className="text-sm font-bold uppercase tracking-wider text-white">Voluntary Principles</h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Voluntary, unpaid donation as mandated by National Blood Policy of India.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Donor phone numbers are masked to safeguard privacy from commercial scrapers.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Powered by Cloud Firestore, Node.js Express & Google Maps fallback.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} RaktKhoj Voluntary Blood Donor Network. Built for public good.</p>
          <div className="flex items-center gap-4">
            <span>Non-Commercial Health Utility</span>
            <span>•</span>
            <span>Verified Sessions</span>
            <span>•</span>
            <span>Zero Data Selling</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
