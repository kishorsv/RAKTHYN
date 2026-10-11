import React, { useState } from 'react';
import { 
  Search, 
  UserPlus, 
  MapPin, 
  Filter, 
  ArrowRight, 
  Heart, 
  Droplet, 
  ShieldCheck, 
  Building2, 
  Siren,
  ChevronDown
} from 'lucide-react';
import { BloodGroup, PageView } from '../../types';

interface HeroSectionProps {
  onNavigate: (page: PageView) => void;
  onSearchDonors: (bloodGroup: string, location: string) => void;
}

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate, onSearchDonors }) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [availability, setAvailability] = useState<string>('any');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchDonors(selectedGroup, location);
    onNavigate('find-donors');
  };

  return (
    <div className="relative bg-white text-slate-900 overflow-hidden pb-16">
      
      {/* Background ambient lighting and soft radial glow */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-red-100/40 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute top-1/3 left-0 w-[450px] h-[450px] bg-rose-50/60 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 lg:pt-16 pb-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headlines & CTAs */}
          <div className="lg:col-span-7 flex flex-col items-start">
            
            {/* Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200/80 text-red-600 text-xs font-bold tracking-wide mb-6 shadow-xs">
              <Droplet size={14} className="fill-current text-red-600" />
              <span>Blood Donor Finder</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12] mb-5">
              <span className="text-slate-900">Every Drop Counts.</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-rose-600 to-crimson-700 drop-shadow-xs">
                Every Life Matters.
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8 font-normal">
              Connect with verified blood donors, find compatible blood groups, and help save lives when every second matters.
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-wrap items-center gap-4 mb-10 w-full sm:w-auto">
              <button
                onClick={() => onNavigate('find-donors')}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm shadow-md shadow-red-600/30 hover:shadow-lg hover:shadow-red-600/40 hover:-translate-y-0.5 transition-all active:scale-95 group"
              >
                <Search size={16} />
                <span>Find Blood Donors</span>
                <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('register-donor')}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-sm border border-slate-200 hover:border-red-400 shadow-xs hover:shadow-sm transition-all active:scale-95"
              >
                <UserPlus size={16} className="text-red-600" />
                <span>Become a Donor</span>
              </button>
            </div>

            {/* Social Proof Row */}
            <div className="flex items-center gap-3 select-none">
              <div className="flex -space-x-2">
                <img className="w-8 h-8 rounded-full border-2 border-white ring-1 ring-slate-200 object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80" alt="Donor avatar" />
                <img className="w-8 h-8 rounded-full border-2 border-white ring-1 ring-slate-200 object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80" alt="Donor avatar" />
                <img className="w-8 h-8 rounded-full border-2 border-white ring-1 ring-slate-200 object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80" alt="Donor avatar" />
                <img className="w-8 h-8 rounded-full border-2 border-white ring-1 ring-slate-200 object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80" alt="Donor avatar" />
              </div>
              <span className="text-xs font-medium text-slate-500">
                Join a community of <strong className="text-slate-900 font-bold">5,000+</strong> life savers
              </span>
            </div>

          </div>

          {/* Right Column: Cupped Hands Holding Glowing 3D Blood Droplet + Floating Cards */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="relative w-full max-w-md">
              
              {/* High-Fidelity Hero Visual Card */}
              <div className="relative rounded-3xl overflow-hidden aspect-square border border-slate-200/90 shadow-2xl bg-black flex items-center justify-center group">
                <img
                  src="/hero-donor-visual.png"
                  alt="RaktSeva Lifesaving Voluntary Network"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
                />

                {/* Interactive Clickable Hotspots mapped directly over the 3 badges */}
                {/* Hotspot 1: Any Blood Group -> Find Donors */}
                <button
                  onClick={() => onNavigate('find-donors')}
                  className="absolute top-[4%] right-[3%] w-[60%] h-[20%] rounded-2xl opacity-0 hover:opacity-100 hover:bg-white/10 border border-transparent hover:border-red-500/50 transition-all cursor-pointer"
                  title="Find Donors"
                  aria-label="Find Blood Donors"
                />

                {/* Hotspot 2: Nearby Blood Banks -> Hospitals */}
                <button
                  onClick={() => onNavigate('hospitals')}
                  className="absolute top-[40%] right-[2%] w-[62%] h-[20%] rounded-2xl opacity-0 hover:opacity-100 hover:bg-white/10 border border-transparent hover:border-red-500/50 transition-all cursor-pointer"
                  title="Nearby Blood Banks & Hospitals"
                  aria-label="Nearby Blood Banks & Hospitals"
                />

                {/* Hotspot 3: Emergency Requests -> Emergency Feed */}
                <button
                  onClick={() => onNavigate('emergency')}
                  className="absolute bottom-[4%] right-[3%] w-[62%] h-[20%] rounded-2xl opacity-0 hover:opacity-100 hover:bg-white/10 border border-transparent hover:border-red-500/50 transition-all cursor-pointer"
                  title="Emergency Blood Requests"
                  aria-label="Emergency Blood Requests"
                />
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Overlapping White Smart Donor Search Panel */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 relative z-20">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 text-slate-900">
          
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Find Blood Donors
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Search by blood group and location to find verified donors near you.
            </p>
          </div>

          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            
            {/* Field 1: Blood Group */}
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Blood Group
              </label>
              <div className="relative">
                <Droplet size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 fill-red-500 pointer-events-none" />
                <select
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                  className="w-full pl-11 pr-8 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-bold text-slate-800 outline-hidden transition appearance-none cursor-pointer"
                >
                  <option value="">Select Blood Group</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Field 2: Location */}
            <div className="md:col-span-4">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Enter city or area"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium text-slate-800 outline-hidden transition"
                />
              </div>
            </div>

            {/* Field 3: Additional Filters */}
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Additional Filters (Optional)
              </label>
              <div className="relative">
                <Filter size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full pl-11 pr-8 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-bold text-slate-700 outline-hidden transition appearance-none cursor-pointer"
                >
                  <option value="any">Any Availability</option>
                  <option value="available">Available Now</option>
                  <option value="emergency">Emergency Standby</option>
                </select>
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Submit Action */}
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full py-3 px-5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md shadow-red-600/30 hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <Search size={15} />
                <span>Search Donors</span>
              </button>
            </div>

          </form>

        </div>
      </div>

    </div>
  );
};
