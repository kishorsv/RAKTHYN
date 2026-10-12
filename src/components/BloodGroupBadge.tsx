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
    sm: 'text-[11px] px-2 py-0.5 font-semibold',
    md: 'text-[12.5px] px-2.5 py-0.5 font-semibold',
    lg: 'text-[13.5px] px-3 py-1 font-semibold',
    xl: 'text-[15px] px-3.5 py-1.5 font-bold',
  };

  const isPositive = bloodGroup.includes('+');

  return (
    <span
      className={`inline-flex items-center justify-center rounded-md border transition-colors ${
        isPositive
          ? 'bg-rose-50 text-rose-700 border-rose-200/80'
          : 'bg-red-50 text-red-700 border-red-300/80'
      } ${sizeClasses[size]} ${className}`}
    >
      <span className="relative flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse mr-0.5 shrink-0" />
        <span>{bloodGroup}</span>
      </span>
    </span>
  );
};
