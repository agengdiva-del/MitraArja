import React, { useState, useEffect } from 'react';
import {
  CourierProfile,
  Order,
  OrderStatus,
  CourierLevel,
  COURIER_SIX_STAGES,
} from '../../types';
import { getAutoDispatchRadius } from '../../utils/pricing';
import {
  Bike,
  MapPin,
  Power,
  Star,
  Award,
  Clock,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Phone,
  MessageSquare,
} from 'lucide-react';

interface CourierDashboardProps {
  courier: CourierProfile;
  activeOrders: Order[];
  onToggleOnline: (isOnline: boolean) => void;
  onAcceptOrder: (orderId: string) => void;
  onRejectOrder: (orderId: string) => void;
  onAdvanceOrderStatus: (orderId: string, status: OrderStatus) => void;
  onOpenChat: (orderId: string) => void;
  onUpgradeCourierPremium: () => void;
  onBackToCustomer?: () => void;
}

export const CourierDashboard: React.FC<CourierDashboardProps> = ({
  courier,
  activeOrders,
  onToggleOnline,
  onAcceptOrder,
  onRejectOrder,
  onAdvanceOrderStatus,
  onOpenChat,
  onUpgradeCourierPremium,
  onBackToCustomer,
}) => {
  const [dispatchCountdown, setDispatchCountdown] = useState<number>(30);
  const [dispatchAttempt, setDispatchAttempt] = useState<number>(0);

  const pendingDispatchOrder = activeOrders.find((o) => o.status === 'pending');
  const currentAssignedOrder = activeOrders.find(
    (o) => !['pending', 'completed', 'cancelled'].includes(o.status)
  );

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    if (pendingDispatchOrder && courier.isOnline) {
      setDispatchCountdown(30);
      timer = setInterval(() => {
        setDispatchCountdown((prev) => {
          if (prev <= 1) {
            setDispatchAttempt((a) => (a + 1) % 3);
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [pendingDispatchOrder?.id, courier.isOnline]);

  const currentRadius = getAutoDispatchRadius(dispatchAttempt);

  const getLevelLabel = (level: CourierLevel) => {
    if (level === 'Platinum') return 'Platinum · 95%';
    if (level === 'Gold') return 'Gold · 90%';
    if (level === 'Silver') return 'Silver · 85%';
    return 'Bronze · 80%';
  };

  const currentStageIndex = currentAssignedOrder
    ? COURIER_SIX_STAGES.findIndex((s) => s.status === currentAssignedOrder.status)
    : -1;
  const nextStage =
    currentStageIndex >= 0 && currentStageIndex < COURIER_SIX_STAGES.length - 1
      ? COURIER_SIX_STAGES[currentStageIndex + 1]
      : null;

  return (
    <div className="space-y-4 pb-20">
      {/* Header Kurir */}
      <div className="bg-[#0B1D3A] text-white p-5 rounded-3xl shadow-md">
        {onBackToCustomer && (
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10 text-xs">
            <button
              type="button"
              onClick={onBackToCustomer}
              className="text-sky-200 hover:text-white font-semibold cursor-pointer"
            >
              ← Kembali ke Beranda
            </button>
            <span className="text-[10px] text-sky-300 font-mono uppercase">Kurir 6 Tahap</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={courier.photo}
              alt={courier.name}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover border-2 border-white/40 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-black text-base text-white truncate">{courier.name}</h2>
              <p className="text-xs text-sky-200 truncate">
                {courier.vehicle} · {courier.licensePlate}
              </p>
              <div className="flex items-center gap-2 mt-1 text-[11px] text-sky-100">
                <span className="flex items-center gap-0.5 text-amber-300 font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {courier.rating}
                </span>
                <span className="text-white/30">·</span>
                <span className="font-semibold">{getLevelLabel(courier.level)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleOnline(!courier.isOnline)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
              courier.isOnline
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{courier.isOnline ? 'Online' : 'Offline'}</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Harian */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500">Pendapatan COD/QRIS</span>
          <p className="text-lg font-black text-emerald-700 mt-0.5 tabular-nums">
            Rp {courier.earningsToday.toLocaleString('id-ID')}
          </p>
          <span className="text-[10px] text-slate-400">Langsung cair tanpa saldo tertahan</span>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500">Order Selesai</span>
          <p className="text-lg font-black text-slate-900 mt-0.5 tabular-nums">
            {courier.completedOrdersToday}
          </p>
          <span className="text-[10px] text-slate-400">
            Kredibilitas +{courier.credibilityScore?.plus ?? 395} / -{courier.credibilityScore?.minus ?? 0}
          </span>
        </div>
      </div>

      {/* Order Masuk */}
      {courier.isOnline && pendingDispatchOrder && (
        <div className="p-4 bg-amber-500 text-white rounded-3xl shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider">Order Baru Masuk</span>
            <span className="flex items-center gap-1 bg-black/25 px-2.5 py-1 rounded-full text-xs font-mono font-bold tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              {dispatchCountdown}d
            </span>
          </div>

          <div className="bg-white/15 p-3.5 rounded-2xl space-y-2 text-xs">
            <div className="flex justify-between items-start gap-2">
              <div className="min-w-0">
                <p className="font-black text-sm truncate">
                  {pendingDispatchOrder.merchantName || 'Pengiriman Paket'}
                </p>
                <p className="text-amber-50 truncate">{pendingDispatchOrder.pickupAddress}</p>
              </div>
              <span className="font-black text-sm shrink-0 tabular-nums">
                +Rp {pendingDispatchOrder.courierEarned.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-amber-50 pt-2 border-t border-white/20">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{pendingDispatchOrder.destinationAddress}</span>
              <span className="font-bold ml-auto shrink-0 tabular-nums">
                {pendingDispatchOrder.distanceKm} km
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-amber-100">
              <span>Pemesan: {pendingDispatchOrder.customerName}</span>
              <span className="font-bold uppercase">
                {pendingDispatchOrder.paymentMethod === 'cod'
                  ? 'COD Tunai'
                  : pendingDispatchOrder.paymentMethod === 'qris'
                    ? 'QRIS'
                    : 'Transfer'}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-amber-50 px-1">
            Radius pencarian: {currentRadius} km
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onRejectOrder(pendingDispatchOrder.id)}
              className="w-1/3 min-h-[44px] bg-black/25 hover:bg-black/40 text-white rounded-xl font-bold text-xs cursor-pointer"
            >
              Lewati
            </button>
            <button
              type="button"
              onClick={() => onAcceptOrder(pendingDispatchOrder.id)}
              className="flex-1 min-h-[44px] bg-white hover:bg-amber-50 text-amber-950 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Terima Order (Tahap 1)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE ORDER: 6-STAGE COURIER WORKFLOW */}
      {currentAssignedOrder && (
        <div className="p-4 bg-white border-2 border-sky-600 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bike className="w-4 h-4 text-sky-600" />
              <h3 className="font-black text-slate-900 text-sm">Alur Pengantaran 6 Tahap</h3>
            </div>
            <span className="text-[11px] font-mono font-bold text-sky-800 bg-sky-50 px-2 py-0.5 rounded-lg">
              {currentAssignedOrder.orderNumber}
            </span>
          </div>

          {/* 6-Step Progress Bar */}
          <div className="grid grid-cols-6 gap-1">
            {COURIER_SIX_STAGES.map((stage, idx) => {
              const isDone = idx < currentStageIndex;
              const isActive = idx === currentStageIndex;
              return (
                <button
                  key={stage.status}
                  type="button"
                  onClick={() => onAdvanceOrderStatus(currentAssignedOrder.id, stage.status)}
                  className="flex flex-col items-center gap-1 cursor-pointer"
                  title={stage.label}
                >
                  <div
                    className={`w-full h-2 rounded-full transition-colors ${
                      isDone
                        ? 'bg-emerald-500'
                        : isActive
                          ? 'bg-sky-600'
                          : 'bg-slate-200'
                    }`}
                  />
                  <span
                    className={`text-[10px] font-bold leading-tight text-center ${
                      isActive
                        ? 'text-sky-700'
                        : isDone
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {stage.step}. {stage.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Stage Details */}
          {currentStageIndex >= 0 && (
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-2xl text-xs space-y-0.5">
              <p className="font-black text-sky-950">
                Tahap {COURIER_SIX_STAGES[currentStageIndex].step}/6 ·{' '}
                {COURIER_SIX_STAGES[currentStageIndex].label}
              </p>
              <p className="text-sky-800">{COURIER_SIX_STAGES[currentStageIndex].description}</p>
            </div>
          )}

          {/* Customer Contact */}
          <div className="p-3 bg-slate-50 rounded-2xl flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <p className="font-bold text-slate-900 truncate">
                {currentAssignedOrder.customerName}
              </p>
              <p className="text-slate-500 truncate">{currentAssignedOrder.destinationAddress}</p>
              <p className="text-[11px] font-bold text-emerald-700 mt-0.5 tabular-nums">
                Tagihan {currentAssignedOrder.paymentMethod.toUpperCase()}: Rp{' '}
                {currentAssignedOrder.total.toLocaleString('id-ID')}
              </p>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenChat(currentAssignedOrder.id)}
                className="w-10 h-10 bg-sky-600 text-white rounded-xl flex items-center justify-center cursor-pointer"
                title="Chat Pelanggan"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
              <a
                href={`tel:${currentAssignedOrder.customerPhone}`}
                className="w-10 h-10 bg-white text-slate-800 border border-slate-300 rounded-xl flex items-center justify-center"
                title="Telepon Pelanggan"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Primary Next Stage Button */}
          {nextStage && (
            <button
              type="button"
              onClick={() => onAdvanceOrderStatus(currentAssignedOrder.id, nextStage.status)}
              className={`w-full min-h-[48px] py-3 rounded-2xl font-black text-sm text-white flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                nextStage.status === 'completed'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-[#0B1D3A] hover:bg-blue-900'
              }`}
            >
              {nextStage.status === 'completed' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              <span>
                Lanjut Tahap {nextStage.step}: {nextStage.label}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Empty State when online with no active orders */}
      {!pendingDispatchOrder && !currentAssignedOrder && (
        <div className="p-6 bg-white border border-slate-200 rounded-3xl text-center space-y-1">
          <p className="text-sm font-bold text-slate-900">
            {courier.isOnline ? 'Menunggu Order Masuk' : 'Status Anda Sedang Offline'}
          </p>
          <p className="text-xs text-slate-500">
            {courier.isOnline
              ? 'Tetap aktif agar pesanan terdekat langsung masuk ke layar ini.'
              : 'Aktifkan tombol Online untuk mulai menerima order.'}
          </p>
        </div>
      )}

      {/* Level Kurir */}
      <div className="p-4 bg-white border border-slate-200 rounded-3xl space-y-3 text-xs shadow-xs">
        <div className="flex items-center justify-between">
          <h4 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-500" />
            Level Kurir
          </h4>
          <span className="text-[11px] font-semibold text-slate-500">
            {courier.isPremiumMember ? 'Premium Aktif' : 'Standar'}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 text-center">
          {(
            [
              { lvl: 'Bronze', pct: '80%' },
              { lvl: 'Silver', pct: '85%' },
              { lvl: 'Gold', pct: '90%' },
              { lvl: 'Platinum', pct: '95%' },
            ] as const
          ).map((item) => (
            <div
              key={item.lvl}
              className={`p-2 rounded-xl border ${
                courier.level === item.lvl
                  ? 'border-sky-600 bg-sky-50 font-black text-sky-950'
                  : 'border-slate-200 text-slate-500'
              }`}
            >
              <p className="text-[11px]">{item.lvl}</p>
              <p className="text-[10px] tabular-nums">{item.pct}</p>
            </div>
          ))}
        </div>

        {!courier.isPremiumMember && (
          <button
            type="button"
            onClick={onUpgradeCourierPremium}
            className="w-full min-h-[44px] py-2.5 bg-amber-500 hover:bg-amber-600 text-amber-950 font-black text-xs rounded-xl cursor-pointer transition-colors"
          >
            Aktifkan Courier Premium (Rp 20.000 / bln)
          </button>
        )}
      </div>

      {/* Ringkas COD Security */}
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-2.5 text-xs text-slate-700">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Pastikan nomor pelanggan aktif sebelum belanja pesanan COD bernilai besar. Pembayaran diterima langsung tanpa saldo tertahan.
        </p>
      </div>
    </div>
  );
};
