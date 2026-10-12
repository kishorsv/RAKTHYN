import React, { useEffect, useState } from 'react';
import {
  Search,
  MapPin,
  Filter,
  Navigation,
  CheckCircle,
  ShieldCheck,
  PhoneCall,
  Clock,
  Compass,
  AlertCircle,
  Users,
  ChevronLeft,
  ChevronRight,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import { BloodGroup, ALL_BLOOD_GROUPS, DonorProfile } from '../types';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { ContactDonorModal } from '../components/ContactDonorModal';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useLanguage } from '../contexts/LanguageContext';

function maskPhoneNumber(phone?: string): string {
  if (!phone || phone.length < 6) return 'Protected';
  const clean = phone.trim();
  const start = clean.slice(0, 3);
  const end = clean.slice(-2);
  return `${start}*****${end}`;
}

function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

interface FindDonorsPageProps {
  initialBloodGroup?: BloodGroup | 'ALL';
  initialCity?: string;
  onNavigate: (page: string) => void;
}

const POPULAR_CITIES = [
  'Delhi',
  'Mumbai',
  'Bengaluru',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Pune',
  'Ahmedabad',
  'Jaipur',
  'Lucknow',
  'Patna',
  'Chandigarh',
];

export const FindDonorsPage: React.FC<FindDonorsPageProps> = ({
  initialBloodGroup = 'ALL',
  initialCity = '',
  onNavigate,
}) => {
  const { t } = useLanguage();
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | 'ALL'>(initialBloodGroup);
  const [city, setCity] = useState(initialCity);
  const [state, setState] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [maxDistance, setMaxDistance] = useState<number | ''>('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Maps configuration status from server
  const [mapsStatus, setMapsStatus] = useState<{
    configured: boolean;
    mode: string;
    message: string;
  } | null>(null);

  // Results & pagination
  const [donors, setDonors] = useState<DonorProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selected donor for contact modal
  const [selectedDonor, setSelectedDonor] = useState<DonorProfile | null>(null);

  // Fetch maps configuration status
  useEffect(() => {
    fetch('/api/maps-status')
      .then((res) => res.json())
      .then((data) => setMapsStatus(data))
      .catch((err) => console.warn('Maps status check failed:', err));
  }, []);

  // Search donors function
  const searchDonors = async (currentPage = 1) => {
    setLoading(true);
    setError(null);

    try {
      const snap = await getDocs(collection(db, 'donors'));
      let results: DonorProfile[] = [];

      snap.forEach((docSnap) => {
        const d = { id: docSnap.id, ...docSnap.data() } as DonorProfile;

        // Filter availability
        if (availableOnly && !d.isAvailable) return;

        // Filter blood group
        if (bloodGroup !== 'ALL' && d.bloodGroup !== bloodGroup) return;

        // Filter city
        if (city.trim().length > 0) {
          const donorCity = (d.city || '').toLowerCase();
          if (!donorCity.includes(city.trim().toLowerCase())) return;
        }

        // Filter state
        if (state.trim().length > 0) {
          const donorState = (d.state || '').toLowerCase();
          if (!donorState.includes(state.trim().toLowerCase())) return;
        }

        // Distance calculation
        if (
          userCoords &&
          d.latitude !== undefined &&
          d.longitude !== undefined
        ) {
          d.distanceKm = calculateDistanceKm(
            userCoords.lat,
            userCoords.lng,
            Number(d.latitude),
            Number(d.longitude)
          );

          if (maxDistance && d.distanceKm > Number(maxDistance)) {
            return;
          }
        }

        // Mask phone for search results
        d.maskedPhone = maskPhoneNumber(d.phone);

        results.push(d);
      });

      // Sort by distance if GPS available, else by verified status and recent
      if (userCoords) {
        results.sort((a, b) => (a.distanceKm || 999999) - (b.distanceKm || 999999));
      } else {
        results.sort((a, b) => {
          if (a.isVerified !== b.isVerified) return a.isVerified ? -1 : 1;
          return (b.createdAt || '').localeCompare(a.createdAt || '');
        });
      }

      const pageLimit = 12;
      const totalCount = results.length;
      const startIndex = (currentPage - 1) * pageLimit;
      const paginated = results.slice(startIndex, startIndex + pageLimit);

      setDonors(paginated);
      setTotal(totalCount);
      setPage(currentPage);
      setTotalPages(Math.ceil(totalCount / pageLimit) || 1);
    } catch (err) {
      console.error('Donor search failed:', err);
      setError(err instanceof Error ? err.message : 'Database search error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchDonors(1);
  }, [bloodGroup, availableOnly, userCoords, maxDistance]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchDonors(1);
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }

    setGeoLoading(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGeoLoading(false);
      },
      (err) => {
        setGeoError(`Location access denied or unavailable (${err.message}). Using manual city search.`);
        setGeoLoading(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ padding: 'var(--spacing-24)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-32)' }}>
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 rounded-3xl text-white shadow-lg" style={{ padding: 'var(--spacing-24)' }}>
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
            <Search className="w-3.5 h-3.5" />
            <span>{t('donors_badge', 'Voluntary Blood Donor Directory')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black">
            {t('find_donors_title', 'Find Blood Donors Across India')}
          </h1>
          <p className="text-sm text-rose-100 max-w-2xl leading-relaxed">
            {t('find_donors_subtitle', 'Search altruistic donors willing to help in medical emergencies. To preserve donor privacy, phone numbers are masked and accessible only via consent request.')}
          </p>
        </div>

        {/* Integration Status Badge */}
        <div className="mt-4 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between text-xs text-rose-100 gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>
              <strong>{t('label_location_mode', 'Location Mode:')}</strong>{' '}
              {mapsStatus?.configured ? t('maps_active', 'Google Maps Geocoding & Radius') : t('maps_fallback', 'Manual City & GPS Distance Fallback')}
            </span>
          </div>
          {userCoords && (
            <div className="bg-white/10 px-2.5 py-1 rounded-md text-[11px] font-mono">
              GPS Active: {userCoords.lat.toFixed(4)}°N, {userCoords.lng.toFixed(4)}°E
            </div>
          )}
        </div>
      </div>

      {/* Search Filters Card */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-5">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Blood Group Filter */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                {t('label_blood_group', 'Blood Group')}
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => {
                  setBloodGroup(e.target.value as any);
                  setPage(1);
                }}
                className="w-full bg-rose-50/50 border border-rose-200 text-red-700 font-bold rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="ALL">{t('option_all_groups', 'All Blood Groups')}</option>
                {ALL_BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            {/* City Search */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                {t('label_city_district', 'City / District')}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder={t('placeholder_city', 'e.g. Delhi, Jaipur, Mumbai...')}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            {/* Max Distance (if GPS available) */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                {t('label_proximity', 'Proximity Radius')}
              </label>
              <select
                disabled={!userCoords}
                value={maxDistance}
                onChange={(e) => setMaxDistance(e.target.value ? Number(e.target.value) : '')}
                className="w-full bg-white border border-gray-300 text-gray-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="">{t('option_any_distance', 'Any Distance')}</option>
                <option value="10">Within 10 km</option>
                <option value="25">Within 25 km</option>
                <option value="50">Within 50 km</option>
                <option value="100">Within 100 km</option>
              </select>
            </div>

            {/* Search Button */}
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-xs transition-colors text-sm"
              >
                <Search className="w-4 h-4" />
                <span>{t('btn_filter_donors', 'Filter Donors')}</span>
              </button>
            </div>
          </div>

          {/* Quick Filter Bar: GPS Location & Availability toggle */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-gray-100">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={geoLoading}
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                  userCoords
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <Navigation className={`w-3.5 h-3.5 ${geoLoading ? 'animate-spin' : ''}`} />
                <span>{userCoords ? t('btn_gps_locked', 'GPS Location Locked') : t('btn_detect_gps', 'Detect My Proximity (GPS)')}</span>
              </button>

              <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500"
                />
                <span>{t('label_available_only', 'Available Donors Only')}</span>
              </label>
            </div>

            {/* Popular City Quick Chips */}
            <div className="flex flex-wrap items-center gap-1 text-xs">
              <span className="text-gray-400 font-medium mr-1">Quick Cities:</span>
              {POPULAR_CITIES.slice(0, 6).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCity(c);
                    searchDonors(1);
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                    city.toLowerCase() === c.toLowerCase()
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {geoError && (
            <div className="text-xs text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{geoError}</span>
            </div>
          )}
        </form>
      </div>

      {/* Results Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900">
              Matching Voluntary Donors
            </h2>
            <span className="bg-red-100 text-red-700 text-xs font-extrabold px-2.5 py-0.5 rounded-full">
              {total} Found
            </span>
          </div>

          {total > 0 && (
            <span className="text-xs text-gray-500">
              Page {page} of {totalPages}
            </span>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-5 border border-gray-200 animate-pulse space-y-3"
              >
                <div className="flex justify-between items-center">
                  <div className="h-6 bg-gray-200 rounded w-1/2" />
                  <div className="h-8 w-12 bg-gray-200 rounded" />
                </div>
                <div className="h-4 bg-gray-200 rounded w-2/3" />
                <div className="h-8 bg-gray-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : donors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {donors.map((donor) => (
              <div
                key={donor.id}
                className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-red-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  {/* Top Bar: Name & Blood Group */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-base flex items-center gap-1.5">
                        <span>{donor.fullName}</span>
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>
                          {donor.city}, {donor.state}
                        </span>
                      </div>
                    </div>
                    <BloodGroupBadge bloodGroup={donor.bloodGroup} size="lg" />
                  </div>

                  {/* Verification & Distance Badges */}
                  <div className="flex flex-wrap items-center gap-2 mt-4">
                    {donor.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verified Donor</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-600 bg-gray-100 px-2.5 py-1 rounded-md">
                        <span>Community Member</span>
                      </span>
                    )}

                    {donor.distanceKm !== undefined && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                        <Compass className="w-3 h-3" />
                        <span>~{donor.distanceKm} km away</span>
                      </span>
                    )}

                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-md ${
                        donor.isAvailable
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {donor.isAvailable ? 'Available Now' : 'Currently Unavailable'}
                    </span>
                  </div>

                  {/* Details stats */}
                  <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-4 text-xs text-gray-600">
                    <div>
                      <span className="text-gray-400 text-[11px]">Donation Count:</span>
                      <p className="font-semibold text-gray-800 mt-0.5">
                        {donor.donationCount || 0} Times
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-[11px]">Contact Privacy:</span>
                      <p className="font-mono text-gray-700 font-semibold mt-0.5">
                        {donor.maskedPhone || 'Protected'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action button */}
                <button
                  onClick={() => setSelectedDonor(donor)}
                  disabled={!donor.isAvailable}
                  className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-2.5 px-4 rounded-xl shadow-xs transition-colors text-xs"
                >
                  <Send className="w-4 h-4" />
                  <span>Request Contact Consent</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 space-y-4">
            <div className="w-14 h-14 rounded-full bg-rose-50 text-red-500 flex items-center justify-center mx-auto">
              <Users className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-gray-900">
                No Donors Found Matching Your Criteria
              </h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                No voluntary donors are currently registered for this blood group or location. Try broadening your search or registering as the first donor in your area.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => {
                  setBloodGroup('ALL');
                  setCity('');
                  setMaxDistance('');
                  setAvailableOnly(false);
                  searchDonors(1);
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl transition-colors"
              >
                Clear All Filters
              </button>
              <button
                onClick={() => onNavigate('register-donor')}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-xs"
              >
                Register as Voluntary Donor
              </button>
            </div>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-6">
            <button
              onClick={() => searchDonors(page - 1)}
              disabled={page <= 1}
              className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-gray-600"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => searchDonors(p)}
                className={`w-9 h-9 rounded-xl text-xs font-bold transition-colors ${
                  page === p
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-rose-50'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => searchDonors(page + 1)}
              disabled={page >= totalPages}
              className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-gray-600"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Consent Contact Modal */}
      {selectedDonor && (
        <ContactDonorModal
          donor={selectedDonor}
          isOpen={Boolean(selectedDonor)}
          onClose={() => setSelectedDonor(null)}
          onSuccess={() => {}}
        />
      )}
    </div>
  );
};
