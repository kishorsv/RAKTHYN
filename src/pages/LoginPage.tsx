import React from 'react';
import { AuthModal } from '../components/auth/AuthModals';

interface LoginPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  return (
    <div className="py-12 flex justify-center items-center min-h-[60vh]">
      <AuthModal
        isOpen={true}
        mode="login"
        onClose={() => onNavigate('home')}
        onSwitchMode={(mode) => onNavigate(mode === 'signup' ? 'register' : 'login')}
      />
    </div>
  );
};
