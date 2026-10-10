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
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const { user, profile, isAdmin, unreadCount, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleNav = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Heart },
    { id: 'find-donors', label: 'Find Donors', icon: Search },
    { id: 'emergency', label: 'Emergency Requests', icon: AlertTriangle, badge: true },
    { id: 'register-donor', label: 'Register as Donor', icon: UserPlus },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-rose-100 shadow-xs">
      {/* Red Alert Micro Banner for Lifesaving Mission */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white text-xs font-medium py-1 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-semibold">24x7 Voluntary Blood Network:</span>
            <span className="hidden sm:inline">Connecting critical patients with verified voluntary donors across India.</span>
          </div>
          <div className="flex items-center gap-4 text-rose-100">
            <span className="hover:text-white cursor-pointer" onClick={() => handleNav('emergency')}>
              Emergency Helpline: 104 / 1910
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div
            className="flex items-center gap-2.5 cursor-pointer group select-none"
            onClick={() => handleNav('home')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-700 flex items-center justify-center text-white shadow-md shadow-rose-200 group-hover:scale-105 transition-transform">
              <Droplet className="w-6 h-6 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-xl font-black tracking-tight text-gray-900">Rakt</span>
                <span className="text-xl font-black tracking-tight text-red-600">Khoj</span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700 px-1.5 py-0.5 rounded ml-1">
                  Org
                </span>
              </div>
              <p className="text-[10px] font-medium text-gray-500 tracking-wide">
                India's Voluntary Blood Donor Network
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-rose-50 text-red-600 border border-rose-200 shadow-2xs'
                      : 'text-gray-700 hover:text-red-600 hover:bg-rose-50/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-red-600' : 'text-gray-500'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse ml-0.5" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {/* Notifications Button */}
                <button
                  onClick={() => handleNav('notifications')}
                  className={`relative p-2 rounded-lg text-gray-600 hover:text-red-600 hover:bg-rose-50 transition-colors ${
                    currentPage === 'notifications' ? 'bg-rose-50 text-red-600' : ''
                  }`}
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Dashboard Shortcut */}
                <button
                  onClick={() => handleNav('dashboard')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    currentPage === 'dashboard'
                      ? 'bg-rose-50 text-red-600 border border-rose-200'
                      : 'text-gray-700 hover:bg-rose-50 hover:text-red-600'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </button>

                {/* Admin Shortcut (if admin) */}
                {isAdmin && (
                  <button
                    onClick={() => handleNav('admin')}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold border ${
                      currentPage === 'admin'
                        ? 'bg-purple-50 text-purple-700 border-purple-300'
                        : 'bg-purple-50/50 text-purple-700 border-purple-200 hover:bg-purple-100/70'
                    }`}
                  >
                    <Shield className="w-4 h-4 text-purple-600" />
                    <span>Admin</span>
                  </button>
                )}

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 pl-2.5 rounded-full border border-gray-200 hover:border-red-300 transition-colors bg-white"
                  >
                    <span className="text-xs font-semibold text-gray-700 max-w-[120px] truncate">
                      {profile?.displayName || user.email?.split('@')[0]}
                    </span>
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="Profile"
                        className="w-7 h-7 rounded-full object-cover border border-rose-200"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center">
                        {(profile?.displayName || user.email || 'U')[0].toUpperCase()}
                      </div>
                    )}
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-1">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-900 truncate">
                          {profile?.displayName || 'User'}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                        {isAdmin && (
                          <span className="inline-block mt-1 text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                            Platform Admin
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => handleNav('dashboard')}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-gray-700 hover:bg-rose-50 hover:text-red-600 flex items-center gap-2"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        My Dashboard & Requests
                      </button>

                      <button
                        onClick={() => handleNav('register-donor')}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-gray-700 hover:bg-rose-50 hover:text-red-600 flex items-center gap-2"
                      >
                        <UserPlus className="w-4 h-4" />
                        Donor Profile & Availability
                      </button>

                      {isAdmin && (
                        <button
                          onClick={() => handleNav('admin')}
                          className="w-full text-left px-4 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-50 flex items-center gap-2"
                        >
                          <Shield className="w-4 h-4" />
                          Admin Console & Audit
                        </button>
                      )}

                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button
                          onClick={async () => {
                            await logout();
                            setUserDropdownOpen(false);
                            handleNav('home');
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-red-600 hover:bg-rose-50 flex items-center gap-2"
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
                  className="px-3.5 py-2 text-sm font-semibold text-gray-700 hover:text-red-600 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  Log In
                </button>
                <button
                  onClick={() => handleNav('register')}
                  className="px-4 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs shadow-red-200 transition-all hover:shadow-md"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu toggle button */}
          <div className="flex items-center gap-2 md:hidden">
            {user && (
              <button
                onClick={() => handleNav('notifications')}
                className="relative p-2 rounded-lg text-gray-600"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pt-2 pb-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  isActive
                    ? 'bg-rose-50 text-red-600 font-bold'
                    : 'text-gray-700 hover:bg-rose-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-red-600" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                )}
              </button>
            );
          })}

          {user ? (
            <div className="pt-3 border-t border-gray-100 space-y-1">
              <button
                onClick={() => handleNav('dashboard')}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-700 hover:bg-rose-50"
              >
                <LayoutDashboard className="w-4 h-4 text-gray-500" />
                Dashboard & Consent Requests
              </button>

              {isAdmin && (
                <button
                  onClick={() => handleNav('admin')}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-purple-700 bg-purple-50"
                >
                  <Shield className="w-4 h-4 text-purple-600" />
                  Admin Console & Verifications
                </button>
              )}

              <button
                onClick={async () => {
                  await logout();
                  setMobileMenuOpen(false);
                  handleNav('home');
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-red-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                Sign Out ({user.email})
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
              <button
                onClick={() => handleNav('login')}
                className="w-full py-2.5 text-center text-sm font-bold text-gray-700 bg-gray-100 rounded-lg"
              >
                Log In
              </button>
              <button
                onClick={() => handleNav('register')}
                className="w-full py-2.5 text-center text-sm font-bold text-white bg-red-600 rounded-lg shadow-sm"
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
