import React from 'react';

export interface RakthynAIIconProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  className?: string;
  variant?: 'solid' | 'badge' | 'inverted';
  animated?: boolean;
}

export const RakthynAIIcon: React.FC<RakthynAIIconProps> = ({
  size = 'md',
  className = '',
  variant = 'solid',
  animated = false,
}) => {
  // Size mapping
  let pixelSize = 24;
  if (typeof size === 'number') {
    pixelSize = size;
  } else {
    switch (size) {
      case 'xs':
        pixelSize = 14;
        break;
      case 'sm':
        pixelSize = 18;
        break;
      case 'md':
        pixelSize = 24;
        break;
      case 'lg':
        pixelSize = 32;
        break;
      case 'xl':
        pixelSize = 44;
        break;
    }
  }

  // Unique gradient IDs to prevent DOM conflicts
  const gradId = React.useId().replace(/:/g, '');

  if (variant === 'badge') {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-800 shadow-md ${className}`}
        style={{ width: pixelSize * 1.5, height: pixelSize * 1.5 }}
      >
        <RakthynAIIcon size={size} variant="solid" animated={animated} />
      </div>
    );
  }

  return (
    <svg
      width={pixelSize}
      height={pixelSize}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${animated ? 'animate-pulse' : ''} ${className}`}
      aria-label="RAKTHYN AI Assistant Icon"
    >
      <defs>
        {/* Primary Blood Drop Gradient (Crimson to Deep Ruby) */}
        <linearGradient id={`dropGrad-${gradId}`} x1="12" y1="2" x2="12" y2="22.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="45%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>

        {/* Drop Highlight Rim */}
        <linearGradient id={`rimGrad-${gradId}`} x1="6" y1="4" x2="18" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fca5a5" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#ef4444" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.9" />
        </linearGradient>

        {/* AI Sparkle Core Gradient */}
        <linearGradient id={`sparkleGrad-${gradId}`} x1="8" y1="12" x2="16" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fef2f2" />
        </linearGradient>

        {/* Subtle drop shadow */}
        <filter id={`shadow-${gradId}`} x="-10%" y="-10%" width="120%" height="120%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="1" stdDeviation="0.8" floodColor="#7f1d1d" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Main Blood Drop Path */}
      <path
        d="M12 2.2C12 2.2 4.6 10.8 4.6 15.6C4.6 19.687 7.913 23 12 23C16.087 23 19.4 19.687 19.4 15.6C19.4 10.8 12 2.2 12 2.2Z"
        fill={`url(#dropGrad-${gradId})`}
        stroke={`url(#rimGrad-${gradId})`}
        strokeWidth="0.8"
        strokeLinejoin="round"
        filter={`url(#shadow-${gradId})`}
      />

      {/* Specular Highlight on Top Edge */}
      <path
        d="M12 3.8C10.5 6.5 6.4 12.2 6.2 15C6.1 13 8 9.5 12 3.8Z"
        fill="white"
        fillOpacity="0.28"
      />

      {/* Neural AI Circuit Connection Trace */}
      <path
        d="M9 13.5L10.5 15M13.5 15L15 13.5"
        stroke="white"
        strokeWidth="0.75"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />

      {/* Small Neural Satellite Nodes */}
      <circle cx="8.5" cy="13.2" r="0.9" fill="white" fillOpacity="0.85" />
      <circle cx="15.5" cy="13.2" r="0.9" fill="white" fillOpacity="0.85" />

      {/* Central 4-Point AI Sparkle Core inside Blood Drop */}
      <path
        d="M12 11.8C12 13.9 10.4 15 8.8 15C10.4 15 12 16.1 12 18.2C12 16.1 13.6 15 15.2 15C13.6 15 12 13.9 12 11.8Z"
        fill={`url(#sparkleGrad-${gradId})`}
      />

      {/* Center AI Nucleus Glow */}
      <circle cx="12" cy="15" r="0.9" fill="#fee2e2" />
    </svg>
  );
};
