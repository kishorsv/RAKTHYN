import React from 'react';
import { BloodGroup } from '../types';

interface BloodGroupBadgeProps {
  bloodGroup: BloodGroup | string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showIcon?: boolean;
}

export const BloodGroupBadge: React.FC<BloodGroupBadgeProps> = ({
  bloodGroup,
  size = 'md',
  className = '',
  showIcon = false,
}) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-semibold rounded-md',
    md: 'px-2.5 py-1 text-sm font-bold rounded-lg',
    lg: 'px-3.5 py-1.5 text-base font-extrabold rounded-xl tracking-tight shadow-xs',
    xl: 'px-5 py-2.5 text-xl font-black rounded-2xl tracking-tight shadow-sm',
  };

  const isRhNegative = bloodGroup.includes('-');

  return (
    <span
      className={`inline-flex items-center justify-center gap-1.5 font-mono select-none ${
        isRhNegative
          ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white shadow-red-500/20'
          : 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-red-500/20'
      } ${sizeClasses[size]} ${className}`}
    >
      {showIcon && (
        <svg className="w-3.5 h-3.5 text-white fill-current" viewBox="0 0 24 24">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      )}
      <span>{bloodGroup}</span>
    </span>
  );
};

export default BloodGroupBadge;
