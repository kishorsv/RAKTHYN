import React, { useState } from 'react';
import { Droplet, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { BLOOD_COMPATIBILITY } from '../../data/mockData';
import { BloodGroup } from '../../types';

const BLOOD_GROUPS: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+', 'Bombay (hh)'];

export const BloodCompatibilityMatrix: React.FC = () => {
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup>('O+');

  const compatibility = BLOOD_COMPATIBILITY[selectedGroup];

  return (
    <section className="py-16 bg-white border-t border-b border-rose-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider mb-3">
            <Droplet size={14} className="fill-current" />
            Medical Compatibility Checker
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            Know Your Blood Compatibility
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Select your blood group to instantly view eligible recipients and donors according to antigen compatibility.
          </p>
        </div>

        {/* Group Selector Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
          {BLOOD_GROUPS.map((group) => {
            const isSelected = selectedGroup === group;
            return (
              <button
                key={group}
                onClick={() => setSelectedGroup(group)}
                className={`px-5 py-2.5 rounded-2xl text-sm font-bold transition-all shadow-xs ${
                  isSelected
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30 scale-105'
                    : 'bg-slate-50 hover:bg-rose-50 text-slate-700 border border-slate-200 hover:border-red-300'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>

        {/* Two Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          
          {/* Can Donate To */}
          <div className="bg-gradient-to-br from-red-50/60 via-white to-white rounded-3xl p-6 border-2 border-red-200 shadow-card">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-red-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {selectedGroup} Can Donate Blood To:
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Compatible recipient blood types</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold">
                {compatibility.canGiveTo.length} Groups
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {compatibility.canGiveTo.map((target) => (
                <div
                  key={target}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white font-black text-sm flex items-center gap-2 shadow-xs"
                >
                  <CheckCircle2 size={16} />
                  <span>{target}</span>
                </div>
              ))}
            </div>

            {selectedGroup === 'O-' && (
              <p className="mt-5 text-xs text-red-700 bg-red-100/70 p-3 rounded-xl font-medium flex items-center gap-2">
                <Info size={16} className="shrink-0" />
                Universal Donor: O- red blood cells can be transfused to almost any emergency patient.
              </p>
            )}
          </div>

          {/* Can Receive From */}
          <div className="bg-gradient-to-br from-slate-50/60 via-white to-white rounded-3xl p-6 border-2 border-slate-200 shadow-card">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {selectedGroup} Can Receive Blood From:
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Safe donor blood types for this patient</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">
                {compatibility.canReceiveFrom.length} Groups
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {compatibility.canReceiveFrom.map((source) => (
                <div
                  key={source}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-black text-sm flex items-center gap-2 shadow-xs"
                >
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>{source}</span>
                </div>
              ))}
            </div>

            {selectedGroup === 'AB+' && (
              <p className="mt-5 text-xs text-emerald-800 bg-emerald-50 p-3 rounded-xl font-medium flex items-center gap-2">
                <Info size={16} className="shrink-0 text-emerald-600" />
                Universal Recipient: AB+ individuals can safely receive red blood cells from any blood type.
              </p>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};
