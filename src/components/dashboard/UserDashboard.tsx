import React from 'react';
import { DashboardPage } from '../../pages/DashboardPage';
import { EmergencyRequest, Donor } from '../../types';

interface UserDashboardProps {
  onNavigate: (page: string, params?: any) => void;
  myRequests?: EmergencyRequest[];
  allDonors?: Donor[];
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  onNavigate,
}) => {
  return (
    <DashboardPage
      onNavigate={onNavigate}
      onOpenEmergencyModal={() => onNavigate('emergency')}
    />
  );
};

export default UserDashboard;
