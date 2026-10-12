import React from 'react';
import { AiNavigator } from '../components/ai/AiNavigator';

interface AiAssistantPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const AiAssistantPage: React.FC<AiAssistantPageProps> = () => {
  return <AiNavigator />;
};
