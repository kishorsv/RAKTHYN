import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Plus,
  MapPin,
  Clock,
  Phone,
  Building2,
  Filter,
  CheckCircle2,
  Users,
  ShieldAlert,
  Flame,
} from 'lucide-react';
import { EmergencyRequest, BloodGroup, ALL_BLOOD_GROUPS } from '../../types';
import { BloodGroupBadge } from '../BloodGroupBadge';
import { EmergencyRequestModal } from '../EmergencyRequestModal';

interface EmergencyFeedProps {
  requests: EmergencyRequest[];
  onAddRequest?: (newReq: EmergencyRequest) => void;
}

export const EmergencyFeed: React.FC<EmergencyFeedProps> = ({
  requests,
  onAddRequest,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'in_progress' | 'fulfilled'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contactRevealedId, setContactRevealedId] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (selectedGroup !== 'All' && r.bloodGroup !== selectedGroup) {
        return false;
      }
      if (statusFilter !== 'all') {
        const normStatus = (r.status || 'active').toLowerCase().replace(' ', '_');
        if (normStatus !== statusFilter) return false;
      }
      return true;
    });
  }, [requests, selectedGroup, statusFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Emergency Action Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 text-white rounded-xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-red-600/30 text-red-400 border border-red-500/30">
              <Flame className="w-4 h-4" />
            </span>
            <h1 className="text-[22px] sm:text-[24px] font-semibold text-white tracking-tight">
              Emergency Blood Broadcast Feed
            </h1>
          </div>
          <p className="text-[12.5px] sm:text-[13px] text-slate-300 max-w-2xl">
            Live patient transfusion alerts. Verified voluntary donors in the matching city receive prioritized alerts.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[12.5px] font-medium shadow-xs transition-colors flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Post Emergency Request</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              Filter by Blood Group
            </label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] font-medium text-slate-800 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            >
              <option value="All">All Blood Groups Needed</option>
              {ALL_BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-7">
            <label className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              Status Filter
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'all', label: 'All Statuses' },
                { id: 'active', label: 'Critical / Active' },
                { id: 'in_progress', label: 'In Progress' },
                { id: 'fulfilled', label: 'Fulfilled' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id as any)}
                  className={`h-9 px-2 text-[12px] font-medium rounded-lg border transition-colors truncate ${
                    statusFilter === tab.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Feed List */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 text-center shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="text-[15px] font-medium text-slate-800">No emergency requests in this view</h3>
          <p className="text-[12.5px] text-slate-500 max-w-md mx-auto">
            There are currently no active emergency requests matching the selected filters.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-2 h-8.5 px-3.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12px] font-medium transition-colors"
          >
            Post a Patient Need
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRequests.map((req) => {
            const isFulfilled = req.status === 'fulfilled' || req.status === 'Fulfilled';
            const isInProgress = req.status === 'in_progress' || req.status === 'In Progress';
            const isCritical = !isFulfilled && !isInProgress;

            return (
              <div
                key={req.id}
                className={`bg-white rounded-xl border p-5 shadow-xs transition-all flex flex-col justify-between ${
                  isCritical
                    ? 'border-red-200/90 hover:border-red-300'
                    : isFulfilled
                    ? 'border-emerald-200/70 opacity-90'
                    : 'border-amber-200/80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <BloodGroupBadge bloodGroup={req.bloodGroup} size="lg" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[15px] font-semibold text-slate-900 leading-tight">
                            {req.patientName || 'Emergency Patient'}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                              isFulfilled
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : isInProgress
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isFulfilled ? 'bg-emerald-500' : isInProgress ? 'bg-amber-500' : 'bg-red-500 animate-ping'
                              }`}
                            />
                            {isFulfilled ? 'Fulfilled' : isInProgress ? 'In Progress' : 'Critical Need'}
                          </span>
                        </div>
                        <span className="text-[12px] text-slate-500 font-medium mt-0.5 block">
                          Units Required: <strong className="text-slate-800 font-semibold">{req.unitsRequired || 1} Units</strong>
                        </span>
                      </div>
                    </div>

                    <span className="text-[11px] text-slate-400 shrink-0">
                      {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : 'Just now'}
                    </span>
                  </div>

                  <div className="space-y-1.5 p-3 rounded-lg bg-slate-50/80 border border-slate-100 text-[12px] text-slate-600 mb-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-medium text-slate-800">{req.hospitalName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{req.hospitalAddress ? `${req.hospitalAddress}, ` : ''}{req.city}{req.state ? `, ${req.state}` : ''}</span>
                    </div>
                    {(req.medicalReason || req.reason) && (
                      <p className="text-[11.5px] text-slate-500 pt-1 border-t border-slate-200/60 line-clamp-2">
                        Reason: {req.medicalReason || req.reason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-[11.5px] text-slate-500">
                    Attendant: <span className="font-medium text-slate-700">{req.attendantName || req.requesterName || 'Emergency Desk'}</span>
                  </div>

                  <div>
                    {contactRevealedId === req.id ? (
                      <a
                        href={`tel:${req.attendantPhone || req.requesterPhone || '+911126594405'}`}
                        className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-medium transition-colors inline-flex items-center gap-1.5"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{req.attendantPhone || req.requesterPhone || 'Call Desk'}</span>
                      </a>
                    ) : (
                      <button
                        onClick={() => setContactRevealedId(req.id)}
                        className="h-8 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12px] font-medium transition-colors flex items-center gap-1.5"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Connect to Donate</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <EmergencyRequestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          setIsModalOpen(false);
        }}
      />
    </div>
  );
};
