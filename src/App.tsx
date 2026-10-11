import React, { useState, useEffect } from 'react';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { HeroSection } from './components/home/HeroSection';
import { StatsBar } from './components/home/StatsBar';
import { HowItWorks } from './components/home/HowItWorks';
import { BloodGroupCards } from './components/home/BloodGroupCards';
import { BecomeDonorBanner } from './components/home/BecomeDonorBanner';
import { EmergencyRequestBanner } from './components/home/EmergencyRequestBanner';
import { TrustSection } from './components/home/TrustSection';
import { TestimonialSection } from './components/home/TestimonialSection';
import { BloodCompatibilityMatrix } from './components/home/BloodCompatibilityMatrix';
import { DonorDirectory } from './components/donors/DonorDirectory';
import { RegisterDonor } from './components/donors/RegisterDonor';
import { HospitalDirectory } from './components/hospitals/HospitalDirectory';
import { DoctorDirectory } from './components/doctors/DoctorDirectory';
import { EmergencyFeed } from './components/emergency/EmergencyFeed';
import { AiNavigator } from './components/ai/AiNavigator';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { AdminConsole } from './components/admin/AdminConsole';
import { AboutResources } from './components/resources/AboutResources';
import { NotificationsCenter } from './components/notifications/NotificationsCenter';
import { AuthModal } from './components/auth/AuthModals';
import { 
  INITIAL_HOSPITALS, 
  INITIAL_DOCTORS, 
  INITIAL_DONORS, 
  INITIAL_EMERGENCY_REQUESTS 
} from './data/mockData';
import { 
  Donor, 
  Hospital, 
  Doctor, 
  EmergencyRequest, 
  NotificationItem, 
  PageView,
  BloodGroup 
} from './types';
import { db } from './config/firebase';
import { collection, onSnapshot } from 'firebase/firestore';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: 'login' | 'signup' }>({
    open: false,
    mode: 'login'
  });

  // Search parameters passed between components
  const [activeSearchGroup, setActiveSearchGroup] = useState<string>('All');
  const [activeSearchLocation, setActiveSearchLocation] = useState<string>('');

  // Application Data States
  const [donors, setDonors] = useState<Donor[]>(() => {
    const saved = localStorage.getItem('raktkhoj_donors');
    return saved ? JSON.parse(saved) : INITIAL_DONORS;
  });

  const [hospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);
  const [doctors] = useState<Doctor[]>(INITIAL_DOCTORS);

  const [emergencyRequests, setEmergencyRequests] = useState<EmergencyRequest[]>(() => {
    const saved = localStorage.getItem('raktkhoj_emergency_requests');
    return saved ? JSON.parse(saved) : INITIAL_EMERGENCY_REQUESTS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif_1',
      title: '🚨 Urgent O- Negative Blood Required in Bengaluru',
      message: 'NIMHANS Trauma Care Center has an acute request for 3 units of O- blood for road trauma surgery.',
      type: 'emergency',
      createdAt: '15 mins ago',
      isRead: false,
      link: 'emergency'
    },
    {
      id: 'notif_2',
      title: 'RaktKhoj Community Badge: Gold Donor',
      message: 'Congratulations! Your consistent voluntary blood donations have impacted 24 lives.',
      type: 'verification',
      createdAt: '1 hour ago',
      isRead: false,
      link: 'dashboard'
    }
  ]);

  // Firestore real-time listener if available
  useEffect(() => {
    if (!db) return;
    try {
      const unsubRequests = onSnapshot(collection(db, 'emergency_requests'), (snapshot) => {
        if (!snapshot.empty) {
          const liveList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as EmergencyRequest));
          setEmergencyRequests(prev => {
            const combined = [...liveList, ...prev.filter(p => !liveList.some(l => l.id === p.id))];
            return combined;
          });
        }
      }, (err) => {
        console.warn("Firestore emergency_requests listener:", err.message);
      });

      return () => unsubRequests();
    } catch (err) {
      console.warn("Firestore snapshot error:", err);
    }
  }, []);

  const handleAddEmergencyRequest = (req: EmergencyRequest) => {
    const updated = [req, ...emergencyRequests];
    setEmergencyRequests(updated);
    localStorage.setItem('raktkhoj_emergency_requests', JSON.stringify(updated));

    const newNotif: NotificationItem = {
      id: 'notif_' + Date.now(),
      title: `🚨 Urgent ${req.bloodGroup} Blood Request Broadcasted`,
      message: `${req.patientName} at ${req.hospitalName}, ${req.city}. Units: ${req.unitsRequired}`,
      type: 'emergency',
      createdAt: 'Just now',
      isRead: false,
      link: 'emergency'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleDonorRegistered = (donor: Donor) => {
    const updated = [donor, ...donors];
    setDonors(updated);
    localStorage.setItem('raktkhoj_donors', JSON.stringify(updated));
  };

  const handleVerifyDonor = (donorId: string) => {
    setDonors(prev => prev.map(d => d.id === donorId ? { ...d, isVerified: true } : d));
  };

  const handleFulfillRequest = (reqId: string) => {
    setEmergencyRequests(prev => prev.map(r => r.id === reqId ? { ...r, status: 'Fulfilled' } : r));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleNavigate = (page: PageView) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeroSearch = (group: string, loc: string) => {
    setActiveSearchGroup(group || 'All');
    setActiveSearchLocation(loc || '');
    handleNavigate('find-donors');
  };

  const handleSelectBloodGroupCard = (group: BloodGroup) => {
    setActiveSearchGroup(group);
    handleNavigate('find-donors');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F9] font-sans antialiased text-slate-800">
      
      {/* Navigation */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenLogin={() => setAuthModal({ open: true, mode: 'login' })}
        onOpenSignup={() => setAuthModal({ open: true, mode: 'signup' })}
        unreadAlertsCount={unreadCount}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <>
            {/* 1. Cinematic Hero Section + Overlapping Smart Search Panel */}
            <HeroSection 
              onNavigate={handleNavigate}
              onSearchDonors={handleHeroSearch}
            />

            {/* 2. Stats & Impact Bar */}
            <StatsBar />

            {/* 3. How RaktKhoj Works (Saving Lives is Simple) */}
            <HowItWorks onNavigate={handleNavigate} />

            {/* 4. Explore Blood Groups (Find Your Blood Group) */}
            <BloodGroupCards 
              onSelectGroup={handleSelectBloodGroupCard}
              onNavigate={handleNavigate}
            />

            {/* 5. Become a Blood Donor Banner */}
            <BecomeDonorBanner onNavigate={handleNavigate} />

            {/* 6. Urgent Help Needed / Emergency Blood Request Banner */}
            <EmergencyRequestBanner onNavigate={handleNavigate} />

            {/* 7. Why RaktKhoj (Trust & Safety) */}
            <TrustSection />

            {/* 8. Voices from Our Community (Real Stories) */}
            <TestimonialSection />

            {/* 9. Medical Blood Compatibility Matrix */}
            <BloodCompatibilityMatrix />
          </>
        )}

        {currentPage === 'how-it-works' && (
          <div className="py-12">
            <HowItWorks onNavigate={handleNavigate} />
            <BloodCompatibilityMatrix />
          </div>
        )}

        {currentPage === 'about' && (
          <AboutResources onNavigate={handleNavigate} />
        )}

        {currentPage === 'find-donors' && (
          <DonorDirectory
            donors={donors}
            initialBloodGroup={activeSearchGroup}
            initialLocation={activeSearchLocation}
            onNavigateToRegister={() => handleNavigate('register-donor')}
            onSelectDonorForRequest={() => handleNavigate('emergency')}
          />
        )}

        {currentPage === 'register-donor' && (
          <RegisterDonor
            onNavigate={handleNavigate}
            onDonorRegistered={handleDonorRegistered}
          />
        )}

        {currentPage === 'hospitals' && (
          <HospitalDirectory hospitals={hospitals} />
        )}

        {currentPage === 'find-doctors' && (
          <DoctorDirectory doctors={doctors} />
        )}

        {currentPage === 'emergency' && (
          <EmergencyFeed
            requests={emergencyRequests}
            onAddRequest={handleAddEmergencyRequest}
          />
        )}

        {currentPage === 'ai-assistant' && (
          <AiNavigator />
        )}

        {currentPage === 'resources' && (
          <AboutResources onNavigate={handleNavigate} />
        )}

        {currentPage === 'dashboard' && (
          <UserDashboard
            onNavigate={handleNavigate}
            myRequests={emergencyRequests}
            allDonors={donors}
          />
        )}

        {currentPage === 'notifications' && (
          <NotificationsCenter
            notifications={notifications}
            onMarkAllRead={handleMarkAllRead}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'admin' && (
          <AdminConsole
            donors={donors}
            doctors={doctors}
            requests={emergencyRequests}
            onVerifyDonor={handleVerifyDonor}
            onFulfillRequest={handleFulfillRequest}
          />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModal.open}
        mode={authModal.mode}
        onClose={() => setAuthModal({ ...authModal, open: false })}
        onSwitchMode={(mode) => setAuthModal({ open: true, mode })}
      />

    </div>
  );
};

export default App;
