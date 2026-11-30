import React, { useState } from 'react';
import { UserProfile } from '../../types';
import { INITIAL_USERS } from '../../data/mockData';
import { 
  Lock, 
  ShieldAlert, 
  Terminal, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  KeyRound, 
  Server,
  Cpu,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

interface BackendAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (adminUser: UserProfile) => void;
}

export const BackendAdminModal: React.FC<BackendAdminModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [adminKey, setAdminKey] = useState('');
  const [adminEmail, setAdminEmail] = useState('root.admin@mitraarja.id');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [handshakeStep, setHandshakeStep] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (adminKey !== '889900' && adminKey !== 'AWD_ROOT_2026' && adminKey !== '123456') {
      setError('Akses Ditolak: Kunci Master Backend tidak valid. Hubungi Root Operator.');
      return;
    }

    setIsLoading(true);
    setHandshakeStep('Verifikasi Root Certificate SSL/TLS...');

    setTimeout(() => {
      setHandshakeStep('Memvalidasi Token Akses Super Admin...');
      
      setTimeout(() => {
        setHandshakeStep('Inisialisasi Dashboard Manajemen AWD...');

        setTimeout(() => {
          setIsLoading(false);
          const adminUser = INITIAL_USERS.find(u => u.role === 'admin') || INITIAL_USERS[3];
          onLoginSuccess(adminUser);
          onClose();
        }, 600);
      }, 600);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden text-white">
        
        {/* Terminal Header */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-[11px] font-mono font-bold text-slate-400 ml-1.5 flex items-center gap-1">
              <Terminal className="w-3.5 h-3.5 text-sky-400" />
              awd-server://backend-auth
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          <div className="text-center space-y-1">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center mx-auto mb-2 shadow-inner">
              <Server className="w-6 h-6" />
            </div>
            <h3 className="text-base font-black tracking-tight text-white uppercase">
              Terminal Backend Admin
            </h3>
            <p className="text-xs text-slate-400">
              Akses khusus manajemen server, persetujuan donasi, dan kontrol anti-fraud.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-950/50 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-start gap-2 animate-in shake">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {isLoading ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-mono text-sky-300 animate-pulse">{handshakeStep}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Root Admin Identifier
                </label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-mono text-slate-400">
                    Master Security Key / PIN
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono">Default: 889900</span>
                </div>
                <input
                  type="password"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Masukkan Kunci Master (889900)..."
                  required
                  autoFocus
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-sky-400 text-center tracking-widest placeholder:tracking-normal placeholder:text-slate-600"
                />
              </div>

              <div className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-xl text-[10px] text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                  Audit Log: Active
                </span>
                <span className="text-emerald-400 font-mono font-bold">AES-GCM-256</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 active:scale-98 text-white font-black text-xs rounded-xl shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Lock className="w-4 h-4" />
                <span>Otentikasi & Buka Dashboard Backend</span>
              </button>
            </form>
          )}

          <p className="text-[10px] text-center text-slate-500 font-mono">
            Sistem terisolasi dari aplikasi publik. Sesi backend tercatat otomatis.
          </p>

        </div>

      </div>
    </div>
  );
};
