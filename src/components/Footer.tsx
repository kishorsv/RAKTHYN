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
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      {/* Red Helpline Banner */}
      <div className="bg-gradient-to-r from-red-700 via-rose-700 to-red-800 text-white py-5 px-4 border-b border-red-600/60">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-[16px]">{t('footer_helpline_title', 'In Need of Urgent Blood in India?')}</h4>
              <p className="text-rose-100 text-[12.5px]">
                {t('footer_helpline_desc', 'National Blood Helpline: 104 / 1910 | Emergency Medical: 108')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => onNavigate('emergency')}
              className="h-8.5 bg-white text-red-700 hover:bg-rose-50 px-4 rounded-lg font-medium text-[13px] shadow-xs transition-colors"
            >
              {t('btn_request', 'Post Emergency Request')}
            </button>
            <button
              onClick={() => onNavigate('find-donors')}
              className="h-8.5 bg-red-900/80 hover:bg-red-900 text-white border border-red-500/60 px-4 rounded-lg font-medium text-[13px] transition-colors"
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
            <h5 className="text-[12.5px] font-semibold uppercase tracking-wider text-slate-200">{t('footer_nav_title', 'Platform Navigation')}</h5>
            <ul className="space-y-2 text-[13px]">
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
                <button onClick={() => onNavigate('ai-assistant')} className="hover:text-white text-red-400 font-medium transition-colors flex items-center gap-1">
                  <span>{t('nav_ai', 'AI Navigator')}</span>
                  <span className="text-[9.5px] bg-red-900/60 border border-red-700 px-1 py-0.2 rounded text-red-200">NEW</span>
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
            <h5 className="text-[12.5px] font-semibold uppercase tracking-wider text-slate-200">{t('footer_blood_groups_title', 'All 8 Blood Groups')}</h5>
            <div className="grid grid-cols-4 gap-1.5">
              {ALL_BLOOD_GROUPS.map((bg) => (
                <button
                  key={bg}
                  onClick={() => onNavigate('find-donors')}
                  className="bg-slate-900 hover:bg-red-950/80 border border-slate-800 hover:border-red-600/60 rounded-md py-1.5 text-center text-[11.5px] font-semibold text-rose-300 transition-colors"
                >
                  {bg}
                </button>
              ))}
            </div>
            <p className="text-[11.5px] text-slate-400 mt-2">
              {t('footer_universal_info', 'O- is universal red cell donor. AB+ is universal recipient.')}
            </p>
          </div>

          {/* Standards & Transparency */}
          <div className="space-y-3">
            <h5 className="text-[12.5px] font-semibold uppercase tracking-wider text-slate-200">{t('footer_principles_title', 'Voluntary Principles')}</h5>
            <ul className="space-y-2 text-[12px] text-slate-400">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('principle_voluntary', 'Voluntary, unpaid donation as mandated by National Blood Policy of India.')}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('principle_privacy', 'Donor phone numbers are masked to safeguard privacy from commercial scrapers.')}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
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
