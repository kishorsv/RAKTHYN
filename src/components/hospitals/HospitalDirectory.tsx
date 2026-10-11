import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  Search, 
  MapPin, 
  Phone, 
  Clock, 
  ShieldCheck, 
  Navigation, 
  ExternalLink,
  Bed,
  CheckCircle,
  Filter
} from 'lucide-react';
import { Hospital } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface HospitalDirectoryProps {
  hospitals: Hospital[];
}

export const HospitalDirectory: React.FC<HospitalDirectoryProps> = ({ hospitals }) => {
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [onlyEmergency24x7, setOnlyEmergency24x7] = useState(false);
  const [onlyWithBloodBank, setOnlyWithBloodBank] = useState(false);

  const states = useMemo(() => {
    const list = Array.from(new Set(hospitals.map(h => h.state)));
    return ['All', ...list];
  }, [hospitals]);

  const filtered = useMemo(() => {
    return hospitals.filter(h => {
      if (selectedState !== 'All' && h.state !== selectedState) return false;
      if (onlyEmergency24x7 && !h.emergency24x7) return false;
      if (onlyWithBloodBank && !h.hasBloodBank) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = h.name.toLowerCase().includes(q);
        const matchesCity = h.city.toLowerCase().includes(q);
        const matchesDistrict = h.district.toLowerCase().includes(q);
        const matchesSpecialty = h.specialties.some(s => s.toLowerCase().includes(q));
        if (!matchesName && !matchesCity && !matchesDistrict && !matchesSpecialty) return false;
      }
      return true;
    });
  }, [hospitals, searchQuery, selectedState, onlyEmergency24x7, onlyWithBloodBank]);

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Page Header */}
      <div className="mb-8 pb-6 border-b border-rose-100">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider mb-2">
          <Building2 size={14} />
          Accredited Hospitals & Blood Banks
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Find Hospitals & Emergency Centers
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Locate certified government medical colleges, apex institutes, and accredited partner hospitals with verified 24/7 blood storage and emergency care.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-3xl p-5 border border-rose-100 shadow-card mb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          
          <div className="md:col-span-6 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by hospital name, city, or medical specialty..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-sm font-medium outline-hidden"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-bold text-slate-700 outline-hidden"
            >
              {states.map(s => (
                <option key={s} value={s}>{s === 'All' ? 'All Indian States' : s}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex flex-col gap-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyEmergency24x7}
                onChange={(e) => setOnlyEmergency24x7(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded-sm border-slate-300 focus:ring-red-500"
              />
              <span>24/7 Emergency Care</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWithBloodBank}
                onChange={(e) => setOnlyWithBloodBank(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded-sm border-slate-300 focus:ring-red-500"
              />
              <span>Has Onsite Blood Bank</span>
            </label>
          </div>

        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs font-bold text-slate-500">
          Showing <span className="text-red-600">{filtered.length}</span> hospitals
        </p>
      </div>

      {/* Hospital Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((hospital) => (
          <div
            key={hospital.id}
            className="bg-white rounded-3xl p-6 border border-slate-100 hover:border-red-200 shadow-card hover:shadow-xl transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-red-700 border border-rose-200 uppercase mb-2">
                    {hospital.category}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-red-600 transition-colors">
                    {hospital.name}
                  </h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                    <MapPin size={14} className="text-slate-400 shrink-0" />
                    <span>{hospital.address}</span>
                  </p>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 flex items-center gap-1">
                    <ShieldCheck size={14} />
                    Verified
                  </span>
                  <span className="text-[11px] font-bold text-amber-600 mt-1">
                    ★ {hospital.rating} ({hospital.reviewCount})
                  </span>
                </div>
              </div>

              {/* Badges / Metrics Row */}
              <div className="grid grid-cols-3 gap-2 py-3 px-3.5 bg-slate-50 rounded-2xl text-center my-4">
                <div>
                  <span className="block text-[10px] font-semibold text-slate-400 uppercase">Total Beds</span>
                  <span className="text-xs font-black text-slate-800">{hospital.bedCount}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-slate-400 uppercase">ICU Beds</span>
                  <span className="text-xs font-black text-red-600">{hospital.icuBeds}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-slate-400 uppercase">Emergency</span>
                  <span className="text-xs font-bold text-emerald-600">Open 24/7</span>
                </div>
              </div>

              {/* Facilities Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {hospital.facilities.map(f => (
                  <span key={f} className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                    {f}
                  </span>
                ))}
              </div>

              {/* Supported Schemes */}
              <div className="text-[11px] text-slate-500 mb-4">
                <strong className="text-slate-700">Health Schemes: </strong>
                {hospital.schemesSupported.join(', ')}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100">
              <a
                href={`tel:${hospital.emergencyPhone || hospital.phone}`}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors shadow-xs"
              >
                <Phone size={13} />
                <span>Emergency</span>
              </a>

              <a
                href={`tel:${hospital.phone}`}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
              >
                <Phone size={13} />
                <span>General</span>
              </a>

              <a
                href={hospital.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition-colors shadow-xs"
              >
                <Navigation size={13} />
                <span>Directions</span>
              </a>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
