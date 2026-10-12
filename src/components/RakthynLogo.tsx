import React from 'react';

interface RakthynLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  inverted?: boolean;
  className?: string;
}

export const RakthynLogo: React.FC<RakthynLogoProps> = ({
  size = 'md',
  showTagline = true,
  inverted = false,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-14 h-14',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Geometric Crimson & Obsidian Mark */}
      <div
        className={`${iconSizes[size]} relative rounded-xl bg-zinc-950 border border-zinc-800 shadow-md flex items-center justify-center overflow-hidden shrink-0 group-hover:border-red-600 transition-colors`}
      >
        {/* Subtle Crimson Ambient Glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-600/30 via-transparent to-red-950/40 pointer-events-none" />

        {/* Geometric Drop with Heart-Pulse ECG Line */}
        <svg
          viewBox="0 0 32 32"
          className="w-6 h-6 z-10 filter drop-shadow-[0_2px_4px_rgba(220,38,38,0.5)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Faceted Crimson Blood Drop */}
          <path
            d="M16 3C16 3 8 13.2 8 19C8 23.4 11.6 27 16 27C20.4 27 24 23.4 24 19C24 13.2 16 3 16 3Z"
            fill="url(#rakthyn-gradient)"
          />
          {/* Geometric facet split */}
          <path
            d="M16 3C16 3 10 13.5 10 19C10 21.5 11 23.8 12.8 25.2L16 3Z"
            fill="#ffffff"
            fillOpacity="0.18"
          />
          {/* Heart Pulse ECG Line cutting through center */}
          <path
            d="M9 19H12.5L14 15.5L16.5 22.5L18.5 17.5L20 19H23"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="rakthyn-gradient" x1="16" y1="3" x2="16" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ff2e43" />
              <stop offset="0.55" stopColor="#dc2626" />
              <stop offset="1" stopColor="#991b1b" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col">
        <div className="flex items-center tracking-tight leading-none">
          <span
            className={`font-black tracking-tight ${textSizes[size]} ${
              inverted ? 'text-white' : 'text-zinc-950'
            }`}
          >
            RAKTH
          </span>
          <span className={`font-black tracking-tight ${textSizes[size]} text-red-600`}>
            YN
          </span>
          <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-black tracking-widest uppercase bg-zinc-900 text-red-400 border border-zinc-800">
            HEALTH
          </span>
        </div>
        {showTagline && (
          <span
            className={`text-[9.5px] font-semibold tracking-wider uppercase mt-1 ${
              inverted ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            Innovation That Connects Lives.
          </span>
        )}
      </div>
    </div>
  );
};
