import React from 'react';
import { RegisterDonor } from '../components/donors/RegisterDonor';
import { PageView } from '../types';

interface RegisterDonorPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const RegisterDonorPage: React.FC<RegisterDonorPageProps> = ({ onNavigate }) => {
  return (
    <RegisterDonor
      onNavigate={(page: PageView) => onNavigate(page)}
      onDonorRegistered={() => {
        onNavigate('find-donors');
      }}
    />
  );
};
