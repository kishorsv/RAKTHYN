import React from 'react';
import { AdminDashboardPage } from '../../pages/AdminDashboardPage';
import { Donor, EmergencyRequest } from '../../types';

interface AdminConsoleProps {
  donors?: Donor[];
  doctors?: any[];
  requests?: EmergencyRequest[];
  onVerifyDonor?: (donorId: string) => void;
  onFulfillRequest?: (reqId: string) => void;
}

export const AdminConsole: React.FC<AdminConsoleProps> = () => {
  return <AdminDashboardPage onNavigate={(_page) => {}} />;
};

export default AdminConsole;
