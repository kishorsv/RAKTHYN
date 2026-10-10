import React from 'react';
import {
  Heart,
  Droplet,
  Search,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  BookOpen,
  Info,
} from 'lucide-react';
import { AiChatPanel } from '../components/AiChatPanel';
import { RakthynAIIcon } from '../components/RakthynAIIcon';

interface AiAssistantPageProps {
  onNavigate: (page: string) => void;
}

export const AiAssistantPage: React.FC<AiAssistantPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-zinc-950 rounded-3xl p-6 sm:p-8 text-white border border-zinc-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        {/* Subtle Ambient Red Glow */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-3 z-10 flex-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full text-red-400">
            <RakthynAIIcon size={14} />
            <span>Google Gemini 3.8 Intelligence</span>
          </div>

          <div className="flex items-center gap-3.5">
            <RakthynAIIcon size={44} className="filter drop-shadow-md" />
            <div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                RAKTHYN <span className="text-red-500">AI Assistant</span>
              </h1>
              <p className="text-xs text-zinc-400">Innovation That Connects Lives</p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-zinc-300 max-w-xl">
            Real-time conversational guidance on blood compatibility, donor eligibility, transfusion science, and navigating RAKTHYN's verified altruistic network.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-3 z-10">
          <button
            onClick={() => onNavigate('find-donors')}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>Search Donors</span>
          </button>

          <button
            onClick={() => onNavigate('emergency')}
            className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-zinc-700 transition-colors"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Urgent Needs</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Sidebar & Chat Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Informational Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          {/* Clinical Core Facts Card */}
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-zinc-900 font-bold text-sm">
              <BookOpen className="w-4 h-4 text-red-600" />
              <span>Key Donation Facts</span>
            </div>
            <ul className="text-xs text-zinc-600 space-y-2 list-disc pl-4">
              <li>
                <strong className="text-zinc-800">Universal Donor:</strong> O-negative red blood cells can be transfused to any blood group in emergencies.
              </li>
              <li>
                <strong className="text-zinc-800">Universal Recipient:</strong> AB-positive patients can safely receive red blood cells from any ABO/Rh group.
              </li>
              <li>
                <strong className="text-zinc-800">Standard Interval:</strong> 90 days (3 months) for male donors; 120 days (4 months) for female donors.
              </li>
              <li>
                <strong className="text-zinc-800">General Eligibility:</strong> Age 18–65, weight ≥ 45 kg, hemoglobin level ≥ 12.5 g/dL.
              </li>
            </ul>
          </div>

          {/* Platform Navigation Cards */}
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-2xs space-y-3">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Direct Application Tools
            </h4>

            <div className="space-y-2 text-xs">
              <button
                onClick={() => onNavigate('find-donors')}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-red-300 hover:bg-rose-50/50 transition-colors flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-zinc-900 group-hover:text-red-700">Find Blood Donors</div>
                  <div className="text-[11px] text-zinc-500">Filter by ABO/Rh group and city</div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all" />
              </button>

              <button
                onClick={() => onNavigate('register-donor')}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-red-300 hover:bg-rose-50/50 transition-colors flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-zinc-900 group-hover:text-red-700">Register as Donor</div>
                  <div className="text-[11px] text-zinc-500">Pledge to save lives voluntarily</div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all" />
              </button>

              <button
                onClick={() => onNavigate('emergency')}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-red-300 hover:bg-rose-50/50 transition-colors flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-zinc-900 group-hover:text-red-700">Emergency Broadcasts</div>
                  <div className="text-[11px] text-zinc-500">View live urgent hospital requests</div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all" />
              </button>
            </div>
          </div>

          {/* Privacy & Governance Notice */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-emerald-900">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">Zero Data Selling</span>
              <p className="text-[11px] text-emerald-700 leading-relaxed">
                Your conversations are processed server-side through Gemini API without logging personal health PII. Donor phone numbers remain masked.
              </p>
            </div>
          </div>
        </div>

        {/* Right Chat Column */}
        <div className="lg:col-span-8 h-[650px] sm:h-[720px] flex flex-col">
          <AiChatPanel isFullScreen={true} onNavigate={onNavigate} />
        </div>
      </div>
    </div>
  );
};
