import React from 'react';
import { Sparkles, Bot } from 'lucide-react';

interface RakthynAIIconProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export const RakthynAIIcon: React.FC<RakthynAIIconProps> = ({ className = '', size = 20, animated = false }) => {
  return (
    <span className={`inline-flex items-center justify-center relative ${className} ${animated ? 'animate-bounce' : ''}`}>
      <Bot size={size} className="text-rose-500" />
      <Sparkles
        size={Math.max(10, size * 0.55)}
        className="absolute -top-1 -right-1 text-amber-400 animate-pulse"
      />
    </span>
  );
};

export default RakthynAIIcon;
