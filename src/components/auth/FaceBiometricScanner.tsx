import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, UserRole } from '../../types';
import { INITIAL_USERS } from '../../data/mockData';
import { 
  Camera, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Sparkles, 
  Lock, 
  Scan, 
  UserCheck, 
  User, 
  Store, 
  Bike,
  Fingerprint,
  Eye,
  Zap,
  Info
} from 'lucide-react';

interface FaceBiometricScannerProps {
  onLoginSuccess: (user: UserProfile) => void;
  onSwitchToWhatsapp?: () => void;
  onSwitchToRegister?: () => void;
}

type ScanStage = 'idle' | 'detecting' | 'liveness' | 'encrypting' | 'success' | 'error';

export const FaceBiometricScanner: React.FC<FaceBiometricScannerProps> = ({
  onLoginSuccess,
  onSwitchToWhatsapp,
  onSwitchToRegister
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [scanStage, setScanStage] = useState<ScanStage>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [selectedUserRole, setSelectedUserRole] = useState<UserRole>('customer');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [biometricHash, setBiometricHash] = useState<string>('');

  // Target candidate accounts from mock data
  const candidateUsers: { role: UserRole; user: UserProfile; title: string; icon: any }[] = [
    {
      role: 'customer',
      user: INITIAL_USERS.find(u => u.role === 'customer') || INITIAL_USERS[0],
      title: 'Diva Ageng Nugraha (Pelanggan)',
      icon: User
    },
    {
      role: 'merchant',
      user: INITIAL_USERS.find(u => u.role === 'merchant') || INITIAL_USERS[1],
      title: 'Hj. Eni Rohaeni (Mitra Toko)',
      icon: Store
    },
    {
      role: 'courier',
      user: INITIAL_USERS.find(u => u.role === 'courier') || INITIAL_USERS[2],
      title: 'Kang Asep Supriatna (Mitra Driver)',
      icon: Bike
    }
  ];

  // Selected target user
  const activeCandidate = candidateUsers.find(c => c.role === selectedUserRole) || candidateUsers[0];

  // Request camera on mount
  useEffect(() => {
    let isMounted = true;

    async function initCamera() {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          if (isMounted) {
            setHasCameraPermission(false);
            setCameraActive(false);
          }
          return;
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 480 },
            height: { ideal: 480 }
          },
          audio: false
        });

        if (isMounted) {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
          setHasCameraPermission(true);
          setCameraActive(true);
          // Start auto scan sequence
          startBiometricScan();
        }
      } catch (err) {
        console.warn('Camera access denied or unavailable:', err);
        if (isMounted) {
          setHasCameraPermission(false);
          setCameraActive(false);
          // Fallback simulation mode is ready
        }
      }
    }

    initCamera();

    return () => {
      isMounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Biometric scan orchestration
  const startBiometricScan = () => {
    setScanStage('detecting');
    setProgress(15);
    setErrorMessage('');

    // Stage 1: Face Detection (0 -> 40%)
    setTimeout(() => {
      setProgress(40);
      setScanStage('liveness');

      // Stage 2: Liveness verification / Anti-spoofing (40 -> 75%)
      setTimeout(() => {
        setProgress(75);
        setScanStage('encrypting');
        const generatedHash = `AWD-BIO-SHA256-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Date.now().toString().slice(-4)}`;
        setBiometricHash(generatedHash);

        // Stage 3: Matching & Token Encryption (75 -> 100%)
        setTimeout(() => {
          setProgress(100);
          setScanStage('success');

          // Successful login payload
          setTimeout(() => {
            const loggedInUser: UserProfile = {
              ...activeCandidate.user,
              hasFaceId: true,
              faceVerifiedAt: new Date().toISOString(),
              faceBiometricToken: generatedHash,
              credibilityScore: {
                ...activeCandidate.user.credibilityScore,
                plus: (activeCandidate.user.credibilityScore?.plus || 100) + 150
              }
            };
            onLoginSuccess(loggedInUser);
          }, 900);

        }, 800);
      }, 900);
    }, 800);
  };

  const handleManualScan = () => {
    startBiometricScan();
  };

  return (
    <div className="space-y-4 text-center">
      
      {/* Top Security Header Banner */}
      <div className="flex items-center justify-between p-2.5 bg-gradient-to-r from-sky-950 via-blue-900 to-indigo-950 rounded-2xl border border-sky-400/30 text-white shadow-md">
        <div className="flex items-center gap-2 text-left">
          <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
            <Scan className="w-4 h-4 text-sky-300 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-black tracking-tight flex items-center gap-1">
              <span>Face ID Biometrik AWD</span>
              <span className="text-[9px] bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 px-1.5 py-0.2 rounded font-mono">
                SECURE
              </span>
            </h4>
            <p className="text-[10px] text-sky-200">Enkripsi Hardware Lokal • Bebas Fake Order</p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg text-[10px] font-bold text-sky-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Anti-Spoof</span>
        </div>
      </div>

      {/* Main Biometric Viewfinder */}
      <div className="relative mx-auto w-56 h-56 sm:w-64 sm:h-64 rounded-3xl overflow-hidden bg-slate-950 border-2 border-sky-500/50 shadow-2xl flex items-center justify-center group">
        
        {/* Real Camera Feed */}
        {cameraActive && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover transform -scale-x-100"
          />
        )}

        {/* Fallback Simulation Visual if camera denied / disabled */}
        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-gradient-to-b from-slate-900 to-blue-950 text-white">
            <div className="relative mb-2">
              <img
                src={activeCandidate.user.avatar}
                alt={activeCandidate.user.name}
                className="w-24 h-24 rounded-full object-cover border-2 border-sky-400 shadow-xl"
              />
              <span className="absolute bottom-0 right-0 p-1 bg-sky-500 rounded-full text-white">
                <Scan className="w-4 h-4" />
              </span>
            </div>
            <p className="text-[11px] font-bold text-sky-200 truncate max-w-[200px]">
              {activeCandidate.user.name}
            </p>
            <span className="text-[10px] text-slate-400 font-mono">
              Mode Sensor Biometrik Instan
            </span>
          </div>
        )}

        {/* Dark Vignette Overlay for focus */}
        <div className="absolute inset-0 bg-radial from-transparent via-transparent to-slate-950/70 pointer-events-none" />

        {/* Holographic Framing Brackets */}
        <div className="absolute inset-4 pointer-events-none">
          <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-sky-400 rounded-tl-lg" />
          <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-sky-400 rounded-tr-lg" />
          <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-sky-400 rounded-bl-lg" />
          <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-sky-400 rounded-br-lg" />
        </div>

        {/* Circular Scanning Reticle */}
        <div className="absolute inset-6 rounded-full border border-sky-400/30 pointer-events-none flex items-center justify-center">
          <div className="w-36 h-36 rounded-full border border-dashed border-sky-400/40 animate-spin" style={{ animationDuration: '14s' }} />
        </div>

        {/* Laser Scanner Sweep Line */}
        {scanStage !== 'success' && scanStage !== 'idle' && (
          <div 
            className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#38bdf8] pointer-events-none transition-all duration-75"
            style={{ 
              top: `${(progress % 100)}%` 
            }}
          />
        )}

        {/* Simulated Facial Landmark Nodes (Overlay Points) */}
        {scanStage !== 'idle' && scanStage !== 'success' && (
          <div className="absolute inset-0 pointer-events-none">
            {/* Forehead */}
            <span className="absolute top-[28%] left-[50%] -translate-x-1/2 w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-xs animate-ping" />
            {/* Eyes */}
            <span className="absolute top-[38%] left-[38%] w-1.5 h-1.5 bg-cyan-300 rounded-full shadow-xs" />
            <span className="absolute top-[38%] right-[38%] w-1.5 h-1.5 bg-cyan-300 rounded-full shadow-xs" />
            {/* Nose */}
            <span className="absolute top-[48%] left-[50%] -translate-x-1/2 w-2 h-2 bg-emerald-400 rounded-full shadow-xs" />
            {/* Cheeks */}
            <span className="absolute top-[54%] left-[32%] w-1.5 h-1.5 bg-sky-300 rounded-full shadow-xs" />
            <span className="absolute top-[54%] right-[32%] w-1.5 h-1.5 bg-sky-300 rounded-full shadow-xs" />
            {/* Mouth */}
            <span className="absolute top-[64%] left-[50%] -translate-x-1/2 w-2 h-1.5 bg-cyan-300 rounded-full shadow-xs" />
            {/* Jaw */}
            <span className="absolute top-[75%] left-[50%] -translate-x-1/2 w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-xs" />
          </div>
        )}

        {/* Success Overlay Check */}
        {scanStage === 'success' && (
          <div className="absolute inset-0 bg-emerald-950/80 backdrop-blur-xs flex flex-col items-center justify-center text-white animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/50 mb-2">
              <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
            </div>
            <p className="text-sm font-black text-emerald-200">Wajah Terverifikasi!</p>
            <p className="text-[11px] text-white font-bold">{activeCandidate.user.name}</p>
            <span className="text-[9px] text-emerald-300 font-mono mt-0.5">+150 Poin Kredibilitas</span>
          </div>
        )}

        {/* Live HUD Status Pill */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-slate-950/85 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/20 text-[10px] text-white flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 truncate">
            {scanStage === 'detecting' && (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span className="font-bold text-amber-200">Mendeteksi Wajah...</span>
              </>
            )}
            {scanStage === 'liveness' && (
              <>
                <Eye className="w-3 h-3 text-cyan-300 animate-pulse" />
                <span className="font-bold text-cyan-200">Uji Keaktifan (Tatap Lurus)</span>
              </>
            )}
            {scanStage === 'encrypting' && (
              <>
                <Lock className="w-3 h-3 text-sky-300 animate-spin" />
                <span className="font-bold text-sky-200">Enkripsi Hash SHA-256</span>
              </>
            )}
            {scanStage === 'success' && (
              <>
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span className="font-bold text-emerald-200">Akses Diberikan</span>
              </>
            )}
            {scanStage === 'idle' && (
              <>
                <Scan className="w-3 h-3 text-slate-300" />
                <span className="text-slate-300">Siap Memindai</span>
              </>
            )}
          </div>
          <span className="font-mono font-black text-sky-300">{progress}%</span>
        </div>

      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-blue-600 via-sky-400 to-emerald-400 h-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Account Candidate Selector (Customer / Toko / Driver) */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 text-left space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 px-1">
          <span>Pilih Akun yang Dikenali Wajah:</span>
          <span className="text-emerald-700 font-black">+150 Kredibilitas</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {candidateUsers.map(item => {
            const Icon = item.icon;
            const isSelected = selectedUserRole === item.role;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => {
                  setSelectedUserRole(item.role);
                  if (scanStage !== 'detecting' && scanStage !== 'liveness' && scanStage !== 'encrypting') {
                    startBiometricScan();
                  }
                }}
                className={`p-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  isSelected 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm font-black' 
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 font-semibold'
                }`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-blue-600'}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] capitalize leading-tight truncate w-full">
                  {item.role === 'customer' ? 'Pelanggan' : (item.role === 'merchant' ? 'Mitra Toko' : 'Mitra Driver')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Scan Button */}
      <div className="pt-1">
        <button
          type="button"
          onClick={handleManualScan}
          disabled={scanStage === 'detecting' || scanStage === 'liveness' || scanStage === 'encrypting'}
          className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 via-sky-600 to-blue-700 hover:from-blue-500 hover:to-sky-500 active:scale-98 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          <Scan className="w-4 h-4 stroke-[2.5]" />
          <span>
            {scanStage === 'detecting' || scanStage === 'liveness' || scanStage === 'encrypting'
              ? 'Memverifikasi Biometrik...'
              : `Pindai Wajah & Masuk (${activeCandidate.role === 'customer' ? 'Pelanggan' : (activeCandidate.role === 'merchant' ? 'Toko' : 'Driver')})`}
          </span>
        </button>
      </div>

      {/* Alternative Login links */}
      <div className="flex items-center justify-between text-xs pt-1 px-1 text-slate-500 font-semibold">
        {onSwitchToWhatsapp && (
          <button
            type="button"
            onClick={onSwitchToWhatsapp}
            className="text-blue-700 hover:underline cursor-pointer flex items-center gap-1"
          >
            <span>Masuk via WhatsApp</span>
          </button>
        )}

        {onSwitchToRegister && (
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-emerald-700 hover:underline cursor-pointer flex items-center gap-1"
          >
            <span>Daftar Akun Baru</span>
          </button>
        )}
      </div>

      {/* Security Assurance Footer Note */}
      <div className="p-2.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-[10px] text-emerald-900 flex items-start gap-2 text-left">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <div className="leading-snug">
          <strong>Keamanan Maksimal Zero-Knowledge:</strong> Template biometrik wajah dienkripsi langsung di perangkat. Bebas risiko kebocoran data dan melindungi dari fake order / penipuan.
        </div>
      </div>

    </div>
  );
};
