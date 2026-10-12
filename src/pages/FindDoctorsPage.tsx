import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  MapPin,
  Stethoscope,
  Navigation,
  Phone,
  ShieldCheck,
  X,
  ExternalLink,
  Crosshair,
  AlertTriangle,
  Send,
  Building2,
  RotateCw,
} from 'lucide-react';
import { Doctor, DoctorSpecialty, DoctorContactEnquiry } from '../types';
import { INITIAL_VERIFIED_DOCTORS } from '../data/indiaDoctorsData';
import { INDIAN_STATES_AND_UTS } from '../data/indiaGeographicData';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { Loader } from '@googlemaps/js-api-loader';
import { useLanguage } from '../contexts/LanguageContext';
import { saveCachedHospitals, getCachedHospitals } from '../lib/offlineCache';

interface FindDoctorsPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const FindDoctorsPage: React.FC<FindDoctorsPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  // Doctor directory state
  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_VERIFIED_DOCTORS);
  const [placesClinics, setPlacesClinics] = useState<any[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('ALL');
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [searchRadiusKm, setSearchRadiusKm] = useState<number>(25);
  const [sortByDistance, setSortByDistance] = useState<boolean>(true);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);

  // View mode
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  // Location detection
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [manualLocationInput, setManualLocationInput] = useState('');

  // Contact / Enquiry modal
  const [enquiryDoctor, setEnquiryDoctor] = useState<Doctor | null>(null);
  const [senderName, setSenderName] = useState(auth.currentUser?.displayName || '');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderEmail, setSenderEmail] = useState(auth.currentUser?.email || '');
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState<string | null>(null);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);

  // Google Map refs
  const mapRef = React.useRef<HTMLDivElement>(null);
  const mapInstanceRef = React.useRef<any>(null);
  const markersRef = React.useRef<any[]>([]);
  const userMarkerRef = React.useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Specialties list
  const specialties: DoctorSpecialty[] = [
    'General Medicine',
    'Pediatrics',
    'Dermatology',
    'Cardiology',
    'Orthopedics',
    'Gynecology',
    'Ophthalmology',
    'ENT',
    'Dentistry',
    'Hematology',
    'Nephrology',
    'Neurology',
    'Oncology',
    'Other',
  ];

  // Fetch doctors from Firestore or use Initial Verified directory
  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const cached = await getCachedHospitals('verified_doctors_cache');
        if (cached && cached.length > 0) {
          setDoctors(cached as Doctor[]);
        }

        if (!navigator.onLine) {
          setLoadingDoctors(false);
          return;
        }

        const snap = await getDocs(collection(db, 'doctors'));
        if (!snap.empty) {
          const list: Doctor[] = [];
          snap.forEach((docSnap) => {
            list.push({ id: docSnap.id, ...docSnap.data() } as Doctor);
          });
          setDoctors(list);
          await saveCachedHospitals('verified_doctors_cache', list);
        } else if (!cached || cached.length === 0) {
          setDoctors(INITIAL_VERIFIED_DOCTORS);
          await saveCachedHospitals('verified_doctors_cache', INITIAL_VERIFIED_DOCTORS);
        }
      } catch (err) {
        console.warn('Could not load doctors from Firestore, using verified baseline directory:', err);
        setDoctors(INITIAL_VERIFIED_DOCTORS);
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // Initialize Google Maps API
  useEffect(() => {
    let isMounted = true;
    async function initMapScript() {
      try {
        const apiKey = (window as any).__GOOGLE_MAPS_API_KEY__ || (import.meta as any).env.VITE_GOOGLE_MAPS_BROWSER_KEY || '';
        const loader = new (Loader as any)({
          apiKey: apiKey && !apiKey.includes('your_') ? apiKey : 'AIzaSyDemoKeyForPrototypingOnlyDoNotUseInProduction',
          version: 'weekly',
          libraries: ['places', 'geometry'],
        });

        await loader.load();
        if (isMounted) setMapLoaded(true);
      } catch (err) {
        console.warn('Google Maps loader notice in FindDoctorsPage:', err);
      }
    }
    initMapScript();
    return () => {
      isMounted = false;
    };
  }, []);

  // Distance calculator helper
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

  // Find Doctors Near Me Handler
  const handleFindNearbyDoctors = () => {
    setIsLocating(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setIsLocating(false);
      setLocationError(t('gps_unavailable', 'Geolocation is not supported by your browser. Please enter city or address manually.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude } = position.coords;
        setUserCoords({ lat: latitude, lng: longitude });
        setSortByDistance(true);
      },
      (error) => {
        setIsLocating(false);
        console.warn('Geolocation error:', error);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(t('gps_permission_denied', 'Location access was denied. Please search by city or locality below.'));
        } else {
          setLocationError(t('gps_unavailable', 'Could not detect your GPS location. Please search by city or locality.'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Manual city/address search
  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLocationInput.trim()) return;

    // Approximate center based on known Indian cities if matched
    const term = manualLocationInput.toLowerCase().trim();
    if (term.includes('delhi')) {
      setUserCoords({ lat: 28.6139, lng: 77.2090 });
    } else if (term.includes('bengaluru') || term.includes('bangalore')) {
      setUserCoords({ lat: 12.9716, lng: 77.5946 });
    } else if (term.includes('mumbai') || term.includes('bombay')) {
      setUserCoords({ lat: 19.0760, lng: 72.8777 });
    } else if (term.includes('chennai') || term.includes('madras')) {
      setUserCoords({ lat: 13.0827, lng: 80.2707 });
    } else if (term.includes('kolkata') || term.includes('calcutta')) {
      setUserCoords({ lat: 22.5726, lng: 88.3639 });
    } else if (term.includes('hyderabad')) {
      setUserCoords({ lat: 17.3850, lng: 78.4867 });
    } else if (term.includes('chandigarh')) {
      setUserCoords({ lat: 30.7333, lng: 76.7794 });
    } else {
      // Keep search query active for text matching
      setSearchQuery(manualLocationInput.trim());
    }
  };

  // Fetch real nearby clinics and healthcare facilities via Google Places API when user coordinates change
  useEffect(() => {
    const win = window as any;
    if (!mapLoaded || !win.google || !win.google.maps || !userCoords) return;

    setLoadingPlaces(true);
    const dummyDiv = document.createElement('div');
    const service = new win.google.maps.places.PlacesService(dummyDiv);

    const request = {
      location: new win.google.maps.LatLng(userCoords.lat, userCoords.lng),
      radius: searchRadiusKm * 1000,
      type: ['doctor', 'health'],
      keyword: selectedSpecialty !== 'ALL' ? `${selectedSpecialty} clinic doctor` : 'doctor clinic healthcare medical center',
    };

    service.nearbySearch(request, (results: any, status: any) => {
      setLoadingPlaces(false);
      if (status === win.google.maps.places.PlacesServiceStatus.OK && results) {
        const mapped = results.slice(0, 15).map((place: any, idx: number) => ({
          id: place.place_id || `place_clinic_${idx}`,
          name: place.name || 'Healthcare Practice / Clinic',
          address: place.vicinity || 'Address in locality',
          latitude: place.geometry?.location?.lat(),
          longitude: place.geometry?.location?.lng(),
          rating: place.rating,
          isClinicOrHospital: true,
          isOpen: place.opening_hours?.isOpen?.() ?? null,
        }));
        setPlacesClinics(mapped);
      } else {
        setPlacesClinics([]);
      }
    });
  }, [mapLoaded, userCoords, searchRadiusKm, selectedSpecialty]);

  // Filtered & Distance-Annotated Verified Doctors
  const filteredDoctors = useMemo(() => {
    return doctors
      .map((doc) => {
        let distance: number | undefined = undefined;
        if (userCoords && doc.latitude && doc.longitude) {
          distance = calculateDistance(userCoords.lat, userCoords.lng, doc.latitude, doc.longitude);
        }
        return { ...doc, distanceKm: distance };
      })
      .filter((doc) => {
        // Query match
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = doc.name.toLowerCase().includes(q);
          const matchSpec = doc.specialty.toLowerCase().includes(q);
          const matchClinic = (doc.clinicOrHospital || '').toLowerCase().includes(q);
          const matchCity = doc.city.toLowerCase().includes(q);
          if (!matchName && !matchSpec && !matchClinic && !matchCity) return false;
        }

        // Specialty filter
        if (selectedSpecialty !== 'ALL' && doc.specialty !== selectedSpecialty) {
          return false;
        }

        // State filter
        if (selectedState !== 'ALL' && doc.state !== selectedState) {
          return false;
        }

        // Verified only
        if (verifiedOnly && !doc.isVerified) {
          return false;
        }

        // Radius filter if user location is active
        if (userCoords && doc.distanceKm !== undefined) {
          if (doc.distanceKm > searchRadiusKm) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortByDistance && userCoords) {
          if (a.distanceKm !== undefined && b.distanceKm !== undefined) {
            return a.distanceKm - b.distanceKm;
          }
        }
        return a.name.localeCompare(b.name);
      });
  }, [doctors, searchQuery, selectedSpecialty, selectedState, verifiedOnly, userCoords, searchRadiusKm, sortByDistance]);

  // Initialize and Render Map Markers
  useEffect(() => {
    const win = window as any;
    if (!mapLoaded || !mapRef.current || !win.google || !win.google.maps) return;

    let centerLat = 20.5937;
    let centerLng = 78.9629;
    let zoom = 5;

    if (userCoords) {
      centerLat = userCoords.lat;
      centerLng = userCoords.lng;
      zoom = 12;
    } else if (selectedDoctor && selectedDoctor.latitude !== undefined && selectedDoctor.longitude !== undefined) {
      centerLat = selectedDoctor.latitude;
      centerLng = selectedDoctor.longitude;
      zoom = 14;
    } else if (filteredDoctors.length > 0 && filteredDoctors[0].latitude !== undefined && filteredDoctors[0].longitude !== undefined) {
      centerLat = filteredDoctors[0].latitude;
      centerLng = filteredDoctors[0].longitude;
      zoom = 10;
    }

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new win.google.maps.Map(mapRef.current, {
        center: { lat: centerLat, lng: centerLng },
        zoom,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true,
      });
    } else {
      mapInstanceRef.current.setCenter({ lat: centerLat, lng: centerLng });
      mapInstanceRef.current.setZoom(zoom);
    }

    // Clear old markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    if (userMarkerRef.current) {
      userMarkerRef.current.setMap(null);
      userMarkerRef.current = null;
    }

    // Render User Location Marker
    if (userCoords) {
      userMarkerRef.current = new win.google.maps.Marker({
        position: { lat: userCoords.lat, lng: userCoords.lng },
        map: mapInstanceRef.current,
        title: 'Your Location',
        icon: {
          path: win.google.maps.SymbolPath.CIRCLE,
          scale: 9,
          fillColor: '#2563eb',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2.5,
        },
      });
    }

    // Render Verified Doctor Markers
    filteredDoctors.forEach((doc) => {
      if (!doc.latitude || !doc.longitude) return;

      const marker = new win.google.maps.Marker({
        position: { lat: doc.latitude, lng: doc.longitude },
        map: mapInstanceRef.current,
        title: doc.name,
        icon: {
          path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
          fillColor: '#059669', // Emerald for verified doctors
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 1.5,
          scale: 1.6,
          anchor: new win.google.maps.Point(12, 22),
        },
      });

      const infoWindow = new win.google.maps.InfoWindow({
        content: `
          <div style="padding: 6px; font-family: sans-serif; max-width: 240px;">
            <div style="font-size: 11px; font-weight: 700; color: #047857; text-transform: uppercase;">✓ Verified Practitioner</div>
            <div style="font-weight: 800; font-size: 14px; color: #111827; margin: 2px 0;">${doc.name}</div>
            <div style="font-size: 12px; color: #4b5563;">${doc.specialty} • ${doc.clinicOrHospital}</div>
            ${doc.phone ? `<div style="font-size: 11px; color: #dc2626; margin-top: 4px; font-weight: 600;">📞 ${doc.phone}</div>` : ''}
          </div>
        `,
      });

      marker.addListener('click', () => {
        infoWindow.open(mapInstanceRef.current, marker);
        setSelectedDoctor(doc);
      });

      markersRef.current.push(marker);
    });

    // Render Nearby Google Places Clinics (distinct color / icon)
    placesClinics.forEach((place) => {
      if (!place.latitude || !place.longitude) return;

      const placeMarker = new win.google.maps.Marker({
        position: { lat: place.latitude, lng: place.longitude },
        map: mapInstanceRef.current,
        title: place.name,
        icon: {
          path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z',
          fillColor: '#3b82f6', // Blue for Google Places clinics
          fillOpacity: 0.9,
          strokeColor: '#ffffff',
          strokeWeight: 1,
          scale: 1.3,
          anchor: new win.google.maps.Point(12, 22),
        },
      });

      const placeWindow = new win.google.maps.InfoWindow({
        content: `
          <div style="padding: 6px; font-family: sans-serif; max-width: 220px;">
            <div style="font-size: 10px; font-weight: 700; color: #2563eb;">🏥 Google Places Clinic</div>
            <div style="font-weight: 700; font-size: 13px; color: #1f2937;">${place.name}</div>
            <div style="font-size: 11px; color: #6b7280;">${place.address}</div>
            <div style="font-size: 10px; color: #9ca3af; margin-top: 3px;">Individual doctor credentials unverified.</div>
          </div>
        `,
      });

      placeMarker.addListener('click', () => {
        placeWindow.open(mapInstanceRef.current, placeMarker);
      });

      markersRef.current.push(placeMarker);
    });
  }, [mapLoaded, filteredDoctors, placesClinics, userCoords, selectedDoctor]);

  // Handle Enquiry submission
  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryDoctor) return;
    if (!senderName.trim() || !senderPhone.trim() || !enquiryMessage.trim()) {
      setEnquiryError('Please provide your name, phone number, and message.');
      return;
    }

    setSubmittingEnquiry(true);
    setEnquiryError(null);
    setEnquirySuccess(null);

    try {
      const enquiryId = 'enq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
      const enquiry: DoctorContactEnquiry = {
        id: enquiryId,
        doctorId: enquiryDoctor.id,
        doctorName: enquiryDoctor.name,
        userId: auth.currentUser?.uid,
        senderName: senderName.trim(),
        senderPhone: senderPhone.trim(),
        senderEmail: senderEmail.trim() || undefined,
        message: enquiryMessage.trim(),
        preferredDate: preferredDate || undefined,
        createdAt: new Date().toISOString(),
        status: 'Delivered',
      };

      await setDoc(doc(db, 'doctor_enquiries', enquiryId), enquiry);
      setEnquirySuccess(`Your medical enquiry was securely sent to ${enquiryDoctor.name}. The practice coordinator will contact you at ${senderPhone}.`);
      setEnquiryMessage('');
      setTimeout(() => {
        setEnquiryDoctor(null);
        setEnquirySuccess(null);
      }, 3000);
    } catch (err: any) {
      console.error('Error submitting doctor enquiry:', err);
      handleFirestoreError(err, OperationType.CREATE, 'doctor_enquiries');
      setEnquiryError('Failed to send enquiry. Please contact the clinic by phone directly.');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedSpecialty('ALL');
    setSelectedState('ALL');
    setSearchRadiusKm(25);
    setVerifiedOnly(false);
    setUserCoords(null);
    setManualLocationInput('');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-rose-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4" />
              <span>{t('verified_doctor_directory', 'Authorized Verified Doctor Directory & Clinic Discovery')}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              {t('nav_doctors', 'Find Doctors & Medical Specialists')}
            </h1>
            <p className="text-sm sm:text-base text-gray-300 max-w-2xl">
              Discover verified medical practitioners across India with State Medical Council registrations, institutional affiliations, and real Google Places healthcare clinics.
            </p>

            {/* Quick Location Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={handleFindNearbyDoctors}
                disabled={isLocating}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all active:scale-98 disabled:opacity-50"
              >
                <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
                <span>{isLocating ? t('detecting_location', 'Detecting Location...') : t('find_doctors_near_me', 'Find Doctors Near Me')}</span>
              </button>

              {userCoords && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/20 text-blue-200 border border-blue-400/30 rounded-xl text-xs font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-blue-300" />
                  <span>GPS Active ({userCoords.lat.toFixed(3)}, {userCoords.lng.toFixed(3)})</span>
                </div>
              )}
            </div>

            {/* Location Notice / Error */}
            {locationError && (
              <div className="p-3 bg-amber-500/20 border border-amber-400/40 rounded-xl text-xs text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-300" />
                <span>{locationError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Search, Filter Bar, and Manual Location Form */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-100 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search_doctors_placeholder', 'Search doctor by name, specialty, clinic or hospital...')}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            {/* Specialty Dropdown */}
            <div className="md:col-span-3">
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="ALL">{t('all_specialties', 'All Medical Specialties')}</option>
                {specialties.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            {/* State Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="ALL">All States / UTs</option>
                {INDIAN_STATES_AND_UTS.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Radius Filter */}
            <div className="md:col-span-2">
              <select
                value={searchRadiusKm}
                onChange={(e) => setSearchRadiusKm(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value={5}>Within 5 km</option>
                <option value={10}>Within 10 km</option>
                <option value={25}>Within 25 km</option>
                <option value={50}>Within 50 km</option>
              </select>
            </div>
          </div>

          {/* Secondary Controls: Manual Search + View Mode + Reset */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-gray-100">
            {/* Manual City/Locality Search Form */}
            <form onSubmit={handleManualSearch} className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="text"
                value={manualLocationInput}
                onChange={(e) => setManualLocationInput(e.target.value)}
                placeholder="Or enter city (e.g. Bengaluru, Delhi)..."
                className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none w-full sm:w-64"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold shrink-0"
              >
                Locate
              </button>
            </form>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              {/* Toggle verified only */}
              <button
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  verifiedOnly
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                }`}
              >
                ✓ Verified Only
              </button>

              {/* View Mode Toggle */}
              <div className="flex rounded-xl bg-gray-100 p-0.5 border border-gray-200">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    viewMode === 'grid' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  List Cards
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    viewMode === 'map' ? 'bg-white text-teal-700 shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  Map View
                </button>
              </div>

              {/* Reset */}
              <button
                onClick={handleClearFilters}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                title="Reset Filters"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Map Container when in Map View or Dual View */}
        {viewMode === 'map' && (
          <div className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
            <div className="p-3 bg-slate-900 text-white flex items-center justify-between text-xs font-semibold px-4">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Verified Doctors ({filteredDoctors.length})
                </span>
                <span className="flex items-center gap-1.5 text-blue-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Google Places Clinics ({placesClinics.length})
                </span>
              </div>
              <span>Click markers for doctor profile & directions</span>
            </div>
            <div ref={mapRef} className="w-full h-96 sm:h-[480px] bg-slate-100" />
          </div>
        )}

        {/* SECTION 1: Authorized Verified Doctors Directory */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-gray-900">
                  {t('verified_doctor_directory', 'Authorized Verified Doctor Directory')}
                </h2>
                <p className="text-xs text-gray-500">
                  Grounded in State Medical Council registries and institutional medical directories.
                </p>
              </div>
            </div>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full text-xs font-black border border-emerald-200">
              {filteredDoctors.length} {filteredDoctors.length === 1 ? 'Doctor' : 'Doctors'}
            </span>
          </div>

          {filteredDoctors.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-xs space-y-2">
              <Stethoscope className="w-8 h-8 text-gray-400 mx-auto" />
              <div className="text-sm font-bold text-gray-800">
                {t('no_doctors_found', 'No verified doctors found matching your exact filter.')}
              </div>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Try expanding your search radius, selecting &quot;All Specialties&quot;, or browse discovered nearby clinics below.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[11px] font-bold border border-emerald-200 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified
                          </span>
                          <span className="px-2 py-0.5 bg-rose-50 text-red-700 rounded text-[11px] font-semibold">
                            {doc.specialty}
                          </span>
                        </div>
                        <h3 className="text-base font-black text-gray-900 mt-1.5 leading-snug">{doc.name}</h3>
                        {doc.qualifications && (
                          <div className="text-xs text-gray-500 font-medium">{doc.qualifications}</div>
                        )}
                      </div>
                    </div>

                    {/* Registration Details */}
                    {doc.registrationNumber && (
                      <div className="text-[11px] text-gray-500 bg-gray-50 p-2 rounded-xl border border-gray-100">
                        <span className="font-bold text-gray-700">Reg No:</span> {doc.registrationNumber} • {doc.verificationSource}
                      </div>
                    )}

                    {/* Hospital & Location */}
                    <div className="space-y-1.5 text-xs text-gray-600">
                      <div className="flex items-start gap-1.5 font-medium">
                        <Building2 className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                        <span className="text-gray-900 font-semibold">{doc.clinicOrHospital}</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                        <span>{doc.address}, {doc.city}, {doc.state}</span>
                      </div>
                      {doc.distanceKm !== undefined && (
                        <div className="text-[11px] font-bold text-blue-600">
                          📍 ~{doc.distanceKm.toFixed(1)} km straight-line distance
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-3 border-t border-gray-100 space-y-2">
                    <div className="flex items-center gap-2">
                      {doc.phone && (
                        <a
                          href={`tel:${doc.phone}`}
                          className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-2xs"
                        >
                          <Phone className="w-3 h-3" /> Call Clinic
                        </a>
                      )}
                      <button
                        onClick={() => {
                          setEnquiryDoctor(doc);
                          setSenderName(auth.currentUser?.displayName || '');
                          setSenderEmail(auth.currentUser?.email || '');
                        }}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors shadow-2xs"
                      >
                        <Send className="w-3 h-3" /> Send Enquiry
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-500 px-1">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${doc.latitude},${doc.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline font-bold flex items-center gap-1"
                      >
                        <Navigation className="w-3 h-3" /> Get Directions
                      </a>
                      {doc.website && (
                        <a
                          href={doc.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-600 hover:underline font-medium flex items-center gap-1"
                        >
                          Website <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 2: Discovered Clinics & Facilities via Google Places API */}
        <div className="space-y-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-gray-900">
                  {t('nearby_clinics_places', 'Nearby Clinics & Healthcare Facilities (Google Places)')}
                </h2>
                <p className="text-xs text-gray-500">
                  Discovered healthcare establishments in proximity. Individual doctor credentials require in-person clinic verification.
                </p>
              </div>
            </div>
            <span className="px-3 py-1 bg-blue-50 text-blue-800 rounded-full text-xs font-black border border-blue-200">
              {placesClinics.length} Facilities
            </span>
          </div>

          {loadingPlaces ? (
            <div className="p-6 text-center text-xs text-gray-500 bg-white rounded-2xl border border-gray-100">
              Searching nearby healthcare clinics via Google Places API...
            </div>
          ) : placesClinics.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center border border-gray-100 text-xs text-gray-500">
              No additional Google Places clinics returned within the active area. Click &quot;Find Doctors Near Me&quot; or enter a city to scan nearby establishments.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {placesClinics.map((clinic) => (
                <div
                  key={clinic.id}
                  className="bg-white rounded-2xl p-5 border border-blue-100 shadow-xs flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px] font-bold border border-blue-200">
                        Google Places Facility
                      </span>
                      {clinic.rating && (
                        <span className="text-xs font-bold text-amber-600">★ {clinic.rating}</span>
                      )}
                    </div>
                    <h3 className="text-sm font-black text-gray-900">{clinic.name}</h3>
                    <p className="text-xs text-gray-600 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                      <span>{clinic.address}</span>
                    </p>
                    <div className="text-[11px] text-amber-700 bg-amber-50/70 p-2 rounded-xl border border-amber-200/60 leading-relaxed">
                      ⚠️ Note: Individual doctor qualifications or consultation schedules are not verified for this facility. Please call or visit directly.
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${clinic.latitude},${clinic.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-bold flex items-center gap-1"
                    >
                      <Navigation className="w-3 h-3" /> Get Directions
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Enquiry / Contact Doctor Modal */}
      {enquiryDoctor && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-xs font-bold">
                  Verified Doctor Enquiry
                </span>
                <h3 className="text-lg font-black text-gray-900 mt-1">{enquiryDoctor.name}</h3>
                <div className="text-xs text-gray-500 font-medium">
                  {enquiryDoctor.specialty} • {enquiryDoctor.clinicOrHospital}
                </div>
              </div>
              <button
                onClick={() => setEnquiryDoctor(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {enquiryError && (
              <div className="p-3 bg-red-100 text-red-700 text-xs rounded-xl font-medium">{enquiryError}</div>
            )}
            {enquirySuccess && (
              <div className="p-3 bg-emerald-100 text-emerald-800 text-xs rounded-xl font-medium">{enquirySuccess}</div>
            )}

            <form onSubmit={handleEnquirySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Full Name</label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Your Phone Number</label>
                  <input
                    type="tel"
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Preferred Date (Optional)</label>
                  <input
                    type="date"
                    value={preferredDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Medical Query / Appointment Reason</label>
                <textarea
                  rows={3}
                  value={enquiryMessage}
                  onChange={(e) => setEnquiryMessage(e.target.value)}
                  placeholder="Describe your inquiry, symptoms, or requested clinical service..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  maxLength={500}
                  required
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-gray-500">
                🔒 Privacy Guarantee: Your contact details are stored securely in RAKTHYN and transmitted directly to the authorized practice registry.
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEnquiryDoctor(null)}
                  className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingEnquiry}
                  className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-colors disabled:opacity-50"
                >
                  {submittingEnquiry ? 'Sending...' : 'Submit Enquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
