import React from 'react';
import { AiChatPanel } from '../AiChatPanel';

interface AiNavigatorProps {
  onNavigate?: (page: string) => void;
}

export const AiNavigator: React.FC<AiNavigatorProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden h-[750px] flex flex-col">
        <AiChatPanel isFullScreen={true} onNavigate={onNavigate} />
      </div>
    </div>
  );
};

export default AiNavigator;
