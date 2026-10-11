import React from 'react';
import { Siren, Phone, MapPin, ArrowRight, Droplet } from 'lucide-react';
import { PageView } from '../../types';

interface EmergencyRequestBannerProps {
  onNavigate: (page: PageView) => void;
}

export const EmergencyRequestBanner: React.FC<EmergencyRequestBannerProps> = ({ onNavigate }) => {
  return (
    <section className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dark Red & Black Emergency Card */}
        <div className="relative rounded-3xl bg-gradient-to-r from-[#170505] via-[#240606] to-[#140303] text-white p-6 sm:p-8 lg:p-10 border border-red-900/60 shadow-2xl overflow-hidden">
          
          {/* Ambient red flashing glow */}
          <div className="absolute left-1/4 top-0 w-72 h-72 bg-red-600/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            
            {/* Left Ambulance Image */}
            <div className="lg:col-span-4 relative rounded-2xl overflow-hidden aspect-[16/10] shadow-xl border border-red-900/80">
              <img
                src="https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=800&q=80"
                alt="Emergency 24x7 Ambulance"
                className="w-full h-full object-cover filter contrast-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              
              <div className="absolute bottom-3 left-3 flex items-center gap-2 text-[10px] font-extrabold text-white bg-red-600/90 px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                24/7 Rapid Emergency Response
              </div>
            </div>

            {/* Middle Copy & CTA */}
            <div className="lg:col-span-5 flex flex-col items-start">
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-red-400 mb-1 flex items-center gap-1.5">
                <Siren size={14} className="text-red-500 animate-pulse" />
                URGENT HELP NEEDED
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
                Emergency Blood Request
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                In case of critical need, request blood urgently and get connected with available verified donors and blood banks.
              </p>

              <button
                onClick={() => onNavigate('emergency')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md shadow-red-600/40 hover:shadow-lg transition-all active:scale-95 group"
              >
                <span>Request Blood Now</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Right Emergency Contact Badges */}
            <div className="lg:col-span-3 space-y-3 pt-4 lg:pt-0 lg:border-l lg:border-white/10 lg:pl-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-red-600/30 text-red-400 flex items-center justify-center shrink-0">
                  <Droplet size={15} className="fill-current" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-white">Every second counts...</span>
                  <span className="text-[10px] text-rose-300/80">Immediate broadcast response</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-red-600/30 text-red-400 flex items-center justify-center shrink-0">
                  <Phone size={15} />
                </div>
                <div>
                  <a href="tel:104" className="block text-xs font-bold text-white hover:text-red-400 transition-colors">
                    104 / 1910 (National)
                  </a>
                  <span className="text-[10px] text-slate-400">+91 98765 43210 (Local)</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-red-600/30 text-red-400 flex items-center justify-center shrink-0">
                  <MapPin size={15} />
                </div>
                <div>
                  <span className="block text-xs font-bold text-white">Bengaluru, Karnataka</span>
                  <span className="text-[10px] text-slate-400">Available across all Indian states</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
