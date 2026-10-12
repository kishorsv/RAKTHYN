import React from 'react';
import { BloodGroup } from '../types';

interface BloodGroupBadgeProps {
  bloodGroup: BloodGroup | string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showRh?: boolean;
}

export const BloodGroupBadge: React.FC<BloodGroupBadgeProps> = ({
  bloodGroup,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-bold',
    md: 'text-sm px-2.5 py-1 font-bold',
    lg: 'text-base px-3.5 py-1.5 font-extrabold',
    xl: 'text-xl px-5 py-2.5 font-black tracking-wider',
  };

  const isPositive = bloodGroup.includes('+');

  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg border shadow-xs transition-colors ${
        isPositive
          ? 'bg-rose-50 text-rose-700 border-rose-200'
          : 'bg-red-100 text-red-800 border-red-300'
      } ${sizeClasses[size]} ${className}`}
    >
      <span className="relative flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse mr-0.5" />
        {bloodGroup}
      </span>
    </span>
  );
};
