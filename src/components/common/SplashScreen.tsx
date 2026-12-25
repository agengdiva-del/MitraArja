import React, { useState } from 'react';
import { ArrowRight, MapPin, Store, Bike, Lock } from 'lucide-react';
import { DriverLogo } from './DriverLogo';
import { AuthInitialTab } from '../../types';

interface SplashScreenProps {
  onStart: () => void;
  onOpenAuth: (defaultTab?: AuthInitialTab) => void;
  onOpenBackendAdmin?: () => void;
  onGoogleLogin?: () => Promise<boolean>;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onStart,
  onOpenAuth,
  onOpenBackendAdmin,
  onGoogleLogin,
}) => {
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handlePrimaryGoogle = async () => {
    if (!onGoogleLogin) {
      onOpenAuth('google');
      return;
    }
    setIsSigningIn(true);
    const ok = await onGoogleLogin();
    setIsSigningIn(false);
    if (!ok) {
      onOpenAuth('google');
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between text-white p-6 sm:p-8 overflow-hidden select-none bg-sky-500 bg-[url('/sky-bg.jpg')] bg-cover bg-center">
      {/* Light sky scrim keeping blue sky and white clouds vivid while securing readable foreground text */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-700/20 via-sky-900/25 to-blue-950/80 pointer-events-none" />

      {/* Top minimal location line */}
      <header className="relative z-10 flex items-center justify-between w-full max-w-md mx-auto pt-1">
        <div className="flex items-center gap-1.5 text-xs font-bold text-white drop-shadow-[0_1px_3px_rgba(7,19,38,0.65)]">
          <MapPin className="w-3.5 h-3.5 text-sky-100" />
          <span>Arjawinangun · Cirebon</span>
        </div>
        <span className="text-[11px] font-bold tracking-wider text-white/95 uppercase drop-shadow-[0_1px_3px_rgba(7,19,38,0.65)]">
          Dekene Wong Dewek
        </span>
      </header>

      {/* Center hero with user's AWD emblem */}
      <main className="relative z-10 flex flex-col items-center text-center my-auto py-6 max-w-md mx-auto w-full">
        <div className="mb-4">
          <DriverLogo size="xl" showBadge={false} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase leading-tight drop-shadow-[0_2px_10px_rgba(7,19,38,0.75)]">
          Arjawinangun <span className="text-sky-200">Delivery</span>
        </h1>

        <p className="text-sm sm:text-base text-white font-semibold mt-2 max-w-xs leading-relaxed drop-shadow-[0_2px_6px_rgba(7,19,38,0.7)]">
          Pesan kuliner, sembako, apotek, kirim paket, dan jasa warga dalam satu aplikasi lokal.
        </p>

        <p className="text-xs font-semibold text-sky-100 tracking-wide mt-3 drop-shadow-[0_1px_4px_rgba(7,19,38,0.75)]">
          Kurir 6 Tahap · COD &amp; QRIS · Poin Reward
        </p>
      </main>

      {/* Clean streamlined CTA footer */}
      <footer className="relative z-10 w-full max-w-md mx-auto space-y-3 pb-2">
        <button
          type="button"
          onClick={handlePrimaryGoogle}
          disabled={isSigningIn}
          className="w-full min-h-[48px] py-3.5 px-6 bg-white hover:bg-sky-50 text-blue-950 font-extrabold text-sm sm:text-base rounded-2xl shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-70"
        >
          <span>{isSigningIn ? 'Menghubungkan Akun...' : 'Masuk dengan Google'}</span>
          <ArrowRight className="w-4 h-4 text-sky-700" />
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="min-h-[44px] py-2.5 px-3 rounded-xl bg-blue-950/60 hover:bg-blue-950/80 border border-white/30 text-xs font-bold text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-md"
          >
            Daftar Akun Baru
          </button>

          <button
            type="button"
            onClick={onStart}
            className="min-h-[44px] py-2.5 px-3 rounded-xl bg-blue-950/60 hover:bg-blue-950/80 border border-white/30 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer backdrop-blur-md"
          >
            <span>Jelajahi Dulu</span>
            <ArrowRight className="w-3.5 h-3.5 text-sky-200" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-4 pt-2 text-xs text-white/95 drop-shadow-[0_1px_3px_rgba(7,19,38,0.6)]">
          <button
            type="button"
            onClick={() => onOpenAuth('merchant')}
            className="flex items-center gap-1.5 hover:text-sky-200 transition-colors cursor-pointer font-semibold"
          >
            <Store className="w-3.5 h-3.5 text-sky-200" />
            <span>Mitra Toko</span>
          </button>
          <span className="text-white/50">·</span>
          <button
            type="button"
            onClick={() => onOpenAuth('courier')}
            className="flex items-center gap-1.5 hover:text-sky-200 transition-colors cursor-pointer font-semibold"
          >
            <Bike className="w-3.5 h-3.5 text-sky-200" />
            <span>Mitra Kurir</span>
          </button>
          {onOpenBackendAdmin && (
            <>
              <span className="text-white/50">·</span>
              <button
                type="button"
                onClick={onOpenBackendAdmin}
                className="flex items-center gap-1 text-white/85 hover:text-white transition-colors cursor-pointer font-medium"
                title="Akses Khusus Backend"
              >
                <Lock className="w-3 h-3" />
                <span>Admin</span>
              </button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
};
