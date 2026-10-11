import React from 'react';
import { Users, Droplet, Building2, Heart } from 'lucide-react';

export const StatsBar: React.FC = () => {
  const stats = [
    {
      value: "1000+",
      label: "Registered Donors",
      icon: <Users size={18} className="text-red-600" />
    },
    {
      value: "500+",
      label: "Blood Requests Fulfilled",
      icon: <Droplet size={18} className="text-red-600 fill-red-600" />
    },
    {
      value: "50+",
      label: "Blood Banks & Centres",
      icon: <Building2 size={18} className="text-red-600" />
    },
    {
      value: "100%",
      label: "Life Saving Mission",
      icon: <Heart size={18} className="text-red-600 fill-red-600" />
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 mb-16">
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          {stats.map((s, idx) => (
            <div key={idx} className="flex items-center gap-3.5 px-3 pt-3 md:pt-0">
              <div className="w-11 h-11 rounded-2xl bg-red-50 flex items-center justify-center shrink-0">
                {s.icon}
              </div>
              <div>
                <span className="block text-xl font-black text-slate-900 leading-none">
                  {s.value}
                </span>
                <span className="text-xs font-semibold text-slate-500 mt-1 block">
                  {s.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
