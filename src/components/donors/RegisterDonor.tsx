import React, { useState } from 'react';
import {
  Heart,
  Droplet,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  User,
  Phone,
  MapPin,
  Calendar,
  ArrowRight,
  Info,
} from 'lucide-react';
import { BloodGroup, ALL_BLOOD_GROUPS, Donor } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { BloodGroupBadge } from '../BloodGroupBadge';

interface RegisterDonorProps {
  onNavigate: (page: any, params?: any) => void;
  onDonorRegistered?: (donor: Donor) => void;
}

export const RegisterDonor: React.FC<RegisterDonorProps> = ({
  onNavigate,
  onDonorRegistered,
}) => {
  const { user, updateDonorProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [age, setAge] = useState<number>(25);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [weight, setWeight] = useState<number>(65);
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Delhi');
  const [pincode, setPincode] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (age < 18 || age > 65) {
      setError('Donor age must be between 18 and 65 years.');
      return;
    }
    if (weight < 45) {
      setError('Minimum donor weight requirement is 45 kg.');
      return;
    }
    if (!phone || phone.trim().length < 10) {
      setError('Please provide a valid 10-digit mobile number.');
      return;
    }
    if (!city.trim()) {
      setError('Please provide your city of residence.');
      return;
    }
    if (!agreedToTerms) {
      setError('Please confirm that you meet the voluntary donation criteria.');
      return;
    }

    setLoading(true);

    const newDonor: Donor = {
      id: `donor_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: user?.uid || `anon_${Date.now()}`,
      name: fullName.trim(),
      fullName: fullName.trim(),
      bloodGroup,
      age,
      gender,
      weight,
      phone: phone.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      isAvailable,
      isVerified: false,
      totalDonations: 0,
      donationCount: 0,
      lastDonationDate: lastDonationDate || undefined,
      registeredAt: new Date().toISOString(),
    };

    try {
      // Save to Firestore
      try {
        await addDoc(collection(db, 'donors'), {
          ...newDonor,
          createdAt: new Date().toISOString(),
        });
      } catch (dbErr) {
        console.warn('Saving offline in local state:', dbErr);
      }

      // Update auth profile
      updateDonorProfile(newDonor);

      setSuccess(true);
      setTimeout(() => {
        if (onDonorRegistered) {
          onDonorRegistered(newDonor);
        } else {
          onNavigate('find-donors');
        }
      }, 1200);
    } catch (err: any) {
      setError(err?.message || 'Failed to complete registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="p-1.5 rounded-lg bg-red-50 text-red-600 border border-red-100">
            <Heart className="w-4 h-4 fill-current" />
          </span>
          <h1 className="text-[22px] sm:text-[24px] font-semibold text-slate-900 tracking-tight">
            Register as a Voluntary Donor
          </h1>
        </div>
        <p className="text-[12.5px] sm:text-[13px] text-slate-500 max-w-xl">
          Join India's voluntary lifesaver network. Your contact details remain confidential and are only shared with verified patients upon your consent.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <h4 className="text-[13px] font-semibold">Registration Successful!</h4>
            <p className="text-[12px] text-emerald-700">
              Welcome to RAKTHYN. Redirecting to your dashboard...
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[12.5px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Full Legal Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          {/* Blood Group */}
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Blood Group
            </label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] font-medium text-slate-800 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            >
              {ALL_BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          {/* Mobile Phone */}
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Contact Phone (Confidential)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          {/* Age */}
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Age (Years)
            </label>
            <input
              type="number"
              min={18}
              max={65}
              required
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            />
          </div>

          {/* Gender */}
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as any)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] text-slate-800 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Weight */}
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Body Weight (kg)
            </label>
            <input
              type="number"
              min={45}
              max={160}
              required
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            />
          </div>

          {/* Last Donation Date */}
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Last Donation Date (if any)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="date"
                value={lastDonationDate}
                onChange={(e) => setLastDonationDate(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          {/* City */}
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              City
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. New Delhi"
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>

          {/* State */}
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              State / Union Territory
            </label>
            <input
              type="text"
              required
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="e.g. Delhi, Karnataka, Maharashtra"
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            />
          </div>
        </div>

        {/* Availability Toggle */}
        <div className="pt-2">
          <label className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200/80 cursor-pointer">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-red-600 focus:ring-red-500 border-slate-300"
            />
            <div>
              <span className="text-[12.5px] font-medium text-slate-900 block">
                Active for Emergency Donation Calls
              </span>
              <span className="text-[11.5px] text-slate-500">
                You can toggle this off anytime in your dashboard if you are temporarily unavailable.
              </span>
            </div>
          </label>
        </div>

        {/* Criteria Agreement */}
        <div>
          <label className="flex items-start gap-3 p-3 rounded-lg bg-red-50/50 border border-red-100 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-red-600 focus:ring-red-500 border-red-300"
            />
            <div className="text-[11.5px] text-slate-600">
              I certify that I am in good general health, free of transmissible infections, and agree to serve as an unpaid voluntary donor in accordance with National Blood Transfusion Council (NBTC) norms.
            </div>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="h-9 px-4 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-[12.5px] font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="h-9 px-5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-[12.5px] font-medium shadow-xs transition-colors flex items-center gap-1.5"
          >
            {loading ? 'Registering...' : 'Complete Donor Registration'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
