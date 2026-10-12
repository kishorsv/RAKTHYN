import React, { useState } from 'react';
import { UserDashboard } from '../components/dashboard/UserDashboard';
import { INITIAL_EMERGENCY_REQUESTS, INITIAL_DONORS } from '../data/mockData';
import { EmergencyRequest, PageView } from '../types';

interface DashboardPageProps {
  onNavigate: (page: string, params?: any) => void;
  onOpenEmergencyModal?: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const [myRequests] = useState<EmergencyRequest[]>(INITIAL_EMERGENCY_REQUESTS);

  return (
    <UserDashboard
      onNavigate={(page: PageView) => onNavigate(page)}
      myRequests={myRequests}
      allDonors={INITIAL_DONORS}
    />
  );
};
