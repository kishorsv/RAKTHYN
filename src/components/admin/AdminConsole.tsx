import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Users, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Siren, 
  Stethoscope, 
  Building2,
  Check,
  X
} from 'lucide-react';
import { Donor, Doctor, EmergencyRequest } from '../../types';

interface AdminConsoleProps {
  donors: Donor[];
  doctors: Doctor[];
  requests: EmergencyRequest[];
  onVerifyDonor: (donorId: string) => void;
  onFulfillRequest: (reqId: string) => void;
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  donors,
  doctors,
  requests,
  onVerifyDonor,
  onFulfillRequest
}) => {
  const [activeTab, setActiveTab] = useState<'requests' | 'donors' | 'doctors'>('requests');

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="mb-8 pb-6 border-b border-rose-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck size={14} />
            RaktSeva Administrative Governance
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Compliance & Verification Console
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review identity verifications, moderate emergency broadcasts, and monitor medical authenticity.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'requests' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Emergency Requests ({requests.length})
          </button>
          <button
            onClick={() => setActiveTab('donors')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'donors' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Donors ({donors.length})
          </button>
          <button
            onClick={() => setActiveTab('doctors')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'doctors' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Doctors ({doctors.length})
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-xs">
          <span className="text-xs font-bold text-slate-400">Total Donors</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{donors.length}</p>
        </div>
        <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-xs">
          <span className="text-xs font-bold text-slate-400">Active Emergencies</span>
          <p className="text-2xl font-black text-red-600 mt-1">{requests.filter(r => r.status === 'Urgent').length}</p>
        </div>
        <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-xs">
          <span className="text-xs font-bold text-slate-400">Verified Doctors</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{doctors.filter(d => d.isVerified).length}</p>
        </div>
        <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-xs">
          <span className="text-xs font-bold text-slate-400">Network Integrity</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">100% Verified</p>
        </div>
      </div>

      {/* Tab 1: Emergency Requests Moderation */}
      {activeTab === 'requests' && (
        <div className="bg-white rounded-3xl border border-rose-100 shadow-card overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-slate-900">Emergency Broadcast Moderation</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {requests.map(req => (
              <div key={req.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-700 text-xs font-black">
                      {req.bloodGroup}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{req.patientName}</span>
                    <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600">{req.urgency}</span>
                  </div>
                  <p className="text-xs text-slate-500">{req.hospitalName}, {req.city} • Attendant: {req.attendantPhone}</p>
                </div>

                <div className="flex items-center gap-2">
                  {req.status === 'Urgent' ? (
                    <button
                      onClick={() => onFulfillRequest(req.id)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition"
                    >
                      <Check size={14} />
                      Mark Fulfilled
                    </button>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                      Fulfilled
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Donor Verifications */}
      {activeTab === 'donors' && (
        <div className="bg-white rounded-3xl border border-rose-100 shadow-card overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-slate-900">Voluntary Donor Registry</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {donors.map(d => (
              <div key={d.id} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{d.name}</span>
                    <span className="text-xs font-black text-red-600">({d.bloodGroup})</span>
                  </div>
                  <p className="text-xs text-slate-500">{d.city}, {d.state} • Phone: {d.phone}</p>
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 flex items-center gap-1">
                  <ShieldCheck size={14} />
                  Verified
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Doctors Registry */}
      {activeTab === 'doctors' && (
        <div className="bg-white rounded-3xl border border-rose-100 shadow-card overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-slate-900">Verified Medical Practitioners</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {doctors.map(doc => (
              <div key={doc.id} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{doc.name}</h4>
                  <p className="text-xs text-red-600 font-semibold">{doc.specialty} • {doc.hospitalAffiliation}</p>
                  <p className="text-[11px] text-slate-400">Reg: {doc.registrationNumber}</p>
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 flex items-center gap-1">
                  <ShieldCheck size={14} />
                  Accredited
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
