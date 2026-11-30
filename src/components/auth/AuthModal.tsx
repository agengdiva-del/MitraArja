import React, { useState, useEffect } from 'react';
import { UserRole, UserProfile, AuthInitialTab } from '../../types';
export type { AuthInitialTab };
import { INITIAL_USERS } from '../../data/mockData';
import { 
  Phone, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  X, 
  MapPin, 
  Bike, 
  Store, 
  CheckCircle2,
  AlertCircle,
  Scan,
  User,
  BadgeCheck,
  Lock
} from 'lucide-react';
import { DriverLogo } from '../common/DriverLogo';
import { FaceBiometricScanner } from './FaceBiometricScanner';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: AuthInitialTab;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  initialTab = 'facelogin',
  onClose, 
  onLoginSuccess 
}) => {
  // Modes: 'facelogin' (primary/default), 'whatsapp', 'register'
  const [activeMode, setActiveMode] = useState<'facelogin' | 'whatsapp' | 'register'>('facelogin');
  
  // WhatsApp OTP State
  const [phone, setPhone] = useState('081223344556');
  const [name, setName] = useState('Diva Ageng Nugraha');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState(['5', '2', '8', '0']);

  // Registration Form State
  const [regPhone, setRegPhone] = useState('085811223344');
  const [regName, setRegName] = useState('');
  const [regKtpNumber, setRegKtpNumber] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('customer');
  const [regDistrict, setRegDistrict] = useState('Jungjang, Arjawinangun');
  const [regAddress, setRegAddress] = useState('Jl. Ki Buyut Roda No. 12, RT 02 / RW 04');
  const [enableFaceIdOnReg, setEnableFaceIdOnReg] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [regSuccessMessage, setRegSuccessMessage] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialTab === 'register') {
        setActiveMode('register');
      } else if (initialTab === 'whatsapp') {
        setActiveMode('whatsapp');
      } else {
        setActiveMode('facelogin');
      }
      setOtpStep(false);
      setRegSuccessMessage(false);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  // Handle WhatsApp OTP Send
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setOtpStep(true);
    }, 500);
  };

  // Handle Verify OTP
  const handleVerifyOtp = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const cust = INITIAL_USERS.find(u => u.role === 'customer') || INITIAL_USERS[0];
      onLoginSuccess({
        ...cust,
        name: name || cust.name,
        phone: phone || cust.phone,
        role: 'customer'
      });
      onClose();
    }, 500);
  };

  // Handle Registration Submit
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim()) {
      alert('Mohon lengkapi Nama dan Nomor WhatsApp Anda.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setRegSuccessMessage(true);

      const newUser: UserProfile = {
        id: `user_${Date.now()}`,
        name: regName.trim(),
        phone: regPhone.trim(),
        email: `${regName.toLowerCase().replace(/\s+/g, '')}@mitraarja.id`,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
        role: regRole,
        status: 'active',
        points: 200,
        credibilityScore: { plus: enableFaceIdOnReg ? 150 : 50, minus: 0, totalScore: enableFaceIdOnReg ? 150 : 50 },
        referralCode: `AWD-${Math.floor(1000 + Math.random() * 9000)}`,
        address: regAddress,
        district: regDistrict,
        createdAt: new Date().toISOString().split('T')[0],
        ktpNumber: regKtpNumber || '3209210000000001',
        hasFaceId: enableFaceIdOnReg,
        faceVerifiedAt: enableFaceIdOnReg ? new Date().toISOString() : undefined,
        faceBiometricToken: enableFaceIdOnReg ? `AWD-REG-BIO-${Date.now()}` : undefined
      };

      setTimeout(() => {
        onLoginSuccess(newUser);
        onClose();
      }, 1000);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[92vh]">
        
        {/* Sky Header Banner with AWD Branding */}
        <div 
          className="relative overflow-hidden text-white p-4 text-center bg-cover bg-center shrink-0"
          style={{ backgroundImage: "url('/sky-bg.jpg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/90 via-blue-900/85 to-sky-800/80 pointer-events-none" />
          
          <button 
            onClick={onClose}
            className="relative z-10 absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-slate-950/40 hover:bg-slate-950/70 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 flex flex-col items-center">
            <DriverLogo size="sm" showBadge={false} className="mb-1" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-sky-200 bg-blue-950/80 px-2 py-0.5 rounded-full border border-sky-400/40 mb-1">
              AWD • BY WONG NANGUN
            </span>
            <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-white leading-tight drop-shadow-md">
              ARJAWINANGUN <span className="text-sky-300">DELIVERY</span>
            </h2>
          </div>
          <p className="relative z-10 text-[10px] text-sky-100 font-medium drop-shadow-sm mt-0.5">
            Otentikasi Aman • Cepat • Terverifikasi
          </p>
        </div>

        {/* Clean Mode Switcher Tabs (Face Login as Primary) */}
        <div className="grid grid-cols-3 p-1.5 bg-slate-100 border-b border-slate-200 text-xs font-bold gap-1 shrink-0">
          <button
            type="button"
            onClick={() => { setActiveMode('facelogin'); setOtpStep(false); }}
            className={`py-2 px-1 text-center rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeMode === 'facelogin'
                ? 'bg-blue-600 text-white shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            <span>Face Login</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveMode('whatsapp'); setOtpStep(false); }}
            className={`py-2 px-1 text-center rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeMode === 'whatsapp'
                ? 'bg-white text-blue-900 shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('register')}
            className={`py-2 px-1 text-center rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeMode === 'register'
                ? 'bg-white text-blue-900 shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Daftar</span>
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1">

          {/* ============================================================== */}
          {/* TAB 1: FACE BIOMETRIC LOGIN (PRIMARY & ULTRA SECURE) */}
          {/* ============================================================== */}
          {activeMode === 'facelogin' && (
            <FaceBiometricScanner
              onLoginSuccess={(user) => {
                onLoginSuccess(user);
                onClose();
              }}
              onSwitchToWhatsapp={() => setActiveMode('whatsapp')}
              onSwitchToRegister={() => setActiveMode('register')}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 2: WHATSAPP / HP OTP LOGIN */}
          {/* ============================================================== */}
          {activeMode === 'whatsapp' && (
            <div className="space-y-3.5">
              {!otpStep ? (
                <form onSubmit={handleSendOtp} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Nomor WhatsApp Anda
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">
                        +62
                      </span>
                      <input
                        type="tel"
                        value={phone.replace(/^(\+62|0)/, '')}
                        onChange={(e) => setPhone('0' + e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="81234567890"
                        required
                        autoFocus
                        className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      Kode OTP login akan dikirimkan otomatis ke nomor ini.
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Nama Pengguna (Opsional)
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Diva Ageng Nugraha"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-white font-black rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{isLoading ? 'Mengirim OTP...' : 'Kirim Kode Masuk WhatsApp'}</span>
                  </button>

                  {/* Switch to Face Login banner */}
                  <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-center">
                    <button
                      type="button"
                      onClick={() => setActiveMode('facelogin')}
                      className="text-xs font-bold text-blue-700 hover:underline flex items-center justify-center gap-1.5 w-full cursor-pointer"
                    >
                      <Scan className="w-4 h-4 text-blue-600" />
                      <span>Ingin lebih cepat? Masuk dengan Face Login</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4 animate-in fade-in">
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Kode OTP telah dikirimkan ke <strong>{phone}</strong></span>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block text-center mb-2">
                      Masukkan 4 Digit Kode OTP
                    </label>
                    <div className="flex justify-center gap-2">
                      {otpCode.map((digit, idx) => (
                        <input
                          key={idx}
                          type="text"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => {
                            const newOtp = [...otpCode];
                            newOtp[idx] = e.target.value;
                            setOtpCode(newOtp);
                          }}
                          className="w-12 h-12 text-center text-lg font-black bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={isLoading}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{isLoading ? 'Verifikasi...' : 'Verifikasi & Masuk Sekarang'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: DAFTAR AKUN BARU DENGAN OPSIONAL FACE ID */}
          {/* ============================================================== */}
          {activeMode === 'register' && (
            <div>
              {regSuccessMessage ? (
                <div className="py-8 text-center space-y-3 animate-in zoom-in-95">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-base font-black text-slate-900">
                    Pendaftaran Berhasil!
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Selamat datang di AWD Arjawinangun. Akun Anda telah aktif dan terlindungi biometrik.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Daftar Sebagai:
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'customer' as UserRole, label: 'Pelanggan', icon: User },
                        { id: 'merchant' as UserRole, label: 'Mitra Toko', icon: Store },
                        { id: 'courier' as UserRole, label: 'Mitra Driver', icon: Bike },
                      ].map(r => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setRegRole(r.id)}
                          className={`py-2 px-1 text-center rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition-all ${
                            regRole === r.id
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <r.icon className="w-3.5 h-3.5" />
                          <span className="text-[10px]">{r.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Nomor WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="081234567890"
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Desa / Wilayah di Arjawinangun
                    </label>
                    <select
                      value={regDistrict}
                      onChange={(e) => setRegDistrict(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                    >
                      <option value="Jungjang, Arjawinangun">Desa Jungjang, Arjawinangun</option>
                      <option value="Kebonturi, Arjawinangun">Desa Kebonturi, Arjawinangun</option>
                      <option value="Tegalgubug, Arjawinangun">Desa Tegalgubug, Arjawinangun</option>
                      <option value="Sende, Arjawinangun">Desa Sende, Arjawinangun</option>
                      <option value="Rawagatel, Arjawinangun">Desa Rawagatel, Arjawinangun</option>
                    </select>
                  </div>

                  {/* Face ID Biometric Toggle for Registration */}
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Scan className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-[11px] font-extrabold text-emerald-950">Aktifkan Face Login Sekaligus</p>
                        <p className="text-[10px] text-emerald-700">Dapatkan +150 Skor Kredibilitas</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={enableFaceIdOnReg}
                      onChange={(e) => setEnableFaceIdOnReg(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <span>{isLoading ? 'Mendaftarkan...' : 'Daftar & Masuk Sekarang'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveMode('facelogin')}
                      className="text-xs text-slate-500 font-semibold hover:text-blue-700"
                    >
                      Sudah punya akun? Masuk lewat Face Login
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
