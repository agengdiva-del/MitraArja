import React from 'react';
import { Order, OrderStatus, COURIER_SIX_STAGES } from '../../types';
import {
  X,
  Phone,
  MessageSquare,
  CheckCircle2,
  ShieldCheck,
  Bike,
  Star,
} from 'lucide-react';

interface OrderTrackingModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
  onOpenChat: (orderId: string) => void;
  onAdvanceStatus?: (orderId: string, nextStatus: OrderStatus) => void;
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  order,
  isOpen,
  onClose,
  onOpenChat,
  onAdvanceStatus,
}) => {
  if (!isOpen) return null;

  const currentStageIndex = COURIER_SIX_STAGES.findIndex((s) => s.status === order.status);
  const nextStage =
    order.status === 'pending'
      ? COURIER_SIX_STAGES[0]
      : currentStageIndex >= 0 && currentStageIndex < COURIER_SIX_STAGES.length - 1
        ? COURIER_SIX_STAGES[currentStageIndex + 1]
        : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg h-full sm:h-auto sm:max-h-[92vh] sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#0B1D3A] p-5 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-black">Pelacakan Pesanan 6 Tahap</h3>
            <p className="text-xs text-sky-200 font-mono mt-0.5">{order.orderNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup pelacakan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-4 text-xs flex-1">
          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-slate-700">
                {order.status === 'pending'
                  ? 'Menunggu Kurir'
                  : currentStageIndex >= 0
                    ? `Tahap ${COURIER_SIX_STAGES[currentStageIndex].step} dari 6`
                    : 'Status Pesanan'}
              </span>
              <span className="text-sky-700 tabular-nums">{order.progressPercent}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-600 transition-all duration-300 rounded-full"
                style={{ width: `${Math.max(8, order.progressPercent)}%` }}
              />
            </div>
          </div>

          {/* Courier Card */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <Bike className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-slate-900 truncate">
                  {order.courierName || 'Mencari Kurir Terdekat'}
                </h4>
                <p className="text-[11px] text-slate-500 truncate">
                  {order.courierVehicle || 'Armada AWD Arjawinangun'}
                </p>
                {order.courierName && (
                  <p className="text-[10px] text-amber-600 font-semibold flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    4.9 · Estimasi {order.estimatedMinutes} menit
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenChat(order.id)}
                className="min-h-[40px] px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat</span>
              </button>
              <a
                href={`tel:${order.courierPhone || '085712348899'}`}
                className="w-10 h-10 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl flex items-center justify-center"
                title="Telepon Kurir"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* 6-Stage Timeline */}
          <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
            <h4 className="font-black text-slate-900 text-xs">Tahapan Kurir</h4>
            <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {COURIER_SIX_STAGES.map((stage, idx) => {
                const isPassed = currentStageIndex >= 0 && idx <= currentStageIndex;
                const isCurrent = idx === currentStageIndex;
                return (
                  <div key={stage.status} className="flex items-start gap-3 relative z-10">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-black ${
                        isPassed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-500'
                      } ${isCurrent ? 'ring-4 ring-sky-200 bg-sky-600' : ''}`}
                    >
                      {isPassed && !isCurrent ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        stage.step
                      )}
                    </div>
                    <div className="flex-1">
                      <p
                        className={`font-bold ${
                          isCurrent
                            ? 'text-sky-800'
                            : isPassed
                              ? 'text-slate-800'
                              : 'text-slate-400'
                        }`}
                      >
                        {stage.label}
                      </p>
                      <p className="text-[11px] text-slate-500">{stage.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Demo advance button */}
          {onAdvanceStatus && nextStage && (
            <button
              type="button"
              onClick={() => onAdvanceStatus(order.id, nextStage.status)}
              className="w-full min-h-[44px] py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Simulasi Tahap {nextStage.step}: {nextStage.label} →
            </button>
          )}

          {/* Ringkasan Pembayaran Langsung */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900">Pembayaran Langsung</h4>
              <span className="font-bold text-[11px] text-sky-800 uppercase">
                {order.paymentMethod === 'cod'
                  ? 'COD Tunai'
                  : order.paymentMethod === 'qris'
                    ? 'QRIS'
                    : 'Transfer'}
              </span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Subtotal Item</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                Rp {order.subtotal.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Ongkos Kirim ({order.distanceKm} km)</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                Rp {order.deliveryFee.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Biaya Layanan</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                Rp {order.platformFee.toLocaleString('id-ID')}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Diskon</span>
                <span className="tabular-nums">-Rp {order.discount.toLocaleString('id-ID')}</span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-2 flex justify-between font-black text-slate-900 text-sm">
              <span>Total</span>
              <span className="text-emerald-700 tabular-nums">
                Rp {order.total.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          <div className="p-3 bg-slate-100 rounded-xl flex items-center gap-2 text-[11px] text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Selesaikan pesanan untuk mendapatkan +25 Poin Reward AWD.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
