import React from 'react';
import {
  Heart,
  Droplet,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  BookOpen,
  Activity,
  Users,
} from 'lucide-react';
import { BLOOD_COMPATIBILITY, ALL_BLOOD_GROUPS, BloodGroup } from '../../types';
import { BloodGroupBadge } from '../BloodGroupBadge';

interface AboutResourcesProps {
  onNavigate: (page: string) => void;
}

export const AboutResources: React.FC<AboutResourcesProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 border border-red-100 text-[12px] font-medium mb-3">
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Lifesaving Guidelines & Resources</span>
          </div>
          <h1 className="text-[24px] sm:text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
            How RAKTHYN Connects Lives
          </h1>
          <p className="text-[13px] sm:text-[14px] text-slate-600 mt-2 leading-relaxed">
            RAKTHYN operates on a zero-commercial, 100% voluntary donation model adhering strictly to the National Blood Transfusion Council (NBTC) protocols. Here is everything you need to know about donation eligibility, blood type matching, and emergency procedures.
          </p>
        </div>
      </div>

      {/* 3 Steps */}
      <div>
        <h2 className="text-[18px] font-semibold text-slate-900 mb-4">
          How the Network Operates
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-bold text-[14px]">
              1
            </div>
            <h3 className="text-[15px] font-semibold text-slate-900">
              Emergency Request Broadcast
            </h3>
            <p className="text-[12.5px] text-slate-600 leading-relaxed">
              When a patient requires blood urgently at a hospital, an attendant posts the verified request specifying ABO/Rh group and units needed.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-[14px]">
              2
            </div>
            <h3 className="text-[15px] font-semibold text-slate-900">
              Targeted Proximity Match
            </h3>
            <p className="text-[12.5px] text-slate-600 leading-relaxed">
              Eligible voluntary donors in the matching city receive targeted notifications. Phone numbers remain masked until consent is established.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-[14px]">
              3
            </div>
            <h3 className="text-[15px] font-semibold text-slate-900">
              Direct Lifesaving Transfusion
            </h3>
            <p className="text-[12.5px] text-slate-600 leading-relaxed">
              The voluntary donor arrives at the certified hospital blood bank, completes voluntary screening, and donates directly for the patient.
            </p>
          </div>
        </div>
      </div>

      {/* Eligibility Checklist */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h2 className="text-[18px] font-semibold text-slate-900">
            Donor Eligibility Checklist
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            'Age between 18 and 65 years old',
            'Minimum body weight of 45 kg',
            'Hemoglobin minimum of 12.5 g/dL',
            'Normal pulse rate (60 to 100 bpm) and blood pressure',
            'No major surgery in the previous 6 months',
            'No tattoos or body piercings in the past 12 months',
            '90 days gap since last whole blood donation (men), 120 days (women)',
            'Free of cold, flu, sore throat, or active medications at donation time',
          ].map((item, idx) => (
            <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="text-[12.5px] text-slate-700 font-medium">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Blood Group Compatibility Matrix */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold text-slate-900">
            ABO & Rh Blood Compatibility Table
          </h2>
          <p className="text-[12.5px] text-slate-500 mt-1">
            Understanding red blood cell compatibility ensures prompt response during trauma emergencies.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px] border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                <th className="py-2.5 px-3">Blood Type</th>
                <th className="py-2.5 px-3">Can Donate Red Cells To</th>
                <th className="py-2.5 px-3">Can Receive Red Cells From</th>
                <th className="py-2.5 px-3">Special Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {ALL_BLOOD_GROUPS.map((bg) => {
                const compat = BLOOD_COMPATIBILITY[bg as BloodGroup];
                return (
                  <tr key={bg} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      <BloodGroupBadge bloodGroup={bg as BloodGroup} size="sm" />
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">
                      {compat ? compat.give.join(', ') : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {compat ? compat.receive.join(', ') : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-[11.5px] text-slate-500">
                      {bg === 'O-' && <span className="text-red-700 font-semibold">Universal Red Cell Donor</span>}
                      {bg === 'AB+' && <span className="text-emerald-700 font-semibold">Universal Red Cell Recipient</span>}
                      {bg !== 'O-' && bg !== 'AB+' && 'Standard Compatible Match'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action CTA */}
      <div className="bg-slate-900 rounded-xl p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-[16px] font-semibold">Ready to join India's voluntary lifesaver network?</h3>
          <p className="text-[12.5px] text-slate-300 mt-0.5">
            Register your blood group in under 2 minutes and make yourself discoverable for emergencies.
          </p>
        </div>
        <button
          onClick={() => onNavigate('register-donor')}
          className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[12.5px] font-medium transition-colors shrink-0 flex items-center gap-1.5"
        >
          <span>Register as Donor</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AboutResources;
