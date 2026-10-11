import React, { useState } from 'react';
import { 
  Heart, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft, 
  Droplet,
  User,
  MapPin,
  Phone,
  Mail,
  Calendar
} from 'lucide-react';
import { Donor, BloodGroup, PageView } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../config/firebase';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';

interface RegisterDonorProps {
  onNavigate: (page: PageView) => void;
  onDonorRegistered: (donor: Donor) => void;
}

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Bombay (hh)'];

export const RegisterDonor: React.FC<RegisterDonorProps> = ({
  onNavigate,
  onDonorRegistered
}) => {
  const { user, updateDonorProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    bloodGroup: 'O+' as BloodGroup,
    age: '25',
    gender: 'male' as Donor['gender'],
    weight: '62',
    phone: user?.phoneNumber || '+91 ',
    email: user?.email || '',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: 'Bengaluru',
    pincode: '560001',
    lastDonationDate: '',
    emergencyDonor: true,
    medicallyFit: false,
    consent: false
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const ageNum = parseInt(formData.age);
    const weightNum = parseFloat(formData.weight);

    if (ageNum < 18 || ageNum > 65) {
      setError("In India, eligible blood donors must be between 18 and 65 years old.");
      return;
    }

    if (weightNum < 45) {
      setError("Donors must weigh at least 45 kg to safely donate whole blood.");
      return;
    }

    if (!formData.medicallyFit || !formData.consent) {
      setError("Please confirm medical fitness and voluntary consent declarations.");
      return;
    }

    setIsSubmitting(true);

    const newDonor: Donor = {
      id: 'donor_' + Date.now(),
      userId: user?.uid,
      name: formData.name,
      bloodGroup: formData.bloodGroup,
      age: ageNum,
      gender: formData.gender,
      weight: weightNum,
      city: formData.city,
      district: formData.district,
      state: formData.state,
      pincode: formData.pincode,
      phone: formData.phone,
      email: formData.email,
      lastDonationDate: formData.lastDonationDate || undefined,
      totalDonations: 1,
      isAvailable: true,
      isVerified: true,
      emergencyDonor: formData.emergencyDonor,
      badge: 'Bronze',
      registeredAt: new Date().toISOString()
    };

    try {
      // Try writing to Firestore
      if (db) {
        await addDoc(collection(db, 'donors'), newDonor);
      }
    } catch (err) {
      console.warn("Could not write to live Firestore, registered locally", err);
    }

    updateDonorProfile(newDonor);
    onDonorRegistered(newDonor);
    setIsSubmitting(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="py-16 px-4 max-w-xl mx-auto text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
          <CheckCircle2 size={36} />
        </div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
          Thank You, Lifesaver!
        </h2>
        <p className="text-sm text-slate-600 mb-8 leading-relaxed">
          Your voluntary blood donor profile is now active on RaktSeva. Patients and hospitals in your district can now reach you in times of urgent need.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs"
          >
            Go to My Dashboard
          </button>
          <button
            onClick={() => onNavigate('find-donors')}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
          >
            View Donor Directory
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
      
      <button
        onClick={() => onNavigate('find-donors')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-red-600 mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Donor Directory
      </button>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-rose-100 shadow-card">
        
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-rose-100">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shadow-xs">
            <Heart size={24} className="fill-current" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Register as a Voluntary Blood Donor
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Be a verified lifesaver in your city. Safe, voluntary, and free.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Blood Group Selection */}
          <div>
            <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2.5">
              Blood Group *
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  type="button"
                  key={bg}
                  onClick={() => setFormData({ ...formData, bloodGroup: bg })}
                  className={`py-3 rounded-2xl font-black text-sm transition-all border ${
                    formData.bloodGroup === bg
                      ? 'bg-red-600 text-white border-red-600 shadow-md shadow-red-600/30 scale-105'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-red-300'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          {/* Personal Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Ramesh Kumar"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone (WhatsApp) *</label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="ramesh@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium outline-hidden"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Age (18-65) *</label>
                <input
                  type="number"
                  min="18"
                  max="65"
                  required
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Gender *</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value as Donor['gender'] })}
                  className="w-full px-2 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium outline-hidden"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Weight (kg) *</label>
                <input
                  type="number"
                  min="45"
                  required
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">City / Locality *</label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="e.g. Mysuru"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">State *</label>
              <input
                type="text"
                required
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                placeholder="e.g. Karnataka"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Pincode *</label>
              <input
                type="text"
                required
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                placeholder="560001"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-medium outline-hidden"
              />
            </div>
          </div>

          {/* Emergency availability toggle */}
          <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Emergency Standby Donor</p>
              <p className="text-[11px] text-slate-500">
                Receive instant priority alerts if an acute emergency happens in your city
              </p>
            </div>
            <input
              type="checkbox"
              checked={formData.emergencyDonor}
              onChange={(e) => setFormData({ ...formData, emergencyDonor: e.target.checked })}
              className="w-5 h-5 text-red-600 rounded-md border-slate-300 focus:ring-red-500"
            />
          </div>

          {/* Declarations */}
          <div className="space-y-3 pt-2">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600">
              <input
                type="checkbox"
                required
                checked={formData.medicallyFit}
                onChange={(e) => setFormData({ ...formData, medicallyFit: e.target.checked })}
                className="mt-0.5 w-4 h-4 text-red-600 rounded-sm border-slate-300 focus:ring-red-500"
              />
              <span>
                I confirm that I do not suffer from cardiac ailments, active hepatitis, HIV, or chronic bleeding disorders, and have not donated blood in the last 90 days.
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600">
              <input
                type="checkbox"
                required
                checked={formData.consent}
                onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                className="mt-0.5 w-4 h-4 text-red-600 rounded-sm border-slate-300 focus:ring-red-500"
              />
              <span>
                I consent to be contacted voluntarily by verified patients and hospitals on RaktSeva without any commercial compensation.
              </span>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm shadow-md shadow-red-600/30 hover:shadow-lg transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Registering Donor Profile...' : 'Complete Registration & Save Lives'}
          </button>

        </form>

      </div>
    </div>
  );
};
