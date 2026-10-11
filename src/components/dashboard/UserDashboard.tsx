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
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { EmergencyRequest, PageView } from '../../types';

interface UserDashboardProps {
  onNavigate: (page: PageView) => void;
  myRequests: EmergencyRequest[];
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ onNavigate, myRequests }) => {
  const { user, donorProfile, updateDonorProfile } = useAuth();

  const [isAvailable, setIsAvailable] = useState<boolean>(donorProfile?.isAvailable ?? true);

  const toggleAvailability = () => {
    const next = !isAvailable;
    setIsAvailable(next);
    updateDonorProfile({ isAvailable: next });
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-rose-100">
        <div>
          <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
            Personal Healthcare Dashboard
          </span>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
            Welcome back, {user?.displayName || 'Lifesaver'}!
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your voluntary donor status, active emergency requests, and lifesaver badge.
          </p>
        </div>

        <button
          onClick={() => onNavigate('emergency')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm transition"
        >
          <span>Create Emergency Request</span>
          <ArrowRight size={14} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: Digital Donor Card */}
        <div className="lg:col-span-5">
          <div className="bg-gradient-to-br from-red-600 via-rose-600 to-crimson-800 rounded-3xl p-6 sm:p-7 text-white shadow-xl shadow-red-600/30 relative overflow-hidden">
            {/* Background ECG line */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <svg className="w-full h-full" viewBox="0 0 400 200">
                <path d="M0 100 H150 L170 50 L190 150 L210 80 L230 110 L250 100 H400" stroke="white" strokeWidth="4" fill="none" />
              </svg>
            </div>

            <div className="flex items-start justify-between mb-8 relative z-10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                  <Droplet size={18} className="fill-white" />
                </div>
                <div>
                  <span className="text-lg font-black tracking-tight">RAKTHYN</span>
                  <span className="block text-[9px] uppercase tracking-widest text-rose-200">Donor Pass</span>
                </div>
              </div>

              <div className="w-16 h-16 rounded-2xl bg-white text-red-600 font-black text-2xl flex items-center justify-center shadow-lg">
                {donorProfile?.bloodGroup || 'O+'}
              </div>
            </div>

            <div className="mb-6 relative z-10">
              <span className="text-[11px] text-rose-200 uppercase font-semibold">Verified Donor</span>
              <h3 className="text-xl font-black">{user?.displayName || 'Ananya Sharma'}</h3>
              <p className="text-xs text-rose-100 flex items-center gap-1 mt-0.5">
                <MapPin size={13} />
                {donorProfile?.city || 'Bengaluru'}, {donorProfile?.state || 'Karnataka'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/20 text-center relative z-10">
              <div>
                <span className="text-[10px] uppercase text-rose-200">Total Donated</span>
                <span className="block text-sm font-black">{donorProfile?.totalDonations || 8}x</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-rose-200">Lives Saved</span>
                <span className="block text-sm font-black">{(donorProfile?.totalDonations || 8) * 3}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-rose-200">Honor Badge</span>
                <span className="block text-xs font-black text-amber-300 truncate">{donorProfile?.badge || 'Gold'}</span>
              </div>
            </div>
          </div>

          {/* Availability Toggle Box */}
          <div className="mt-6 bg-white rounded-3xl p-6 border border-rose-100 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Voluntary Availability</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isAvailable ? 'You can be reached for emergency blood needs' : 'You are currently taking a recovery rest'}
                </p>
              </div>

              <button
                onClick={toggleAvailability}
                className={`px-4 py-2 rounded-full text-xs font-black transition ${
                  isAvailable ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {isAvailable ? 'Available' : 'Resting'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Col: Active Emergency Requests Posted / History */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-rose-100 shadow-card">
            <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center justify-between">
              <span>Your Broadcasted Emergency Requests</span>
              <span className="text-xs font-bold text-red-600 bg-rose-50 px-3 py-1 rounded-full">
                {myRequests.length} Active
              </span>
            </h3>

            {myRequests.length > 0 ? (
              <div className="space-y-4">
                {myRequests.map((req) => (
                  <div key={req.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-700 text-[10px] font-black">
                          {req.bloodGroup}
                        </span>
                        <span className="text-xs font-bold text-slate-800">{req.patientName}</span>
                      </div>
                      <p className="text-xs text-slate-500">{req.hospitalName}, {req.city}</p>
                    </div>

                    <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 border border-dashed border-slate-200 rounded-2xl">
                <AlertCircle size={32} className="mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-500">You haven't posted any emergency requests yet.</p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
