import React from 'react';
import { 
  ArrowRight, 
  MapPin, 
  ShieldCheck, 
  Store, 
  Bike, 
  Sparkles,
  Phone,
  Scan,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { DriverLogo } from './DriverLogo';
import { AuthInitialTab } from '../../types';

interface SplashScreenProps {
  onStart: () => void;
  onOpenAuth: (defaultTab?: AuthInitialTab) => void;
  onOpenBackendAdmin?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ 
  onStart, 
  onOpenAuth,
  onOpenBackendAdmin
}) => {
  return (
    <div 
      className="relative min-h-screen w-full flex flex-col justify-between text-white p-5 sm:p-8 overflow-hidden select-none bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/sky-bg.jpg')" }}
    >
      {/* Sky overlay with vibrant blue gradients (Langit Cerah & Gradasi Biru) */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-600/40 via-blue-900/75 to-slate-950/92 pointer-events-none" />
      
      {/* Background Soft Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-sky-400/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Bar */}
      <header className="relative z-10 flex items-center justify-between w-full max-w-xl mx-auto">
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/20 text-xs font-semibold text-sky-200 shadow-sm">
          <MapPin className="w-3.5 h-3.5 text-sky-400" />
          <span>Arjawinangun & Cirebon Barat</span>
        </div>

        {/* Security Face ID Status Pill (Replaces public admin button) */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/70 backdrop-blur-md border border-emerald-400/40 text-xs font-bold text-emerald-300 shadow-sm">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Face ID Protected</span>
        </div>
      </header>

      {/* Main Center Hero & Arjawinangun Delivery Driver Logo */}
      <main className="relative z-10 flex flex-col items-center text-center my-auto py-5 max-w-md mx-auto w-full">
        
        {/* DRIVER LOGO EMBLEM (AWD ARJAWINANGUN DELIVERY BY WONG NANGUN) */}
        <div className="mb-3 transform hover:scale-105 transition-transform duration-300 drop-shadow-2xl">
          <DriverLogo size="lg" showBadge={false} />
        </div>

        {/* Branding Typography */}
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-950/85 border border-sky-400/50 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.22em] text-sky-200 shadow-lg mb-1.5 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
            AWD • BY WONG NANGUN
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white uppercase leading-none drop-shadow-lg">
            ARJAWINANGUN <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-300">DELIVERY</span>
          </h1>

          <p className="text-xs sm:text-sm font-bold tracking-widest text-sky-100 drop-shadow-md mt-1.5 uppercase">
            Dekene Wong Dewek • Cepat & Terpercaya
          </p>
        </div>

        {/* Hero Tagline */}
        <div className="mt-4 space-y-1">
          <p className="text-sm sm:text-base font-extrabold text-white drop-shadow-md">
            Pesan Apa Saja di Arjawinangun
          </p>
          <p className="text-xs text-sky-200/90 font-medium flex items-center justify-center gap-2 drop-shadow-sm">
            <span>Kuliner</span>
            <span>•</span>
            <span>Pasar</span>
            <span>•</span>
            <span>Apotek</span>
            <span>•</span>
            <span>Kirim Paket</span>
            <span>•</span>
            <span>Jasa</span>
          </p>
        </div>

        {/* Value Propositions (Modern, fast, secure) */}
        <div className="grid grid-cols-3 gap-2 w-full mt-5 text-left">
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/60 border border-white/20 backdrop-blur-md shadow-md">
            <span className="text-xs font-black text-sky-400 block mb-0.5">10 Layanan</span>
            <span className="text-[10px] sm:text-[11px] text-slate-200 leading-tight block">Kuliner, Pasar, Jasa & Paket</span>
          </div>
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/60 border border-white/20 backdrop-blur-md shadow-md">
            <span className="text-xs font-black text-cyan-300 block mb-0.5">Tarif Murah</span>
            <span className="text-[10px] sm:text-[11px] text-slate-200 leading-tight block">Mulai 8 Ribu flat 2 KM</span>
          </div>
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/60 border border-white/20 backdrop-blur-md shadow-md">
            <span className="text-xs font-black text-emerald-300 block mb-0.5">Face ID Aman</span>
            <span className="text-[10px] sm:text-[11px] text-slate-200 leading-tight block">Bebas Fake Order & Penipuan</span>
          </div>
        </div>
      </main>

      {/* Streamlined Entrance Section */}
      <footer className="relative z-10 w-full max-w-md mx-auto space-y-2.5 pb-2">
        
        {/* PRIMARY CTA: Face Login Biometrik */}
        <button
          onClick={() => onOpenAuth('facelogin')}
          className="w-full py-3.5 px-6 bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 hover:from-blue-500 hover:to-sky-400 text-white font-black text-sm sm:text-base rounded-2xl shadow-xl shadow-blue-950/60 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer border border-sky-300/40 group"
        >
          <Scan className="w-5 h-5 text-sky-200 group-hover:scale-110 transition-transform" />
          <span>Masuk Cepat Face Login (Wajah)</span>
        </button>

        {/* Secondary Actions: WhatsApp Login & Guest Browse */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onOpenAuth('whatsapp')}
            className="py-2.5 px-3 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-sky-400/30 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer backdrop-blur-md"
          >
            <Phone className="w-3.5 h-3.5 text-sky-400" />
            <span>Masuk via WhatsApp</span>
          </button>

          <button
            onClick={onStart}
            className="py-2.5 px-3 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer backdrop-blur-md"
          >
            <span>Jelajahi Sebagai Tamu</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>

        {/* Partner Portals: Merchant & Kurir */}
        <div className="flex items-center justify-between pt-1 px-1 text-xs">
          <button
            onClick={() => onOpenAuth('merchant')}
            className="flex items-center gap-1 text-sky-300 hover:text-sky-200 transition-colors cursor-pointer drop-shadow-sm font-semibold"
          >
            <Store className="w-3.5 h-3.5 text-sky-400" />
            <span>Daftar Merchant UMKM</span>
          </button>

          <span className="text-sky-200/40">•</span>

          <button
            onClick={() => onOpenAuth('courier')}
            className="flex items-center gap-1 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer drop-shadow-sm font-semibold"
          >
            <Bike className="w-3.5 h-3.5 text-cyan-400" />
            <span>Gabung Mitra Kurir</span>
          </button>
        </div>

        {/* Discreet Backend Access Link for Administrators */}
        <div className="flex items-center justify-center gap-1.5 pt-1 text-[10px] text-slate-400/70">
          <span>AWD Arjawinangun Delivery</span>
          {onOpenBackendAdmin && (
            <>
              <span>•</span>
              <button
                onClick={onOpenBackendAdmin}
                className="hover:text-sky-300 flex items-center gap-1 cursor-pointer transition-colors"
                title="Akses Khusus Backend Server"
              >
                <Lock className="w-2.5 h-2.5" />
                <span>Backend Admin</span>
              </button>
            </>
          )}
        </div>

      </footer>
    </div>
  );
};
