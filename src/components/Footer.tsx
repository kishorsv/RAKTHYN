import React from 'react';
import { Droplet, Heart, Phone, ShieldCheck, MapPin, CheckCircle2 } from 'lucide-react';
import { ALL_BLOOD_GROUPS } from '../types';
import { RakthynLogo } from './RakthynLogo';
import { useLanguage } from '../contexts/LanguageContext';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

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
              <h4 className="font-bold text-lg">{t('footer_helpline_title', 'In Need of Urgent Blood in India?')}</h4>
              <p className="text-red-100 text-sm">
                {t('footer_helpline_desc', 'National Blood Helpline: 104 / 1910 | Emergency Medical: 108')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('emergency')}
              className="bg-white text-red-700 hover:bg-rose-50 px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all hover:scale-105"
            >
              {t('btn_request', 'Post Emergency Request')}
            </button>
            <button
              onClick={() => onNavigate('find-donors')}
              className="bg-red-800 hover:bg-red-900 text-white border border-red-500 px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
            >
              {t('btn_search_donors', 'Search Donors Now')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <RakthynLogo size="md" inverted={true} />
            <p className="text-sm text-gray-400 leading-relaxed mt-2">
              {t('footer_about', 'A modern healthcare-tech voluntary blood donation network connecting patients with altruistic donors in real time. Innovation That Connects Lives.')}
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-800/60 p-2.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t('footer_zerospam', 'Strict Zero-Spam & Consent-Based Phone Masking')}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h5 className="text-sm font-bold uppercase tracking-wider text-white">{t('footer_nav_title', 'Platform Navigation')}</h5>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-white transition-colors">
                  {t('nav_home', 'Home')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('find-donors')} className="hover:text-white transition-colors">
                  {t('nav_donors', 'Find Donors')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('find-doctors')} className="hover:text-white transition-colors">
                  {t('nav_doctors', 'Find Doctors')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('hospitals')} className="hover:text-white transition-colors">
                  {t('nav_hospitals', 'Hospitals')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('emergency')} className="hover:text-white transition-colors">
                  {t('nav_emergency', 'Emergency')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('ai-assistant')} className="hover:text-white text-red-400 font-semibold transition-colors flex items-center gap-1">
                  <span>{t('nav_ai', 'AI Navigator')}</span>
                  <span className="text-[10px] bg-red-900/60 border border-red-700 px-1 py-0.2 rounded text-red-200">NEW</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('register-donor')} className="hover:text-white transition-colors">
                  {t('btn_donate', 'Donate Blood')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-white transition-colors">
                  {t('dashboard_title', 'Donor & User Dashboard')}
                </button>
              </li>
            </ul>
          </div>

          {/* Blood Groups Supported */}
          <div className="space-y-3">
            <h5 className="text-sm font-bold uppercase tracking-wider text-white">{t('footer_blood_groups_title', 'All 8 Blood Groups')}</h5>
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
              {t('footer_universal_info', 'O- is universal red cell donor. AB+ is universal recipient.')}
            </p>
          </div>

          {/* Standards & Transparency */}
          <div className="space-y-3">
            <h5 className="text-sm font-bold uppercase tracking-wider text-white">{t('footer_principles_title', 'Voluntary Principles')}</h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('principle_voluntary', 'Voluntary, unpaid donation as mandated by National Blood Policy of India.')}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('principle_privacy', 'Donor phone numbers are masked to safeguard privacy from commercial scrapers.')}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('principle_tech', 'Powered by Cloud Firestore, Node.js Express & Google Maps fallback.')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} {t('app_title', 'RAKTHYN')} Voluntary Blood Network. {t('tagline', 'India-Wide Smart Healthcare & Blood Donation Ecosystem')}</p>
          <div className="flex items-center gap-4">
            <span>{t('footer_utility', 'Non-Commercial Health Utility')}</span>
            <span>•</span>
            <span>{t('footer_sessions', 'Verified Sessions')}</span>
            <span>•</span>
            <span>{t('footer_zerodata', 'Zero Data Selling')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
