import React, { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FrontLandingPage } from './components/FrontLandingPage';
import { HomePage } from './pages/HomePage';
import { FindDonorsPage } from './pages/FindDonorsPage';
import { RegisterDonorPage } from './pages/RegisterDonorPage';
import { EmergencyRequestsPage } from './pages/EmergencyRequestsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { HospitalsPage } from './pages/HospitalsPage';
import { EmergencyRequestModal } from './components/EmergencyRequestModal';
import { FloatingAiWidget } from './components/FloatingAiWidget';

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('landing');
  const [searchParams, setSearchParams] = useState<any>({});
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

  // Sync with browser back/forward or hash if desired
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const handleNavigate = (page: string, params: any = {}) => {
    setCurrentPage(page);
    setSearchParams(params);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'landing':
        return <FrontLandingPage onEnter={() => handleNavigate('home')} />;
      case 'home':
        return (
          <HomePage
            onNavigate={handleNavigate}
            onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          />
        );
      case 'find-donors':
        return (
          <FindDonorsPage
            initialBloodGroup={searchParams?.bloodGroup || 'ALL'}
            initialCity={searchParams?.city || ''}
            onNavigate={handleNavigate}
          />
        );
      case 'register-donor':
        return <RegisterDonorPage onNavigate={handleNavigate} />;
      case 'emergency':
        return <EmergencyRequestsPage onNavigate={handleNavigate} />;
      case 'login':
        return <LoginPage onNavigate={handleNavigate} />;
      case 'register':
        return <RegisterPage onNavigate={handleNavigate} />;
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={handleNavigate}
            onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          />
        );
      case 'notifications':
        return <NotificationsPage onNavigate={handleNavigate} />;
      case 'admin':
        return <AdminDashboardPage onNavigate={handleNavigate} />;
      case 'ai-assistant':
        return <AiAssistantPage onNavigate={handleNavigate} />;
      case 'hospitals':
        return <HospitalsPage onNavigate={handleNavigate} />;
      default:
        return (
          <HomePage
            onNavigate={handleNavigate}
            onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          />
        );
    }
  };

  if (currentPage === 'landing') {
    return (
      <AuthProvider>
        <LanguageProvider>
          <FrontLandingPage onEnter={() => handleNavigate('home')} />
        </LanguageProvider>
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
      <LanguageProvider>
        <div className="min-h-screen flex flex-col bg-slate-50 text-gray-900 font-sans selection:bg-rose-100 selection:text-red-700">
          <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

          <main className="flex-1">
            {renderCurrentPage()}
          </main>

          <Footer onNavigate={handleNavigate} />

          {/* Global Floating AI Assistant Widget */}
          <FloatingAiWidget currentPage={currentPage} onNavigate={handleNavigate} />

          {/* Global Emergency Request Modal accessible from anywhere */}
          <EmergencyRequestModal
            isOpen={isEmergencyModalOpen}
            onClose={() => setIsEmergencyModalOpen(false)}
            onSuccess={() => {
              if (currentPage === 'emergency') {
                // trigger refresh
              }
            }}
          />
        </div>
      </LanguageProvider>
    </AuthProvider>
  );
}
