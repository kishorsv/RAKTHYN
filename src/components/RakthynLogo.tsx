import React from 'react';

interface RakthynLogoProps {
  className?: string;
  size?: number | 'sm' | 'md' | 'lg' | 'xl';
  textColor?: string;
  showTagline?: boolean;
  inverted?: boolean;
}

export const RakthynLogo: React.FC<RakthynLogoProps> = ({
  className = '',
  size = 'md',
  textColor,
  showTagline = true,
  inverted = false,
}) => {
  const pixelSize =
    typeof size === 'number'
      ? size
      : size === 'sm'
      ? 28
      : size === 'lg'
      ? 44
      : size === 'xl'
      ? 52
      : 36;

  const resolvedTextColor = textColor || (inverted ? 'text-white' : 'text-slate-900');

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <div
        className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-md shadow-red-500/25 shrink-0"
        style={{ width: pixelSize, height: pixelSize }}
      >
        <svg className="w-3/5 h-3/5 fill-white" viewBox="0 0 24 24">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      </div>
      <div>
        <div className={`font-black text-xl tracking-tight leading-tight ${resolvedTextColor}`}>
          RAKTHYN
        </div>
        {showTagline && (
          <div className="text-[10px] font-semibold tracking-wider uppercase text-rose-500 -mt-0.5">
            Life Network
          </div>
        )}
      </div>
    </div>
  );
};

export default RakthynLogo;
