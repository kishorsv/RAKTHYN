import React, { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useLanguage } from './contexts/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { FindDoctorsPage } from './pages/FindDoctorsPage';
import { DonorDirectory } from './components/donors/DonorDirectory';
import { RegisterDonor } from './components/donors/RegisterDonor';
import { EmergencyFeed } from './components/emergency/EmergencyFeed';
import { HospitalDirectory } from './components/hospitals/HospitalDirectory';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { NotificationsCenter } from './components/notifications/NotificationsCenter';
import { AdminConsole } from './components/admin/AdminConsole';
import { AiNavigator } from './components/ai/AiNavigator';
import { AboutResources } from './components/resources/AboutResources';
import { AuthModal } from './components/auth/AuthModals';
import { EmergencyRequestModal } from './components/EmergencyRequestModal';
import { FloatingAiWidget } from './components/FloatingAiWidget';
import { INITIAL_DONORS, INITIAL_HOSPITALS, INITIAL_DOCTORS, INITIAL_EMERGENCY_REQUESTS } from './data/mockData';
import { Donor, EmergencyRequest, NotificationItem, PageView } from './types';

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    userId: 'all',
    title: 'Emergency Blood Need in Bengaluru',
    message: 'Urgent B+ blood required at Victoria Hospital Trauma Center.',
    type: 'emergency',
    link: 'emergency',
    isRead: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'notif_2',
    userId: 'all',
    title: 'System Verification Active',
    message: 'Voluntary donor verification badge protocol is live across Karnataka & Delhi.',
    type: 'system',
    link: 'find-donors',
    isRead: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export default function App() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [searchParams, setSearchParams] = useState<any>({});
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [authModalState, setAuthModalState] = useState<{ isOpen: boolean; mode: 'login' | 'signup' }>({
    isOpen: false,
    mode: 'login',
  });

  const [donors, setDonors] = useState<Donor[]>(INITIAL_DONORS);
  const [emergencyRequests, setEmergencyRequests] = useState<EmergencyRequest[]>(INITIAL_EMERGENCY_REQUESTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const handleNavigate = (page: PageView | string, params: any = {}) => {
    setCurrentPage(page as PageView);
    setSearchParams(params);
  };

  const handleAddRequest = (newReq: EmergencyRequest) => {
    setEmergencyRequests((prev) => [newReq, ...prev]);
  };

  const handleRegisterDonor = (newDonor: Donor) => {
    setDonors((prev) => [newDonor, ...prev]);
  };

  const handleVerifyDonor = (donorId: string) => {
    setDonors((prev) =>
      prev.map((d) => (d.id === donorId ? { ...d, isVerified: true, badge: 'Verified Lifesaver' } : d))
    );
  };

  const handleFulfillRequest = (reqId: string) => {
    setEmergencyRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: 'fulfilled', fulfilledAt: new Date().toISOString() } : r))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            onNavigate={(page, params) => handleNavigate(page as PageView, params)}
            onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          />
        );

      case 'find-donors':
        return (
          <DonorDirectory
            donors={donors}
            initialBloodGroup={searchParams?.bloodGroup || 'All'}
            initialLocation={searchParams?.location || searchParams?.city || ''}
            onNavigateToRegister={() => handleNavigate('register-donor')}
            onSelectDonorForRequest={(_donor) => setIsEmergencyModalOpen(true)}
          />
        );

      case 'register-donor':
        return (
          <RegisterDonor
            onNavigate={handleNavigate}
            onDonorRegistered={(donor) => {
              handleRegisterDonor(donor);
              handleNavigate('dashboard');
            }}
          />
        );

      case 'emergency':
        return (
          <EmergencyFeed
            requests={emergencyRequests}
            onAddRequest={handleAddRequest}
          />
        );

      case 'hospitals':
        return <HospitalDirectory hospitals={INITIAL_HOSPITALS} />;

      case 'find-doctors':
        return <FindDoctorsPage onNavigate={(page, params) => handleNavigate(page as PageView, params)} />;

      case 'dashboard':
        return (
          <UserDashboard
            onNavigate={handleNavigate}
            myRequests={emergencyRequests.filter((r) => r.requesterId === user?.uid)}
            allDonors={donors}
          />
        );

      case 'notifications':
        return (
          <NotificationsCenter
            notifications={notifications}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onNavigate={handleNavigate}
          />
        );

      case 'admin':
        return (
          <AdminConsole
            donors={donors}
            doctors={INITIAL_DOCTORS}
            requests={emergencyRequests}
            onVerifyDonor={handleVerifyDonor}
            onFulfillRequest={handleFulfillRequest}
          />
        );

      case 'ai':
      case 'ai-assistant':
        return <AiNavigator />;

      case 'about':
      case 'how-it-works':
        return <AboutResources onNavigate={handleNavigate} />;

      case 'login':
        return (
          <HomePage
            onNavigate={(page, params) => handleNavigate(page as PageView, params)}
            onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          />
        );

      case 'register':
        return (
          <RegisterDonor
            onNavigate={handleNavigate}
            onDonorRegistered={(donor) => {
              handleRegisterDonor(donor);
              handleNavigate('dashboard');
            }}
          />
        );

      default:
        return (
          <HomePage
            onNavigate={(page, params) => handleNavigate(page as PageView, params)}
            onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-gray-900 font-sans selection:bg-rose-100 selection:text-red-700">
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => handleNavigate(page as PageView)}
      />

      <main className="flex-1">{renderCurrentPage()}</main>

      <Footer onNavigate={(page) => handleNavigate(page as PageView)} />

      {/* Global Persistent AI Assistant Widget */}
      <FloatingAiWidget
        currentPage={currentPage}
        onNavigate={(page) => handleNavigate(page as PageView)}
      />

      {/* Global Emergency Blood Broadcast Modal */}
      <EmergencyRequestModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        onSuccess={() => {
          handleNavigate('emergency');
        }}
      />

      {/* User Login/Signup Modal */}
      <AuthModal
        isOpen={authModalState.isOpen}
        mode={authModalState.mode}
        onClose={() => setAuthModalState({ ...authModalState, isOpen: false })}
        onSwitchMode={(mode) => setAuthModalState({ isOpen: true, mode })}
      />
    </div>
  );
}
