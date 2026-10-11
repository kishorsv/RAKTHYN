import React, { useState } from 'react';
import { 
  User, 
  Droplet, 
  Heart, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  QrCode, 
  AlertCircle,
  ArrowRight, 
  Plus, 
  Share2, 
  CheckCircle2, 
  Users, 
  Siren, 
  Building2, 
  Settings, 
  Check,
  LayoutDashboard,
  CreditCard,
  Sparkles,
  Menu,
  X,
  Printer,
  ChevronRight,
  Clock,
  Activity,
  Search,
  Filter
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean>(donorProfile?.isAvailable ?? true);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [requestFilter, setRequestFilter] = useState<'all' | 'Immediate' | 'Within 2 Hours'>('all');
  const [requestSearch, setRequestSearch] = useState('');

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
  const urgentRequestsCount = myRequests.filter(r => r.urgency === 'Immediate' || r.status === 'Urgent').length;
  const totalMyDonations = donorProfile?.totalDonations || 8;
  const livesSavedEst = totalMyDonations * 3;

  const handleShareWhatsApp = (req: EmergencyRequest) => {
    const message = `🚨 *URGENT BLOOD REQUIRED — RaktSeva* 🚨\n\nPatient: ${req.patientName}\nBlood Group: *${req.bloodGroup}* (${req.unitsRequired} Units)\nUrgency: *${req.urgency}*\nHospital: ${req.hospitalName}, ${req.city}\nAttendant: ${req.attendantName} (${req.attendantPhone})\n\nHelp save a life: https://raktkhoj-blood-donor.ai.studio`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handlePrintPass = () => {
    window.print();
  };

  // Filtered requests for emergency broadcasts tab
  const filteredRequests = myRequests.filter(req => {
    const matchesUrgency = requestFilter === 'all' || req.urgency === requestFilter;
    const matchesSearch = requestSearch === '' || 
      req.patientName.toLowerCase().includes(requestSearch.toLowerCase()) ||
      req.city.toLowerCase().includes(requestSearch.toLowerCase()) ||
      req.bloodGroup.toLowerCase().includes(requestSearch.toLowerCase()) ||
      req.hospitalName.toLowerCase().includes(requestSearch.toLowerCase());
    return matchesUrgency && matchesSearch;
  });

  // Navigation Items
  const navItems = [
    { 
      id: 'overview' as const, 
      label: 'Dashboard Overview', 
      icon: LayoutDashboard,
      badge: null
    },
    { 
      id: 'requests' as const, 
      label: 'Emergency Broadcasts', 
      icon: Siren,
      badge: myRequests.length > 0 ? myRequests.length : null,
      badgeColor: 'bg-red-100 text-red-700'
    },
    { 
      id: 'pass' as const, 
      label: 'Digital Donor Pass', 
      icon: CreditCard,
      badge: 'Verified',
      badgeColor: 'bg-emerald-100 text-emerald-700'
    },
    { 
      id: 'settings' as const, 
      label: 'Profile & Preferences', 
      icon: Settings,
      badge: null
    },
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50/70 text-slate-800">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Main Dashboard Grid with Sidebar & Content */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          
          {/* ========================================================
              1. SIDEBAR NAVIGATION (Desktop & Mobile Drawer)
             ======================================================== */}
          
          {/* Mobile Sidebar Overlay Backdrop */}
          {mobileMenuOpen && (
            <div 
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
            />
          )}

          {/* Sidebar Container */}
          <aside className={`
            fixed lg:static top-0 bottom-0 left-0 z-50
            w-72 sm:w-80 lg:w-64 xl:w-72 shrink-0
            bg-white lg:bg-transparent
            p-5 lg:p-0
            transition-transform duration-300 ease-in-out
            overflow-y-auto lg:overflow-visible
            shadow-2xl lg:shadow-none
            ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}>
            
            {/* Mobile Sidebar Close Button */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 lg:hidden">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center font-bold">
                  <Droplet size={18} className="fill-white" />
                </div>
                <span className="font-bold text-slate-900 text-base">RaktSeva Portal</span>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              
              {/* Sidebar Section 1: Main Tabs */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3 sm:p-4">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2 block">
                  Dashboard Menu
                </span>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`
                          w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-all
                          ${isActive 
                            ? 'bg-red-600 text-white shadow-xs' 
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400'} />
                          <span className="truncate">{item.label}</span>
                        </div>

                        {item.badge && (
                          <span className={`
                            px-2 py-0.5 rounded-full text-[11px] font-bold tracking-tight
                            ${isActive ? 'bg-white/20 text-white' : item.badgeColor || 'bg-slate-100 text-slate-600'}
                          `}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Sidebar Section 2: Quick Platform Directory */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3 sm:p-4">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2 block">
                  Healthcare Services
                </span>

                <div className="space-y-1">
                  <button
                    onClick={() => onNavigate('find-donors')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Users size={17} className="text-slate-400" />
                      <span>Find Donors</span>
                    </div>
                    <ChevronRight size={14} className="text-slate-300" />
                  </button>

                  <button
                    onClick={() => onNavigate('hospitals')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Building2 size={17} className="text-slate-400" />
                      <span>Hospitals</span>
                    </div>
                    <ChevronRight size={14} className="text-slate-300" />
                  </button>

                  <button
                    onClick={() => onNavigate('ai-assistant')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Sparkles size={17} className="text-red-500" />
                      <span>AI Assistant</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-600">
                      24/7
                    </span>
                  </button>
                </div>
              </div>

              {/* Sidebar Section 3: Donor Profile Mini-Card with Instant Switch */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4">
                <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-rose-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                    {donorProfile?.bloodGroup || 'O+'}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {donorProfile?.name || user?.displayName || 'Ananya Sharma'}
                    </h4>
                    <p className="text-xs text-slate-400 truncate">
                      {donorProfile?.city || 'Bengaluru'}, {donorProfile?.state || 'Karnataka'}
                    </p>
                  </div>
                </div>

                {/* Availability Switch */}
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="text-xs font-semibold text-slate-700 block">
                      Emergency Standby
                    </span>
                    <span className={`text-[11px] font-medium ${isAvailable ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {isAvailable ? 'Available Now' : 'Resting'}
                    </span>
                  </div>

                  <button
                    onClick={toggleAvailability}
                    role="switch"
                    aria-checked={isAvailable}
                    className={`
                      w-11 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer
                      ${isAvailable ? 'bg-emerald-500' : 'bg-slate-300'}
                    `}
                  >
                    <div className={`
                      bg-white w-4 h-4 rounded-full shadow-md transform transition-transform
                      ${isAvailable ? 'translate-x-5' : 'translate-x-0'}
                    `} />
                  </button>
                </div>
              </div>

            </div>
          </aside>

          {/* ========================================================
              2. MAIN DASHBOARD CONTENT AREA
             ======================================================== */}
          <main className="flex-1 min-w-0 w-full space-y-6 lg:space-y-7">
            
            {/* Top Dashboard Header Bar */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Title & Breadcrumbs */}
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 font-medium">
                    {/* Mobile Menu Trigger Button */}
                    <button
                      onClick={() => setMobileMenuOpen(true)}
                      className="lg:hidden p-1 -ml-1 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 flex items-center gap-1.5"
                    >
                      <Menu size={16} />
                      <span className="text-xs font-semibold">Menu</span>
                    </button>
                    <span className="hidden lg:inline text-slate-400">RaktSeva</span>
                    <span className="hidden lg:inline text-slate-300">/</span>
                    <span className="text-slate-400">Donor Portal</span>
                    <span className="text-slate-300">/</span>
                    <span className="text-red-600 font-semibold capitalize">
                      {activeTab === 'overview' ? 'Overview' : activeTab === 'requests' ? 'Broadcasts' : activeTab === 'pass' ? 'Medical ID' : 'Preferences'}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight leading-snug">
                    Welcome back, {donorProfile?.name || user?.displayName || 'Lifesaver'}
                  </h1>
                  <p className="text-sm text-slate-500 font-normal mt-0.5">
                    National Voluntary Donor ID: <span className="font-semibold text-slate-700">RK-{user?.uid ? user.uid.slice(0, 8).toUpperCase() : '84920194'}</span> • Blood Group: <span className="font-bold text-red-600">{donorProfile?.bloodGroup || 'O+'}</span>
                  </p>
                </div>

                {/* Top Action Buttons */}
                <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
                  {/* Availability Badge */}
                  <div className={`
                    hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold
                    ${isAvailable 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : 'bg-slate-50 text-slate-600 border-slate-200'}
                  `}>
                    <span className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                    <span>{isAvailable ? 'Ready for Transfusion' : 'Resting'}</span>
                  </div>

                  {/* Primary CTA: Broadcast Request */}
                  <button
                    onClick={() => onNavigate('emergency')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-xs hover:shadow-sm transition-all active:scale-95"
                  >
                    <Plus size={16} />
                    <span>Broadcast Request</span>
                  </button>
                </div>

              </div>
            </div>

            {/* ========================================================
                TAB 1: DASHBOARD OVERVIEW
               ======================================================== */}
            {activeTab === 'overview' && (
              <div className="space-y-6 lg:space-y-8">
                
                {/* 4 Balanced Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                  
                  {/* Metric 1 */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[13px] font-semibold text-slate-500">Registered Donors</span>
                      <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                        <Users size={18} />
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-[26px] font-bold text-slate-900 leading-none">
                        {totalDonorsCount.toLocaleString()}+
                      </div>
                      <p className="text-xs text-slate-400 mt-2">
                        Verified voluntary network in India
                      </p>
                    </div>
                  </div>

                  {/* Metric 2 */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[13px] font-semibold text-slate-500">Available on Standby</span>
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 size={18} />
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-[26px] font-bold text-slate-900 leading-none">
                        {availableDonorsCount.toLocaleString()}
                      </div>
                      <p className="text-xs text-emerald-600 font-medium mt-2">
                        Active & reachable for emergencies
                      </p>
                    </div>
                  </div>

                  {/* Metric 3 */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[13px] font-semibold text-slate-500">Urgent Broadcasts</span>
                      <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                        <Siren size={18} />
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-[26px] font-bold text-red-600 leading-none">
                        {urgentRequestsCount}
                      </div>
                      <p className="text-xs text-slate-400 mt-2">
                        Immediate hospital requirements
                      </p>
                    </div>
                  </div>

                  {/* Metric 4 */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[13px] font-semibold text-slate-500">Your Lifesaving Record</span>
                      <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                        <Heart size={18} className="fill-rose-600 text-rose-600" />
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-[26px] font-bold text-slate-900 leading-none">
                        {totalMyDonations} Times
                      </div>
                      <p className="text-xs text-rose-600 font-semibold mt-2">
                        ~{livesSavedEst} lives positively saved
                      </p>
                    </div>
                  </div>

                </div>

                {/* 2-Column Balanced Content Section */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-start">
                  
                  {/* Left Column (7 cols): Emergency Broadcasts Feed */}
                  <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    
                    <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 leading-snug">
                          Live Emergency Blood Broadcasts
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Verified critical requests needing immediate transfusion
                        </p>
                      </div>

                      <button
                        onClick={() => setActiveTab('requests')}
                        className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 shrink-0"
                      >
                        <span>View All ({myRequests.length})</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>

                    {/* Request Items */}
                    {myRequests.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {myRequests.slice(0, 4).map((req) => (
                          <div 
                            key={req.id} 
                            className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="flex items-start gap-3.5">
                              {/* Blood Group Badge */}
                              <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-100 text-red-600 font-bold text-base flex items-center justify-center shrink-0">
                                {req.bloodGroup}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                  <h3 className="text-sm font-bold text-slate-900">
                                    {req.patientName}
                                  </h3>
                                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                                    {req.unitsRequired} Units
                                  </span>
                                  <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                    req.urgency === 'Immediate'
                                      ? 'bg-red-50 text-red-700 border border-red-200/80'
                                      : 'bg-amber-50 text-amber-700 border border-amber-200/80'
                                  }`}>
                                    {req.urgency}
                                  </span>
                                </div>

                                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                                  <Building2 size={13} className="text-slate-400 shrink-0" />
                                  <span className="truncate">{req.hospitalName}, {req.city}</span>
                                </p>

                                <p className="text-xs text-slate-400 mt-0.5">
                                  Attendant: {req.attendantName} ({req.attendantPhone})
                                </p>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0">
                              <a
                                href={`tel:${req.attendantPhone}`}
                                className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                              >
                                <Phone size={12} />
                                <span>Call</span>
                              </a>
                              <button
                                onClick={() => handleShareWhatsApp(req)}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-emerald-700 hover:border-emerald-200 hover:bg-emerald-50/50 text-xs font-semibold transition-colors flex items-center gap-1.5"
                                title="Share on WhatsApp"
                              >
                                <Share2 size={12} />
                                <span>Share</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 px-4">
                        <AlertCircle size={36} className="mx-auto text-slate-300 mb-2" />
                        <h4 className="text-sm font-semibold text-slate-700">No active emergency requests</h4>
                        <p className="text-xs text-slate-400 mt-0.5">All broadcasts in your area are currently fulfilled.</p>
                      </div>
                    )}

                    <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>National Blood Helpline: 104 / 1910</span>
                      <button 
                        onClick={() => onNavigate('emergency')}
                        className="text-red-600 font-semibold hover:underline"
                      >
                        Open Emergency Feed →
                      </button>
                    </div>

                  </div>

                  {/* Right Column (5 cols): Digital Donor ID Preview + Standby Status */}
                  <div className="xl:col-span-5 space-y-6">
                    
                    {/* Digital Donor Pass Preview Card */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                      
                      {/* Crimson Header */}
                      <div className="bg-gradient-to-r from-red-700 to-crimson-800 text-white p-5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Droplet size={18} className="fill-white" />
                          <div>
                            <span className="text-xs font-bold uppercase tracking-wider block">RaktSeva Medical ID</span>
                            <span className="text-[11px] text-rose-200">National Voluntary Donor Pass</span>
                          </div>
                        </div>

                        <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-white/20 text-white uppercase tracking-wider">
                          {donorProfile?.badge || 'Gold Tier'}
                        </span>
                      </div>

                      {/* Pass Body */}
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div>
                            <span className="text-xs text-slate-400 block font-medium">Verified Lifesaver</span>
                            <h3 className="text-lg font-bold text-slate-900 leading-snug">
                              {donorProfile?.name || user?.displayName || 'Ananya Sharma'}
                            </h3>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                              <MapPin size={12} className="text-slate-400" />
                              <span>{donorProfile?.city || 'Bengaluru'}, {donorProfile?.state || 'Karnataka'}</span>
                            </p>
                          </div>

                          <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 text-red-600 font-extrabold text-lg flex items-center justify-center shrink-0">
                            {donorProfile?.bloodGroup || 'O+'}
                          </div>
                        </div>

                        {/* 3 Metric Counts */}
                        <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl text-center mb-4 border border-slate-100">
                          <div>
                            <span className="text-[11px] text-slate-400 font-medium block">Donations</span>
                            <span className="text-sm font-bold text-slate-900">{totalMyDonations} Times</span>
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-400 font-medium block">Lives Saved</span>
                            <span className="text-sm font-bold text-red-600">~{livesSavedEst}</span>
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-400 font-medium block">Status</span>
                            <span className="text-sm font-bold text-emerald-600">{isAvailable ? 'Active' : 'Resting'}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                          <span className="flex items-center gap-1.5 font-medium">
                            <ShieldCheck size={14} className="text-emerald-600" />
                            Medical Council Verified
                          </span>
                          <button
                            onClick={() => setActiveTab('pass')}
                            className="font-bold text-red-600 hover:text-red-700"
                          >
                            View Full Pass →
                          </button>
                        </div>
                      </div>

                    </div>

                    {/* Quick Standby Switch Card */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Voluntary Emergency Standby
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {isAvailable 
                            ? 'You are active. Verified regional hospitals can request your contact in critical transfusion crises.'
                            : 'You are currently resting. You will not receive emergency broadcast outreach.'}
                        </p>
                      </div>

                      <button
                        onClick={toggleAvailability}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 ${
                          isAvailable
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                            : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                        }`}
                      >
                        {isAvailable ? 'Available' : 'Resting'}
                      </button>
                    </div>

                    {/* Helpful Guideline Box */}
                    <div className="bg-rose-50/60 border border-rose-100 rounded-2xl p-5 text-xs text-slate-600 space-y-2">
                      <div className="flex items-center gap-2 font-bold text-slate-900">
                        <Activity size={16} className="text-red-600" />
                        <span>NBTC Safe Donation Interval</span>
                      </div>
                      <p className="leading-relaxed">
                        Under Indian National Blood Transfusion Council regulations, healthy donors can donate whole blood every 90 days. Hemoglobin levels typically replenish within 48 to 72 hours.
                      </p>
                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* ========================================================
                TAB 2: EMERGENCY BROADCASTS MANAGEMENT
               ======================================================== */}
            {activeTab === 'requests' && (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                
                {/* Header & Filter Controls */}
                <div className="p-5 sm:p-6 border-b border-slate-100 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Emergency Blood Broadcasts
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Monitor active requests, coordinate with attendants, and share verified alerts
                      </p>
                    </div>

                    <button
                      onClick={() => onNavigate('emergency')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition"
                    >
                      <Plus size={15} />
                      <span>Broadcast New Request</span>
                    </button>
                  </div>

                  {/* Search and Filter Row */}
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                    <div className="relative w-full sm:flex-1">
                      <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search by patient, city, hospital, or blood group..."
                        value={requestSearch}
                        onChange={(e) => setRequestSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:border-red-500 outline-hidden"
                      />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => setRequestFilter('all')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          requestFilter === 'all' 
                            ? 'bg-slate-900 text-white' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        All ({myRequests.length})
                      </button>
                      <button
                        onClick={() => setRequestFilter('Immediate')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          requestFilter === 'Immediate' 
                            ? 'bg-red-600 text-white' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Immediate
                      </button>
                      <button
                        onClick={() => setRequestFilter('Within 2 Hours')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          requestFilter === 'Within 2 Hours' 
                            ? 'bg-amber-600 text-white' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Within 2h
                      </button>
                    </div>
                  </div>
                </div>

                {/* Broadcasts List */}
                {filteredRequests.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {filteredRequests.map((req) => (
                      <div key={req.id} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 font-bold text-base flex items-center justify-center shrink-0 border border-red-100 shadow-xs">
                            {req.bloodGroup}
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-bold text-slate-900">{req.patientName}</h3>
                              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-red-50 text-red-700 border border-red-100">
                                {req.unitsRequired} Units
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                req.urgency === 'Immediate' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {req.urgency}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600">
                                Status: {req.status}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 flex items-center gap-1.5">
                              <Building2 size={13} className="text-slate-400 shrink-0" />
                              <span>{req.hospitalName}, {req.city}, {req.state}</span>
                            </p>

                            <p className="text-xs text-slate-500">
                              Attendant Contact: <strong>{req.attendantName}</strong> ({req.attendantPhone})
                            </p>

                            {req.medicalReason && (
                              <p className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1.5">
                                Medical Indication: {req.medicalReason}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                          <a
                            href={`tel:${req.attendantPhone}`}
                            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-black transition flex items-center gap-1.5"
                          >
                            <Phone size={13} />
                            <span>Call</span>
                          </a>
                          <button
                            onClick={() => handleShareWhatsApp(req)}
                            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-bold hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition flex items-center gap-1.5"
                          >
                            <Share2 size={13} />
                            <span>Share</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 px-4">
                    <AlertCircle size={40} className="mx-auto text-slate-300 mb-2" />
                    <h4 className="text-sm font-semibold text-slate-700">No matching broadcasts found</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Try clearing filters or search criteria.</p>
                  </div>
                )}

              </div>
            )}

            {/* ========================================================
                TAB 3: DIGITAL DONOR PASS (National Medical ID)
               ======================================================== */}
            {activeTab === 'pass' && (
              <div className="max-w-2xl mx-auto space-y-6">
                
                {/* Print/Download Button Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">National Voluntary Donor Pass</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Official digital identification recognized by certified Indian blood banks</p>
                  </div>

                  <button
                    onClick={handlePrintPass}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-700 text-xs font-semibold shadow-2xs transition"
                  >
                    <Printer size={14} />
                    <span>Print / Save PDF</span>
                  </button>
                </div>

                {/* Digital Card */}
                <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden">
                  
                  {/* Top Red Gradient Strip */}
                  <div className="bg-gradient-to-r from-red-700 via-crimson-800 to-rose-900 text-white p-6 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Droplet size={20} className="fill-white" />
                        <span className="text-sm font-black uppercase tracking-wider">RaktSeva Medical ID</span>
                      </div>
                      <span className="text-xs text-rose-200 block mt-0.5">National Voluntary Blood Donor Network • India</span>
                    </div>

                    <div className="w-14 h-14 rounded-2xl bg-white text-red-600 font-black text-xl flex items-center justify-center shadow-lg">
                      {donorProfile?.bloodGroup || 'O+'}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 sm:p-7 space-y-6">
                    
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Donor Name</span>
                        <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                          {donorProfile?.name || user?.displayName || 'Ananya Sharma'}
                        </h3>
                        <p className="text-xs text-slate-500 font-mono mt-1">
                          Pass Code: RK-{user?.uid ? user.uid.slice(0, 10).toUpperCase() : '8492019482'}
                        </p>
                      </div>

                      <div className="w-20 h-20 bg-slate-50 rounded-2xl p-2 flex items-center justify-center text-slate-800 border border-slate-200 shrink-0">
                        <QrCode size={56} />
                      </div>
                    </div>

                    {/* Key Attributes Grid */}
                    <div className="grid grid-cols-2 gap-4 pt-5 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-slate-400 font-semibold block mb-0.5">Phone Number</span>
                        <span className="text-slate-800 font-bold">{donorProfile?.phone || '+91 98451 22345'}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-semibold block mb-0.5">District & State</span>
                        <span className="text-slate-800 font-bold">{donorProfile?.city || 'Bengaluru'}, {donorProfile?.state || 'Karnataka'}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-semibold block mb-0.5">Total Lifesaving Donations</span>
                        <span className="text-slate-800 font-bold">{totalMyDonations} Times (~{livesSavedEst} Lives)</span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-semibold block mb-0.5">Verification Status</span>
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <ShieldCheck size={14} className="text-emerald-600" />
                          Verified Voluntary Donor
                        </span>
                      </div>
                    </div>

                    {/* Notice bar */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 leading-relaxed">
                      <strong>Transfusion Safety Protocol:</strong> Present this digital pass at certified blood donation camps and NABH-accredited transfusion centers. Whole blood donation is 100% voluntary, safe, and protected under the National Blood Policy.
                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* ========================================================
                TAB 4: PROFILE & PREFERENCES
               ======================================================== */}
            {activeTab === 'settings' && (
              <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-7">
                
                <div className="mb-6 pb-4 border-b border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900">Donor Profile & Preferences</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Update your verified contact credentials and notification availability
                  </p>
                </div>

                {saveSuccess && (
                  <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <Check size={15} className="text-emerald-600" />
                    <span>Your preferences were updated successfully!</span>
                  </div>
                )}

                <form onSubmit={handleSaveSettings} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Full Legal Name
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.name}
                      onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500 transition"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        WhatsApp Contact Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={settingsForm.phone}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Blood Group (Verified)
                      </label>
                      <input
                        type="text"
                        disabled
                        value={settingsForm.bloodGroup}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600 cursor-not-allowed"
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">Blood group can only be altered with a clinical lab report.</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        City / District
                      </label>
                      <input
                        type="text"
                        required
                        value={settingsForm.city}
                        onChange={(e) => setSettingsForm({ ...settingsForm, city: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        State
                      </label>
                      <input
                        type="text"
                        required
                        value={settingsForm.state}
                        onChange={(e) => setSettingsForm({ ...settingsForm, state: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Body Weight (kg)
                    </label>
                    <input
                      type="number"
                      min="45"
                      max="150"
                      value={settingsForm.weight}
                      onChange={(e) => setSettingsForm({ ...settingsForm, weight: e.target.value })}
                      className="w-full sm:w-48 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500 transition"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">Minimum 45 kg required by Indian NBTC guidelines.</span>
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs hover:shadow-sm transition"
                    >
                      Save Preferences
                    </button>
                  </div>
                </form>

              </div>
            )}

          </main>

        </div>

      </div>
    </div>
  );
};
