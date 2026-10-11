import React from 'react';
import { Search, Users, Heart, ArrowRight } from 'lucide-react';
import { PageView } from '../../types';

interface HowItWorksProps {
  onNavigate: (page: PageView) => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onNavigate }) => {
  const steps = [
    {
      num: "01",
      title: "Search for Blood",
      desc: "Find donors based on blood group and location.",
      icon: <Search size={20} className="text-red-600" />
    },
    {
      num: "02",
      title: "Connect with a Donor",
      desc: "Get in touch with verified donors or blood banks.",
      icon: <Users size={20} className="text-red-600" />
    },
    {
      num: "03",
      title: "Coordinate Donation",
      desc: "Complete the process and save a life.",
      icon: <Heart size={20} className="text-red-600 fill-red-600" />
    }
  ];

  return (
    <section className="py-16 bg-[#FAF9F9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Heading and Learn More */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <span className="text-xs font-black uppercase tracking-widest text-red-600 mb-2">
              HOW IT WORKS
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight mb-4">
              Saving Lives is Simple
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Just a few clicks can make a huge difference. Here's how RaktSeva helps you connect directly with verified lifesavers.
            </p>
            <button
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md shadow-red-600/30 hover:shadow-lg transition-all active:scale-95 group"
            >
              <span>Learn More</span>
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Right Column: 3 Step Cards */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {steps.map((s) => (
                <div
                  key={s.num}
                  className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-red-200 transition-all flex flex-col justify-between group"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-11 h-11 rounded-2xl bg-red-50 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors">
                      {s.icon}
                    </div>
                    <span className="text-xs font-extrabold text-red-600/80">
                      {s.num}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 mb-1.5 group-hover:text-red-600 transition-colors">
                      {s.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
