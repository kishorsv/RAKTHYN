import React from 'react';
import { 
  Droplet, 
  Building2, 
  Stethoscope, 
  Siren, 
  ArrowRight 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageView } from '../../types';

interface ServiceBarProps {
  onNavigate: (page: PageView) => void;
}

export const ServiceBar: React.FC<ServiceBarProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  const services = [
    {
      id: 'find-donors' as PageView,
      title: t('service_donor_title', 'Find Blood Donor'),
      desc: t('service_donor_desc', 'Search & connect with verified donors'),
      icon: (
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 group-hover:bg-red-600 group-hover:text-white transition-all shadow-xs">
          <Droplet size={22} className="fill-current" />
        </div>
      )
    },
    {
      id: 'hospitals' as PageView,
      title: t('service_hospital_title', 'Find Hospital'),
      desc: t('service_hospital_desc', 'Locate nearby hospitals & services'),
      icon: (
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 group-hover:bg-red-600 group-hover:text-white transition-all shadow-xs">
          <Building2 size={22} />
        </div>
      )
    },
    {
      id: 'find-doctors' as PageView,
      title: t('service_doctor_title', 'Find Doctor'),
      desc: t('service_doctor_desc', 'Book appointments & get expert care'),
      icon: (
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 group-hover:bg-red-600 group-hover:text-white transition-all shadow-xs">
          <Stethoscope size={22} />
        </div>
      )
    },
    {
      id: 'emergency' as PageView,
      title: t('service_emergency_title', 'Emergency Request'),
      desc: t('service_emergency_desc', 'Urgent blood requirement? Get help fast'),
      icon: (
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 group-hover:bg-red-600 group-hover:text-white transition-all shadow-xs">
          <Siren size={22} className="animate-pulse" />
        </div>
      )
    }
  ];

  return (
    <section className="relative z-20 -mt-8 sm:-mt-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-3 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {services.map((item) => (
            <div
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="flex items-center justify-between p-3 sm:px-4 sm:py-2.5 rounded-2xl hover:bg-rose-50/50 cursor-pointer transition-all group pt-4 sm:pt-2.5"
            >
              <div className="flex items-center gap-3.5">
                {item.icon}
                <div className="pr-2">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600 transition-colors leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-tight mt-0.5 line-clamp-1">
                    {item.desc}
                  </p>
                </div>
              </div>

              <div className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 group-hover:text-red-600 group-hover:translate-x-1 transition-all shrink-0">
                <ArrowRight size={16} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
