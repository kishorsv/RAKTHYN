import React, { useState } from 'react';
import { 
  Heart, 
  MapPin, 
  Search, 
  AlertCircle, 
  Bot, 
  BookOpen, 
  ChevronDown, 
  Globe, 
  Menu, 
  X, 
  User as UserIcon, 
  Bell, 
  ShieldCheck, 
  LogOut,
  Stethoscope,
  Building2,
  Droplet,
  Siren,
  UserPlus
} from 'lucide-react';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { PageView } from '../../types';

interface NavbarProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  unreadAlertsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onOpenLogin,
  onOpenSignup,
  unreadAlertsCount = 2
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { user, isAdmin, logout } = useAuth();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleNavClick = (page: PageView) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 z-50 bg-[#120808]/95 backdrop-blur-md border-b border-red-950/60 shadow-lg shadow-black/40 text-white transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Section */}
          <div 
            className="flex items-center gap-3 cursor-pointer select-none group"
            onClick={() => handleNavClick('home')}
          >
            {/* Glowing Red Droplet with Heart Logo */}
            <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-red-500 via-crimson-600 to-red-800 shadow-md shadow-red-600/40 group-hover:scale-105 transition-transform">
              <svg className="w-6 h-6 text-white drop-shadow-sm" viewBox="0 0 32 32" fill="none">
                <path 
                  d="M16 3C16 3 8 13.5 8 20C8 24.4 11.6 28 16 28C20.4 28 24 24.4 24 20C24 13.5 16 3 16 3Z" 
                  fill="currentColor"
                />
                <path 
                  d="M16 14C14.5 12 11.5 12.5 11.5 15C11.5 17.5 16 21 16 21C16 21 20.5 17.5 20.5 15C20.5 12.5 17.5 12 16 14Z" 
                  fill="#ffffff" 
                />
              </svg>
            </div>

            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight text-white group-hover:text-red-400 transition-colors">
                RaktSeva
              </span>
              <span className="text-[10px] font-semibold text-rose-300/80 tracking-wider">
                Every Drop Counts. Every Life Matters.
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-7">
            <button
              onClick={() => handleNavClick('home')}
              className={`text-sm font-semibold transition-colors py-1 relative ${
                currentPage === 'home'
                  ? 'text-red-500 font-bold'
                  : 'text-slate-200 hover:text-red-400'
              }`}
            >
              {t('nav_home', 'Home')}
              {currentPage === 'home' && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-red-500 rounded-full shadow-glow"></span>
              )}
            </button>

            <button
              onClick={() => handleNavClick('find-donors')}
              className={`text-sm font-semibold transition-colors py-1 relative ${
                currentPage === 'find-donors'
                  ? 'text-red-500 font-bold'
                  : 'text-slate-200 hover:text-red-400'
              }`}
            >
              {t('nav_donors', 'Find Donors')}
              {currentPage === 'find-donors' && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-red-500 rounded-full shadow-glow"></span>
              )}
            </button>

            <button
              onClick={() => handleNavClick('register-donor')}
              className={`text-sm font-semibold transition-colors py-1 relative ${
                currentPage === 'register-donor'
                  ? 'text-red-500 font-bold'
                  : 'text-slate-200 hover:text-red-400'
              }`}
            >
              {t('nav_become_donor', 'Become a Donor')}
              {currentPage === 'register-donor' && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-red-500 rounded-full shadow-glow"></span>
              )}
            </button>

            <button
              onClick={() => handleNavClick('hospitals')}
              className={`text-sm font-semibold transition-colors py-1 relative ${
                currentPage === 'hospitals'
                  ? 'text-red-500 font-bold'
                  : 'text-slate-200 hover:text-red-400'
              }`}
            >
              {t('nav_blood_banks', 'Blood Banks')}
              {currentPage === 'hospitals' && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-red-500 rounded-full shadow-glow"></span>
              )}
            </button>

            <button
              onClick={() => handleNavClick('how-it-works')}
              className={`text-sm font-semibold transition-colors py-1 relative ${
                currentPage === 'how-it-works'
                  ? 'text-red-500 font-bold'
                  : 'text-slate-200 hover:text-red-400'
              }`}
            >
              {t('nav_how_it_works', 'How It Works')}
              {currentPage === 'how-it-works' && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-red-500 rounded-full shadow-glow"></span>
              )}
            </button>

            <button
              onClick={() => handleNavClick('about')}
              className={`text-sm font-semibold transition-colors py-1 relative ${
                currentPage === 'about'
                  ? 'text-red-500 font-bold'
                  : 'text-slate-200 hover:text-red-400'
              }`}
            >
              {t('nav_about', 'About Us')}
              {currentPage === 'about' && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-red-500 rounded-full shadow-glow"></span>
              )}
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-3.5">
            
            {/* Prominent Emergency Request CTA */}
            <button
              onClick={() => handleNavClick('emergency')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs tracking-wide shadow-md shadow-red-600/40 hover:shadow-lg hover:shadow-red-600/50 hover:scale-105 active:scale-95 transition-all"
            >
              <Bell size={14} className="animate-bounce" />
              <span>{t('nav_emergency_btn', 'Emergency Request')}</span>
            </button>

            {/* Language Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors"
              >
                <Globe size={13} className="text-rose-400" />
                <span>{currentLangObj.nativeName}</span>
                <ChevronDown size={11} className="text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-36 bg-slate-900 rounded-2xl shadow-2xl border border-red-950/80 py-1.5 z-50">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code as LanguageCode);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs font-semibold flex items-center justify-between ${
                        language === lang.code
                          ? 'text-red-400 bg-red-950/50 font-bold'
                          : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <span>{lang.nativeName}</span>
                      <span className="text-[10px] text-slate-400">{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Auth Buttons */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-red-900/60 bg-red-950/40 hover:bg-red-950/80 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-red-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    {user.displayName?.charAt(0) || 'U'}
                  </div>
                  <span className="text-xs font-semibold text-white max-w-[100px] truncate">
                    {user.displayName}
                  </span>
                  <ChevronDown size={12} className="text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-slate-900 rounded-2xl shadow-2xl border border-red-950 py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-white/10">
                      <p className="text-xs font-bold text-white truncate">{user.displayName}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                    </div>

                    <button
                      onClick={() => {
                        handleNavClick('dashboard');
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-red-950/50 hover:text-red-400"
                    >
                      {t('nav_dashboard', 'Dashboard')}
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => {
                          handleNavClick('admin');
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-purple-300 hover:bg-purple-950/50"
                      >
                        Admin Console
                      </button>
                    )}

                    <button
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-400 hover:bg-red-950/50 flex items-center gap-1.5 border-t border-white/10"
                    >
                      <LogOut size={13} />
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenLogin}
                  className="px-4 py-2 text-xs font-bold text-slate-200 hover:text-white transition-colors"
                >
                  {t('nav_login', 'Login')}
                </button>
                <button
                  onClick={onOpenSignup}
                  className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs tracking-wide shadow-sm hover:shadow-md transition-all active:scale-95"
                >
                  {t('nav_register', 'Register')}
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => handleNavClick('emergency')}
              className="px-3 py-1.5 rounded-full bg-red-600 text-white font-bold text-[11px] flex items-center gap-1"
            >
              <Bell size={12} />
              Emergency
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-200 hover:text-white rounded-xl hover:bg-white/10"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#180b0b] border-b border-red-950 px-4 pt-2 pb-6 space-y-2 animate-in slide-in-from-top-4">
          <button
            onClick={() => handleNavClick('home')}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm ${
              currentPage === 'home' ? 'bg-red-950/80 text-red-400' : 'text-slate-200'
            }`}
          >
            {t('nav_home', 'Home')}
          </button>
          <button
            onClick={() => handleNavClick('find-donors')}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm ${
              currentPage === 'find-donors' ? 'bg-red-950/80 text-red-400' : 'text-slate-200'
            }`}
          >
            {t('nav_donors', 'Find Donors')}
          </button>
          <button
            onClick={() => handleNavClick('register-donor')}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm ${
              currentPage === 'register-donor' ? 'bg-red-950/80 text-red-400' : 'text-slate-200'
            }`}
          >
            {t('nav_become_donor', 'Become a Donor')}
          </button>
          <button
            onClick={() => handleNavClick('hospitals')}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm ${
              currentPage === 'hospitals' ? 'bg-red-950/80 text-red-400' : 'text-slate-200'
            }`}
          >
            {t('nav_blood_banks', 'Blood Banks')}
          </button>
          <button
            onClick={() => handleNavClick('how-it-works')}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm ${
              currentPage === 'how-it-works' ? 'bg-red-950/80 text-red-400' : 'text-slate-200'
            }`}
          >
            {t('nav_how_it_works', 'How It Works')}
          </button>
          <button
            onClick={() => handleNavClick('about')}
            className={`w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm ${
              currentPage === 'about' ? 'bg-red-950/80 text-red-400' : 'text-slate-200'
            }`}
          >
            {t('nav_about', 'About Us')}
          </button>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            {user ? (
              <>
                <button
                  onClick={() => handleNavClick('dashboard')}
                  className="w-full py-2.5 rounded-xl bg-white/10 text-white font-semibold text-sm text-center"
                >
                  My Dashboard ({user.displayName})
                </button>
                <button
                  onClick={logout}
                  className="w-full py-2 rounded-xl text-rose-400 font-semibold text-sm text-center"
                >
                  Log Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLogin();
                  }}
                  className="py-2.5 rounded-full border border-red-500 text-red-400 font-bold text-xs text-center"
                >
                  {t('nav_login', 'Login')}
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSignup();
                  }}
                  className="py-2.5 rounded-full bg-red-600 text-white font-bold text-xs text-center shadow-sm"
                >
                  {t('nav_register', 'Register')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
