import React, { useState } from 'react';
import {
  Heart,
  Droplet,
  Search,
  AlertTriangle,
  UserPlus,
  Bell,
  Shield,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  User,
  Sparkles,
  Building2,
  Stethoscope,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { RakthynLogo } from './RakthynLogo';
import { RakthynAIIcon } from './RakthynAIIcon';
import { LanguageSelector } from './LanguageSelector';

const NavAIIcon: React.FC<{ className?: string }> = ({ className }) => (
  <RakthynAIIcon size={18} className={className} />
);

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const { user, profile, isAdmin, unreadCount, logout } = useAuth();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleNav = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  const navItems = [
    { id: 'home', label: t('nav_home', 'Home'), icon: Heart },
    { id: 'find-donors', label: t('nav_donors', 'Find Donors'), icon: Search },
    { id: 'find-doctors', label: t('nav_doctors', 'Find Doctors'), icon: Stethoscope },
    { id: 'hospitals', label: t('nav_hospitals', 'Hospitals'), icon: Building2 },
    { id: 'emergency', label: t('nav_emergency', 'Emergency'), icon: AlertTriangle, badge: true },
    { id: 'ai-assistant', label: t('nav_ai', 'AI Navigator'), icon: NavAIIcon },
    { id: 'register-donor', label: t('btn_donate', 'Donate Blood'), icon: UserPlus },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Micro Top Alert Banner */}
      <div className="bg-slate-900 text-slate-200 text-[11.5px] py-1 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="font-medium text-white">24x7 Voluntary Blood Network:</span>
            <span className="hidden sm:inline text-slate-300">
              Connecting critical patients with verified voluntary donors across India.
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-300">
            <span
              className="hover:text-white cursor-pointer transition-colors"
              onClick={() => handleNav('emergency')}
            >
              Emergency Helpline: <span className="text-red-400 font-medium">104 / 1910</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 gap-2 lg:gap-4">
          {/* Brand Logo */}
          <div
            className="cursor-pointer group select-none shrink-0"
            onClick={() => handleNav('home')}
          >
            <RakthynLogo size="md" />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              const isEmergency = item.id === 'emergency';

              let buttonClasses = 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ';

              if (isActive) {
                buttonClasses += isEmergency
                  ? 'bg-rose-100 text-red-700 border border-rose-300/80'
                  : 'bg-red-50 text-red-700 border border-red-100 font-medium';
              } else if (isEmergency) {
                buttonClasses += 'text-red-600 hover:text-red-700 bg-rose-50/70 hover:bg-rose-100/70 border border-rose-200/70';
              } else {
                buttonClasses += 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent';
              }

              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={buttonClasses}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-red-600'
                        : isEmergency
                        ? 'text-red-600'
                        : 'text-slate-500'
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse ml-0.5" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <LanguageSelector />

            {user ? (
              <>
                {/* Notifications Button */}
                <button
                  onClick={() => handleNav('notifications')}
                  className={`relative h-8.5 w-8.5 rounded-lg border transition-colors flex items-center justify-center ${
                    currentPage === 'notifications'
                      ? 'bg-red-50 text-red-600 border-red-200'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                  }`}
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full bg-red-600 text-white text-[9.5px] font-semibold flex items-center justify-center px-1 shadow-xs">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Dashboard Shortcut */}
                <button
                  onClick={() => handleNav('dashboard')}
                  className={`h-8.5 px-2.5 xl:px-3 rounded-lg border text-[13px] font-medium flex items-center gap-1.5 transition-colors ${
                    currentPage === 'dashboard'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-slate-500" />
                  <span>Dashboard</span>
                </button>

                {/* Admin Shortcut (if admin) */}
                {isAdmin && (
                  <button
                    onClick={() => handleNav('admin')}
                    className={`h-8.5 px-2.5 rounded-lg text-[12.5px] font-medium border transition-colors flex items-center gap-1.5 ${
                      currentPage === 'admin'
                        ? 'bg-purple-100 text-purple-800 border-purple-300'
                        : 'bg-purple-50/70 text-purple-700 border-purple-200 hover:bg-purple-100/70'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5 text-purple-600" />
                    <span>Admin</span>
                  </button>
                )}

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="h-8.5 pl-1.5 pr-2.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white flex items-center gap-1.5 transition-colors text-slate-700"
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="Profile"
                        className="w-5.5 h-5.5 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-5.5 h-5.5 rounded-full bg-red-100 text-red-700 font-semibold text-[11px] flex items-center justify-center">
                        {(profile?.displayName || user.email || 'U')[0].toUpperCase()}
                      </div>
                    )}
                    <span className="text-[12.5px] font-medium text-slate-700 max-w-[95px] truncate">
                      {profile?.displayName || user.email?.split('@')[0]}
                    </span>
                    <Menu className="w-3 h-3 text-slate-400 ml-0.5" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-xl shadow-lg border border-slate-200/90 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-3.5 py-2 border-b border-slate-100">
                        <p className="text-[12.5px] font-semibold text-slate-900 truncate">
                          {profile?.displayName || 'User'}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        {isAdmin && (
                          <span className="inline-block mt-1 text-[10px] font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.2 rounded">
                            Platform Admin
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => handleNav('dashboard')}
                        className="w-full text-left px-3.5 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 hover:text-red-600 flex items-center gap-2"
                      >
                        <LayoutDashboard className="w-4 h-4 text-slate-500" />
                        My Dashboard & Requests
                      </button>

                      <button
                        onClick={() => handleNav('register-donor')}
                        className="w-full text-left px-3.5 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 hover:text-red-600 flex items-center gap-2"
                      >
                        <UserPlus className="w-4 h-4 text-slate-500" />
                        Donor Profile & Availability
                      </button>

                      {isAdmin && (
                        <button
                          onClick={() => handleNav('admin')}
                          className="w-full text-left px-3.5 py-2 text-[12.5px] font-medium text-purple-700 hover:bg-purple-50 flex items-center gap-2"
                        >
                          <Shield className="w-4 h-4 text-purple-600" />
                          Admin Console & Audit
                        </button>
                      )}

                      <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                          onClick={async () => {
                            await logout();
                            setUserDropdownOpen(false);
                            handleNav('home');
                          }}
                          className="w-full text-left px-3.5 py-2 text-[12.5px] font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleNav('login')}
                  className="h-8.5 px-3 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-slate-100/70 border border-slate-200 bg-white transition-colors"
                >
                  Log In
                </button>
                <button
                  onClick={() => handleNav('register')}
                  className="h-8.5 px-3.5 rounded-lg text-[13px] font-medium text-white bg-red-600 hover:bg-red-700 shadow-xs transition-colors"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Tablet & Mobile Right Action Bar */}
          <div className="flex items-center gap-2 lg:hidden">
            <LanguageSelector />

            {user && (
              <button
                onClick={() => handleNav('notifications')}
                className="relative h-8.5 w-8.5 rounded-lg border border-slate-200 bg-white text-slate-600 flex items-center justify-center"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-3.5 rounded-full bg-red-600 text-white text-[9px] font-semibold flex items-center justify-center px-0.5">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="h-8.5 w-8.5 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pb-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              const isEmergency = item.id === 'emergency';

              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-rose-50 text-red-600 font-semibold'
                      : isEmergency
                      ? 'text-red-600 bg-rose-50/50 hover:bg-rose-50'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isEmergency || isActive ? 'text-red-600' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          {user ? (
            <div className="pt-2 border-t border-slate-100 space-y-1">
              <button
                onClick={() => handleNav('dashboard')}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <LayoutDashboard className="w-4 h-4 text-slate-500" />
                <span>Dashboard & Consent Requests</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => handleNav('admin')}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium text-purple-700 bg-purple-50/70"
                >
                  <Shield className="w-4 h-4 text-purple-600" />
                  <span>Admin Console & Verifications</span>
                </button>
              )}

              <button
                onClick={async () => {
                  await logout();
                  setMobileMenuOpen(false);
                  handleNav('home');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium text-red-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out ({user.email})</span>
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              <button
                onClick={() => handleNav('login')}
                className="flex-1 py-2 text-center text-[13px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Log In
              </button>
              <button
                onClick={() => handleNav('register')}
                className="flex-1 py-2 text-center text-[13px] font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs"
              >
                Register as Voluntary Donor
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
