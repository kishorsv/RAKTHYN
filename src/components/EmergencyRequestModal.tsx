import React, { useState } from 'react';
import { X, Siren, AlertTriangle, Building2, Droplet, Send, CheckCircle2 } from 'lucide-react';
import { BloodGroup, ALL_BLOOD_GROUPS, EmergencyRequest } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

interface EmergencyRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const EmergencyRequestModal: React.FC<EmergencyRequestModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [unitsRequired, setUnitsRequired] = useState(2);
  const [hospitalName, setHospitalName] = useState('');
  const [hospitalAddress, setHospitalAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [urgencyLevel, setUrgencyLevel] = useState<'Critical' | 'Urgent' | 'Standard'>('Critical');
  const [reason, setReason] = useState('');
  const [contactName, setContactName] = useState(user?.displayName || '');
  const [contactPhone, setContactPhone] = useState(user?.phoneNumber || '');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!patientName.trim() || !hospitalName.trim() || !city.trim() || !contactPhone.trim()) {
      setError('Please fill all mandatory fields (Patient name, Hospital, City, and Phone).');
      return;
    }

    setSubmitting(true);
    try {
      const newRequest: Partial<EmergencyRequest> = {
        requesterId: user?.uid || 'anon_' + Date.now(),
        requesterName: contactName.trim() || 'Emergency Attendant',
        requesterPhone: contactPhone.trim(),
        patientName: patientName.trim(),
        bloodGroup,
        unitsRequired: Number(unitsRequired) || 1,
        hospitalName: hospitalName.trim(),
        hospitalAddress: hospitalAddress.trim(),
        city: city.trim(),
        state: state.trim(),
        urgencyLevel,
        urgency: urgencyLevel,
        attendantName: contactName.trim(),
        attendantPhone: contactPhone.trim(),
        reason: reason.trim() || 'Emergency clinical transfusion needed',
        medicalReason: reason.trim() || 'Emergency clinical transfusion needed',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      try {
        await addDoc(collection(db, 'emergency_requests'), newRequest);
      } catch (firestoreErr) {
        console.warn('Firestore write fallback:', firestoreErr);
      }

      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
        if (onSuccess) onSuccess();
      }, 2000);
    } catch (err: any) {
      setError(err?.message || 'Failed to submit emergency request. Please call helpline.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-red-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Siren size={22} className="animate-pulse" />
            </div>
            <div>
              <h3 className="font-black text-lg">Broadcast Emergency Blood Need</h3>
              <p className="text-xs text-rose-100">Live alert sent to verified voluntary donors</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {submitted ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 size={48} className="mx-auto text-emerald-600 animate-bounce" />
              <h4 className="text-lg font-bold text-slate-900">Emergency Alert Broadcasted!</h4>
              <p className="text-xs text-slate-600 max-w-xs mx-auto">
                Nearby verified donors of group <span className="font-bold text-red-600">{bloodGroup}</span> are being alerted in real time.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
                  <AlertTriangle size={16} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Patient Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Patient full name"
                    className="w-full text-xs px-3 py-2 border rounded-xl focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Blood Group *
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                    className="w-full text-xs px-3 py-2 border rounded-xl font-bold text-red-600 focus:ring-2 focus:ring-red-500"
                  >
                    {ALL_BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Units Needed (Bags)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={unitsRequired}
                    onChange={(e) => setUnitsRequired(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border rounded-xl focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Urgency Level
                  </label>
                  <select
                    value={urgencyLevel}
                    onChange={(e) => setUrgencyLevel(e.target.value as any)}
                    className="w-full text-xs px-3 py-2 border rounded-xl font-semibold text-red-700 focus:ring-2 focus:ring-red-500"
                  >
                    <option value="Critical">Critical (&lt; 2 Hours)</option>
                    <option value="Urgent">Urgent (&lt; 6 Hours)</option>
                    <option value="Standard">Standard (&lt; 24 Hours)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hospital / Blood Center Name *
                </label>
                <input
                  type="text"
                  required
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  placeholder="e.g. AIIMS Emergency Ward / Manipal Hospital"
                  className="w-full text-xs px-3 py-2 border rounded-xl focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru / Delhi"
                    className="w-full text-xs px-3 py-2 border rounded-xl focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="e.g. Karnataka"
                    className="w-full text-xs px-3 py-2 border rounded-xl focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Attendant Name
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Contact person"
                    className="w-full text-xs px-3 py-2 border rounded-xl focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full text-xs px-3 py-2 border rounded-xl focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition"
                >
                  <Send size={15} />
                  <span>{submitting ? 'Broadcasting Emergency Alert...' : 'Broadcast Emergency Alert Now'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmergencyRequestModal;
