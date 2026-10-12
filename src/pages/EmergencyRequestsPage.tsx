import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Droplet,
  Building2,
  MapPin,
  Phone,
  Share2,
  CheckCircle,
  Clock,
  Plus,
  Filter,
  Search,
  CheckCircle2,
  AlertCircle,
  Copy,
} from 'lucide-react';
import { collection, query, orderBy, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { EmergencyRequest, BloodGroup, ALL_BLOOD_GROUPS, UrgencyLevel, EmergencyStatus } from '../types';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { EmergencyRequestModal } from '../components/EmergencyRequestModal';

interface EmergencyRequestsPageProps {
  onNavigate: (page: string) => void;
}

export const EmergencyRequestsPage: React.FC<EmergencyRequestsPageProps> = ({ onNavigate }) => {
  const { user, isAdmin } = useAuth();
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [bloodGroupFilter, setBloodGroupFilter] = useState<BloodGroup | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<EmergencyStatus | 'ALL'>('active');
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyLevel | 'ALL'>('ALL');
  const [cityFilter, setCityFilter] = useState('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = query(collection(db, 'emergency_requests'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const items: EmergencyRequest[] = [];
      snap.forEach((docSnap) => {
        items.push({ id: docSnap.id, ...docSnap.data() } as EmergencyRequest);
      });
      setRequests(items);
    } catch (err) {
      console.error('Error fetching emergency requests:', err);
      setError('Failed to fetch emergency requests. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleUpdateStatus = async (requestId: string, newStatus: EmergencyStatus) => {
    try {
      const reqRef = doc(db, 'emergency_requests', requestId);
      await updateDoc(reqRef, {
        status: newStatus,
        fulfilledAt: newStatus === 'fulfilled' ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString(),
      });
      await fetchRequests();
    } catch (err) {
      console.error('Failed to update status:', err);
      try {
        handleFirestoreError(err, OperationType.UPDATE, `emergency_requests/${requestId}`);
      } catch (structuredErr) {
        alert(structuredErr instanceof Error ? structuredErr.message : 'Update failed');
      }
    }
  };

  const handleShare = (req: EmergencyRequest) => {
    const text = `🚨 *URGENT BLOOD NEED - RAKTHYN* 🚨\nBlood Group: *${req.bloodGroup}* (${req.unitsRequired} Units)\nPatient: ${req.patientName}\nHospital: ${req.hospitalName}, ${req.city}\nUrgency: ${req.urgencyLevel || 'Critical'}\nAttendant Contact: ${req.requesterName} - ${req.requesterPhone}\nPlease share to save a life!\nhttps://rakthyn.org`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(req.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  // Filter items in memory
  const filtered = requests.filter((r) => {
    if (bloodGroupFilter !== 'ALL' && r.bloodGroup !== bloodGroupFilter) return false;
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (urgencyFilter !== 'ALL' && r.urgencyLevel !== urgencyFilter) return false;
    if (cityFilter.trim() && !r.city.toLowerCase().includes(cityFilter.toLowerCase().trim())) {
      return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ padding: 'var(--spacing-24)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-32)' }}>
      {/* Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 rounded-3xl text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between" style={{ padding: 'var(--spacing-24)', gap: 'var(--spacing-24)' }}>
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
            <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
            <span>Emergency Lifesaving Feed</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black">
            Emergency Blood Requirements
          </h1>
          <p className="text-sm text-rose-100 leading-relaxed">
            Real-time emergency requests posted by hospitals and patient families. If you are an eligible donor nearby, please respond immediately.
          </p>
        </div>

        <button
          onClick={() => {
            if (!user) {
              onNavigate('login');
            } else {
              setIsModalOpen(true);
            }
          }}
          className="bg-white hover:bg-rose-50 text-red-700 font-extrabold px-6 py-3.5 rounded-2xl shadow-md transition-all hover:scale-105 flex items-center gap-2 text-sm shrink-0"
        >
          <Plus className="w-5 h-5 text-red-600" />
          <span>Post Emergency Need</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Filter by Blood Group
            </label>
            <select
              value={bloodGroupFilter}
              onChange={(e) => setBloodGroupFilter(e.target.value as any)}
              className="w-full bg-rose-50/50 border border-rose-200 text-red-700 font-bold rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="ALL">All Blood Groups</option>
              {ALL_BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Urgency Level
            </label>
            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value as any)}
              className="w-full border border-gray-300 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
            >
              <option value="ALL">All Urgencies</option>
              <option value="Critical">Critical (Immediate)</option>
              <option value="Urgent">Urgent (&lt; 12 hrs)</option>
              <option value="Standard">Standard (&lt; 24-48 hrs)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full border border-gray-300 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="in_progress">In Progress</option>
              <option value="fulfilled">Fulfilled</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              City
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search city..."
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Requests Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            Emergency Requests ({filtered.length})
          </h2>
          <button
            onClick={fetchRequests}
            className="text-xs font-semibold text-red-600 hover:text-red-700"
          >
            Refresh Feed
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-gray-200 animate-pulse space-y-4">
                <div className="h-5 bg-gray-200 rounded w-1/3" />
                <div className="h-6 bg-gray-200 rounded w-2/3" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((req) => {
              const isOwner = user && user.uid === req.requesterId;
              const canManage = isOwner || isAdmin;
              const isCritical = req.urgencyLevel === 'Critical';

              return (
                <div
                  key={req.id}
                  className={`bg-white rounded-2xl p-6 border transition-all relative overflow-hidden flex flex-col justify-between ${
                    req.status === 'fulfilled'
                      ? 'border-gray-200 opacity-80'
                      : isCritical
                      ? 'border-red-300 shadow-md ring-1 ring-red-100'
                      : 'border-gray-200 shadow-xs hover:border-red-200'
                  }`}
                >
                  {/* Status Indicator Stripe */}
                  <div
                    className={`absolute top-0 left-0 bottom-0 w-2 ${
                      req.status === 'fulfilled'
                        ? 'bg-emerald-500'
                        : req.status === 'in_progress'
                        ? 'bg-amber-500'
                        : 'bg-red-600'
                    }`}
                  />

                  <div className="space-y-4 pl-2">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                              isCritical
                                ? 'bg-red-100 text-red-800'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {req.urgencyLevel || 'Standard'}
                          </span>

                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              req.status === 'fulfilled'
                                ? 'bg-emerald-100 text-emerald-800'
                                : req.status === 'in_progress'
                                ? 'bg-amber-100 text-amber-800'
                                : req.status === 'cancelled'
                                ? 'bg-gray-100 text-gray-600'
                                : 'bg-red-50 text-red-600'
                            }`}
                          >
                            {req.status === 'fulfilled'
                              ? 'Fulfilled ✓'
                              : req.status === 'in_progress'
                              ? 'In Progress ⏳'
                              : req.status === 'cancelled'
                              ? 'Cancelled'
                              : 'Active Need 🚨'}
                          </span>

                          <span className="text-[11px] text-gray-400">
                            {new Date(req.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <h3 className="text-xl font-black text-gray-900 mt-1">
                          Patient: {req.patientName}
                        </h3>

                        <p className="text-xs text-gray-600 flex items-center gap-1.5 mt-1">
                          <Building2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>
                            {req.hospitalName}, {req.city}
                          </span>
                        </p>
                      </div>

                      <div className="text-center shrink-0">
                        <BloodGroupBadge bloodGroup={req.bloodGroup} size="xl" />
                        <span className="block text-xs font-black text-gray-700 mt-1">
                          {req.unitsRequired} {req.unitsRequired === 1 ? 'Unit' : 'Units'}
                        </span>
                      </div>
                    </div>

                    {req.hospitalAddress && (
                      <p className="text-xs text-gray-500 pl-2 border-l-2 border-gray-200">
                        {req.hospitalAddress}
                      </p>
                    )}

                    {req.reason && (
                      <div className="bg-gray-50 p-3 rounded-xl text-xs text-gray-700">
                        <span className="font-bold text-gray-900">Diagnosis/Notes: </span>
                        {req.reason}
                      </div>
                    )}

                    {/* Attendant info */}
                    <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between text-xs text-gray-600 gap-2">
                      <div>
                        <span className="text-gray-400">Attendant: </span>
                        <span className="font-bold text-gray-800">{req.requesterName}</span>
                      </div>
                      <div className="font-mono font-bold text-red-700">
                        {req.requesterPhone}
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-5 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 pl-2">
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${req.requesterPhone}`}
                        className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-colors shadow-xs"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Attendant</span>
                      </a>

                      <button
                        onClick={() => handleShare(req)}
                        className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs px-3 py-2 rounded-xl transition-colors"
                        title="Copy emergency alert text"
                      >
                        {copiedId === req.id ? (
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Share2 className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === req.id ? 'Copied Alert!' : 'Share'}</span>
                      </button>
                    </div>

                    {/* Manage state button if owner or admin */}
                    {canManage && req.status === 'active' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'fulfilled')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                        >
                          Mark Fulfilled
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(req.id, 'in_progress')}
                          className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                        >
                          In Progress
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-xl font-bold text-gray-900">
              No Matching Emergency Requests
            </h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              There are currently no active emergency requests matching your filter selections. If someone needs blood, post an alert now.
            </p>
            <button
              onClick={() => {
                if (!user) onNavigate('login');
                else setIsModalOpen(true);
              }}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs"
            >
              Post an Emergency Request
            </button>
          </div>
        )}
      </div>

      {/* Emergency Request Modal */}
      <EmergencyRequestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchRequests}
      />
    </div>
  );
};
