import React, { useState } from 'react';
import { 
  Siren, 
  Plus, 
  MapPin, 
  Phone, 
  Share2, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Building2,
  X,
  Droplet
} from 'lucide-react';
import { EmergencyRequest, BloodGroup } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../config/firebase';
import { collection, addDoc } from 'firebase/firestore';

interface EmergencyFeedProps {
  requests: EmergencyRequest[];
  onAddRequest: (req: EmergencyRequest) => void;
}

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Bombay (hh)'];

export const EmergencyFeed: React.FC<EmergencyFeedProps> = ({ requests, onAddRequest }) => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    patientName: '',
    bloodGroup: 'O+' as BloodGroup,
    unitsRequired: '2',
    hospitalName: '',
    hospitalAddress: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    urgency: 'Immediate' as EmergencyRequest['urgency'],
    attendantName: user?.displayName || '',
    attendantPhone: user?.phoneNumber || '+91 ',
    medicalReason: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const newReq: EmergencyRequest = {
      id: 'req_' + Date.now(),
      patientName: formData.patientName,
      bloodGroup: formData.bloodGroup,
      unitsRequired: parseInt(formData.unitsRequired) || 1,
      hospitalName: formData.hospitalName,
      hospitalAddress: formData.hospitalAddress,
      city: formData.city,
      state: formData.state,
      urgency: formData.urgency,
      attendantName: formData.attendantName,
      attendantPhone: formData.attendantPhone,
      medicalReason: formData.medicalReason,
      status: 'Urgent',
      createdAt: new Date().toISOString(),
      donorResponses: 0,
      createdBy: user?.uid
    };

    try {
      if (db) {
        await addDoc(collection(db, 'emergency_requests'), newReq);
      }
    } catch (err) {
      console.warn("Could not write to live Firestore, stored locally", err);
    }

    onAddRequest(newReq);
    setSubmitting(false);
    setModalOpen(false);
    setFormData({
      patientName: '',
      bloodGroup: 'O+',
      unitsRequired: '2',
      hospitalName: '',
      hospitalAddress: '',
      city: 'Bengaluru',
      state: 'Karnataka',
      urgency: 'Immediate',
      attendantName: user?.displayName || '',
      attendantPhone: user?.phoneNumber || '+91 ',
      medicalReason: ''
    });
  };

  const handleShareWhatsApp = (req: EmergencyRequest) => {
    const message = `🚨 *URGENT BLOOD REQUIRED — RaktSeva* 🚨\n\nPatient: ${req.patientName}\nBlood Group: *${req.bloodGroup}* (${req.unitsRequired} Units)\nUrgency: *${req.urgency}*\nHospital: ${req.hospitalName}, ${req.city}\nAttendant: ${req.attendantName} (${req.attendantPhone})\n\nPlease help or share with voluntary donors: https://raktkhoj-blood-donor.ai.studio`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-rose-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-black uppercase tracking-wider mb-2 animate-pulse">
            <Siren size={14} />
            Live Lifesaving Emergency Broadcasts
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Urgent Blood Requirements Feed
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Real-time emergency requests for patients undergoing trauma surgery, acute hemorrhage, cancer treatments, and organ transplants.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-black text-sm shadow-lg shadow-red-600/30 hover:shadow-xl hover:-translate-y-0.5 transition-all shrink-0 active:scale-95"
        >
          <Plus size={18} />
          <span>Broadcast Emergency Request</span>
        </button>
      </div>

      {/* Emergency Hotline Alert Box */}
      <div className="mb-8 p-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <Phone size={16} />
          </div>
          <div>
            <span className="font-extrabold uppercase tracking-wide">National Trauma & Blood Hotline: </span>
            <span>Dial 104 or 1910 immediately for direct government blood bank coordination.</span>
          </div>
        </div>
      </div>

      {/* Requests Feed */}
      <div className="space-y-4">
        {requests.map((req) => (
          <div
            key={req.id}
            className="bg-white rounded-3xl p-6 border-2 border-red-100/80 hover:border-red-400 shadow-card hover:shadow-xl transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6 group"
          >
            <div className="flex items-start gap-4">
              {/* Big Blood Badge with flashing dot */}
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 to-crimson-800 text-white font-black text-2xl flex items-center justify-center shadow-md shadow-red-600/40">
                  {req.bloodGroup}
                </div>
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-500 border-2 border-white animate-ping"></span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-700">
                    {req.urgency}
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    Required: <span className="text-red-600 font-extrabold">{req.unitsRequired} Units</span>
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock size={12} />
                    Active Broadcast
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-red-600 transition-colors">
                  {req.patientName}
                </h3>

                <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-1 font-medium">
                  <Building2 size={13} className="text-slate-400 shrink-0" />
                  <span>{req.hospitalName}, {req.city}, {req.state}</span>
                </p>

                {req.medicalReason && (
                  <p className="text-xs text-slate-500 mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 inline-block">
                    <strong className="text-slate-700">Reason: </strong> {req.medicalReason}
                  </p>
                )}
              </div>
            </div>

            {/* Attendant & Direct Actions */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
              <div className="text-left sm:text-right">
                <span className="block text-[11px] text-slate-400 uppercase font-semibold">Attendant</span>
                <span className="text-xs font-bold text-slate-800">{req.attendantName}</span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <a
                  href={`tel:${req.attendantPhone}`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-600/30 transition-all active:scale-95"
                >
                  <Phone size={14} />
                  <span>Call Attendant</span>
                </a>

                <button
                  onClick={() => handleShareWhatsApp(req)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all active:scale-95"
                  title="Share on WhatsApp to voluntary donors"
                >
                  <Share2 size={14} />
                  <span>Share</span>
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* Broadcast Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-rose-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                  <Siren size={18} />
                </div>
                <h3 className="text-lg font-black text-slate-900">Broadcast Blood Emergency</h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-full text-slate-400 hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleBroadcast} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Blood Group Needed *</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {BLOOD_GROUPS.map((bg) => (
                    <button
                      type="button"
                      key={bg}
                      onClick={() => setFormData({ ...formData, bloodGroup: bg })}
                      className={`py-2 rounded-xl font-black text-xs transition ${
                        formData.bloodGroup === bg
                          ? 'bg-red-600 text-white shadow-xs'
                          : 'bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Units Required *</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={formData.unitsRequired}
                    onChange={(e) => setFormData({ ...formData, unitsRequired: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Urgency Level *</label>
                  <select
                    value={formData.urgency}
                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value as EmergencyRequest['urgency'] })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold outline-hidden"
                  >
                    <option value="Immediate">Immediate (Within 1 hr)</option>
                    <option value="Within 2 Hours">Within 2 Hours</option>
                    <option value="Within 6 Hours">Within 6 Hours</option>
                    <option value="Today">Today</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Patient Name (and Age) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Kumar (Age 34)"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hospital Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NIMHANS Trauma Ward / Apollo Hospital"
                  value={formData.hospitalName}
                  onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bengaluru"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Karnataka"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Attendant Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Suresh (Brother)"
                    value={formData.attendantName}
                    onChange={(e) => setFormData({ ...formData, attendantName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Attendant Phone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.attendantPhone}
                    onChange={(e) => setFormData({ ...formData, attendantPhone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Medical Reason / Note</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Urgent cardiac bypass transfusion, ICU bed 12"
                  value={formData.medicalReason}
                  onChange={(e) => setFormData({ ...formData, medicalReason: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition disabled:opacity-50"
              >
                {submitting ? 'Broadcasting Emergency...' : 'Broadcast to Verified Donors'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
