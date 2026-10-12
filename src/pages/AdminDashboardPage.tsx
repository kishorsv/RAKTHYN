import React, { useState } from 'react';
import { AdminConsole } from '../components/admin/AdminConsole';
import { INITIAL_DONORS, INITIAL_EMERGENCY_REQUESTS } from '../data/mockData';
import { INITIAL_VERIFIED_DOCTORS } from '../data/indiaDoctorsData';
import { Donor, EmergencyRequest, Doctor } from '../types';

interface AdminDashboardPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = () => {
  const [donors, setDonors] = useState<Donor[]>(INITIAL_DONORS);
  const [doctors] = useState<Doctor[]>(INITIAL_VERIFIED_DOCTORS);
  const [requests, setRequests] = useState<EmergencyRequest[]>(INITIAL_EMERGENCY_REQUESTS);

  const handleVerifyDonor = (donorId: string) => {
    setDonors((prev) =>
      prev.map((d) => (d.id === donorId ? { ...d, isVerified: true } : d))
    );
  };

  const handleFulfillRequest = (reqId: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: 'fulfilled' } : r))
    );
  };

  return (
    <AdminConsole
      donors={donors}
      doctors={doctors}
      requests={requests}
      onVerifyDonor={handleVerifyDonor}
      onFulfillRequest={handleFulfillRequest}
    />
  );
};
