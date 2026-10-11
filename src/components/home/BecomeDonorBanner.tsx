import React from 'react';
import { ShieldCheck, Edit3, Users, ArrowRight } from 'lucide-react';
import { PageView } from '../../types';

interface BecomeDonorBannerProps {
  onNavigate: (page: PageView) => void;
}

export const BecomeDonorBanner: React.FC<BecomeDonorBannerProps> = ({ onNavigate }) => {
  return (
    <section className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-rose-50 via-white to-rose-50/60 rounded-3xl border border-rose-100 shadow-md overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Photo of Volunteer Arm */}
            <div className="lg:col-span-4 relative rounded-2xl overflow-hidden aspect-[4/3] shadow-md border-2 border-white">
              <img
                src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=800&q=80"
                alt="Voluntary blood donation hero"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-red-950/40 to-transparent"></div>
            </div>

            {/* Middle Copy & CTA */}
            <div className="lg:col-span-5 flex flex-col items-start">
              <span className="font-handwriting text-2xl sm:text-3xl font-bold text-red-600 mb-1">
                Be the Reason
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
                Become a Blood Donor
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                Your small act of kindness can create a big impact. Donate blood, save lives, and be a hero in your local community.
              </p>

              <button
                onClick={() => onNavigate('register-donor')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md shadow-red-600/30 hover:shadow-lg transition-all active:scale-95 group"
              >
                <span>Register Now</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Right Benefits List */}
            <div className="lg:col-span-3 space-y-4 pt-4 lg:pt-0 lg:border-l lg:border-rose-100 lg:pl-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <ShieldCheck size={18} />
                </div>
                <span className="text-xs font-bold text-slate-800">Safe & Secure Process</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <Edit3 size={18} />
                </div>
                <span className="text-xs font-bold text-slate-800">Easy Registration</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <Users size={18} />
                </div>
                <span className="text-xs font-bold text-slate-800">Help People in Need</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};
