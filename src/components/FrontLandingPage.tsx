import React from 'react';
import { Heart, ShieldCheck, ArrowRight, Activity, Users, Building2 } from 'lucide-react';
import { RakthynLogo } from './RakthynLogo';

interface FrontLandingPageProps {
  onEnter: () => void;
}

export const FrontLandingPage: React.FC<FrontLandingPageProps> = ({ onEnter }) => {
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-between relative overflow-hidden selection:bg-red-600 selection:text-white">
      {/* Background Glow Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-red-600/15 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-rose-900/10 blur-[150px] pointer-events-none rounded-full" />

      {/* Top Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between relative z-10">
        <RakthynLogo size="md" inverted showTagline={true} />
        <button
          onClick={onEnter}
          className="group flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-lg transition-all hover:scale-105 cursor-pointer"
        >
          <span>Enter Website</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </header>

      {/* Main Hero Section */}
      <main className="w-full max-w-7xl mx-auto px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 my-auto">
        <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 bg-red-950/80 border border-red-500/30 text-red-400 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider">
            <Heart className="w-4 h-4 fill-current animate-pulse" />
            <span>India's Trusted Voluntary Blood Network</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-none">
            Connecting <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-500 to-red-600">Donors</span> with Lives in Need.
          </h1>

          <p className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
            Raktseva bridges the gap between voluntary blood donors, patients, and hospitals across all 28 states and 8 union territories. Secure, transparent, and instant emergency dispatch.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
            <button
              onClick={onEnter}
              className="w-full sm:w-auto flex items-center justify-center gap-3 bg-red-600 hover:bg-red-700 text-white font-extrabold px-8 py-4 rounded-2xl shadow-xl transition-all hover:scale-105 text-base cursor-pointer"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={onEnter}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold px-8 py-4 rounded-2xl border border-zinc-800 transition-colors text-base cursor-pointer"
            >
              <span>Explore Directory</span>
            </button>
          </div>

          {/* Key Metrics / Trust Bar */}
          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-zinc-800/80 max-w-lg mx-auto lg:mx-0">
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono">100%</div>
              <div className="text-xs text-zinc-400 mt-1">Consent-Gated Privacy</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-red-500 font-mono">24x7</div>
              <div className="text-xs text-zinc-400 mt-1">Emergency Lifeline</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono">36+</div>
              <div className="text-xs text-zinc-400 mt-1">States & UTs Covered</div>
            </div>
          </div>
        </div>

        {/* Right Graphic Card Showcase */}
        <div className="lg:col-span-5 relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-red-600/20 to-transparent rounded-3xl blur-2xl pointer-events-none" />
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 flex items-center justify-center font-bold">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Live Lifesaving Network</h3>
                  <p className="text-xs text-zinc-400">Active Emergency Dispatch</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Emergency Blood Request</span>
                  <span className="text-red-400 font-bold">Critical // O-Negative</span>
                </div>
                <div className="font-bold text-sm text-white">All India Institute of Medical Sciences (AIIMS), New Delhi</div>
                <div className="text-zinc-400 flex items-center gap-2 pt-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Verified Patient Attendant • 2 Units Required</span>
                </div>
              </div>

              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center font-bold text-xs">
                    A+
                  </div>
                  <div>
                    <div className="font-bold text-white">Voluntary Donor Pool</div>
                    <div className="text-[11px] text-zinc-400">Verified & Available Now</div>
                  </div>
                </div>
                <button onClick={onEnter} className="text-xs font-bold text-red-400 hover:text-red-300">
                  View All →
                </button>
              </div>
            </div>

            <button
              onClick={onEnter}
              className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all text-center cursor-pointer"
            >
              Enter Raktseva Portal
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 relative z-10 gap-4">
        <div>© 2026 Raktseva Healthcare Network. All rights reserved.</div>
        <div className="flex items-center gap-6">
          <button onClick={onEnter} className="hover:text-zinc-300 transition-colors cursor-pointer">Privacy & Consent</button>
          <button onClick={onEnter} className="hover:text-zinc-300 transition-colors cursor-pointer">Emergency Hotline</button>
          <button onClick={onEnter} className="hover:text-zinc-300 transition-colors cursor-pointer">Hospital Registry</button>
        </div>
      </footer>
    </div>
  );
};
