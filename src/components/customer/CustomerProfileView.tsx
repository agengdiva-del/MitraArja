import React, { useState } from 'react';
import { UserProfile, UserRole, AuthInitialTab, FeedbackItem } from '../../types';
import { submitFeedbackRecord } from '../../lib/firestoreService';
import {
  MapPin,
  ChevronRight,
  LogOut,
  ShieldCheck,
  Store,
  Award,
  Banknote,
  QrCode,
  CreditCard,
  MessageSquarePlus,
  Trash2,
  Star,
  CheckCircle2,
  AlertTriangle,
  X,
  Coins,
} from 'lucide-react';

interface CustomerProfileViewProps {
  currentUser: UserProfile;
  userStore?: { id: string; name: string } | null;
  onOpenMyStore: () => void;
  onLogout: () => void;
  onDeleteAccount: () => Promise<{ deletedAuth: boolean; message: string }>;
  onFeedbackSubmitted?: (item: FeedbackItem) => void;
}

export const CustomerProfileView: React.FC<CustomerProfileViewProps> = ({
  currentUser,
  userStore,
  onOpenMyStore,
  onLogout,
  onDeleteAccount,
  onFeedbackSubmitted,
}) => {
  const cred = currentUser.credibilityScore || { plus: 100, minus: 0, totalScore: 100 };

  // Kotak Saran state
  const [feedbackCategory, setFeedbackCategory] = useState<FeedbackItem['category']>('saran');
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackSaving, setFeedbackSaving] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<string | null>(null);

  // Hapus Akun modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteResult, setDeleteResult] = useState<string | null>(null);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMessage.trim()) return;
    setFeedbackSaving(true);
    setFeedbackStatus(null);

    const item: FeedbackItem = {
      id: `fb_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      category: feedbackCategory,
      message: feedbackMessage.trim(),
      rating: feedbackRating,
      status: 'open',
      createdAt: new Date().toISOString().split('T')[0],
    };

    const res = await submitFeedbackRecord(item);
    setFeedbackSaving(false);
    setFeedbackMessage('');
    setFeedbackStatus(
      res.savedToCloud
        ? 'Terima kasih! Saran Anda sudah tersimpan di server AWD.'
        : 'Terima kasih! Saran Anda tersimpan di perangkat ini.'
    );
    onFeedbackSubmitted?.(item);
  };

  const handleConfirmDeleteAccount = async () => {
    setIsDeleting(true);
    const res = await onDeleteAccount();
    setIsDeleting(false);
    setDeleteResult(res.message);
    setTimeout(() => {
      setShowDeleteModal(false);
      setDeleteResult(null);
    }, 1800);
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Clean Profile Header */}
      <div className="relative overflow-hidden bg-sky-500 bg-[url('/sky-bg.jpg')] bg-cover bg-center text-white p-5 rounded-b-3xl shadow-md -mx-3 sm:-mx-4 -mt-3 sm:-mt-4 mb-4">
        <div className="absolute inset-0 bg-gradient-to-b from-sky-700/35 via-blue-900/55 to-blue-950/80 pointer-events-none" />
        <div className="relative z-10 flex items-center gap-3.5">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover border-2 border-white/80 shadow-sm shrink-0 bg-white"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-black text-white truncate drop-shadow-xs">{currentUser.name}</h2>
            <p className="text-xs text-sky-100 truncate drop-shadow-xs">
              {currentUser.email || currentUser.phone || 'Akun Warga Arjawinangun'}
            </p>
            <p className="text-[11px] text-sky-100 mt-1 drop-shadow-xs">
              Kode Referral: <span className="font-mono font-bold text-white">{currentUser.referralCode}</span>
            </p>
          </div>
        </div>

        {/* Poin Reward & Kredibilitas */}
        <div className="relative z-10 mt-4 pt-4 border-t border-white/25 grid grid-cols-2 gap-3 text-xs">
          <div className="bg-white/10 p-3 rounded-2xl">
            <span className="text-[11px] text-sky-200 font-semibold flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-300" />
              Poin Reward
            </span>
            <p className="text-xl font-black text-white mt-1 tabular-nums">
              {currentUser.points.toLocaleString('id-ID')}
            </p>
            <p className="text-[10px] text-sky-200/80 mt-0.5">+25 poin tiap order selesai</p>
          </div>

          <div className="bg-white/10 p-3 rounded-2xl">
            <span className="text-[11px] text-sky-200 font-semibold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-emerald-300" />
              Kredibilitas
            </span>
            <div className="flex items-baseline gap-2 mt-1 tabular-nums">
              <span className="text-xl font-black text-emerald-300">+{cred.plus}</span>
              <span className="text-sm font-bold text-rose-300">-{cred.minus}</span>
            </div>
            <p className="text-[10px] text-sky-200/80 mt-0.5">Skor total: {cred.totalScore}</p>
          </div>
        </div>
      </div>

      {/* Toko Saya (Maksimal 1 Toko per Warga) */}
      <button
        type="button"
        onClick={onOpenMyStore}
        className="w-full min-h-[60px] p-4 bg-white border border-sky-200 hover:border-sky-400 rounded-2xl shadow-xs flex items-center justify-between transition-colors text-left cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-black text-slate-900 text-xs truncate">
              {userStore ? `Kelola Toko Saya: ${userStore.name}` : 'Buka Toko Saya (Maks. 1 Toko)'}
            </p>
            <p className="text-[11px] text-slate-500">
              {userStore
                ? '1 akun sudah memiliki 1 toko aktif'
                : 'Setiap warga boleh memiliki maksimal 1 toko untuk berjualan'}
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {/* Alamat Utama */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-1">
        <div className="flex items-center justify-between text-xs font-bold text-slate-900">
          <span className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-sky-600" />
            Alamat Utama
          </span>
          <span className="text-[11px] font-medium text-slate-500">{currentUser.district}</span>
        </div>
        <p className="text-xs text-slate-600 pl-6">{currentUser.address || 'Belum diisi'}</p>
      </div>

      {/* Pembayaran Langsung */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Pembayaran Langsung (COD / QRIS / Transfer)</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Tidak ada saldo dompet yang tertahan. Pembayaran dilakukan langsung saat pesanan tiba.
        </p>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
            <Banknote className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
            <span className="text-[11px] font-bold text-slate-800 block">COD Tunai</span>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
            <QrCode className="w-4 h-4 text-sky-600 mx-auto mb-1" />
            <span className="text-[11px] font-bold text-slate-800 block">QRIS Toko</span>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
            <CreditCard className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
            <span className="text-[11px] font-bold text-slate-800 block">Transfer</span>
          </div>
        </div>
      </div>

      {/* KOTAK SARAN */}
      <form
        onSubmit={handleSubmitFeedback}
        className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3"
      >
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <MessageSquarePlus className="w-4 h-4 text-sky-600" />
          <span>Kotak Saran</span>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {(['saran', 'keluhan', 'apresiasi', 'fitur'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFeedbackCategory(cat)}
              className={`min-h-[36px] rounded-xl text-[11px] font-bold capitalize border cursor-pointer transition-colors ${
                feedbackCategory === cat
                  ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setFeedbackRating(star)}
              className="p-1 cursor-pointer"
              aria-label={`Nilai ${star} bintang`}
            >
              <Star
                className={`w-5 h-5 ${
                  star <= feedbackRating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                }`}
              />
            </button>
          ))}
          <span className="text-xs font-semibold text-slate-500 ml-1 tabular-nums">{feedbackRating}/5</span>
        </div>

        <textarea
          rows={3}
          value={feedbackMessage}
          onChange={(e) => setFeedbackMessage(e.target.value)}
          placeholder="Tulis masukan, laporan kendala, atau usulan fitur untuk AWD..."
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
        />

        {feedbackStatus && (
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedbackStatus}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={feedbackSaving || !feedbackMessage.trim()}
          className="w-full min-h-[44px] py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer disabled:opacity-50"
        >
          {feedbackSaving ? 'Mengirim...' : 'Kirim Masukan'}
        </button>
      </form>

      {/* Akun: Keluar & Hapus Akun */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[48px] p-3.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl shadow-xs flex items-center justify-between cursor-pointer transition-colors"
        >
          <span className="flex items-center gap-2.5 text-slate-800 font-bold text-xs">
            <LogOut className="w-4 h-4 text-slate-500" />
            Keluar (Ganti Mode Login)
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          className="w-full min-h-[48px] p-3.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-2xl flex items-center justify-between cursor-pointer transition-colors"
        >
          <span className="flex items-center gap-2.5 text-rose-700 font-bold text-xs">
            <Trash2 className="w-4 h-4" />
            Hapus Akun Permanen
          </span>
          <ChevronRight className="w-4 h-4 text-rose-400" />
        </button>
      </div>

      {/* In-app Confirmation Modal for Hapus Akun */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">Hapus Akun AWD?</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Seluruh data profil, poin reward, dan riwayat lokal akun <strong>{currentUser.name}</strong> akan dihapus. Tindakan ini tidak bisa dibatalkan.
              </p>
            </div>

            {deleteResult ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{deleteResult}</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="min-h-[44px] py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteAccount}
                  disabled={isDeleting}
                  className="min-h-[44px] py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer disabled:opacity-60"
                >
                  {isDeleting ? 'Menghapus...' : 'Ya, Hapus Akun'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
