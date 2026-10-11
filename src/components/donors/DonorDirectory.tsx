import React, { useState, useMemo } from 'react';
import { 
  Search, 
  MapPin, 
  Phone, 
  MessageCircle, 
  ShieldCheck, 
  Award, 
  Filter, 
  Droplet, 
  UserPlus, 
  CheckCircle,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { Donor, BloodGroup } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface DonorDirectoryProps {
  donors: Donor[];
  onNavigateToRegister: () => void;
  onSelectDonorForRequest: (donor: Donor) => void;
  initialBloodGroup?: string;
  initialLocation?: string;
}

const BLOOD_GROUPS: (BloodGroup | 'All')[] = [
  'All',
  'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Bombay (hh)'
];

export const DonorDirectory: React.FC<DonorDirectoryProps> = ({
  donors,
  onNavigateToRegister,
  onSelectDonorForRequest,
  initialBloodGroup = 'All',
  initialLocation = ''
}) => {
  const { t } = useLanguage();

  const [selectedGroup, setSelectedGroup] = useState<string>(initialBloodGroup || 'All');
  const [searchLocation, setSearchLocation] = useState<string>(initialLocation || '');
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [selectedDonorForContact, setSelectedDonorForContact] = useState<Donor | null>(null);

  React.useEffect(() => {
    if (initialBloodGroup) setSelectedGroup(initialBloodGroup);
    if (initialLocation) setSearchLocation(initialLocation);
  }, [initialBloodGroup, initialLocation]);

  const filteredDonors = useMemo(() => {
    return donors.filter(d => {
      if (selectedGroup !== 'All' && d.bloodGroup !== selectedGroup) return false;
      if (onlyAvailable && !d.isAvailable) return false;
      if (searchLocation.trim()) {
        const query = searchLocation.toLowerCase();
        const matchesCity = d.city.toLowerCase().includes(query);
        const matchesDistrict = d.district.toLowerCase().includes(query);
        const matchesState = d.state.toLowerCase().includes(query);
        const matchesPin = d.pincode.includes(query);
        if (!matchesCity && !matchesDistrict && !matchesState && !matchesPin) return false;
      }
      return true;
    });
  }, [donors, selectedGroup, onlyAvailable, searchLocation]);

  const handleWhatsApp = (donor: Donor) => {
    const text = encodeURIComponent(
      `Hello ${donor.name}, I found your voluntary blood donor profile on RaktSeva (${donor.bloodGroup}). Are you available for a voluntary donation?`
    );
    window.open(`https://wa.me/${donor.phone.replace(/[^0-9]/g, '')}?text=${text}`, '_blank');
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-rose-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider mb-2">
            <Droplet size={14} className="fill-current" />
            Verified Voluntary Blood Donors
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Find Blood Donors Across India
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Directly connect with voluntary, non-commercial donors in your city. Verified contact numbers and real-time availability.
          </p>
        </div>

        <button
          onClick={onNavigateToRegister}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md shadow-red-600/30 hover:shadow-lg transition-all shrink-0 active:scale-95"
        >
          <UserPlus size={17} />
          <span>Register as a Donor</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-rose-100 shadow-card mb-8">
        
        {/* Blood Group Chips */}
        <div className="mb-5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
            Select Blood Group
          </label>
          <div className="flex flex-wrap gap-2">
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                onClick={() => setSelectedGroup(bg)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  selectedGroup === bg
                    ? 'bg-red-600 text-white shadow-sm shadow-red-600/30 scale-105'
                    : 'bg-slate-50 hover:bg-rose-50 text-slate-700 border border-slate-200'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>
        </div>

        {/* Location Search and Availability Switch */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by city (e.g. Bengaluru, Hyderabad, Mumbai, Delhi)..."
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 text-sm font-medium outline-hidden transition"
            />
          </div>

          <div className="md:col-span-4 flex items-center justify-between sm:justify-end gap-3 bg-slate-50 md:bg-transparent p-2 md:p-0 rounded-2xl">
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded-sm border-slate-300 focus:ring-red-500"
              />
              <span>Available Donors Only</span>
            </label>
          </div>
        </div>

      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs font-bold text-slate-500">
          Showing <span className="text-red-600">{filteredDonors.length}</span> verified donors
        </p>
      </div>

      {/* Donors Grid */}
      {filteredDonors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDonors.map((donor) => (
            <div
              key={donor.id}
              className="bg-white rounded-3xl p-6 border border-slate-100 hover:border-red-200 shadow-card hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Header with Blood Badge & Availability */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    {/* Big Blood Badge */}
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-crimson-700 text-white font-black text-xl flex items-center justify-center shadow-md shadow-red-600/30 group-hover:scale-105 transition-transform">
                      {donor.bloodGroup}
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-red-600 transition-colors flex items-center gap-1.5">
                        {donor.name}
                        {donor.isVerified && (
                          <span title="Identity Verified Donor">
                            <ShieldCheck size={16} className="text-red-600" />
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={13} className="text-slate-400" />
                        {donor.city}, {donor.state}
                      </p>
                    </div>
                  </div>

                  {/* Availability Pill */}
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                      donor.isAvailable
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {donor.isAvailable ? 'Available' : 'Resting'}
                  </span>
                </div>

                {/* Donor Details Pills */}
                <div className="grid grid-cols-3 gap-2 py-3 px-3.5 bg-slate-50 rounded-2xl text-center mb-4">
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Age</span>
                    <span className="text-xs font-black text-slate-800">{donor.age} yrs</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Donations</span>
                    <span className="text-xs font-black text-red-600">{donor.totalDonations}x</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Badge</span>
                    <span className="text-xs font-bold text-amber-600 truncate">{donor.badge}</span>
                  </div>
                </div>

                {donor.lastDonationDate && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
                    <Calendar size={13} className="text-slate-400" />
                    <span>Last Donated: {donor.lastDonationDate}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
                <a
                  href={`tel:${donor.phone}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition-colors shadow-xs"
                >
                  <Phone size={14} />
                  <span>Call Donor</span>
                </a>
                <button
                  onClick={() => handleWhatsApp(donor)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs"
                >
                  <MessageCircle size={14} />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <Droplet size={40} className="mx-auto text-slate-300 mb-3" />
          <h3 className="text-lg font-bold text-slate-800">No donors found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
            We couldn't find registered donors matching your filters. Try selecting "All" blood groups or searching for a nearby district.
          </p>
          <button
            onClick={() => {
              setSelectedGroup('All');
              setSearchLocation('');
              setOnlyAvailable(false);
            }}
            className="px-5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Voluntary Network Transparency Callout */}
      <div className="mt-12 bg-rose-50/70 border border-red-100 rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-4 text-xs text-slate-600">
        <ShieldCheck size={32} className="text-red-600 shrink-0" />
        <p>
          <strong className="text-slate-900">Zero Middlemen Policy:</strong> RaktSeva strictly prohibits buying or selling of blood. In India, under the National Blood Policy and Drugs and Cosmetics Act, selling blood is illegal. All donors listed here are voluntary lifesavers.
        </p>
      </div>

    </div>
  );
};
