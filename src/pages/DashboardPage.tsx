import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  User,
  Heart,
  Droplet,
  AlertTriangle,
  Send,
  Phone,
  CheckCircle,
  XCircle,
  Clock,
  CheckCircle2,
  Calendar,
  MapPin,
  ShieldCheck,
  Power,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  getDoc,
  addDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { ContactRequest, EmergencyRequest, DonorProfile } from '../types';
import { BloodGroupBadge } from '../components/BloodGroupBadge';

interface DashboardPageProps {
  onNavigate: (page: string) => void;
  onOpenEmergencyModal: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onOpenEmergencyModal,
}) => {
  const { user, profile, donorProfile, refreshDonorProfile, sendVerificationEmail } = useAuth();
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing' | 'emergencies' | 'profile'>('incoming');
  const [verifSent, setVerifSent] = useState(false);
  const [verifLoading, setVerifLoading] = useState(false);

  // Contact requests where this user is the donor
  const [incomingRequests, setIncomingRequests] = useState<ContactRequest[]>([]);
  // Contact requests where this user is the requester
  const [outgoingRequests, setOutgoingRequests] = useState<ContactRequest[]>([]);
  // Emergency requests posted by this user
  const [myEmergencies, setMyEmergencies] = useState<EmergencyRequest[]>([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // 1. Incoming contact requests (as donor)
      const incQ = query(
        collection(db, 'contact_requests'),
        where('donorUserId', '==', user.uid)
      );
      const incSnap = await getDocs(incQ);
      const incItems: ContactRequest[] = [];
      incSnap.forEach((d) => incItems.push({ id: d.id, ...d.data() } as ContactRequest));
      setIncomingRequests(incItems.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));

      // 2. Outgoing contact requests (as requester)
      const outQ = query(
        collection(db, 'contact_requests'),
        where('requesterId', '==', user.uid)
      );
      const outSnap = await getDocs(outQ);
      const outItems: ContactRequest[] = [];

      for (const docSnap of outSnap.docs) {
        const item = { id: docSnap.id, ...docSnap.data() } as ContactRequest;
        // If accepted, retrieve donor profile to reveal phone number
        if (item.status === 'accepted') {
          try {
            const donorDoc = await getDoc(doc(db, 'donors', item.donorId));
            if (donorDoc.exists()) {
              const dData = donorDoc.data() as DonorProfile;
              item.donorName = dData.fullName;
              item.donorBloodGroup = dData.bloodGroup;
              item.donorPhone = dData.phone;
            }
          } catch (e) {
            console.warn('Donor detail fetch error:', e);
          }
        }
        outItems.push(item);
      }
      setOutgoingRequests(outItems.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));

      // 3. My emergency requests
      const emQ = query(
        collection(db, 'emergency_requests'),
        where('requesterId', '==', user.uid)
      );
      const emSnap = await getDocs(emQ);
      const emItems: EmergencyRequest[] = [];
      emSnap.forEach((d) => emItems.push({ id: d.id, ...d.data() } as EmergencyRequest));
      setMyEmergencies(emItems.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  // Handle donor response to a contact request
  const handleRespondToRequest = async (
    reqId: string,
    status: 'accepted' | 'declined',
    requesterId: string
  ) => {
    if (!user) return;
    setActionLoading(reqId);
    try {
      const reqRef = doc(db, 'contact_requests', reqId);
      await updateDoc(reqRef, {
        status,
        updatedAt: new Date().toISOString(),
      });

      // Send notification to the requester
      await addDoc(collection(db, 'notifications'), {
        userId: requesterId,
        title: status === 'accepted' ? 'Contact Request Accepted!' : 'Contact Request Declined',
        message:
          status === 'accepted'
            ? `${donorProfile?.fullName || 'The voluntary donor'} accepted your contact request! Direct phone number is now available in your dashboard.`
            : `The voluntary donor was unable to fulfill your contact request at this time.`,
        type: 'contact_request',
        link: '/dashboard',
        isRead: false,
        createdAt: new Date().toISOString(),
      });

      await fetchDashboardData();
    } catch (err) {
      console.error('Failed to update contact request:', err);
      try {
        handleFirestoreError(err, OperationType.UPDATE, `contact_requests/${reqId}`);
      } catch (e: any) {
        alert(e.message || 'Operation failed');
      }
    } finally {
      setActionLoading(null);
    }
  };

  // Toggle donor availability
  const handleToggleAvailability = async () => {
    if (!user || !donorProfile) return;
    try {
      const newAvail = !donorProfile.isAvailable;
      await updateDoc(doc(db, 'donors', user.uid), {
        isAvailable: newAvail,
        updatedAt: new Date().toISOString(),
      });
      await refreshDonorProfile();
    } catch (err) {
      console.error('Failed to toggle availability:', err);
    }
  };

  // Handle emergency status update
  const handleEmergencyStatus = async (emId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'emergency_requests', emId), {
        status,
        fulfilledAt: status === 'fulfilled' ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString(),
      });
      await fetchDashboardData();
    } catch (err) {
      console.error('Failed to update emergency status:', err);
    }
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Please Sign In</h2>
        <p className="text-sm text-gray-600">
          Sign in to access your donor dashboard, contact requests, and emergency postings.
        </p>
        <button
          onClick={() => onNavigate('login')}
          className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-xs"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ padding: 'var(--spacing-24)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-32)' }}>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 rounded-3xl text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between" style={{ padding: 'var(--spacing-24)', gap: 'var(--spacing-24)' }}>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Personal Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Welcome back, {profile?.displayName || user.email?.split('@')[0]}
          </h1>
          <p className="text-xs sm:text-sm text-rose-100">
            Account: {user.email} • Role: {donorProfile ? 'Voluntary Donor' : 'Community Member'}
          </p>
        </div>

        {/* Donor Quick Status Switch */}
        {donorProfile ? (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 flex items-center" style={{ padding: 'var(--spacing-16)', gap: 'var(--spacing-16)' }}>
            <div className="space-y-0.5">
              <span className="text-[11px] uppercase font-bold text-rose-200">Donation Status</span>
              <p className="font-bold text-sm text-white">
                {donorProfile.isAvailable ? 'Available to Donate' : 'Unavailable'}
              </p>
            </div>
            <button
              onClick={handleToggleAvailability}
              className={`rounded-xl transition-all font-bold text-xs flex items-center gap-1.5 shadow-sm ${
                donorProfile.isAvailable
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-white'
              }`}
              style={{ padding: 'var(--spacing-8)' }}
            >
              <Power className="w-4 h-4" />
              <span>{donorProfile.isAvailable ? 'Active' : 'Turn On'}</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => onNavigate('register-donor')}
            className="bg-white hover:bg-rose-50 text-red-700 font-bold rounded-2xl shadow-md text-xs flex items-center gap-2"
            style={{ padding: 'var(--spacing-16)' }}
          >
            <Heart className="w-4 h-4 text-red-600" />
            <span>List as Voluntary Donor</span>
          </button>
        )}
      </div>

      {/* Email Verification Alert Banner */}
      {user && !user.emailVerified && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-900">
            <Clock className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold">Email Verification Pending ({user.email})</p>
              <p className="text-amber-700">Verified emails help recipients and doctors verify authentic donor pledges.</p>
            </div>
          </div>
          {verifSent ? (
            <span className="font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-xl">
              ✓ Verification Link Dispatched to Inbox
            </span>
          ) : (
            <button
              onClick={async () => {
                setVerifLoading(true);
                try {
                  await sendVerificationEmail();
                  setVerifSent(true);
                } catch (e: any) {
                  alert(e.message || 'Could not send verification email.');
                } finally {
                  setVerifLoading(false);
                }
              }}
              disabled={verifLoading}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3.5 py-1.5 rounded-xl shadow-xs transition-colors shrink-0"
            >
              {verifLoading ? 'Sending...' : 'Send Verification Email'}
            </button>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 gap-2 sm:gap-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('incoming')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'incoming'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>Incoming Requests (As Donor)</span>
          {incomingRequests.filter((r) => r.status === 'pending').length > 0 && (
            <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black">
              {incomingRequests.filter((r) => r.status === 'pending').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('outgoing')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'outgoing'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>My Contact Requests ({outgoingRequests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('emergencies')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'emergencies'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>My Emergency Postings ({myEmergencies.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>Donor Profile</span>
        </button>
      </div>

      {/* Tab 1: Incoming Contact Requests (As Donor) */}
      {activeTab === 'incoming' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">
              Patients Requesting Your Contact
            </h3>
            <span className="text-xs text-gray-500">
              Your phone number is hidden until you click "Accept".
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-gray-400">Loading requests...</div>
          ) : incomingRequests.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-red-600 uppercase bg-rose-50 px-2.5 py-1 rounded">
                        Urgent Need
                      </span>
                      <h4 className="text-base font-bold text-gray-900 mt-2">
                        {req.requesterName || 'Patient Attendant'}
                      </h4>
                      <p className="text-xs text-gray-500 font-mono mt-1">
                        Phone: {req.requesterPhone}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        req.status === 'accepted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'declined'
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {req.status === 'accepted'
                        ? 'Consent Granted ✓'
                        : req.status === 'declined'
                        ? 'Declined'
                        : 'Awaiting Consent ⏳'}
                    </span>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-xl text-xs text-gray-700">
                    <span className="font-semibold text-gray-900">Hospital / Reason: </span>
                    {req.reason}
                  </div>

                  <div className="text-[11px] text-gray-400">
                    Received: {new Date(req.createdAt).toLocaleString()}
                  </div>

                  {req.status === 'pending' && (
                    <div className="pt-4 border-t border-gray-100 flex items-center gap-4">
                      <button
                        onClick={() => handleRespondToRequest(req.id, 'accepted', req.requesterId)}
                        disabled={actionLoading === req.id}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Accept & Share My Number</span>
                      </button>
                      <button
                        onClick={() => handleRespondToRequest(req.id, 'declined', req.requesterId)}
                        disabled={actionLoading === req.id}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-2.5 px-4 rounded-xl transition-colors"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-bold text-gray-800">No Pending Contact Requests</h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                When patients search for your blood group and request your contact, their details will appear here for your explicit consent.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Outgoing Contact Requests (As Requester) */}
      {activeTab === 'outgoing' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">
              Contact Requests You Sent to Voluntary Donors
            </h3>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-gray-400">Loading requests...</div>
          ) : outgoingRequests.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {outgoingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">
                          {req.donorName || 'Voluntary Donor'}
                        </span>
                        {req.donorBloodGroup && (
                          <BloodGroupBadge bloodGroup={req.donorBloodGroup} size="sm" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Reason sent: "{req.reason}"
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        req.status === 'accepted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'declined'
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {req.status === 'accepted'
                        ? 'Accepted ✓'
                        : req.status === 'declined'
                        ? 'Declined'
                        : 'Pending Consent ⏳'}
                    </span>
                  </div>

                  {req.status === 'accepted' && req.donorPhone ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-bold uppercase text-emerald-800">
                          Donor Contact Revealed:
                        </span>
                        <p className="text-base font-black text-gray-900 font-mono mt-1">
                          {req.donorPhone}
                        </p>
                      </div>
                      <a
                        href={`tel:${req.donorPhone}`}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                        <span>Call Donor</span>
                      </a>
                    </div>
                  ) : req.status === 'declined' ? (
                    <div className="bg-gray-50 p-4 rounded-xl text-xs text-gray-500">
                      The donor was unable to accept this request. Please search other donors in your city.
                    </div>
                  ) : (
                    <div className="bg-amber-50 p-4 rounded-xl text-xs text-amber-800 flex items-center gap-3">
                      <Clock className="w-4 h-4 shrink-0 text-amber-600" />
                      <span>The donor has been notified and will review your request shortly.</span>
                    </div>
                  )}

                  <div className="text-[11px] text-gray-400">
                    Requested on: {new Date(req.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 space-y-2">
              <Send className="w-10 h-10 text-gray-400 mx-auto" />
              <h4 className="font-bold text-gray-800">No Contact Requests Sent</h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                You haven't requested contact from any voluntary donors yet.
              </p>
              <button
                onClick={() => onNavigate('find-donors')}
                className="mt-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                Find Donors Near You
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: My Emergency Postings */}
      {activeTab === 'emergencies' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">
              Emergency Requests You Posted
            </h3>
            <button
              onClick={onOpenEmergencyModal}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
            >
              + Post New Emergency
            </button>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-gray-400">Loading...</div>
          ) : myEmergencies.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myEmergencies.map((em) => (
                <div
                  key={em.id}
                  className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-base font-bold text-gray-900">
                        Patient: {em.patientName}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1">
                        {em.hospitalName}, {em.city}
                      </p>
                    </div>
                    <BloodGroupBadge bloodGroup={em.bloodGroup} size="lg" />
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>Units Required: <strong>{em.unitsRequired}</strong></span>
                    <span>Urgency: <strong>{em.urgencyLevel}</strong></span>
                    <span
                      className={`font-bold px-3 py-1 rounded-full ${
                        em.status === 'fulfilled'
                          ? 'bg-emerald-100 text-emerald-800'
                          : em.status === 'in_progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {em.status}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                    {em.status !== 'fulfilled' && (
                      <button
                        onClick={() => handleEmergencyStatus(em.id, 'fulfilled')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
                      >
                        Mark as Fulfilled
                      </button>
                    )}
                    {em.status === 'active' && (
                      <button
                        onClick={() => handleEmergencyStatus(em.id, 'in_progress')}
                        className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
                      >
                        Mark In Progress
                      </button>
                    )}
                    {em.status !== 'cancelled' && (
                      <button
                        onClick={() => handleEmergencyStatus(em.id, 'cancelled')}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl"
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 space-y-2">
              <AlertTriangle className="w-10 h-10 text-gray-400 mx-auto" />
              <h4 className="font-bold text-gray-800">No Emergency Requests Posted</h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                If you or a patient in your care needs urgent blood, create an emergency post to notify nearby voluntary donors.
              </p>
              <button
                onClick={onOpenEmergencyModal}
                className="mt-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                Post Emergency Blood Need
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Donor Profile Overview */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Donor Profile Record</h3>
              <p className="text-xs text-gray-500">
                Verified database entry in Cloud Firestore
              </p>
            </div>
            <button
              onClick={() => onNavigate('register-donor')}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
            >
              Edit Donor Profile
            </button>
          </div>

          {donorProfile ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-2">
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                <span className="text-xs text-gray-500">Blood Group</span>
                <div className="mt-1">
                  <BloodGroupBadge bloodGroup={donorProfile.bloodGroup} size="lg" />
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                <span className="text-xs text-gray-500">Verification Status</span>
                <p className="mt-1 font-bold text-sm text-gray-900 flex items-center gap-1.5">
                  {donorProfile.isVerified ? (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700">Verified by Medical Team</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span className="text-gray-700">Pending Admin Verification</span>
                    </>
                  )}
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                <span className="text-xs text-gray-500">Live Availability</span>
                <p className="mt-1 font-bold text-sm text-gray-900">
                  {donorProfile.isAvailable ? (
                    <span className="text-emerald-600">Available to Donate</span>
                  ) : (
                    <span className="text-gray-500">Temporarily Unavailable</span>
                  )}
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                <span className="text-xs text-gray-500">City & State</span>
                <p className="mt-1 font-bold text-sm text-gray-900">
                  {donorProfile.city}, {donorProfile.state}
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                <span className="text-xs text-gray-500">Protected Phone</span>
                <p className="mt-1 font-mono font-bold text-sm text-gray-900">
                  {donorProfile.phone}
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                <span className="text-xs text-gray-500">Lifetime Donations</span>
                <p className="mt-1 font-bold text-sm text-gray-900">
                  {donorProfile.donationCount || 0} Times
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-sm text-gray-600 mb-3">
                You haven't registered as a voluntary blood donor yet.
              </p>
              <button
                onClick={() => onNavigate('register-donor')}
                className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl"
              >
                Register as Donor
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
