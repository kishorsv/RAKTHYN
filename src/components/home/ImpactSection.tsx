import React from 'react';
import { 
  Droplet, 
  Building2, 
  Stethoscope, 
  Heart, 
  ArrowRight 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageView } from '../../types';

interface ImpactSectionProps {
  onNavigate: (page: PageView) => void;
  registeredDonorsCount?: number;
  partnerHospitalsCount?: number;
  verifiedDoctorsCount?: number;
}

export const ImpactSection: React.FC<ImpactSectionProps> = ({ 
  onNavigate,
  registeredDonorsCount = 5000,
  partnerHospitalsCount = 150,
  verifiedDoctorsCount = 500
}) => {
  const { t } = useLanguage();

  return (
    <section className="relative py-20 bg-gradient-to-b from-[#FAF5F5] via-white to-[#FCF9F9] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Handwritten Accent + Heading + Description + Learn More */}
          <div className="lg:col-span-5 flex flex-col items-start">
            
            {/* Handwritten Tag */}
            <div className="mb-2 select-none">
              <span className="font-handwriting text-3xl sm:text-4xl font-bold text-red-600 tracking-wide">
                {t('impact_tag', 'Small Act, Big Impact ♡')}
              </span>
            </div>

            {/* Heading */}
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-snug mb-4">
              <span>{t('impact_title_part1', 'A Healthier Tomorrow Starts With ')}</span>
              <span className="text-red-600">{t('impact_title_part2', 'You')}</span>
            </h2>

            {/* Description */}
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8">
              {t(
                'impact_desc',
                'RaktSeva is more than a platform — it’s a community that cares. Together, we can save lives, support patients and build a stronger, healthier society.'
              )}
            </p>

            {/* Learn More Button */}
            <button
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md shadow-red-600/30 hover:shadow-lg hover:-translate-y-0.5 transition-all active:scale-95 group"
            >
              <span>{t('btn_learn_more', 'Learn More')}</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Right Column: 4 Stat Cards */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
              
              {/* Stat 1: Registered Donors */}
              <div 
                className="bg-white rounded-3xl p-5 border border-rose-100/80 shadow-md hover:shadow-xl hover:border-red-200 transition-all text-center flex flex-col items-center justify-center cursor-pointer group"
                onClick={() => onNavigate('find-donors')}
              >
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Droplet size={20} className="fill-current" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight text-red-600 mb-1">
                  {t('stat_donors', '5,000+')}
                </div>
                <div className="text-xs font-bold text-slate-900 mb-0.5">
                  {t('stat_donors_label', 'Registered Donors')}
                </div>
                <div className="text-[11px] text-slate-400">
                  {t('stat_donors_sub', 'Real people. Real help.')}
                </div>
              </div>

              {/* Stat 2: Partner Hospitals */}
              <div 
                className="bg-white rounded-3xl p-5 border border-rose-100/80 shadow-md hover:shadow-xl hover:border-red-200 transition-all text-center flex flex-col items-center justify-center cursor-pointer group"
                onClick={() => onNavigate('hospitals')}
              >
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Building2 size={20} />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight text-red-600 mb-1">
                  {t('stat_hospitals', '150+')}
                </div>
                <div className="text-xs font-bold text-slate-900 mb-0.5">
                  {t('stat_hospitals_label', 'Partner Hospitals')}
                </div>
                <div className="text-[11px] text-slate-400">
                  {t('stat_hospitals_sub', 'Across the region')}
                </div>
              </div>

              {/* Stat 3: Verified Doctors */}
              <div 
                className="bg-white rounded-3xl p-5 border border-rose-100/80 shadow-md hover:shadow-xl hover:border-red-200 transition-all text-center flex flex-col items-center justify-center cursor-pointer group"
                onClick={() => onNavigate('find-doctors')}
              >
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Stethoscope size={20} />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight text-red-600 mb-1">
                  {t('stat_doctors', '500+')}
                </div>
                <div className="text-xs font-bold text-slate-900 mb-0.5">
                  {t('stat_doctors_label', 'Verified Doctors')}
                </div>
                <div className="text-[11px] text-slate-400">
                  {t('stat_doctors_sub', 'Expert medical support')}
                </div>
              </div>

              {/* Stat 4: Lives Impacted */}
              <div 
                className="bg-white rounded-3xl p-5 border border-rose-100/80 shadow-md hover:shadow-xl hover:border-red-200 transition-all text-center flex flex-col items-center justify-center cursor-pointer group"
                onClick={() => onNavigate('about')}
              >
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Heart size={20} className="fill-current text-red-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight text-red-600 mb-1">
                  {t('stat_lives', '10,000+')}
                </div>
                <div className="text-xs font-bold text-slate-900 mb-0.5">
                  {t('stat_lives_label', 'Lives Impacted')}
                </div>
                <div className="text-[11px] text-slate-400">
                  {t('stat_lives_sub', 'Because of you')}
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Closing Motto Line */}
        <div className="mt-16 flex items-center justify-center gap-4 text-xs font-bold tracking-widest text-red-700 uppercase">
          <div className="h-0.5 w-16 bg-red-200"></div>
          <span>{t('impact_footer', 'Donate · Support · Save Lives')}</span>
          <div className="h-0.5 w-16 bg-red-200"></div>
        </div>

      </div>
    </section>
  );
};
