import React from 'react';
import { 
  Heart, 
  ShieldCheck, 
  Droplet, 
  Users, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { PageView } from '../../types';

interface AboutResourcesProps {
  onNavigate: (page: PageView) => void;
}

export const AboutResources: React.FC<AboutResourcesProps> = ({ onNavigate }) => {
  const steps = [
    {
      num: "01",
      title: "Registration & Vitals",
      desc: "Fast digital sign-up. Basic check for body weight (≥45kg), pulse, temperature, and blood pressure."
    },
    {
      num: "02",
      title: "Hemoglobin Screening",
      desc: "Quick, painless finger-prick test to confirm healthy hemoglobin levels (≥12.5 g/dL)."
    },
    {
      num: "03",
      title: "The Donation (8-10 mins)",
      desc: "Relax in a specialized donor chair with sterilized single-use equipment. Only ~350ml of blood is collected."
    },
    {
      num: "04",
      title: "Refreshment & Rest",
      desc: "Enjoy juice and biscuits while resting for 10-15 minutes. Receive your voluntary donor lifesaver certificate!"
    }
  ];

  const myths = [
    {
      myth: "Donating blood makes you physically weak or lowers immunity.",
      fact: "False. The body completely restores plasma volume in 24-48 hours and produces fresh red blood cells within weeks."
    },
    {
      myth: "You can contract infections by donating blood.",
      fact: "Impossible. Every needle and collection pack is 100% sterile, single-use, and disposed of immediately."
    },
    {
      myth: "Vegetarians don't have enough iron to donate blood.",
      fact: "Untrue. Most vegetarians with balanced diets maintain robust hemoglobin levels well above the 12.5 g/dL threshold."
    },
    {
      myth: "Blood donation is very painful and takes hours.",
      fact: "The actual blood collection takes only 8 to 10 minutes, feeling no more than a gentle pinprick."
    }
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider mb-3">
          <Heart size={14} className="fill-current" />
          The RaktSeva Mission
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Innovation That Connects Lives
        </h1>
        <p className="text-base text-slate-600 mt-4 leading-relaxed">
          In India, every two seconds someone needs blood. RaktSeva is committed to ending preventable blood shortages by bridging donors, emergency attendants, and certified medical facilities with zero commercial middlemen.
        </p>
      </div>

      {/* Donation Process Steps */}
      <div className="mb-20">
        <h2 className="text-2xl font-black text-slate-900 text-center mb-10">
          The Safe 4-Step Donation Journey
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map(step => (
            <div key={step.num} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card hover:shadow-xl transition-all relative">
              <span className="text-3xl font-black text-red-100 block mb-2">{step.num}</span>
              <h3 className="text-base font-extrabold text-slate-900 mb-2">{step.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Myths vs Facts */}
      <div className="mb-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-red-600 uppercase tracking-wider">Medical Truths</span>
          <h2 className="text-2xl font-black text-slate-900 mt-1">Common Blood Donation Myths vs Facts</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myths.map((item, i) => (
            <div key={i} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card flex flex-col justify-between">
              <div className="mb-4">
                <div className="flex items-center gap-2 text-red-600 font-extrabold text-xs uppercase mb-1">
                  <AlertCircle size={15} />
                  Myth:
                </div>
                <p className="text-sm font-bold text-slate-800">{item.myth}</p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-900">
                <span className="font-extrabold block text-emerald-700 uppercase mb-0.5">Medical Fact:</span>
                {item.fact}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rare Blood Phenotypes (Bombay Blood Group) */}
      <div className="bg-gradient-to-br from-red-600 to-crimson-800 rounded-3xl p-8 sm:p-10 text-white shadow-xl mb-12">
        <div className="max-w-3xl">
          <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-extrabold tracking-wider uppercase inline-block mb-3">
            Rare Blood Focus
          </span>
          <h3 className="text-2xl sm:text-3xl font-black mb-3">The Bombay Blood Group (hh Phenotype)</h3>
          <p className="text-xs sm:text-sm text-rose-100 leading-relaxed mb-6">
            Discovered in Mumbai in 1952, individuals with the Bombay phenotype lack the H antigen. They can donate blood to any ABO recipient, but can strictly receive red blood cells ONLY from another Bombay blood donor. RaktSeva maintains a dedicated priority register for rare blood phenotypes across Indian states.
          </p>

          <button
            onClick={() => onNavigate('register-donor')}
            className="px-6 py-3 rounded-full bg-white text-red-600 font-extrabold text-xs tracking-wide shadow-md hover:bg-rose-50 transition"
          >
            Register as a Rare Blood Lifesaver
          </button>
        </div>
      </div>

    </div>
  );
};
