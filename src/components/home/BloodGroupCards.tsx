import React from 'react';
import { ArrowRight, Droplet } from 'lucide-react';
import { BloodGroup, PageView } from '../../types';

interface BloodGroupCardsProps {
  onSelectGroup: (group: BloodGroup) => void;
  onNavigate: (page: PageView) => void;
}

const GROUPS: { code: BloodGroup; name: string }[] = [
  { code: 'A+', name: 'A-Positive' },
  { code: 'A-', name: 'A-Negative' },
  { code: 'B+', name: 'B-Positive' },
  { code: 'B-', name: 'B-Negative' },
  { code: 'AB+', name: 'AB-Positive' },
  { code: 'AB-', name: 'AB-Negative' },
  { code: 'O+', name: 'O-Positive' },
  { code: 'O-', name: 'O-Negative' },
];

export const BloodGroupCards: React.FC<BloodGroupCardsProps> = ({ onSelectGroup, onNavigate }) => {
  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dark Crimson Card Container */}
        <div className="relative rounded-3xl bg-gradient-to-r from-[#200505] via-[#2d0707] to-[#1a0404] p-8 sm:p-12 text-white border border-red-900/60 shadow-2xl overflow-hidden">
          
          {/* Subtle liquid droplet glow behind */}
          <div className="absolute right-0 top-0 w-80 h-80 bg-red-600/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            
            {/* Left Header & Button */}
            <div className="lg:col-span-5 flex flex-col items-start">
              <span className="text-xs font-black uppercase tracking-widest text-red-400 mb-2">
                EXPLORE BLOOD GROUPS
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight mb-3">
                Find Your Blood Group
              </h2>
              <p className="text-xs sm:text-sm text-rose-200/80 leading-relaxed mb-8">
                Quick access to search verified donors for all blood groups across your city and district.
              </p>

              <button
                onClick={() => onNavigate('find-donors')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-extrabold text-xs border border-white/20 transition-all active:scale-95"
              >
                <span>View All Blood Groups</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* Right Grid of 8 Blood Group Cards */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {GROUPS.map((g) => (
                  <button
                    key={g.code}
                    onClick={() => onSelectGroup(g.code)}
                    className="group relative p-4 rounded-2xl bg-gradient-to-b from-[#3a0b0b]/80 to-[#220606]/90 hover:from-red-600 hover:to-crimson-800 border border-red-800/40 hover:border-red-400 text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-red-600/30 flex flex-col items-center justify-center cursor-pointer"
                  >
                    {/* Mini Droplet Icon */}
                    <div className="w-8 h-8 rounded-full bg-red-500/20 group-hover:bg-white/20 flex items-center justify-center mb-2">
                      <Droplet size={14} className="text-red-400 group-hover:text-white fill-current" />
                    </div>

                    <span className="text-lg font-black text-white group-hover:scale-105 transition-transform">
                      {g.code}
                    </span>
                    <span className="text-[10px] text-rose-300/80 group-hover:text-rose-100 font-medium mt-0.5">
                      {g.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
