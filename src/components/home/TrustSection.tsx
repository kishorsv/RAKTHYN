import React from 'react';
import { ShieldCheck, Lock, MapPin, Heart, Users } from 'lucide-react';

export const TrustSection: React.FC = () => {
  const points = [
    {
      title: "Verified Donors",
      desc: "Real people, real help",
      icon: <Users size={18} className="text-red-600" />
    },
    {
      title: "Secure & Private",
      desc: "Your data is safe",
      icon: <ShieldCheck size={18} className="text-red-600" />
    },
    {
      title: "Accessible",
      desc: "Across cities & regions",
      icon: <MapPin size={18} className="text-red-600" />
    },
    {
      title: "Community Impact",
      desc: "Stronger together",
      icon: <Heart size={18} className="text-red-600 fill-red-600" />
    }
  ];

  return (
    <section className="py-16 bg-[#FAF9F9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header */}
        <div className="mb-10">
          <span className="text-xs font-black uppercase tracking-widest text-red-600 mb-1.5 block">
            WHY RAKTKHOJ
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-2">
            Trusted. Safe. Community Driven.
          </h2>
          <p className="text-sm text-slate-600 max-w-xl">
            We ensure a reliable and secure platform for blood donors and recipients across India.
          </p>
        </div>

        {/* Grid with 4 Trust Cards & Right Cradling Hands Badge */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* 4 Cards */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {points.map((p, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm hover:shadow-md hover:border-red-200 transition-all text-center flex flex-col items-center justify-center group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-red-50 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    {p.icon}
                  </div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 mb-0.5 leading-snug">
                    {p.title}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Hands + Cradling Droplet Banner */}
          <div className="lg:col-span-4">
            <div className="bg-gradient-to-br from-rose-50 via-white to-rose-100/60 rounded-3xl p-6 border border-rose-200/80 shadow-md flex items-center justify-between gap-4">
              {/* Stylized Droplet in Hands */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-crimson-800 text-white flex items-center justify-center shadow-lg shadow-red-600/30 shrink-0">
                <svg className="w-9 h-9 text-white" viewBox="0 0 32 32" fill="none">
                  <path d="M16 4C16 4 9 13.5 9 19.5C9 23.6 12.1 27 16 27C19.9 27 23 23.6 23 19.5C23 13.5 16 4 16 4Z" fill="currentColor" />
                  <path d="M10.5 19.5H13L14.5 16L16.5 23L18.5 18L19.8 19.5H22" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <div>
                <span className="font-handwriting text-2xl font-bold text-red-600 leading-tight block">
                  Together
                </span>
                <span className="font-handwriting text-2xl font-bold text-slate-900 leading-tight block">
                  We Save Lives
                </span>
                <div className="h-0.5 w-16 bg-red-500 rounded-full mt-1"></div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
