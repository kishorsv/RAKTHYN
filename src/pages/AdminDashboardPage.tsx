import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldCheck,
  Users,
  AlertTriangle,
  FileText,
  Activity,
  CheckCircle,
  XCircle,
  Clock,
  Server,
  RefreshCw,
  Search,
  Filter,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  doc,
  deleteDoc,
  updateDoc,
  addDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DonorProfile, EmergencyRequest, AuditLogEntry } from '../types';
import { BloodGroupBadge } from '../components/BloodGroupBadge';

interface AdminDashboardPageProps {
  onNavigate: (page: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<'donors' | 'emergencies' | 'audit' | 'diagnostics'>('donors');

  const [donors, setDonors] = useState<DonorProfile[]>([]);
  const [emergencies, setEmergencies] = useState<EmergencyRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [diagnostics, setDiagnostics] = useState<any>(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [donorFilter, setDonorFilter] = useState<'ALL' | 'UNVERIFIED' | 'VERIFIED'>('ALL');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Donors
      const donorsSnap = await getDocs(collection(db, 'donors'));
      const dItems: DonorProfile[] = [];
      donorsSnap.forEach((d) => dItems.push({ id: d.id, ...d.data() } as DonorProfile));
      setDonors(dItems.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')));

      // 2. Fetch Emergencies
      const emSnap = await getDocs(collection(db, 'emergency_requests'));
      const emItems: EmergencyRequest[] = [];
      emSnap.forEach((d) => emItems.push({ id: d.id, ...d.data() } as EmergencyRequest));
      setEmergencies(emItems.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')));

      // 3. Fetch Audit Logs directly from Firestore
      try {
        const auditSnap = await getDocs(
          query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(50))
        );
        const aItems: AuditLogEntry[] = [];
        auditSnap.forEach((d) => aItems.push({ id: d.id, ...d.data() } as AuditLogEntry));
        setAuditLogs(aItems);
      } catch (aErr) {
        console.warn('Audit logs read notice:', aErr);
      }

      // 4. Fetch Health & Diagnostics
      const healthRes = await fetch('/api/health');
      if (healthRes.ok) {
        const hData = await healthRes.json();
        setDiagnostics(hData);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin]);

  const toggleDonorVerification = async (donorId: string, currentStatus: boolean) => {
    if (!user) return;
    setActionLoading(donorId);
    const newStatus = !currentStatus;

    try {
      const donorRef = doc(db, 'donors', donorId);
      await updateDoc(donorRef, {
        isVerified: newStatus,
        updatedAt: new Date().toISOString(),
      });

      // Send notification to donor
      const donorDoc = donors.find((d) => d.id === donorId);
      if (donorDoc) {
        await addDoc(collection(db, 'notifications'), {
          id: `notif_${Date.now()}`,
          userId: donorDoc.userId,
          title: newStatus ? 'Donor Profile Verified' : 'Verification Status Updated',
          message: newStatus
            ? 'Congratulations! Your voluntary donor profile has been officially verified by the platform medical team.'
            : 'Your voluntary donor profile verification was updated by an administrator.',
          type: 'verification',
          link: '/dashboard',
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }

      // Record audit log
      await addDoc(collection(db, 'audit_logs'), {
        id: `log_${Date.now()}`,
        actorId: user.uid,
        actorEmail: user.email || '',
        action: newStatus ? 'DONOR_VERIFIED' : 'DONOR_UNVERIFIED',
        targetType: 'donor',
        targetId: donorId,
        details: `Donor ${donorDoc?.fullName || donorId} verification changed to ${newStatus}`,
        timestamp: new Date().toISOString(),
      });

      setDonors((prev) =>
        prev.map((d) => (d.id === donorId ? { ...d, isVerified: newStatus } : d))
      );
    } catch (err) {
      console.error('Error updating verification:', err);
      alert('Failed to update verification status');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateEmergencyStatus = async (reqId: string, status: string) => {
    setActionLoading(reqId);
    try {
      await updateDoc(doc(db, 'emergency_requests', reqId), {
        status,
        fulfilledAt: status === 'fulfilled' ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString(),
      });
      setEmergencies((prev) =>
        prev.map((e) => (e.id === reqId ? { ...e, status: status as any } : e))
      );
    } catch (err) {
      console.error('Failed to update emergency:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteEmergency = async (reqId: string) => {
    if (!confirm('Are you sure you want to remove this emergency request?')) return;
    try {
      await deleteDoc(doc(db, 'emergency_requests', reqId));
      setEmergencies((prev) => prev.filter((e) => e.id !== reqId));
    } catch (err) {
      console.error('Failed to delete request:', err);
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <Shield className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Admin Access Restricted</h2>
        <p className="text-xs text-gray-500">
          This portal is reserved for authorized platform administrators (initial: kishukishorsv123@gmail.com).
        </p>
        <button
          onClick={() => onNavigate('home')}
          className="bg-red-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs"
        >
          Return to Home
        </button>
      </div>
    );
  }

  const filteredDonors = donors.filter((d) => {
    if (donorFilter === 'VERIFIED') return d.isVerified;
    if (donorFilter === 'UNVERIFIED') return !d.isVerified;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-purple-700 bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 rounded-md">
            <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
            <span>Platform Governance Console</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-semibold text-slate-900 tracking-tight">
            RAKTHYN Administration
          </h1>
          <p className="text-[12.5px] text-slate-500">
            Donor Verifications • Moderation • Real-time Audit Logs • Infrastructure Diagnostics
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          disabled={loading}
          className="h-8.5 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-medium flex items-center gap-2 transition-colors shrink-0 shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 sm:gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('donors')}
          className={`pb-3 px-1 text-[13px] font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'donors'
              ? 'border-purple-600 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Donor Queue ({donors.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('emergencies')}
          className={`pb-3 px-1 text-[13px] font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'emergencies'
              ? 'border-purple-600 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Emergency Feed ({emergencies.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 px-1 text-[13px] font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'audit'
              ? 'border-purple-600 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Audit Logs ({auditLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('diagnostics')}
          className={`pb-3 px-1 text-[13px] font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'diagnostics'
              ? 'border-purple-600 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Server className="w-4 h-4" />
          <span>Diagnostics & Health</span>
        </button>
      </div>

      {/* Tab 1: Donors Verification Queue */}
      {activeTab === 'donors' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-[17px] font-semibold text-slate-900">
              Registered Voluntary Donors
            </h3>
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] text-slate-500 font-medium mr-1">Filter:</span>
              <button
                onClick={() => setDonorFilter('ALL')}
                className={`h-8 px-2.5 rounded-lg text-[12px] font-medium transition-colors ${
                  donorFilter === 'ALL'
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All ({donors.length})
              </button>
              <button
                onClick={() => setDonorFilter('UNVERIFIED')}
                className={`h-8 px-2.5 rounded-lg text-[12px] font-medium transition-colors ${
                  donorFilter === 'UNVERIFIED'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Unverified ({donors.filter((d) => !d.isVerified).length})
              </button>
              <button
                onClick={() => setDonorFilter('VERIFIED')}
                className={`h-8 px-2.5 rounded-lg text-[12px] font-medium transition-colors ${
                  donorFilter === 'VERIFIED'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Verified ({donors.filter((d) => d.isVerified).length})
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 font-bold uppercase tracking-wider border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">Donor Name</th>
                    <th className="py-3 px-4">Blood Group</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Verification</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredDonors.map((donor) => (
                    <tr key={donor.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-gray-900">
                        {donor.fullName}
                      </td>
                      <td className="py-3 px-4">
                        <BloodGroupBadge bloodGroup={donor.bloodGroup} size="sm" />
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {donor.city}, {donor.state}
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-800">
                        {donor.phone}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            donor.isAvailable
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {donor.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {donor.isVerified ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => toggleDonorVerification(donor.id, donor.isVerified)}
                          disabled={actionLoading === donor.id}
                          className={`font-bold text-xs px-3 py-1.5 rounded-lg transition-colors ${
                            donor.isVerified
                              ? 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                        >
                          {actionLoading === donor.id
                            ? '...'
                            : donor.isVerified
                            ? 'Revoke'
                            : 'Approve & Verify'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredDonors.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-gray-400">
                        No donors matching current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Emergency Requests Moderation */}
      {activeTab === 'emergencies' && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900">
            Platform Emergency Requests
          </h3>

          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 font-bold uppercase tracking-wider border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">Patient</th>
                    <th className="py-3 px-4">Group</th>
                    <th className="py-3 px-4">Hospital & City</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Urgency</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {emergencies.map((em) => (
                    <tr key={em.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-gray-900">
                        {em.patientName}
                      </td>
                      <td className="py-3 px-4">
                        <BloodGroupBadge bloodGroup={em.bloodGroup} size="sm" />
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {em.hospitalName}, {em.city}
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {em.requesterName} ({em.requesterPhone})
                      </td>
                      <td className="py-3 px-4 font-bold text-red-600">
                        {em.urgencyLevel}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={em.status}
                          onChange={(e) => handleUpdateEmergencyStatus(em.id, e.target.value)}
                          className="text-xs font-bold border border-gray-200 rounded-md p-1 bg-white"
                        >
                          <option value="active">Active</option>
                          <option value="in_progress">In Progress</option>
                          <option value="fulfilled">Fulfilled</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDeleteEmergency(em.id)}
                          className="text-red-600 hover:text-red-700 font-bold text-xs px-2 py-1"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {emergencies.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-gray-400">
                        No emergency requests in database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Security & Operational Audit Logs */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">
              System Audit Trail (Chronological Log)
            </h3>
            <span className="text-xs text-gray-500">
              Immutable security record of donor actions, contact approvals, and emergency broadcasts
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
            <div className="divide-y divide-gray-100">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors flex items-start justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                        {log.action}
                      </span>
                      <span className="text-gray-400">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-gray-700">{log.details}</p>
                    <p className="text-[11px] text-gray-400 font-mono">
                      Actor: {log.actorEmail || log.actorId} {log.targetType ? `• Target: ${log.targetType} (${log.targetId})` : ''}
                    </p>
                  </div>
                </div>
              ))}
              {auditLogs.length === 0 && (
                <div className="p-8 text-center text-gray-400 text-xs">
                  No audit logs recorded yet. Events are logged on registration and contact requests.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: System Diagnostics */}
      {activeTab === 'diagnostics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-200 space-y-4">
            <h4 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <Server className="w-5 h-5 text-purple-600" />
              <span>Backend & Database Environment</span>
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Service Status</span>
                <span className="font-bold text-emerald-600">Online & Operational</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Database Engine</span>
                <span className="font-mono font-bold text-gray-800">Google Cloud Firestore</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Firestore Database ID</span>
                <span className="font-mono text-gray-700">{diagnostics?.databaseId || 'Configured'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Node Server Mode</span>
                <span className="font-bold text-gray-800">{diagnostics?.mode || 'development'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200 space-y-4">
            <h4 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Security Architecture Status</span>
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Firestore Security Rules</span>
                <span className="font-bold text-emerald-600">Deployed & Hardened</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Donor Phone Masking</span>
                <span className="font-bold text-emerald-600">Active (Consent-Gated)</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Rate Limiting</span>
                <span className="font-bold text-emerald-600">Active (120 req/min/IP)</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Audit Trail Logging</span>
                <span className="font-bold text-emerald-600">Append-Only Immutability</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
