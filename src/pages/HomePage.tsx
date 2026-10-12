import React, { useEffect, useState } from 'react';
import {
  Search,
  Droplet,
  Heart,
  AlertTriangle,
  UserPlus,
  ShieldCheck,
  CheckCircle2,
  Users,
  Activity,
  ArrowRight,
  Clock,
  MapPin,
  ChevronRight,
  Info,
  Building2,
  Stethoscope,
} from 'lucide-react';
import { BloodGroup, ALL_BLOOD_GROUPS, BLOOD_COMPATIBILITY, EmergencyRequest } from '../types';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { useLanguage } from '../contexts/LanguageContext';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface HomePageProps {
  onNavigate: (page: string, params?: any) => void;
  onOpenEmergencyModal: () => void;
}

interface PlatformStats {
  totalDonors: number;
  activeDonors: number;
  verifiedDonors: number;
  totalRequests: number;
  activeRequests: number;
  fulfilledRequests: number;
  bloodGroupCounts: Record<string, number>;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenEmergencyModal,
}) => {
  const { t } = useLanguage();
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('O+');
  const [citySearch, setCitySearch] = useState('');
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [activeEmergencies, setActiveEmergencies] = useState<EmergencyRequest[]>([]);
  const [loadingEmergencies, setLoadingEmergencies] = useState(true);

  // Compatibility Interactive tool state
  const [compatGroup, setCompatGroup] = useState<BloodGroup>('O+');

  useEffect(() => {
    // 1. Fetch real stats directly from Cloud Firestore
    const fetchStats = async () => {
      try {
        const donorsSnap = await getDocs(collection(db, 'donors'));
        const requestsSnap = await getDocs(collection(db, 'emergency_requests'));
        let activeDonors = 0;
        let verifiedDonors = 0;
        const bloodGroupCounts: Record<string, number> = {
          'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0,
        };
        donorsSnap.forEach((d) => {
          const data = d.data();
          if (data.isAvailable) activeDonors += 1;
          if (data.isVerified) verifiedDonors += 1;
          if (data.bloodGroup && bloodGroupCounts[data.bloodGroup] !== undefined) {
            bloodGroupCounts[data.bloodGroup] += 1;
          }
        });
        let activeRequests = 0;
        let fulfilledRequests = 0;
        requestsSnap.forEach((r) => {
          const data = r.data();
          if (data.status === 'active' || data.status === 'in_progress') activeRequests += 1;
          if (data.status === 'fulfilled') fulfilledRequests += 1;
        });
        setStats({
          totalDonors: donorsSnap.size,
          activeDonors,
          verifiedDonors,
          totalRequests: requestsSnap.size,
          activeRequests,
          fulfilledRequests,
          bloodGroupCounts,
        });
      } catch (err) {
        console.warn('Failed to load stats from database:', err);
      }
    };

    // 2. Fetch live active emergency requests from Firestore
    const fetchEmergencies = async () => {
      try {
        const q = query(
          collection(db, 'emergency_requests'),
          where('status', '==', 'active'),
          limit(4)
        );
        const snap = await getDocs(q);
        const items: EmergencyRequest[] = [];
        snap.forEach((d) => items.push({ id: d.id, ...d.data() } as EmergencyRequest));
        setActiveEmergencies(items);
      } catch (err) {
        console.warn('Emergencies fetch error:', err);
      } finally {
        setLoadingEmergencies(false);
      }
    };

    fetchStats();
    fetchEmergencies();
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('find-donors', { bloodGroup: selectedGroup, city: citySearch });
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-rose-50 via-white to-white pt-10 pb-16 border-b border-rose-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 bg-zinc-950 text-white text-xs font-bold px-4 py-1.5 rounded-full border border-zinc-800 shadow-md">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
              <span className="text-zinc-200">RAKTHYN</span>
              <span className="text-zinc-400">•</span>
              <span className="text-red-400 font-semibold">Innovation That Connects Lives.</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 tracking-tight leading-tight">
              Every Drop <span className="text-red-600">Saves a Life.</span>
              <br />
              <span className="text-gray-800 text-3xl sm:text-4xl lg:text-5xl font-extrabold">
                Find Donors Near You in Real Time.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
              RAKTHYN connects patients with genuine voluntary donors without middlemen. Verified phone privacy, instant notifications, and all 8 blood groups supported across India.
            </p>

            {/* Quick Search Card */}
            <div className="pt-4 max-w-2xl mx-auto">
              <form
                onSubmit={handleQuickSearch}
                className="bg-white p-3 sm:p-4 rounded-2xl shadow-xl border border-rose-100 flex flex-col sm:flex-row items-center gap-3"
              >
                <div className="w-full sm:w-1/3">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase text-left mb-1 pl-1">
                    {t('label_blood_group', 'Blood Group')}
                  </label>
                  <select
                    value={selectedGroup}
                    onChange={(e) => setSelectedGroup(e.target.value as any)}
                    className="w-full bg-rose-50/50 border border-rose-200 text-red-700 font-bold rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="ALL">All Blood Groups</option>
                    {ALL_BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="w-full sm:w-1/2">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase text-left mb-1 pl-1">
                    {t('label_city', 'City / Location')}
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="e.g. Delhi, Mumbai, Bengaluru..."
                      value={citySearch}
                      onChange={(e) => setCitySearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>

                <div className="w-full sm:w-auto sm:self-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md shadow-red-200 transition-all hover:scale-105 text-sm"
                  >
                    <Search className="w-4 h-4" />
                    <span>{t('btn_search', 'Search')}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                onClick={() => onNavigate('hospitals')}
                className="flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-red-600 bg-white border border-gray-200 hover:border-red-300 px-4 py-2 rounded-xl transition-colors shadow-2xs"
              >
                <Building2 className="w-4 h-4 text-red-600" />
                <span>Browse India Hospitals</span>
              </button>
              <button
                onClick={() => onNavigate('find-doctors')}
                className="flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-emerald-700 bg-white border border-gray-200 hover:border-emerald-300 px-4 py-2 rounded-xl transition-colors shadow-2xs"
              >
                <Stethoscope className="w-4 h-4 text-emerald-600" />
                <span>Find Doctors</span>
              </button>
              <button
                onClick={() => onNavigate('register-donor')}
                className="flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-red-600 bg-white border border-gray-200 hover:border-red-300 px-4 py-2 rounded-xl transition-colors shadow-2xs"
              >
                <UserPlus className="w-4 h-4 text-red-600" />
                <span>Become a Voluntary Donor</span>
              </button>
              <button
                onClick={onOpenEmergencyModal}
                className="flex items-center gap-2 text-sm font-bold text-red-700 bg-rose-100/70 hover:bg-rose-100 border border-rose-200 px-4 py-2 rounded-xl transition-colors shadow-2xs"
              >
                <AlertTriangle className="w-4 h-4 text-red-600 animate-pulse" />
                <span>Post Emergency Blood Need</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Real Platform Statistics (Database Verified) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-red-200">
          <div className="flex flex-col md:flex-row items-center justify-between pb-6 border-b border-red-500/40 gap-4">
            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-rose-200">
                Live Database Telemetry
              </span>
              <h3 className="text-2xl font-black">Verified Platform Metrics</h3>
            </div>
            <div className="flex items-center gap-2 text-xs bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Real-Time Cloud Firestore Sync</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-rose-200 text-xs font-semibold">
                <Users className="w-4 h-4" />
                <span>Total Donors</span>
              </div>
              <p className="text-3xl sm:text-4xl font-black tracking-tight">
                {stats ? stats.totalDonors : '...'}
              </p>
              <p className="text-[11px] text-rose-100">Registered across India</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-rose-200 text-xs font-semibold">
                <Activity className="w-4 h-4" />
                <span>Available Now</span>
              </div>
              <p className="text-3xl sm:text-4xl font-black tracking-tight text-emerald-300">
                {stats ? stats.activeDonors : '...'}
              </p>
              <p className="text-[11px] text-rose-100">Ready to donate immediately</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-rose-200 text-xs font-semibold">
                <AlertTriangle className="w-4 h-4" />
                <span>Active Emergencies</span>
              </div>
              <p className="text-3xl sm:text-4xl font-black tracking-tight text-amber-300">
                {stats ? stats.activeRequests : '...'}
              </p>
              <p className="text-[11px] text-rose-100">Patients seeking urgent blood</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-rose-200 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Fulfilled Requests</span>
              </div>
              <p className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                {stats ? stats.fulfilledRequests : '...'}
              </p>
              <p className="text-[11px] text-rose-100">Lives assisted through network</p>
            </div>
          </div>
        </div>
      </section>

      {/* Active Emergency Requests Bulletin */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 animate-bounce" />
              <span>Urgent Bulletin</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              Live Emergency Blood Requests
            </h2>
            <p className="text-sm text-gray-500">
              Hospitals and patients requiring urgent blood transfusions right now.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenEmergencyModal}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-colors"
            >
              + Post Emergency
            </button>
            <button
              onClick={() => onNavigate('emergency')}
              className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loadingEmergencies ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/3" />
                <div className="h-6 bg-gray-200 rounded w-2/3" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : activeEmergencies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeEmergencies.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-2xl p-5 border border-rose-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-red-600" />
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded">
                        {req.urgencyLevel || 'Critical'}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">
                      Patient: {req.patientName}
                    </h4>
                    <p className="text-xs text-gray-600 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span>{req.hospitalName}, {req.city}</span>
                    </p>
                  </div>
                  <div className="text-center">
                    <BloodGroupBadge bloodGroup={req.bloodGroup} size="lg" />
                    <p className="text-[11px] font-semibold text-gray-500 mt-1">
                      {req.unitsRequired} {req.unitsRequired === 1 ? 'Unit' : 'Units'}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-gray-600 mt-3 bg-gray-50 p-2.5 rounded-xl line-clamp-2">
                  <span className="font-semibold text-gray-700">Reason: </span>
                  {req.reason || 'Urgent medical transfusion needed'}
                </p>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500">
                    Contact: {req.requesterName} ({req.requesterPhone})
                  </span>
                  <a
                    href={`tel:${req.requesterPhone}`}
                    className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>Call Hospital/Attendant</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-rose-50/50 rounded-2xl p-8 text-center border border-rose-100">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
            <h4 className="font-bold text-gray-800">No Pending Emergency Alerts</h4>
            <p className="text-xs text-gray-500 max-w-md mx-auto mt-1">
              Currently all active emergency requests have been attended to or fulfilled. If you or a loved one requires blood, post an alert immediately.
            </p>
            <button
              onClick={onOpenEmergencyModal}
              className="mt-4 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors shadow-xs"
            >
              Post Emergency Blood Request
            </button>
          </div>
        )}
      </section>

      {/* Interactive Blood Group Compatibility Tool */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-sm">
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-red-600 uppercase tracking-wider mb-1">
              <Droplet className="w-4 h-4 fill-red-600" />
              <span>Scientific Compatibility Guide</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              Interactive Blood Compatibility Matrix
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Select any blood group below to see compatible donors and recipients based on ABO and Rh antigens.
            </p>
          </div>

          {/* Blood group selector pills */}
          <div className="flex flex-wrap gap-2.5 mb-8">
            {ALL_BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                onClick={() => setCompatGroup(bg)}
                className={`px-4 py-2 rounded-xl text-sm font-black transition-all ${
                  compatGroup === bg
                    ? 'bg-red-600 text-white shadow-md shadow-red-200 scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-rose-50 hover:text-red-600'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>

          {/* Matrix Display Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Can Donate To */}
            <div className="bg-rose-50/60 rounded-2xl p-6 border border-rose-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase text-red-600">You Can Donate Blood To</span>
                  <h4 className="text-xl font-black text-gray-900">
                    Group {compatGroup} Donors Can Give To:
                  </h4>
                </div>
                <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-xs">
                  {BLOOD_COMPATIBILITY[compatGroup].give.length}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {BLOOD_COMPATIBILITY[compatGroup].give.map((target) => (
                  <BloodGroupBadge key={target} bloodGroup={target} size="lg" />
                ))}
              </div>
              {compatGroup === 'O-' && (
                <div className="bg-amber-100/70 border border-amber-300 text-amber-900 text-xs p-3 rounded-xl flex items-center gap-2">
                  <Info className="w-4 h-4 shrink-0 text-amber-700" />
                  <span><strong>Universal Red Cell Donor:</strong> O- blood can be given to patients of any blood group in emergency resuscitations!</span>
                </div>
              )}
            </div>

            {/* Can Receive From */}
            <div className="bg-blue-50/60 rounded-2xl p-6 border border-blue-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase text-blue-600">You Can Receive Blood From</span>
                  <h4 className="text-xl font-black text-gray-900">
                    Group {compatGroup} Patients Can Receive From:
                  </h4>
                </div>
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                  {BLOOD_COMPATIBILITY[compatGroup].receive.length}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {BLOOD_COMPATIBILITY[compatGroup].receive.map((source) => (
                  <BloodGroupBadge key={source} bloodGroup={source} size="lg" />
                ))}
              </div>
              {compatGroup === 'AB+' && (
                <div className="bg-emerald-100/70 border border-emerald-300 text-emerald-900 text-xs p-3 rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
                  <span><strong>Universal Recipient:</strong> AB+ patients can safely receive red blood cells from any blood group!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase text-red-600 tracking-wider">
            Safe & Direct Protocol
          </span>
          <h2 className="text-3xl font-black text-gray-900 mt-1">
            How RAKTHYN Works
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            A secure 4-step framework protecting voluntary donor privacy while saving lives.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Search Donors',
              desc: 'Filter verified voluntary donors by exact blood group, city, or proximity radius.',
              icon: Search,
            },
            {
              step: '02',
              title: 'Consent Request',
              desc: 'Submit a medical contact request. Donors are notified in real-time without exposing their number to crawlers.',
              icon: ShieldCheck,
            },
            {
              step: '03',
              title: 'Donor Approves',
              desc: 'The voluntary donor reviews your emergency situation and grants one-click approval.',
              icon: CheckCircle2,
            },
            {
              step: '04',
              title: 'Save a Life',
              desc: 'Direct phone number is revealed. Coordinate directly at the authorized blood bank or hospital.',
              icon: Heart,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs hover:border-red-200 transition-colors relative"
              >
                <div className="text-4xl font-black text-rose-100 absolute top-4 right-4">
                  {item.step}
                </div>
                <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-gray-900 text-lg mb-2">{item.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Voluntary Donor Eligibility Guidelines */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gray-50 rounded-3xl p-6 sm:p-8 border border-gray-200">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase text-red-600 tracking-wider">
                Medical Eligibility Standards
              </span>
              <h3 className="text-2xl font-black text-gray-900">
                Are You Eligible to Donate Blood?
              </h3>
              <p className="text-xs text-gray-600 max-w-xl">
                According to the National Blood Transfusion Council (NBTC) of India, standard voluntary donors must meet the following criteria:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-500">Age Bracket</span>
                  <p className="font-bold text-sm text-gray-900">18 – 65 Years</p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-500">Minimum Weight</span>
                  <p className="font-bold text-sm text-gray-900">&ge; 45 kg</p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-500">Hemoglobin</span>
                  <p className="font-bold text-sm text-gray-900">&ge; 12.5 g/dL</p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-500">Donation Gap</span>
                  <p className="font-bold text-sm text-gray-900">90 Days</p>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <button
                onClick={() => onNavigate('register-donor')}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3.5 rounded-2xl shadow-md transition-all hover:scale-105 flex items-center gap-2 text-sm"
              >
                <UserPlus className="w-5 h-5" />
                <span>Register as a Donor Now</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
