import React, { useState, useMemo } from 'react';
import {
  Search,
  MapPin,
  ShieldCheck,
  Phone,
  Heart,
  Droplet,
  Filter,
  UserPlus,
  CheckCircle2,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { Donor, BloodGroup, ALL_BLOOD_GROUPS } from '../../types';
import { BloodGroupBadge } from '../BloodGroupBadge';
import { ContactDonorModal } from '../ContactDonorModal';

interface DonorDirectoryProps {
  donors: Donor[];
  initialBloodGroup?: string;
  initialLocation?: string;
  onNavigateToRegister?: () => void;
  onSelectDonorForRequest?: (donor: Donor) => void;
}

export const DonorDirectory: React.FC<DonorDirectoryProps> = ({
  donors,
  initialBloodGroup = 'All',
  initialLocation = '',
  onNavigateToRegister,
  onSelectDonorForRequest,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>(initialBloodGroup || 'All');
  const [searchLocation, setSearchLocation] = useState<string>(initialLocation || '');
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(true);
  const [selectedDonorForContact, setSelectedDonorForContact] = useState<Donor | null>(null);

  const filteredDonors = useMemo(() => {
    return donors.filter((d) => {
      if (selectedGroup !== 'All' && selectedGroup !== 'ALL' && d.bloodGroup !== selectedGroup) {
        return false;
      }
      if (onlyAvailable && !d.isAvailable) {
        return false;
      }
      if (searchLocation.trim()) {
        const query = searchLocation.toLowerCase();
        const matchesCity = d.city?.toLowerCase().includes(query);
        const matchesState = d.state?.toLowerCase().includes(query);
        const matchesName = (d.name || d.displayName || '').toLowerCase().includes(query);
        if (!matchesCity && !matchesState && !matchesName) return false;
      }
      return true;
    });
  }, [donors, selectedGroup, searchLocation, onlyAvailable]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-red-50 text-red-600 border border-red-100">
              <Droplet className="w-4 h-4 fill-current" />
            </span>
            <h1 className="text-[22px] sm:text-[24px] font-semibold text-slate-900 tracking-tight">
              Voluntary Donor Directory
            </h1>
          </div>
          <p className="text-[12.5px] sm:text-[13px] text-slate-500 mt-1 max-w-2xl">
            Directly connect with verified voluntary blood donors across India. Contact requests protect donor privacy while facilitating prompt emergency responses.
          </p>
        </div>

        {onNavigateToRegister && (
          <button
            onClick={onNavigateToRegister}
            className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12.5px] font-medium shadow-xs transition-colors flex items-center gap-1.5 shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register as Donor</span>
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Blood group selector */}
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              Blood Group
            </label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] font-medium text-slate-800 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            >
              <option value="All">All Blood Groups</option>
              {ALL_BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          {/* Location search */}
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              City or Region
            </label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search by city (e.g., Delhi, Bengaluru, Mumbai)..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="w-full h-9 pl-8.5 pr-3 rounded-lg border border-slate-200 bg-white text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="sm:col-span-3 flex items-end">
            <label className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 px-3 flex items-center justify-between cursor-pointer transition-colors">
              <span className="text-[12px] font-medium text-slate-700">Available Only</span>
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 rounded text-red-600 focus:ring-red-500 border-slate-300"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Results Count & Badges */}
      <div className="flex items-center justify-between text-[12.5px] text-slate-500 px-1">
        <span>
          Showing <strong className="font-semibold text-slate-800">{filteredDonors.length}</strong> donors
        </span>
        <div className="flex items-center gap-1.5 text-[11.5px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Voluntary & Verified Directory</span>
        </div>
      </div>

      {/* Donor Grid */}
      {filteredDonors.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 text-center shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="text-[15px] font-medium text-slate-800">No matching donors found</h3>
          <p className="text-[12.5px] text-slate-500 max-w-md mx-auto">
            Try adjusting your search criteria or register as a voluntary lifesaver to help patients in need.
          </p>
          {onNavigateToRegister && (
            <button
              onClick={onNavigateToRegister}
              className="mt-2 h-8.5 px-3.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12px] font-medium transition-colors"
            >
              Become the First Donor in this Area
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDonors.map((donor) => (
            <div
              key={donor.id}
              className="bg-white rounded-xl border border-slate-200/90 p-4.5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <BloodGroupBadge bloodGroup={donor.bloodGroup} size="md" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-[14px] font-semibold text-slate-900 leading-tight">
                          {donor.name || donor.displayName || 'Voluntary Donor'}
                        </h4>
                        {donor.isVerified && (
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[11.5px] text-slate-500 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>
                          {donor.city}, {donor.state}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                      donor.isAvailable
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${donor.isAvailable ? 'bg-emerald-500' : 'bg-slate-400'}`}
                    />
                    {donor.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-slate-50/80 border border-slate-100 text-[11.5px] text-slate-600 my-3">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase tracking-wider">Age / Gender</span>
                    <span className="font-medium text-slate-800">
                      {donor.age ? `${donor.age} yrs` : '—'} • {donor.gender || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase tracking-wider">Donations</span>
                    <span className="font-medium text-slate-800">
                      {donor.totalDonations || donor.donationCount || 0} times
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {donor.lastDonationDate
                    ? `Last: ${new Date(donor.lastDonationDate).toLocaleDateString()}`
                    : 'Ready to donate'}
                </span>

                <button
                  onClick={() => {
                    if (onSelectDonorForRequest) {
                      onSelectDonorForRequest(donor);
                    } else {
                      setSelectedDonorForContact(donor);
                    }
                  }}
                  className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[12px] font-medium transition-colors flex items-center gap-1.5"
                >
                  <Phone className="w-3 h-3" />
                  <span>Request Contact</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedDonorForContact && (
        <ContactDonorModal
          donor={selectedDonorForContact}
          onClose={() => setSelectedDonorForContact(null)}
          onSuccess={() => setSelectedDonorForContact(null)}
        />
      )}
    </div>
  );
};
