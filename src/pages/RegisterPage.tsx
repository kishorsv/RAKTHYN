import React from 'react';
import { AuthModal } from '../components/auth/AuthModals';

interface RegisterPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {
  return (
    <div className="py-12 flex justify-center items-center min-h-[60vh]">
      <AuthModal
        isOpen={true}
        mode="signup"
        onClose={() => onNavigate('home')}
        onSwitchMode={(mode) => onNavigate(mode === 'login' ? 'login' : 'register')}
      />
    </div>
  );
};
