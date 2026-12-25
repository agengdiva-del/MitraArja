import React from 'react';

const AWD_LOGO_SRC = '/assets/aistudio/media_1792569293732_ba721546_b056b7f0.png';

export interface DriverLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  className?: string;
  variant?: 'full' | 'compact' | 'badge-only';
}

export const DriverLogo: React.FC<DriverLogoProps> = ({
  size = 'lg',
  showBadge = true,
  className = '',
  variant = 'full',
}) => {
  const dimensionMap = {
    xs: 'w-9 h-9',
    sm: 'w-12 h-12',
    md: 'w-24 h-24',
    lg: 'w-44 h-44 sm:w-52 sm:h-52',
    xl: 'w-56 h-56 sm:w-64 sm:h-64',
  };

  if (variant === 'badge-only') {
    return (
      <div className={`flex flex-col items-center text-center select-none ${className}`}>
        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-100 drop-shadow-xs">
          AWD · By Wong Nangun
        </span>
        <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white drop-shadow-md mt-0.5">
          Arjawinangun <span className="text-sky-200">Delivery</span>
        </h2>
        <p className="text-[11px] font-semibold text-white/90 tracking-wider mt-0.5 drop-shadow-xs">
          Cepat · Aman · Terpercaya
        </p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      <div className={`relative ${dimensionMap[size]} flex items-center justify-center flex-shrink-0`}>
        <img
          src={AWD_LOGO_SRC}
          alt="Logo AWD Arjawinangun Delivery By Wong Nangun"
          className="w-full h-full object-contain drop-shadow-[0_10px_22px_rgba(7,19,38,0.35)]"
          loading="eager"
        />
      </div>

      {showBadge && (
        <div className="mt-2.5 flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-100 drop-shadow-xs">
            AWD · By Wong Nangun
          </span>
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white drop-shadow-md mt-0.5">
            Arjawinangun <span className="text-sky-200">Delivery</span>
          </h2>
          <p className="text-[11px] font-semibold text-white/90 tracking-wider mt-0.5 drop-shadow-xs">
            Cepat · Aman · Terpercaya
          </p>
        </div>
      )}
    </div>
  );
};
