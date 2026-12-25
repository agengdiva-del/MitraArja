import React, { useState, useEffect } from 'react';
import { UserRole, UserProfile, AuthInitialTab } from '../../types';
export type { AuthInitialTab };
import { INITIAL_USERS } from '../../data/mockData';
import { useFirebaseAuth } from '../common/FirebaseProvider';
import { saveUserProfile } from '../../lib/firestoreService';
import {
  ArrowRight,
  X,
  Bike,
  Store,
  CheckCircle2,
  User,
  LogIn,
  AlertCircle,
} from 'lucide-react';
import { DriverLogo } from '../common/DriverLogo';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: AuthInitialTab;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialTab = 'google',
  onClose,
  onLoginSuccess,
}) => {
  const { signInWithGoogle, authError, clearAuthError, isMockMode } = useFirebaseAuth();

  const [activeMode, setActiveMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');
  const [formError, setFormError] = useState('');

  // Registration Form State
  const [regPhone, setRegPhone] = useState('');
  const [regName, setRegName] = useState('');
  const [regDistrict, setRegDistrict] = useState('Jungjang, Arjawinangun');
  const [regAddress, setRegAddress] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [regSuccessMessage, setRegSuccessMessage] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormError('');
      clearAuthError();
      setRegSuccessMessage(false);
      if (initialTab === 'merchant') {
        setSelectedRole('merchant');
        setActiveMode('login');
      } else if (initialTab === 'courier') {
        setSelectedRole('courier');
        setActiveMode('login');
      } else if (initialTab === 'register') {
        setActiveMode('register');
      } else {
        setActiveMode('login');
      }
    }
  }, [isOpen, initialTab, clearAuthError]);

  if (!isOpen) return null;

  const roleLabel =
    selectedRole === 'merchant' ? 'Toko' : selectedRole === 'courier' ? 'Kurir' : 'Warga';

  const handleGoogleLogin = async () => {
    setFormError('');
    setIsLoading(true);
    const loggedIn = await signInWithGoogle(selectedRole);
    setIsLoading(false);
    if (loggedIn) {
      onLoginSuccess(loggedIn);
      onClose();
    }
  };

  const handleSingleModeLocalLogin = () => {
    const template = INITIAL_USERS.find((u) => u.role === selectedRole) || INITIAL_USERS[0];
    onLoginSuccess({ ...template, role: selectedRole });
    onClose();
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!regName.trim() || !regPhone.trim()) {
      setFormError('Mohon lengkapi nama lengkap dan nomor WhatsApp aktif Anda.');
      return;
    }

    setIsLoading(true);
    const newUser: UserProfile = {
      id: `user_${Date.now()}`,
      name: regName.trim(),
      phone: regPhone.trim(),
      email: '',
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
      role: selectedRole,
      status: 'active',
      points: 0,
      credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
      referralCode: `AWD-${Math.floor(1000 + Math.random() * 9000)}`,
      address: regAddress.trim() || regDistrict,
      district: regDistrict,
      createdAt: new Date().toISOString().split('T')[0],
    };

    await saveUserProfile(newUser);
    setIsLoading(false);
    setRegSuccessMessage(true);

    setTimeout(() => {
      onLoginSuccess(newUser);
      onClose();
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[92vh]">
        {/* Header with Sky & User Logo */}
        <div className="relative bg-sky-500 bg-[url('/sky-bg.jpg')] bg-cover bg-center text-white px-5 py-5 text-center shrink-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-sky-700/35 via-blue-900/50 to-blue-950/75 pointer-events-none" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-blue-950/40 hover:bg-blue-950/65 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 flex flex-col items-center">
            <DriverLogo size="md" showBadge={false} className="mb-1" />
            <h2 className="text-lg font-black uppercase tracking-tight text-white drop-shadow-md">
              Arjawinangun <span className="text-sky-200">Delivery</span>
            </h2>
            <p className="text-xs text-sky-100 mt-0.5 drop-shadow-xs">
              1 akun masuk hanya untuk 1 mode aktif
            </p>
          </div>
        </div>

        {/* Simple 2-Tab Switcher */}
        <div className="grid grid-cols-2 p-1.5 bg-slate-100 border-b border-slate-200 text-xs font-bold gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveMode('login');
              setFormError('');
            }}
            className={`min-h-[40px] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeMode === 'login'
                ? 'bg-white text-slate-900 shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Masuk</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveMode('register');
              setFormError('');
            }}
            className={`min-h-[40px] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeMode === 'register'
                ? 'bg-white text-slate-900 shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Daftar</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* SINGLE MODE PICKER */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Pilih Mode Masuk (Hanya 1 Mode)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'customer' as UserRole, label: 'Warga', icon: User },
                { id: 'merchant' as UserRole, label: 'Toko', icon: Store },
                { id: 'courier' as UserRole, label: 'Kurir', icon: Bike },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRole(r.id)}
                  className={`min-h-[54px] py-2 px-1 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                    selectedRole === r.id
                      ? 'bg-[#0B1D3A] text-white border-[#0B1D3A] shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <r.icon className="w-4 h-4" />
                  <span>{r.label}</span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              {selectedRole === 'customer'
                ? 'Warga dapat berbelanja dan membuka maksimal 1 toko.'
                : selectedRole === 'merchant'
                  ? 'Kelola 1 toko milik Anda dan tambah produk ke katalog.'
                  : 'Terima dan jalankan pengantaran 6 tahap.'}
            </p>
          </div>

          {(authError || formError) && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{formError || authError}</span>
            </div>
          )}

          {activeMode === 'login' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full min-h-[48px] py-3 px-4 bg-[#0B1D3A] hover:bg-blue-900 text-white font-bold rounded-2xl text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>
                  {isLoading ? 'Menghubungkan Google...' : `Masuk Google sebagai ${roleLabel}`}
                </span>
                <ArrowRight className="w-4 h-4 text-sky-300" />
              </button>

              {isMockMode && (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  Koneksi Firebase sedang offline. Anda tetap dapat masuk mode lokal.
                </p>
              )}

              <button
                type="button"
                onClick={handleSingleModeLocalLogin}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Masuk Lokal sebagai {roleLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          )}

          {activeMode === 'register' && (
            <div>
              {regSuccessMessage ? (
                <div className="py-6 text-center space-y-2.5">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-black text-slate-900">Akun Siap Digunakan</h3>
                  <p className="text-xs text-slate-500">
                    Anda terdaftar pada mode <strong>{roleLabel}</strong>.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      required
                      className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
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
                      className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Desa / Wilayah
                    </label>
                    <select
                      value={regDistrict}
                      onChange={(e) => setRegDistrict(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800"
                    >
                      <option value="Jungjang, Arjawinangun">Jungjang, Arjawinangun</option>
                      <option value="Kebonturi, Arjawinangun">Kebonturi, Arjawinangun</option>
                      <option value="Tegalgubug, Arjawinangun">Tegalgubug, Arjawinangun</option>
                      <option value="Sende, Arjawinangun">Sende, Arjawinangun</option>
                      <option value="Rawagatel, Arjawinangun">Rawagatel, Arjawinangun</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Alamat Singkat
                    </label>
                    <input
                      type="text"
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      placeholder="Nama jalan, RT/RW, patokan rumah"
                      className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full min-h-[48px] py-3 bg-sky-600 hover:bg-sky-700 text-white font-extrabold rounded-2xl text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <span>{isLoading ? 'Menyimpan...' : `Daftar sebagai ${roleLabel}`}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
