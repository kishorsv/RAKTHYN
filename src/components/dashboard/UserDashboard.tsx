import React, { useState } from 'react';
import { 
  User, 
  Droplet, 
  Heart, 
  ShieldCheck, 
  Calendar, 
  MapPin, 
  Phone, 
  QrCode, 
  AlertCircle,
  Clock,
  ArrowRight,
  Plus,
  Share2,
  CheckCircle2,
  Users,
  Siren,
  Building2,
  Activity,
  Settings,
  FileText,
  BadgeCheck,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { EmergencyRequest, PageView, Donor } from '../../types';

interface UserDashboardProps {
  onNavigate: (page: PageView) => void;
  myRequests: EmergencyRequest[];
  allDonors?: Donor[];
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ 
  onNavigate, 
  myRequests,
  allDonors = [] 
}) => {
  const { user, donorProfile, updateDonorProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'requests' | 'pass' | 'settings'>('overview');
  const [isAvailable, setIsAvailable] = useState<boolean>(donorProfile?.isAvailable ?? true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState({
    name: donorProfile?.name || user?.displayName || 'Ananya Sharma',
    phone: donorProfile?.phone || user?.phoneNumber || '+91 98451 22345',
    city: donorProfile?.city || 'Bengaluru',
    state: donorProfile?.state || 'Karnataka',
    bloodGroup: donorProfile?.bloodGroup || 'O+',
    weight: donorProfile?.weight?.toString() || '58'
  });

  const toggleAvailability = () => {
    const next = !isAvailable;
    setIsAvailable(next);
    updateDonorProfile({ isAvailable: next });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateDonorProfile({
      name: settingsForm.name,
      phone: settingsForm.phone,
      city: settingsForm.city,
      state: settingsForm.state,
      weight: parseFloat(settingsForm.weight) || 55
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Real statistics computation
  const totalDonorsCount = allDonors.length > 0 ? allDonors.length : 5000;
  const availableDonorsCount = allDonors.length > 0 ? allDonors.filter(d => d.isAvailable).length : 4680;
  const urgentRequestsCount = myRequests.filter(r => r.status === 'Urgent').length;
  const fulfilledRequestsCount = myRequests.filter(r => r.status === 'Fulfilled').length;

  const handleShareWhatsApp = (req: EmergencyRequest) => {
    const message = `🚨 *URGENT BLOOD REQUIRED — RaktSeva* 🚨\n\nPatient: ${req.patientName}\nBlood Group: *${req.bloodGroup}* (${req.unitsRequired} Units)\nUrgency: *${req.urgency}*\nHospital: ${req.hospitalName}, ${req.city}\nAttendant: ${req.attendantName} (${req.attendantPhone})\n\nHelp save a life: https://raktkhoj-blood-donor.ai.studio`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Top Breadcrumb & Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>RaktSeva</span>
            <span>/</span>
            <span className="text-red-600 font-medium">Dashboard</span>
          </div>
          <h1 className="text-[26px] sm:text-[28px] font-bold text-slate-900 tracking-tight leading-snug">
            Welcome, {user?.displayName || 'Lifesaver'}
          </h1>
          <p className="text-sm text-slate-500 font-normal mt-0.5">
            Manage your voluntary availability, view your digital donor pass, and monitor emergency broadcasts.
          </p>
        </div>

        {/* Quick Header Actions */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Availability Status Pill */}
          <button
            onClick={toggleAvailability}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition-all ${
              isAvailable
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
            <span>Status: {isAvailable ? 'Available to Donate' : 'Currently Resting'}</span>
          </button>

          {/* New Emergency Request Button */}
          <button
            onClick={() => onNavigate('emergency')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-medium shadow-xs hover:shadow-sm transition-all active:scale-95"
          >
            <Plus size={15} />
            <span>New Request</span>
          </button>
        </div>
      </div>

      {/* Slim Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 mb-7 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 px-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'border-red-600 text-red-600 font-semibold'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Dashboard Overview
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`pb-3 px-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'requests'
              ? 'border-red-600 text-red-600 font-semibold'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>Emergency Broadcasts</span>
          <span className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
            {myRequests.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('pass')}
          className={`pb-3 px-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
            activeTab === 'pass'
              ? 'border-red-600 text-red-600 font-semibold'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Digital Donor Pass
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 px-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
            activeTab === 'settings'
              ? 'border-red-600 text-red-600 font-semibold'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Profile & Preferences
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-7">
          
          {/* 4 Compact Metric Cards (Medium numbers, restrained styling) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Metric 1 */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-medium text-slate-500">Registered Donors</span>
                <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Users size={16} />
                </div>
              </div>
              <div>
                <span className="text-2xl font-bold text-slate-900 leading-none">
                  {totalDonorsCount.toLocaleString()}+
                </span>
                <span className="text-xs text-slate-400 block mt-1">Verified voluntary network</span>
              </div>
            </div>

            {/* Metric 2 */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-medium text-slate-500">Available Standby</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 size={16} />
                </div>
              </div>
              <div>
                <span className="text-2xl font-bold text-slate-900 leading-none">
                  {availableDonorsCount.toLocaleString()}
                </span>
                <span className="text-xs text-emerald-600 font-medium block mt-1">Ready for urgent callout</span>
              </div>
            </div>

            {/* Metric 3 */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-medium text-slate-500">Active Emergencies</span>
                <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Siren size={16} />
                </div>
              </div>
              <div>
                <span className="text-2xl font-bold text-red-600 leading-none">
                  {urgentRequestsCount}
                </span>
                <span className="text-xs text-slate-400 block mt-1">In acute surgical care</span>
              </div>
            </div>

            {/* Metric 4 */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-medium text-slate-500">Your Donations</span>
                <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                  <Heart size={16} className="fill-red-600 text-red-600" />
                </div>
              </div>
              <div>
                <span className="text-2xl font-bold text-slate-900 leading-none">
                  {donorProfile?.totalDonations || 8}x
                </span>
                <span className="text-xs text-slate-400 block mt-1">
                  ~{(donorProfile?.totalDonations || 8) * 3} lives positively impacted
                </span>
              </div>
            </div>

          </div>

          {/* Balanced 2-Column Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Column (7 cols): Active Emergency Requests Table */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 leading-tight">
                    Emergency Blood Broadcasts
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Critical requirements registered in your city and state
                  </p>
                </div>

                <button
                  onClick={() => onNavigate('emergency')}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              {/* Requests List */}
              {myRequests.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {myRequests.slice(0, 4).map((req) => (
                    <div 
                      key={req.id} 
                      className="p-4 sm:px-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        {/* Blood Badge */}
                        <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 text-red-600 font-bold text-sm flex items-center justify-center shrink-0">
                          {req.bloodGroup}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-slate-900">
                              {req.patientName}
                            </h3>
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                              {req.unitsRequired} Units
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                              req.urgency === 'Immediate'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              {req.urgency}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                            <Building2 size={13} className="text-slate-400 shrink-0" />
                            <span>{req.hospitalName}, {req.city}</span>
                          </p>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <a
                          href={`tel:${req.attendantPhone}`}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-medium transition-colors"
                        >
                          Call
                        </a>
                        <button
                          onClick={() => handleShareWhatsApp(req)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-emerald-600 hover:border-emerald-200 transition-colors"
                          title="Share request on WhatsApp"
                        >
                          <Share2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 px-4">
                  <AlertCircle size={32} className="mx-auto text-slate-300 mb-2" />
                  <p className="text-sm font-medium text-slate-700">No active emergency requests</p>
                  <p className="text-xs text-slate-400 mt-0.5">All broadcasts have been resolved or fulfilled.</p>
                </div>
              )}

            </div>

            {/* Right Column (5 cols): Compact Digital Donor Pass + Quick Info */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* Digital Donor Pass (Compact & Professional) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                
                {/* Clean Maroon Header Strip */}
                <div className="bg-gradient-to-r from-red-700 to-crimson-800 text-white p-4 sm:px-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Droplet size={16} className="fill-white" />
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider block">RaktSeva Medical ID</span>
                      <span className="text-[11px] text-rose-200">National Voluntary Donor Pass</span>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/20 text-white uppercase tracking-wider">
                    {donorProfile?.badge || 'Gold Tier'}
                  </span>
                </div>

                {/* Donor Details Body */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <span className="text-xs text-slate-400 block font-medium">Verified Lifesaver</span>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {donorProfile?.name || user?.displayName || 'Ananya Sharma'}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={12} className="text-slate-400" />
                        <span>{donorProfile?.city || 'Bengaluru'}, {donorProfile?.state || 'Karnataka'}</span>
                      </p>
                    </div>

                    <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 text-red-600 font-bold text-lg flex items-center justify-center shrink-0">
                      {donorProfile?.bloodGroup || 'O+'}
                    </div>
                  </div>

                  {/* 3 Metric Counts */}
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl text-center mb-4 border border-slate-100">
                    <div>
                      <span className="text-[11px] text-slate-400 font-medium block">Total Donations</span>
                      <span className="text-sm font-bold text-slate-900">{donorProfile?.totalDonations || 8} times</span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 font-medium block">Lives Impacted</span>
                      <span className="text-sm font-bold text-red-600">~{(donorProfile?.totalDonations || 8) * 3}</span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 font-medium block">Status</span>
                      <span className="text-sm font-bold text-emerald-600">{isAvailable ? 'Active' : 'Resting'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <ShieldCheck size={14} className="text-emerald-600" />
                      Medical Council Verified
                    </span>
                    <button
                      onClick={() => setActiveTab('pass')}
                      className="font-medium text-red-600 hover:text-red-700"
                    >
                      View Details →
                    </button>
                  </div>
                </div>

              </div>

              {/* Quick Volunteer Availability Card */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Emergency Callout Availability
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {isAvailable 
                      ? 'You are currently reachable by verified hospitals in acute emergencies.'
                      : 'You are marked as resting; your phone will not be shared with searchers.'}
                  </p>
                </div>

                <button
                  onClick={toggleAvailability}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 ${
                    isAvailable
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {isAvailable ? 'Available' : 'Resting'}
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* TAB 2: EMERGENCY BROADCASTS */}
      {activeTab === 'requests' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                All Emergency Blood Requests
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Monitor and respond to patients and hospitals with immediate transfusion needs
              </p>
            </div>

            <button
              onClick={() => onNavigate('emergency')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition"
            >
              <Plus size={14} />
              <span>Broadcast New Request</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {myRequests.map((req) => (
              <div key={req.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 font-bold text-sm flex items-center justify-center shrink-0 border border-red-100">
                    {req.bloodGroup}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-slate-900">{req.patientName}</h3>
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-red-100/80 text-red-700">
                        {req.unitsRequired} Units
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        req.status === 'Urgent' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {req.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-1">
                      {req.hospitalName}, {req.city}, {req.state} • Attendant: {req.attendantName} ({req.attendantPhone})
                    </p>

                    {req.medicalReason && (
                      <p className="text-xs text-slate-600 mt-1 italic">
                        Reason: {req.medicalReason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <a
                    href={`tel:${req.attendantPhone}`}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-black transition"
                  >
                    Call
                  </a>
                  <button
                    onClick={() => handleShareWhatsApp(req)}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 transition flex items-center gap-1"
                  >
                    <Share2 size={13} />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DIGITAL DONOR PASS */}
      {activeTab === 'pass' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            
            <div className="bg-gradient-to-r from-red-700 to-crimson-800 text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block">Official Donor Identity Pass</span>
                <span className="text-sm font-semibold">RaktSeva Voluntary Network</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-white text-red-600 font-bold text-lg flex items-center justify-center">
                {donorProfile?.bloodGroup || 'O+'}
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs text-slate-400 block font-medium">Donor Name</span>
                  <h3 className="text-lg font-bold text-slate-900">
                    {donorProfile?.name || user?.displayName || 'Ananya Sharma'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    ID: RK-{user?.uid ? user.uid.slice(0, 8).toUpperCase() : '84920194'}
                  </p>
                </div>

                <div className="w-16 h-16 bg-slate-100 rounded-xl p-2 flex items-center justify-center text-slate-700 border border-slate-200">
                  <QrCode size={44} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Primary Contact</span>
                  <span className="text-slate-800 font-semibold">{donorProfile?.phone || '+91 98451 22345'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Registered Location</span>
                  <span className="text-slate-800 font-semibold">{donorProfile?.city || 'Bengaluru'}, {donorProfile?.state || 'Karnataka'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Total Voluntary Donations</span>
                  <span className="text-slate-800 font-semibold">{donorProfile?.totalDonations || 8} donations</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Verification Status</span>
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <ShieldCheck size={14} />
                    Verified Lifesaver
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                <strong>Next Safe Donation Date:</strong> Under Indian NBTC guidelines, whole blood donation is safe every 90 days. Your body completely restores red blood cells within weeks.
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 4: PROFILE & PREFERENCES */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
          <div className="mb-5 pb-4 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Profile & Donor Preferences</h2>
            <p className="text-xs text-slate-500 mt-0.5">Update your contact details and voluntary availability</p>
          </div>

          {saveSuccess && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <Check size={14} className="text-emerald-600" />
              <span>Preferences saved successfully!</span>
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={settingsForm.name}
                onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number (WhatsApp)</label>
                <input
                  type="tel"
                  required
                  value={settingsForm.phone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                <input
                  type="text"
                  disabled
                  value={settingsForm.bloodGroup}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  required
                  value={settingsForm.city}
                  onChange={(e) => setSettingsForm({ ...settingsForm, city: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  required
                  value={settingsForm.state}
                  onChange={(e) => setSettingsForm({ ...settingsForm, state: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition"
              >
                Save Preferences
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
