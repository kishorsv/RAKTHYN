import React, { useState, useEffect } from 'react';
import {
  Heart,
  Droplet,
  MapPin,
  Phone,
  User,
  Calendar,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Navigation,
  Info,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { BloodGroup, ALL_BLOOD_GROUPS, DonorProfile } from '../types';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BloodGroupBadge } from '../components/BloodGroupBadge';

interface RegisterDonorPageProps {
  onNavigate: (page: string) => void;
}

export const RegisterDonorPage: React.FC<RegisterDonorPageProps> = ({ onNavigate }) => {
  const { user, donorProfile, refreshDonorProfile } = useAuth();

  const [fullName, setFullName] = useState(donorProfile?.fullName || user?.displayName || '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(donorProfile?.bloodGroup || 'O+');
  const [age, setAge] = useState<number>(donorProfile?.age || 25);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>(donorProfile?.gender || 'Male');
  const [phone, setPhone] = useState(donorProfile?.phone || '');
  const [city, setCity] = useState(donorProfile?.city || '');
  const [state, setState] = useState(donorProfile?.state || 'Delhi');
  const [pincode, setPincode] = useState(donorProfile?.pincode || '');
  const [latitude, setLatitude] = useState<number | undefined>(donorProfile?.latitude);
  const [longitude, setLongitude] = useState<number | undefined>(donorProfile?.longitude);
  const [isAvailable, setIsAvailable] = useState<boolean>(donorProfile?.isAvailable ?? true);
  const [lastDonationDate, setLastDonationDate] = useState(donorProfile?.lastDonationDate || '');
  const [donationCount, setDonationCount] = useState<number>(donorProfile?.donationCount || 0);

  // Eligibility Checklist confirmation
  const [eligibleAge, setEligibleAge] = useState(true);
  const [eligibleWeight, setEligibleWeight] = useState(true);
  const [noRecentTattoo, setNoRecentTattoo] = useState(true);
  const [consentAgreement, setConsentAgreement] = useState(true);

  const [geoLoading, setGeoLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (donorProfile) {
      setFullName(donorProfile.fullName);
      setBloodGroup(donorProfile.bloodGroup);
      if (donorProfile.age) setAge(donorProfile.age);
      if (donorProfile.gender) setGender(donorProfile.gender);
      setPhone(donorProfile.phone);
      setCity(donorProfile.city);
      setState(donorProfile.state);
      if (donorProfile.pincode) setPincode(donorProfile.pincode);
      setLatitude(donorProfile.latitude);
      setLongitude(donorProfile.longitude);
      setIsAvailable(donorProfile.isAvailable);
      if (donorProfile.lastDonationDate) setLastDonationDate(donorProfile.lastDonationDate);
      if (donorProfile.donationCount !== undefined) setDonationCount(donorProfile.donationCount);
    }
  }, [donorProfile]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setError('Browser geolocation is not available.');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setGeoLoading(false);
      },
      (err) => {
        setError(`Could not detect GPS location: ${err.message}`);
        setGeoLoading(false);
      },
      { timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate('login');
      return;
    }

    if (!fullName.trim() || !phone.trim() || !city.trim() || !state.trim()) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    if (phone.trim().length < 10) {
      setError('Please provide a valid 10-digit phone number.');
      return;
    }

    if (age < 18 || age > 65) {
      setError('Voluntary donors must be between 18 and 65 years of age.');
      return;
    }

    if (!eligibleAge || !eligibleWeight || !noRecentTattoo || !consentAgreement) {
      setError('Please verify and confirm all health eligibility statements.');
      return;
    }

    setLoading(true);
    setError(null);

    const donorData: DonorProfile = {
      id: user.uid,
      userId: user.uid,
      fullName: fullName.trim(),
      bloodGroup,
      age: Number(age),
      gender,
      phone: phone.trim(),
      email: user.email || '',
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim() || undefined,
      latitude: latitude !== undefined ? Number(latitude) : undefined,
      longitude: longitude !== undefined ? Number(longitude) : undefined,
      isAvailable,
      lastDonationDate: lastDonationDate || undefined,
      donationCount: Number(donationCount) || 0,
      isVerified: donorProfile?.isVerified || false,
      createdAt: donorProfile?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'donors', user.uid), donorData);

      // Update role in users profile
      await updateDoc(doc(db, 'users', user.uid), {
        role: 'donor',
        updatedAt: new Date().toISOString(),
      }).catch(() => {});

      // Record audit log
      try {
        const logId = `log_${Date.now()}`;
        await setDoc(doc(db, 'audit_logs', logId), {
          id: logId,
          actorId: user.uid,
          actorEmail: user.email || '',
          action: donorProfile ? 'DONOR_PROFILE_UPDATED' : 'DONOR_PROFILE_REGISTERED',
          targetType: 'donor',
          targetId: user.uid,
          details: `Donor profile saved for ${fullName} (${bloodGroup}) in ${city}`,
          timestamp: new Date().toISOString(),
        });
      } catch (logErr) {
        console.warn('Audit write skipped:', logErr);
      }

      await refreshDonorProfile();
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onNavigate('dashboard');
      }, 1500);
    } catch (err) {
      console.error('Error saving donor profile:', err);
      try {
        handleFirestoreError(err, OperationType.WRITE, `donors/${user.uid}`);
      } catch (structuredErr) {
        setError(structuredErr instanceof Error ? structuredErr.message : 'Database write error');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <Droplet className="w-8 h-8 fill-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">
          Sign In to Register as a Voluntary Donor
        </h2>
        <p className="text-sm text-gray-600 max-w-md mx-auto">
          To maintain an authentic network and protect contact integrity, donors must authenticate their email or Google account before listing their availability.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <button
            onClick={() => onNavigate('login')}
            className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-xs transition-colors text-sm"
          >
            Sign In with Email / Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Title */}
      <div className="bg-gradient-to-r from-red-600 to-rose-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
          <Heart className="w-3.5 h-3.5" />
          <span>Voluntary Life Donor Portal</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">
          {donorProfile ? 'Manage Your Donor Profile & Availability' : 'Register as a Voluntary Blood Donor'}
        </h1>
        <p className="text-xs sm:text-sm text-rose-100 leading-relaxed">
          Join thousands of altruistic heroes across India. Control your availability toggle anytime if you are traveling, unwell, or recently donated.
        </p>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center gap-3 text-sm font-semibold">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Profile saved successfully! Redirecting to your dashboard...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
        {/* Availability Switch */}
        <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="space-y-0.5">
            <h4 className="text-sm font-bold text-gray-900">
              Live Donation Availability
            </h4>
            <p className="text-xs text-gray-500">
              Toggle off whenever you are temporarily unable to donate (travel, medication, recovery).
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
          </label>
        </div>

        {/* Section 1: Basic Information */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 pb-1 border-b border-gray-100">
            Personal Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Vikramaditya Singh"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Blood Group *
              </label>
              <div className="relative">
                <Droplet className="w-4 h-4 text-red-500 absolute left-3 top-3" />
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-red-700 bg-white"
                >
                  {ALL_BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Age (Years, 18 - 65) *
              </label>
              <input
                type="number"
                min={18}
                max={65}
                required
                value={age}
                onChange={(e) => setAge(parseInt(e.target.value, 10) || 18)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Gender *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Contact & Location */}
        <div className="space-y-4 pt-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 pb-1 border-b border-gray-100">
            Contact & Geographic Proximity
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Phone Number (Protected from scrapers) *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
              <p className="text-[11px] text-gray-400 mt-1">
                Masked as +91 98****3210 in search. Only shared when you accept a contact request.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                City of Residence *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. New Delhi"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                State / Union Territory *
              </label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="e.g. Delhi / Maharashtra / Karnataka"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Pincode
              </label>
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="e.g. 110029"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>
          </div>

          {/* GPS Proximity Detection */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-red-600" />
                <span className="text-xs font-bold text-gray-800">
                  Approximate Proximity Coordinates
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {latitude && longitude
                  ? `Stored: ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E (Enables nearest donor distance search)`
                  : 'Allows patients in nearby hospitals to calculate distance to you.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={geoLoading}
              className="bg-white border border-gray-300 hover:border-red-400 text-gray-700 hover:text-red-600 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors shrink-0"
            >
              {geoLoading ? 'Detecting...' : latitude ? 'Update GPS' : 'Auto-Detect GPS'}
            </button>
          </div>
        </div>

        {/* Section 3: History */}
        <div className="space-y-4 pt-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 pb-1 border-b border-gray-100">
            Donation History
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Date of Last Donation (If any)
              </label>
              <input
                type="date"
                value={lastDonationDate}
                onChange={(e) => setLastDonationDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Lifetime Donations Count
              </label>
              <input
                type="number"
                min={0}
                value={donationCount}
                onChange={(e) => setDonationCount(parseInt(e.target.value, 10) || 0)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Medical Eligibility Checklist */}
        <div className="space-y-3 pt-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 pb-1 border-b border-gray-100">
            Medical & Legal Declarations
          </h3>

          <div className="space-y-2.5 text-xs text-gray-700">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={eligibleAge}
                onChange={(e) => setEligibleAge(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-red-600 rounded border-gray-300"
              />
              <span>I am in good general health, between 18 and 65 years old, with body weight of at least 45 kg.</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={noRecentTattoo}
                onChange={(e) => setNoRecentTattoo(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-red-600 rounded border-gray-300"
              />
              <span>I have NOT had a tattoo, acupuncture, or major dental/surgical procedure in the past 6 months.</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAgreement}
                onChange={(e) => setConsentAgreement(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-red-600 rounded border-gray-300"
              />
              <span>I am a voluntary donor acting without commercial compensation, in accordance with the National Blood Policy of India.</span>
            </label>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition-all text-xs"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{loading ? 'Saving Profile...' : donorProfile ? 'Update Donor Profile' : 'Complete Registration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
