import React, { useState, useMemo } from 'react';
import {
  Building2,
  Search,
  MapPin,
  Phone,
  Droplet,
  ShieldCheck,
  ExternalLink,
  Clock,
  Crosshair,
  Filter,
} from 'lucide-react';
import { Hospital } from '../../types';

interface HospitalDirectoryProps {
  hospitals: Hospital[];
}

export const HospitalDirectory: React.FC<HospitalDirectoryProps> = ({ hospitals }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [onlyBloodBank, setOnlyBloodBank] = useState(false);

  const filteredHospitals = useMemo(() => {
    return hospitals.filter((h) => {
      if (onlyBloodBank && !h.hasBloodBank) return false;
      if (categoryFilter !== 'All' && h.category !== categoryFilter) return false;
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesName = h.name.toLowerCase().includes(query);
        const matchesCity = (h.city || '').toLowerCase().includes(query);
        const matchesState = (h.state || '').toLowerCase().includes(query);
        if (!matchesName && !matchesCity && !matchesState) return false;
      }
      return true;
    });
  }, [hospitals, searchTerm, categoryFilter, onlyBloodBank]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-red-50 text-red-600 border border-red-100">
              <Building2 className="w-4 h-4" />
            </span>
            <h1 className="text-[22px] sm:text-[24px] font-semibold text-slate-900 tracking-tight">
              India Hospitals & Blood Banks
            </h1>
          </div>
          <p className="text-[12.5px] sm:text-[13px] text-slate-500 max-w-2xl">
            Directory of verified medical centers, trauma units, and blood storage banks with 24x7 emergency contacts.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[12px] text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>{filteredHospitals.length} Verified Facilities</span>
        </div>
      </div>

      {/* Filter controls */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-6">
            <label className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              Search by Hospital or City
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="e.g. AIIMS, Apollo, Fortis, Bengaluru, Delhi..."
                className="w-full h-9 pl-8.5 pr-3 rounded-lg border border-slate-200 bg-white text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] font-medium text-slate-800 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            >
              <option value="All">All Categories</option>
              <option value="Government">Government / Public</option>
              <option value="Private">Private / Corporate</option>
              <option value="Teaching / Medical College">Medical College</option>
              <option value="Multispecialty">Multispecialty</option>
            </select>
          </div>

          <div className="sm:col-span-3 flex items-end">
            <label className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 px-3 flex items-center justify-between cursor-pointer transition-colors">
              <span className="text-[12px] font-medium text-slate-700">Has Blood Bank</span>
              <input
                type="checkbox"
                checked={onlyBloodBank}
                onChange={(e) => setOnlyBloodBank(e.target.checked)}
                className="w-4 h-4 rounded text-red-600 focus:ring-red-500 border-slate-300"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredHospitals.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 text-center shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Building2 className="w-5 h-5" />
          </div>
          <h3 className="text-[15px] font-medium text-slate-800">No medical facilities found</h3>
          <p className="text-[12.5px] text-slate-500 max-w-md mx-auto">
            Try adjusting your search terms or uncheck the blood bank filter to see more centers.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredHospitals.map((hospital) => (
            <div
              key={hospital.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-[14.5px] font-semibold text-slate-900 leading-tight">
                    {hospital.name}
                  </h3>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                    {hospital.category}
                  </span>
                </div>

                <div className="flex items-start gap-1.5 text-[12px] text-slate-500 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="line-clamp-2">
                    {hospital.address || `${hospital.city}, ${hospital.state}`}
                  </span>
                </div>

                {/* Features & Blood bank indicator */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {hospital.hasBloodBank && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200">
                      <Droplet className="w-3 h-3 fill-current" />
                      Blood Bank Active
                    </span>
                  )}
                  {hospital.emergency24x7 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Clock className="w-3 h-3" />
                      24x7 Emergency
                    </span>
                  )}
                  {hospital.facilities?.slice(0, 2).map((f) => (
                    <span
                      key={f}
                      className="text-[10.5px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <a
                  href={`tel:${hospital.emergencyPhone || hospital.phone}`}
                  className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[12px] font-medium transition-colors flex items-center gap-1.5"
                >
                  <Phone className="w-3 h-3" />
                  <span>Call {hospital.emergencyPhone || hospital.phone}</span>
                </a>

                {hospital.mapsUrl ? (
                  <a
                    href={hospital.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                    title="View on Google Maps"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <span className="text-[11px] text-slate-400 font-medium">
                    {hospital.city}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
