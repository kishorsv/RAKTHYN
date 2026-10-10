import React, { useState } from 'react';
import { X, Send, ShieldAlert, CheckCircle, AlertCircle, Phone, User, FileText } from 'lucide-react';
import { DonorProfile } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { BloodGroupBadge } from './BloodGroupBadge';
import { doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface ContactDonorModalProps {
  donor: DonorProfile;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ContactDonorModal: React.FC<ContactDonorModalProps> = ({
  donor,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user, profile } = useAuth();
  const [requesterName, setRequesterName] = useState(profile?.displayName || '');
  const [requesterPhone, setRequesterPhone] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('You must be logged in to request contact with a voluntary donor.');
      return;
    }

    if (!requesterName.trim() || !requesterPhone.trim() || !reason.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (requesterPhone.trim().length < 10) {
      setError('Please provide a valid 10-digit phone number.');
      return;
    }

    setLoading(true);
    setError(null);

    const reqId = `cr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const notifId = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const logId = `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    try {
      // 1. Write contact request document
      await setDoc(doc(db, 'contact_requests', reqId), {
        id: reqId,
        requesterId: user.uid,
        requesterName: requesterName.trim(),
        requesterPhone: requesterPhone.trim(),
        donorId: donor.id,
        donorUserId: donor.userId,
        reason: reason.trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // 2. Notify target donor
      await setDoc(doc(db, 'notifications', notifId), {
        id: notifId,
        userId: donor.userId,
        title: 'New Emergency Contact Request',
        message: `${requesterName.trim()} urgently requested your contact details for a patient: "${reason.trim()}"`,
        type: 'contact_request',
        link: '/dashboard',
        isRead: false,
        createdAt: new Date().toISOString(),
      });

      // 3. Append audit log
      try {
        await setDoc(doc(db, 'audit_logs', logId), {
          id: logId,
          actorId: user.uid,
          actorEmail: user.email || '',
          action: 'CONTACT_REQUEST_CREATED',
          targetType: 'donor',
          targetId: donor.id,
          details: `Contact request ${reqId} created by ${requesterName} for donor ${donor.fullName}`,
          timestamp: new Date().toISOString(),
        });
      } catch (logErr) {
        console.warn('Audit log write note:', logErr);
      }

      setSubmitted(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Failed to submit contact request:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, `contact_requests/${reqId}`);
      } catch (structuredErr) {
        setError(structuredErr instanceof Error ? structuredErr.message : 'Database write error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Request Donor Contact</h3>
              <p className="text-xs text-rose-100">Consent-based medical communication</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {submitted ? (
            <div className="text-center py-8 space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-gray-900">Contact Request Sent!</h4>
              <p className="text-sm text-gray-600 max-w-sm mx-auto">
                We have notified <span className="font-semibold text-gray-900">{donor.fullName}</span>. As soon as they accept your emergency request, their direct contact details will be revealed in your dashboard.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Target Donor Info Card */}
              <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">{donor.fullName}</span>
                    <BloodGroupBadge bloodGroup={donor.bloodGroup} size="sm" />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Location: {donor.city}, {donor.state} • {donor.isAvailable ? 'Available to donate' : 'Currently unavailable'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                    Phone Protected
                  </span>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Your Name (Patient / Attendant) *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={requesterName}
                      onChange={(e) => setRequesterName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Your Direct Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      value={requesterPhone}
                      onChange={(e) => setRequesterPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">
                    The donor will receive this number so they can call you if they accept.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Urgent Need Reason & Hospital Details *
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <textarea
                      required
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g. Patient undergoing open-heart surgery at AIIMS Hospital, New Delhi. Need 2 units urgently by tonight."
                      className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Privacy Notice */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-[11px] text-gray-500">
                <span className="font-semibold text-gray-700">Privacy Safeguard:</span> RaktKhoj ensures that voluntary donors are not harassed by automated calls. The donor will review your message and grant explicit consent to share their phone number.
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-xl shadow-sm transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>{loading ? 'Submitting...' : 'Send Contact Request'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
