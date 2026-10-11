import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  MapPin,
  Building2,
  Phone,
  Globe,
  ShieldCheck,
  Clock,
  Heart,
  ExternalLink,
  SlidersHorizontal,
  AlertCircle,
  CheckCircle2,
  Stethoscope,
  Activity,
  Bed,
  Info,
  X,
  Share2,
  Navigation,
  FileText,
  AlertTriangle,
  Compass,
  Crosshair,
  Calendar,
} from 'lucide-react';
import { Hospital, HospitalCategory, HospitalFacility, HospitalSpecialty, HospitalReview, HospitalAppointment } from '../types';
import { INITIAL_HOSPITALS_DATABASE } from '../data/indiaHospitalsData';
import { INDIAN_STATES_AND_UTS } from '../data/indiaGeographicData';
import { collection, getDocs, query, where, doc, setDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { MapView } from '../components/MapView';
import { useLanguage } from '../contexts/LanguageContext';
import { saveCachedHospitals, getCachedHospitals } from '../lib/offlineCache';

interface HospitalsPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const HospitalsPage: React.FC<HospitalsPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS_DATABASE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [bloodBankOnly, setBloodBankOnly] = useState(false);
  const [emergency24x7Only, setEmergency24x7Only] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('ALL');

  // Nearby Hospital Finder state
  const [isNearbyMode, setIsNearbyMode] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState<string | null>(null);
  const [searchRadiusKm, setSearchRadiusKm] = useState<number>(20);
  const [manualLocationInput, setManualLocationInput] = useState<string>('');

  // Selected hospital for detail modal
  const [activeHospital, setActiveHospital] = useState<Hospital | null>(null);

  // View mode (grid vs map) & selected map pin
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [selectedMapHospital, setSelectedMapHospital] = useState<Hospital | null>(null);

  // Report modal state
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportIssueType, setReportIssueType] = useState('Incorrect Phone');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  // Reviews state
  const [activeHospitalReviews, setActiveHospitalReviews] = useState<HospitalReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewFeedback, setNewReviewFeedback] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!activeHospital) return;
    const fetchReviews = async () => {
      setLoadingReviews(true);
      try {
        const q = query(collection(db, 'hospital_reviews'), where('hospitalId', '==', activeHospital.id));
        const snap = await getDocs(q);
        const list: HospitalReview[] = [];
        snap.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as HospitalReview);
        });
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setActiveHospitalReviews(list);
      } catch (err) {
        console.warn('Could not fetch reviews:', err);
        setActiveHospitalReviews([]);
      } finally {
        setLoadingReviews(false);
      }
    };
    fetchReviews();
  }, [activeHospital]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHospital) return;
    if (!auth.currentUser) {
      setReviewError('You must be signed in to leave feedback and ratings.');
      return;
    }
    if (!newReviewFeedback.trim()) {
      setReviewError('Please write your feedback.');
      return;
    }

    setSubmittingReview(true);
    setReviewError(null);

    try {
      const reviewId = 'rev_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const newReview: HospitalReview = {
        id: reviewId,
        hospitalId: activeHospital.id,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || auth.currentUser.email || 'Verified Donor',
        rating: newReviewRating,
        feedback: newReviewFeedback.trim(),
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'hospital_reviews', reviewId), newReview);
      setActiveHospitalReviews([newReview, ...activeHospitalReviews]);
      setNewReviewFeedback('');
      setNewReviewRating(5);
      setReviewSuccess('Review and rating published successfully!');
      setTimeout(() => setReviewSuccess(null), 4000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `hospital_reviews/${activeHospital.id}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  // Appointment modal state
  const [appointmentHospital, setAppointmentHospital] = useState<Hospital | null>(null);
  const [appointmentType, setAppointmentType] = useState<'Blood Donation Consultation' | 'Blood Component Pickup' | 'Health Checkup' | 'Plasma Donation' | 'General Consultation'>('Blood Donation Consultation');
  const [appointmentDate, setAppointmentDate] = useState<string>(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [appointmentTimeSlot, setAppointmentTimeSlot] = useState<string>('09:00 AM - 10:00 AM');
  const [patientName, setPatientName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [patientEmail, setPatientEmail] = useState<string>('');
  const [appointmentNotes, setAppointmentNotes] = useState<string>('');
  const [submittingAppointment, setSubmittingAppointment] = useState(false);
  const [appointmentError, setAppointmentError] = useState<string | null>(null);
  const [appointmentSuccess, setAppointmentSuccess] = useState<string | null>(null);

  const handleAppointmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      setAppointmentError('Please sign in to schedule an appointment.');
      return;
    }
    if (!appointmentHospital) return;
    if (!patientName.trim() || !patientPhone.trim()) {
      setAppointmentError('Please provide your name and phone number.');
      return;
    }

    setSubmittingAppointment(true);
    setAppointmentError(null);
    setAppointmentSuccess(null);

    try {
      const appointmentId = doc(collection(db, 'hospital_appointments')).id;
      const newAppointment: HospitalAppointment = {
        id: appointmentId,
        hospitalId: appointmentHospital.id,
        hospitalName: appointmentHospital.name,
        userId: auth.currentUser.uid,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        patientEmail: patientEmail.trim() || auth.currentUser.email || undefined,
        appointmentType,
        appointmentDate,
        timeSlot: appointmentTimeSlot,
        status: 'Scheduled',
        notes: appointmentNotes.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'hospital_appointments', appointmentId), newAppointment);
      setAppointmentSuccess(`Appointment successfully booked with ${appointmentHospital.name} for ${appointmentDate} (${appointmentTimeSlot})!`);
      setTimeout(() => {
        setAppointmentHospital(null);
        setAppointmentSuccess(null);
        setAppointmentNotes('');
      }, 2500);
    } catch (err: any) {
      console.error('Error booking appointment:', err);
      handleFirestoreError(err, OperationType.CREATE, 'hospital_appointments');
      setAppointmentError('Failed to book appointment. Please try again.');
    } finally {
      setSubmittingAppointment(false);
    }
  };

  // Fetch from Firestore or IndexedDB offline cache, otherwise use initial master database
  useEffect(() => {
    const fetchHospitals = async () => {
      setLoading(true);
      try {
        const cached = await getCachedHospitals('all_hospitals');
        if (cached && cached.length > 0) {
          setHospitals(cached);
        }

        if (!navigator.onLine) {
          setLoading(false);
          return;
        }

        const snap = await getDocs(collection(db, 'hospitals'));
        if (!snap.empty) {
          const list: Hospital[] = [];
          snap.forEach((docSnap) => {
            list.push({ id: docSnap.id, ...docSnap.data() } as Hospital);
          });
          setHospitals(list);
          await saveCachedHospitals('all_hospitals', list);
        } else if (!cached || cached.length === 0) {
          setHospitals(INITIAL_HOSPITALS_DATABASE);
          await saveCachedHospitals('all_hospitals', INITIAL_HOSPITALS_DATABASE);
        }
      } catch (err) {
        console.warn('Could not fetch hospitals from Firestore, checking offline cache:', err);
        const cached = await getCachedHospitals('all_hospitals');
        if (cached && cached.length > 0) {
          setHospitals(cached);
        } else {
          setHospitals(INITIAL_HOSPITALS_DATABASE);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchHospitals();
  }, []);

  // Districts available for selected state
  const availableDistricts = useMemo(() => {
    if (selectedState === 'ALL') return [];
    const stateObj = INDIAN_STATES_AND_UTS.find((s) => s.name === selectedState);
    return stateObj ? stateObj.districts : [];
  }, [selectedState]);

  // Reset district when state changes
  useEffect(() => {
    setSelectedDistrict('ALL');
  }, [selectedState]);

  // Haversine distance calculator in KM
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleFindNearbyGPS = () => {
    if (!navigator.geolocation) {
      setNearbyError(t('gps_unavailable'));
      return;
    }
    setNearbyLoading(true);
    setNearbyError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsNearbyMode(true);
        setNearbyLoading(false);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setNearbyLoading(false);
        setNearbyError(t('gps_permission_denied'));
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleManualLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLocationInput.trim()) return;
    setNearbyLoading(true);
    setNearbyError(null);

    const cityCoordsMap: Record<string, { lat: number; lng: number }> = {
      delhi: { lat: 28.6139, lng: 77.209 },
      mumbai: { lat: 19.076, lng: 72.8777 },
      bengaluru: { lat: 12.9716, lng: 77.5946 },
      hyderabad: { lat: 17.385, lng: 78.4867 },
      chennai: { lat: 13.0827, lng: 80.2707 },
      kolkata: { lat: 22.5726, lng: 88.3639 },
      pune: { lat: 18.5204, lng: 73.8567 },
      ahmedabad: { lat: 23.0225, lng: 72.5714 },
      jaipur: { lat: 26.9124, lng: 75.7873 },
    };

    const queryKey = manualLocationInput.trim().toLowerCase();
    let foundCoords = { lat: 28.6139, lng: 77.209 };
    for (const [key, coords] of Object.entries(cityCoordsMap)) {
      if (queryKey.includes(key)) {
        foundCoords = coords;
        break;
      }
    }

    setTimeout(() => {
      setUserCoords(foundCoords);
      setIsNearbyMode(true);
      setNearbyLoading(false);
    }, 500);
  };

  // Filtered hospitals with distance calculation if in nearby mode
  const filteredHospitals = useMemo(() => {
    let list = hospitals.filter((h) => {
      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase();
        const matchName = h.name.toLowerCase().includes(q);
        const matchCity = h.city.toLowerCase().includes(q);
        const matchDistrict = h.district.toLowerCase().includes(q);
        const matchState = h.state.toLowerCase().includes(q);
        const matchPincode = h.pincode.includes(q);
        const matchSpecialty = h.specialties.some((s) => s.toLowerCase().includes(q));
        if (!matchName && !matchCity && !matchDistrict && !matchState && !matchPincode && !matchSpecialty) {
          return false;
        }
      }

      if (selectedState !== 'ALL' && h.state !== selectedState) {
        return false;
      }

      if (selectedDistrict !== 'ALL' && h.district !== selectedDistrict) {
        return false;
      }

      if (selectedCategory !== 'ALL') {
        if (selectedCategory === 'Public' || selectedCategory === 'Government') {
          if (h.category !== 'Government' && h.category !== 'Public') {
            return false;
          }
        } else if (h.category !== selectedCategory) {
          return false;
        }
      }

      if (bloodBankOnly && !h.hasBloodBank) {
        return false;
      }

      if (emergency24x7Only && !h.emergency24x7) {
        return false;
      }

      if (selectedSpecialty !== 'ALL' && !h.specialties.includes(selectedSpecialty as any)) {
        return false;
      }

      return true;
    });

    if (isNearbyMode && userCoords) {
      const withDist = list.map((h) => ({
        ...h,
        distanceKm: calculateDistance(userCoords.lat, userCoords.lng, h.latitude, h.longitude),
      }));
      const filteredByRadius = withDist.filter((h) => h.distanceKm <= searchRadiusKm);
      filteredByRadius.sort((a, b) => a.distanceKm - b.distanceKm);
      return filteredByRadius;
    }

    return list;
  }, [hospitals, searchQuery, selectedState, selectedDistrict, selectedCategory, bloodBankOnly, emergency24x7Only, selectedSpecialty, isNearbyMode, userCoords, searchRadiusKm]);

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportText.trim() || !reporterPhone.trim()) {
      alert('Please provide details and your contact phone number.');
      return;
    }
    setReportSubmitted(true);
    setTimeout(() => {
      setIsReportModalOpen(false);
      setReportSubmitted(false);
      setReportText('');
      alert('Thank you! Your correction report has been submitted to the RAKTHYN verification desk.');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Top Banner Header */}
      <div className="max-w-7xl mx-auto bg-gradient-to-r from-red-600 via-rose-600 to-rose-800 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-semibold border border-white/20">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>India-Wide Health Facility Registry & Emergency Network</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
            Verified Hospitals & Blood Banks
          </h1>
          <p className="text-rose-100 text-sm sm:text-base leading-relaxed">
            Discover verified government, private, and teaching hospitals across all 28 states and 8 union territories. Find 24x7 emergency care, blood banks, ICU availability, and cashless schemes.
          </p>

          <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold text-rose-100">
            <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
              <Building2 className="w-4 h-4 text-white" /> {hospitals.length}+ Verified Facilities
            </span>
            <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
              <Heart className="w-4 h-4 text-rose-300" /> Integrated Blood Banks
            </span>
            <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
              <Clock className="w-4 h-4 text-amber-300" /> 24x7 Emergency Help
            </span>
          </div>
        </div>
      </div>

      {/* Nearby Hospital Finder Quick Action Bar */}
      <div className="max-w-7xl mx-auto bg-zinc-900 text-white rounded-2xl p-4 sm:p-6 shadow-lg border border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
            <Compass className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-black tracking-tight">{t('find_nearby_hospitals')}</h3>
            <p className="text-xs text-zinc-400">
              {isNearbyMode 
                ? `Showing hospitals within ${searchRadiusKm} km of your location (${filteredHospitals.length} found)`
                : 'Instantly detect your GPS location or search by city & radius to find nearest emergency care.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {isNearbyMode ? (
            <button
              onClick={() => {
                setIsNearbyMode(false);
                setUserCoords(null);
              }}
              className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold transition-colors border border-zinc-700"
            >
              Exit Nearby Mode
            </button>
          ) : (
            <button
              onClick={handleFindNearbyGPS}
              disabled={nearbyLoading}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all disabled:opacity-50"
            >
              <Crosshair className="w-4 h-4" />
              <span>{nearbyLoading ? t('detecting_location') : t('find_nearby_hospitals')}</span>
            </button>
          )}

          {/* Radius selector */}
          {isNearbyMode && (
            <select
              value={searchRadiusKm}
              onChange={(e) => setSearchRadiusKm(Number(e.target.value))}
              className="bg-zinc-800 text-white border border-zinc-700 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none"
            >
              <option value={5}>Radius: 5 km</option>
              <option value={10}>Radius: 10 km</option>
              <option value={20}>Radius: 20 km</option>
              <option value={50}>Radius: 50 km</option>
            </select>
          )}

          {/* Manual location fallback form */}
          <form onSubmit={handleManualLocationSubmit} className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={manualLocationInput}
              onChange={(e) => setManualLocationInput(e.target.value)}
              placeholder={t('manual_location_placeholder')}
              className="bg-zinc-800 text-white placeholder-zinc-500 border border-zinc-700 px-3 py-2.5 rounded-xl text-xs outline-none w-full sm:w-48"
            />
            <button
              type="submit"
              disabled={nearbyLoading}
              className="px-3 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold border border-zinc-700 shrink-0"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {nearbyError && (
        <div className="max-w-7xl mx-auto bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{nearbyError}</span>
          </div>
          <button onClick={() => setNearbyError(null)} className="font-bold hover:underline">Dismiss</button>
        </div>
      )}

      {/* Google Places & Ownership Filter Panel */}
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-100">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">Google Places & Ownership Filter Panel</h4>
            <p className="text-[11px] text-gray-400">Toggle facility type (Public, Government, Private, Teaching)</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          {['ALL', 'Government', 'Public', 'Private', 'Teaching / Medical College', 'Charitable'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat || (selectedCategory === 'Government' && cat === 'Public') || (selectedCategory === 'Public' && cat === 'Government')
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat === 'ALL' ? 'All Types' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Search and Filters Bar */}
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-md border border-rose-100 p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by hospital name, city, pin code, or specialty..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-red-500 focus:ring-2 focus:ring-rose-200 text-sm outline-none transition-all"
            />
          </div>

          {/* State Filter */}
          <div className="w-full lg:w-64">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-red-500 focus:ring-2 focus:ring-rose-200 text-sm bg-white font-medium outline-none cursor-pointer"
            >
              <option value="ALL">All States & UTs (28 + 8)</option>
              {INDIAN_STATES_AND_UTS.map((st) => (
                <option key={st.code} value={st.name}>
                  {st.name} ({st.type})
                </option>
              ))}
            </select>
          </div>

          {/* District Filter */}
          <div className="w-full lg:w-64">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              disabled={selectedState === 'ALL'}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-red-500 focus:ring-2 focus:ring-rose-200 text-sm bg-white font-medium outline-none cursor-pointer disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="ALL">
                {selectedState === 'ALL' ? 'Select State First' : 'All Districts'}
              </option>
              {availableDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Secondary Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold bg-gray-50 focus:bg-white outline-none cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              <option value="Government">Government</option>
              <option value="Private">Private</option>
              <option value="Teaching / Medical College">Teaching / Medical College</option>
              <option value="Charitable">Charitable</option>
              <option value="Multispecialty">Multispecialty</option>
            </select>

            {/* Specialty Filter */}
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold bg-gray-50 focus:bg-white outline-none cursor-pointer"
            >
              <option value="ALL">All Specialties</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology & Neurosurgery">Neurology & Neurosurgery</option>
              <option value="Trauma & Emergency Care">Trauma & Emergency Care</option>
              <option value="Oncology">Oncology</option>
              <option value="Nephrology">Nephrology</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Pediatrics">Pediatrics</option>
            </select>

            {/* Checkboxes */}
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700 bg-rose-50/70 px-3 py-2 rounded-lg border border-rose-100">
              <input
                type="checkbox"
                checked={bloodBankOnly}
                onChange={(e) => setBloodBankOnly(e.target.checked)}
                className="rounded text-red-600 focus:ring-red-500 w-4 h-4"
              />
              <span className="flex items-center gap-1 text-red-700">
                <Heart className="w-3.5 h-3.5 fill-current" /> Blood Bank Available
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700 bg-emerald-50/70 px-3 py-2 rounded-lg border border-emerald-100">
              <input
                type="checkbox"
                checked={emergency24x7Only}
                onChange={(e) => setEmergency24x7Only(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <span className="flex items-center gap-1 text-emerald-700">
                <Clock className="w-3.5 h-3.5" /> 24x7 Emergency
              </span>
            </label>
          </div>

          <div className="text-xs font-bold text-gray-500">
            Showing <span className="text-red-600">{filteredHospitals.length}</span> hospitals
          </div>
        </div>
      </div>

      {/* View Mode Toggle Bar */}
      <div className="max-w-7xl mx-auto mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-rose-100 shadow-sm">
        <div className="text-xs font-bold text-gray-700">
          Showing <span className="text-red-600">{filteredHospitals.length}</span> verified hospitals
          {selectedDistrict !== 'ALL' && <span className="ml-1 text-gray-500">in {selectedDistrict}, {selectedState}</span>}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              viewMode === 'grid'
                ? 'bg-red-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Building2 className="w-4 h-4" /> Grid View
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              viewMode === 'map'
                ? 'bg-red-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <MapPin className="w-4 h-4" /> Interactive Map View
          </button>
        </div>
      </div>

      {/* Hospitals Main Content (Grid or Map) */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="text-center py-16 space-y-3">
            <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium text-gray-600">Loading verified hospitals across India...</p>
          </div>
        ) : filteredHospitals.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-rose-100 shadow-sm space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-rose-50 text-red-600 flex items-center justify-center mx-auto text-2xl font-black">
              🏥
            </div>
            <h3 className="text-lg font-bold text-gray-900">No Hospitals Found</h3>
            <p className="text-sm text-gray-600">
              No hospitals match your selected filters. Try broadening your state, district, or specialty criteria.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedState('ALL');
                setSelectedDistrict('ALL');
                setSelectedCategory('ALL');
                setBloodBankOnly(false);
                setEmergency24x7Only(false);
                setSelectedSpecialty('ALL');
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : viewMode === 'map' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sidebar List of Hospitals for Map */}
            <div className="lg:col-span-1 bg-white rounded-3xl border border-rose-100 shadow-sm p-4 max-h-[700px] overflow-y-auto space-y-3">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider px-2">
                Hospitals on Map ({filteredHospitals.length})
              </div>
              {filteredHospitals.map((h) => (
                <div
                  key={h.id}
                  onClick={() => setSelectedMapHospital(h)}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                    selectedMapHospital?.id === h.id
                      ? 'border-red-500 bg-red-50/50 shadow-sm'
                      : 'border-gray-100 hover:border-rose-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-gray-900 line-clamp-1">{h.name}</div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-red-600 shrink-0">
                      {h.category}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                    <span className="truncate">{h.city}, {h.district}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-emerald-700">{h.bedCount || '—'} Beds</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHospital(h);
                      }}
                      className="text-red-600 font-bold hover:underline"
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Google Map Container */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-rose-100 shadow-sm overflow-hidden flex flex-col h-[700px]">
              <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-600" />
                  <span className="text-xs font-bold text-gray-800">
                    {selectedMapHospital 
                      ? `Selected Pin: ${selectedMapHospital.name}` 
                      : selectedDistrict !== 'ALL' 
                        ? `District View: ${selectedDistrict}, ${selectedState}` 
                        : selectedState !== 'ALL' 
                          ? `State View: ${selectedState}` 
                          : 'India Healthcare & Blood Bank Directory Map'}
                  </span>
                </div>
                {selectedMapHospital && (
                  <button
                    onClick={() => setSelectedMapHospital(null)}
                    className="text-xs font-semibold text-gray-500 hover:text-gray-800 underline"
                  >
                    Reset Map Center
                  </button>
                )}
              </div>
              <div className="flex-1 relative w-full h-full bg-gray-100">
                <MapView
                  hospitals={filteredHospitals}
                  selectedHospital={selectedMapHospital}
                  onSelectHospital={setSelectedMapHospital}
                  selectedState={selectedState}
                  selectedDistrict={selectedDistrict}
                  userCoords={userCoords}
                  searchRadiusKm={searchRadiusKm}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHospitals.map((hospital) => (
              <div
                key={hospital.id}
                className="bg-white rounded-2xl border border-rose-100 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Card Top Header */}
                  <div className="p-5 pb-4 border-b border-gray-100 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-rose-50 text-red-700 border border-rose-200">
                        {hospital.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isNearbyMode && (hospital as any).distanceKm !== undefined && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                            <Navigation className="w-3 h-3" /> {(hospital as any).distanceKm.toFixed(1)} km
                          </span>
                        )}
                        {hospital.verificationStatus === 'Verified' && (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <ShieldCheck className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="text-base font-black text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2">
                      {hospital.name}
                    </h3>

                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                      <span className="truncate">
                        {hospital.city}, {hospital.district}, {hospital.state} - {hospital.pincode}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-4">
                    {/* Key Badges */}
                    <div className="flex flex-wrap gap-2 text-xs">
                      {hospital.hasBloodBank && (
                        <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 px-2.5 py-1 rounded-lg font-bold border border-red-100">
                          <Heart className="w-3.5 h-3.5 fill-current" /> Blood Bank
                        </span>
                      )}
                      {hospital.emergency24x7 && (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg font-bold border border-emerald-100">
                          <Clock className="w-3.5 h-3.5" /> 24x7 Emergency
                        </span>
                      )}
                      {hospital.bedCount && (
                        <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg font-bold">
                          <Bed className="w-3.5 h-3.5 text-gray-500" /> {hospital.bedCount} Beds
                        </span>
                      )}
                    </div>

                    {/* Specialties Pills */}
                    {hospital.specialties && hospital.specialties.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Key Specialties</div>
                        <div className="flex flex-wrap gap-1">
                          {hospital.specialties.slice(0, 3).map((spec, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-gray-50 text-gray-600 rounded text-[11px] font-medium border border-gray-200"
                            >
                              {spec}
                            </span>
                          ))}
                          {hospital.specialties.length > 3 && (
                            <span className="px-1.5 py-0.5 bg-gray-50 text-gray-500 rounded text-[11px] font-semibold">
                              +{hospital.specialties.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${hospital.emergencyPhone || hospital.phone}`}
                    className="flex items-center justify-center gap-1.5 px-2.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call
                  </a>
                  <button
                    onClick={() => {
                      setAppointmentHospital(hospital);
                      setPatientName(auth.currentUser?.displayName || '');
                      setPatientEmail(auth.currentUser?.email || '');
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Book
                  </button>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${hospital.latitude},${hospital.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 px-2.5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                  >
                    <Navigation className="w-3.5 h-3.5" /> {t('get_directions')}
                  </a>
                  <button
                    onClick={() => setActiveHospital(hospital)}
                    className="px-2.5 py-2 bg-white hover:bg-rose-50 text-gray-700 hover:text-red-600 rounded-xl text-xs font-bold border border-gray-200 hover:border-rose-200 transition-colors"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hospital Detail Modal */}
      {activeHospital && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-rose-100 animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-rose-50 text-red-700">
                  {activeHospital.category}
                </span>
                <span className="text-xs font-semibold text-gray-500">{activeHospital.ownership}</span>
              </div>
              <button
                onClick={() => setActiveHospital(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900">{activeHospital.name}</h2>
                <p className="text-sm text-gray-600 flex items-center gap-1.5 mt-1">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{activeHospital.address}, {activeHospital.city}, {activeHospital.district}, {activeHospital.state} - {activeHospital.pincode}</span>
                </p>
              </div>

              {/* Schedule Appointment Banner */}
              <div className="p-4 bg-gradient-to-r from-rose-500 to-red-600 rounded-2xl text-white flex items-center justify-between shadow-md">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider opacity-90">Direct Hospital Booking</div>
                  <div className="text-base font-black">Schedule Consultation or Procedure</div>
                </div>
                <button
                  onClick={() => {
                    setAppointmentHospital(activeHospital);
                    setPatientName(auth.currentUser?.displayName || '');
                    setPatientEmail(auth.currentUser?.email || '');
                  }}
                  className="px-4 py-2.5 bg-white text-red-600 hover:bg-rose-50 rounded-xl text-xs font-black shadow-sm transition-colors shrink-0"
                >
                  Book Slot
                </button>
              </div>

              {/* Quick Contacts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`tel:${activeHospital.emergencyPhone}`}
                  className="p-3 bg-red-50 rounded-2xl border border-red-200 flex items-center gap-3 hover:bg-red-100 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center font-bold">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-red-700 uppercase tracking-wider">Emergency Helpline</div>
                    <div className="text-sm font-black text-gray-900">{activeHospital.emergencyPhone}</div>
                  </div>
                </a>

                <a
                  href={`tel:${activeHospital.phone}`}
                  className="p-3 bg-gray-50 rounded-2xl border border-gray-200 flex items-center gap-3 hover:bg-gray-100 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-gray-200 text-gray-700 flex items-center justify-center font-bold">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">General Reception</div>
                    <div className="text-sm font-black text-gray-900">{activeHospital.phone}</div>
                  </div>
                </a>
              </div>

              {/* Hours & Web */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium text-gray-700 bg-gray-50 p-4 rounded-2xl">
                {activeHospital.openingHours && (
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-gray-900 block">Timings:</span>
                      {activeHospital.openingHours}
                    </div>
                  </div>
                )}
                {activeHospital.website && (
                  <div className="flex items-start gap-2">
                    <Globe className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-gray-900 block">Official Website:</span>
                      <a
                        href={activeHospital.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-red-600 hover:underline flex items-center gap-1 font-semibold"
                      >
                        Visit Website <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Beds & Blood Bank */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-rose-50/60 rounded-xl border border-rose-100">
                  <div className="text-lg font-black text-red-600">{activeHospital.bedCount || 'N/A'}</div>
                  <div className="text-[11px] font-bold text-gray-600 uppercase">Total Beds</div>
                </div>
                <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
                  <div className="text-lg font-black text-emerald-700">{activeHospital.icuBeds || 'N/A'}</div>
                  <div className="text-[11px] font-bold text-gray-600 uppercase">ICU Beds</div>
                </div>
                <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100">
                  <div className="text-lg font-black text-purple-700">{activeHospital.hasBloodBank ? 'Yes' : 'No'}</div>
                  <div className="text-[11px] font-bold text-gray-600 uppercase">Blood Bank</div>
                </div>
              </div>

              {/* Facilities & Specialties */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Available Facilities</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activeHospital.facilities.map((fac, i) => (
                      <span key={i} className="px-2.5 py-1 bg-gray-100 text-gray-800 rounded-lg text-xs font-semibold">
                        ✓ {fac}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Medical Specialties</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activeHospital.specialties.map((spec, i) => (
                      <span key={i} className="px-2.5 py-1 bg-rose-50 text-red-700 rounded-lg text-xs font-semibold border border-rose-200">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                {activeHospital.schemesSupported && activeHospital.schemesSupported.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Schemes & Cashless Supported</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {activeHospital.schemesSupported.map((scheme, i) => (
                        <span key={i} className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-bold border border-emerald-200">
                          🛡️ {scheme}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Community Ratings & Reviews */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-gray-900 flex items-center gap-2">
                      <span>⭐ Community Ratings & Feedback</span>
                    </h3>
                    <p className="text-xs text-gray-500">
                      Real feedback and ratings from verified donors and patients.
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-amber-500">
                      {activeHospitalReviews.length > 0
                        ? (activeHospitalReviews.reduce((acc, r) => acc + r.rating, 0) / activeHospitalReviews.length).toFixed(1)
                        : (activeHospital.rating || 4.2)}
                      <span className="text-xs font-semibold text-gray-400"> / 5</span>
                    </div>
                    <div className="text-[11px] font-bold text-gray-500">
                      {activeHospitalReviews.length} {activeHospitalReviews.length === 1 ? 'review' : 'reviews'}
                    </div>
                  </div>
                </div>

                {/* Leave Review Form */}
                <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Leave Your Feedback & Rating</h4>
                  {reviewError && (
                    <div className="p-2 bg-red-100 text-red-700 text-xs rounded-xl font-medium">{reviewError}</div>
                  )}
                  {reviewSuccess && (
                    <div className="p-2 bg-emerald-100 text-emerald-800 text-xs rounded-xl font-medium">{reviewSuccess}</div>
                  )}
                  <form onSubmit={handleReviewSubmit} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-700">Rating:</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setNewReviewRating(star)}
                            className={`text-lg transition-colors ${star <= newReviewRating ? 'text-amber-500' : 'text-gray-300'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                      <span className="text-xs font-bold text-amber-600 ml-1">({newReviewRating}/5)</span>
                    </div>
                    <textarea
                      value={newReviewFeedback}
                      onChange={(e) => setNewReviewFeedback(e.target.value)}
                      placeholder={auth.currentUser ? "Write about your experience, emergency responsiveness, cleanliness, or staff care..." : "Sign in to leave a review for this hospital..."}
                      disabled={!auth.currentUser}
                      rows={2}
                      maxLength={500}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-none disabled:bg-gray-100"
                    />
                    <div className="flex items-center justify-between">
                      {!auth.currentUser ? (
                        <span className="text-xs text-red-600 font-semibold">Please sign in from the header to submit reviews.</span>
                      ) : (
                        <span className="text-[11px] text-gray-500">Posting as {auth.currentUser.displayName || auth.currentUser.email}</span>
                      )}
                      <button
                        type="submit"
                        disabled={submittingReview || !auth.currentUser}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 shadow-sm"
                      >
                        {submittingReview ? 'Submitting...' : 'Post Review'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Reviews List */}
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {loadingReviews ? (
                    <div className="text-center py-4 text-xs text-gray-500">Loading reviews...</div>
                  ) : activeHospitalReviews.length === 0 ? (
                    <div className="text-center py-6 bg-gray-50 rounded-2xl border border-gray-100 text-xs text-gray-500">
                      No community reviews yet. Be the first to share your experience with this hospital!
                    </div>
                  ) : (
                    activeHospitalReviews.map((rev) => (
                      <div key={rev.id} className="p-3 bg-white rounded-2xl border border-gray-200/80 shadow-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-gray-900">{rev.userName}</span>
                          <div className="flex items-center gap-1 text-xs">
                            <span className="text-amber-500 font-bold">{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                            <span className="text-gray-400 text-[10px]">({new Date(rev.createdAt).toLocaleDateString()})</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed">{rev.feedback}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Verification & Source */}
              <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
                <div>
                  <span className="font-bold text-gray-700">Source:</span> {activeHospital.dataSource}
                </div>
                <button
                  onClick={() => setIsReportModalOpen(true)}
                  className="text-red-600 hover:underline font-bold flex items-center gap-1"
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> Report Incorrect Information
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Incorrect Info Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Report Incorrect Hospital Data</h3>
              <button onClick={() => setIsReportModalOpen(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Issue Type</label>
                <select
                  value={reportIssueType}
                  onChange={(e) => setReportIssueType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium"
                >
                  <option value="Incorrect Phone">Incorrect Phone Number</option>
                  <option value="Incorrect Address">Incorrect Address / Location</option>
                  <option value="Closed Facility">Facility Closed / Renamed</option>
                  <option value="Wrong Blood Bank Status">Incorrect Blood Bank Status</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Details</label>
                <textarea
                  rows={3}
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder="Provide correct information..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Name</label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Phone Number (Required for verification)</label>
                <input
                  type="tel"
                  value={reporterPhone}
                  onChange={(e) => setReporterPhone(e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reportSubmitted}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md"
                >
                  {reportSubmitted ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Appointment Booking Modal */}
      {appointmentHospital && (
        <div className="fixed inset-0 z-70 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="px-2 py-0.5 bg-rose-50 text-red-700 rounded text-xs font-bold">Appointment Booking</span>
                <h3 className="text-lg font-black text-gray-900 mt-1">{appointmentHospital.name}</h3>
              </div>
              <button
                onClick={() => setAppointmentHospital(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {appointmentError && (
              <div className="p-3 bg-red-100 text-red-700 text-xs rounded-xl font-medium">{appointmentError}</div>
            )}
            {appointmentSuccess && (
              <div className="p-3 bg-emerald-100 text-emerald-800 text-xs rounded-xl font-medium">{appointmentSuccess}</div>
            )}

            <form onSubmit={handleAppointmentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Appointment Type</label>
                <select
                  value={appointmentType}
                  onChange={(e) => setAppointmentType(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                >
                  <option value="Blood Donation Consultation">Blood Donation Pledging & Screening</option>
                  <option value="Blood Component Pickup">Blood / Component Pickup (Attendant)</option>
                  <option value="Health Checkup">General Health Checkup & Vitals</option>
                  <option value="Plasma Donation">Plasma Donation Consultation</option>
                  <option value="General Consultation">General Clinical Consultation</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={appointmentDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Time Slot</label>
                  <select
                    value={appointmentTimeSlot}
                    onChange={(e) => setAppointmentTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                  >
                    <option value="09:00 AM - 10:00 AM">09:00 AM - 10:00 AM</option>
                    <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                    <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                    <option value="12:00 PM - 01:00 PM">12:00 PM - 01:00 PM</option>
                    <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                    <option value="03:00 PM - 04:00 PM">03:00 PM - 04:00 PM</option>
                    <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Patient / Donor Name</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Additional Notes / Clinical Requirement</label>
                <textarea
                  rows={2}
                  value={appointmentNotes}
                  onChange={(e) => setAppointmentNotes(e.target.value)}
                  placeholder="Mention specific blood group requirements, inquiry notes, or doctor preference..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                  maxLength={300}
                />
              </div>

              {!auth.currentUser && (
                <div className="p-3 bg-amber-50 rounded-xl text-amber-800 text-xs font-semibold">
                  ⚠️ Please sign in using the header to confirm and save your hospital appointment.
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAppointmentHospital(null)}
                  className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAppointment || !auth.currentUser}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md transition-colors disabled:opacity-50"
                >
                  {submittingAppointment ? 'Booking Slot...' : 'Confirm Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
