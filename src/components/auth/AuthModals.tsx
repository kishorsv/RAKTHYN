import React, { useState } from 'react';
import { X, Mail, Lock, User, Heart, Shield, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { RakthynLogo } from '../RakthynLogo';

interface AuthModalProps {
  isOpen: boolean;
  mode: 'login' | 'signup';
  onClose: () => void;
  onSwitchMode: (mode: 'login' | 'signup') => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  mode,
  onClose,
  onSwitchMode,
}) => {
  const { login, signup, loginAsDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await signup(email, password, fullName || 'Voluntary Donor', 'donor');
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = (role: 'donor' | 'patient' | 'admin' | 'doctor') => {
    loginAsDemo(role);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden p-6 sm:p-7">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <div className="inline-flex justify-center mb-2">
            <RakthynLogo size="sm" />
          </div>
          <h2 className="text-[20px] font-semibold text-slate-900 tracking-tight">
            {mode === 'login' ? 'Sign In to RAKTHYN' : 'Join as a Lifesaver'}
          </h2>
          <p className="text-[12.5px] text-slate-500 mt-1">
            {mode === 'login'
              ? 'Access your voluntary donor profile and emergency requests'
              : 'Register to donate blood or request emergency transfusions'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[12px] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full pl-9 pr-3 py-2 text-[13px] rounded-lg border border-slate-200 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2 text-[13px] rounded-lg border border-slate-200 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-[13px] rounded-lg border border-slate-200 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-[13px] font-medium rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5"
          >
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-100 text-center">
          <p className="text-[12px] text-slate-500 mb-3">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
            <button
              type="button"
              onClick={() => onSwitchMode(mode === 'login' ? 'signup' : 'login')}
              className="ml-1 text-red-600 font-medium hover:underline"
            >
              {mode === 'login' ? 'Register Now' : 'Sign In'}
            </button>
          </p>

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 text-left">
            <span className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Quick Demo Access
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleDemoSignIn('donor')}
                className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:border-red-300 hover:text-red-700 text-slate-700 text-[11.5px] font-medium transition-colors text-center"
              >
                Demo Donor
              </button>
              <button
                type="button"
                onClick={() => handleDemoSignIn('patient')}
                className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:border-red-300 hover:text-red-700 text-slate-700 text-[11.5px] font-medium transition-colors text-center"
              >
                Demo Patient
              </button>
              <button
                type="button"
                onClick={() => handleDemoSignIn('doctor')}
                className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:border-red-300 hover:text-red-700 text-slate-700 text-[11.5px] font-medium transition-colors text-center"
              >
                Demo Doctor
              </button>
              <button
                type="button"
                onClick={() => handleDemoSignIn('admin')}
                className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:border-red-300 hover:text-red-700 text-slate-700 text-[11.5px] font-medium transition-colors text-center"
              >
                Demo Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
