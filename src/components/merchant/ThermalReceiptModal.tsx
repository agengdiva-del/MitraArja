import React, { useState } from 'react';
import { Order, Merchant } from '../../types';
import { Printer, Copy, Check, X, FileText, ArrowDownToLine } from 'lucide-react';

interface ThermalReceiptModalProps {
  isOpen: boolean;
  order: Order | null;
  merchant: Merchant;
  onClose: () => void;
}

export const ThermalReceiptModal: React.FC<ThermalReceiptModalProps> = ({
  isOpen,
  order,
  merchant,
  onClose
}) => {
  const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>('58mm');
  const [copied, setCopied] = useState(false);

  if (!isOpen || !order) return null;

  const orderDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const orderTime = order.createdAt || new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const divider = paperWidth === '58mm' ? '--------------------------------' : '------------------------------------------------';
  const doubleDivider = paperWidth === '58mm' ? '================================' : '================================================';

  // Generate plain text suitable for Bluetooth Thermal ESC/POS (RawBT, POS-Print)
  const generateRawReceiptText = () => {
    let text = '';
    text += `   AWD - ARJAWINANGUN DELIVERY\n`;
    text += `         BY WONG NANGUN\n`;
    text += `${divider}\n`;
    text += `TOKO   : ${merchant.name}\n`;
    text += `ALAMAT : ${merchant.address}\n`;
    text += `TELP   : ${merchant.phone || '-'}\n`;
    text += `${divider}\n`;
    text += `NO. ORDER : ${order.orderNumber}\n`;
    text += `TANGGAL   : ${orderDate} ${orderTime}\n`;
    text += `PEMESAN   : ${order.customerName}\n`;
    text += `TELP HP   : ${order.customerPhone}\n`;
    text += `ALAMAT    : ${order.destinationAddress}\n`;
    text += `${doubleDivider}\n`;
    text += `ITEM PESANAN:\n`;

    if (order.items && order.items.length > 0) {
      order.items.forEach(it => {
        text += `${it.quantity}x ${it.product.name}\n`;
        text += `   @Rp ${it.product.price.toLocaleString('id-ID')} = Rp ${(it.quantity * it.product.price).toLocaleString('id-ID')}\n`;
        if (it.notes) {
          text += `   *Catatan: ${it.notes}\n`;
        }
      });
    } else {
      text += `1x Pesanan Layanan ${order.serviceType}\n`;
      text += `   Rp ${order.total.toLocaleString('id-ID')}\n`;
    }

    text += `${divider}\n`;
    text += `Subtotal Makanan : Rp ${order.subtotal.toLocaleString('id-ID')}\n`;
    text += `Ongkir Kurir     : Rp ${order.deliveryFee.toLocaleString('id-ID')}\n`;
    text += `Biaya Layanan    : Rp ${order.platformFee.toLocaleString('id-ID')}\n`;
    if (order.discount && order.discount > 0) {
      text += `Diskon Promo     : -Rp ${order.discount.toLocaleString('id-ID')}\n`;
    }
    text += `${doubleDivider}\n`;
    text += `TOTAL TAGIHAN    : Rp ${order.total.toLocaleString('id-ID')}\n`;
    text += `METODE BAYAR     : ${order.paymentMethod === 'cod' ? 'TUNAI (COD SAAT SAMPAI)' : order.paymentMethod === 'qris' ? 'QRIS LANGSUNG TOKO/KURIR' : 'TRANSFER BANK'}\n`;
    text += `STATUS BAYAR     : ${order.paymentStatus === 'paid' ? 'LUNAS' : 'BAYAR DI TEMPAT'}\n`;
    text += `${divider}\n`;
    text += `* Simpan struk ini sebagai bukti *\n`;
    text += `* transaksi resmi mitra AWD Arja *\n`;
    text += `Terima Kasih Atas Pesanan Anda!\n\n\n`;
    return text;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(generateRawReceiptText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      {/* CSS for printing exclusively the thermal receipt roll */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #thermal-receipt-printable, #thermal-receipt-printable * {
            visibility: visible;
          }
          #thermal-receipt-printable {
            position: absolute;
            left: 0;
            top: 0;
            width: ${paperWidth === '58mm' ? '58mm' : '80mm'} !important;
            margin: 0 !important;
            padding: 8px !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            color: black !important;
            font-size: 11px !important;
            line-height: 1.25 !important;
          }
        }
      `}</style>

      <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[95vh] text-slate-800">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center">
              <Printer className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">Cetak Struk Printer Thermal</h3>
              <p className="text-[10px] text-slate-400">Cocok untuk Printer Bluetooth 58mm / 80mm</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Paper Size Selector & Action Toolbar */}
        <div className="bg-slate-100 p-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 text-xs shrink-0">
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-300">
            <span className="text-[10px] text-slate-500 font-bold px-1.5">Ukuran Kertas:</span>
            <button
              onClick={() => setPaperWidth('58mm')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                paperWidth === '58mm' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              58 mm (Standar Mini)
            </button>
            <button
              onClick={() => setPaperWidth('80mm')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                paperWidth === '80mm' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              80 mm (Kasir POS)
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopyText}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl font-bold flex items-center gap-1 transition-colors cursor-pointer text-xs"
              title="Salin teks struk untuk aplikasi RawBT / Bluetooth POS"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin!' : 'Salin Teks'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer text-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Struk (Print)</span>
            </button>
          </div>
        </div>

        {/* Scrollable Thermal Paper Emulation Preview */}
        <div className="p-4 overflow-y-auto bg-slate-200/70 flex justify-center flex-1">
          <div 
            id="thermal-receipt-printable"
            className={`bg-white text-black font-mono text-[11px] leading-tight p-4 shadow-lg border border-slate-300 transition-all select-text rounded-md ${
              paperWidth === '58mm' ? 'w-[280px]' : 'w-[360px]'
            }`}
            style={{ fontFamily: "'Courier New', Courier, monospace" }}
          >
            {/* Header */}
            <div className="text-center space-y-0.5">
              <p className="font-bold text-xs uppercase tracking-wider">AWD - ARJAWINANGUN DELIVERY</p>
              <p className="text-[10px] text-slate-600">BY WONG NANGUN</p>
              <p className="font-bold text-[12px] uppercase mt-1">{merchant.name}</p>
              <p className="text-[10px] text-slate-600">{merchant.address}</p>
              <p className="text-[10px] text-slate-600">Telp: {merchant.phone || '0852-2233-4455'}</p>
            </div>

            <div className="my-1.5 text-slate-400 overflow-hidden">{divider}</div>

            {/* Meta info */}
            <div className="space-y-0.5 text-[10px]">
              <div className="flex justify-between">
                <span>NO ORDER:</span>
                <span className="font-bold">#{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>WAKTU   :</span>
                <span>{orderDate} {orderTime}</span>
              </div>
              <div className="flex justify-between">
                <span>PEMESAN :</span>
                <span className="font-bold">{order.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span>TELP HP :</span>
                <span>{order.customerPhone}</span>
              </div>
              <div>
                <span>ALAMAT  :</span>
                <p className="font-sans text-[10px] text-slate-700 leading-tight mt-0.5">{order.destinationAddress}</p>
              </div>
            </div>

            <div className="my-1.5 text-slate-400 overflow-hidden">{doubleDivider}</div>

            {/* Order Items List */}
            <div className="space-y-1.5">
              <p className="font-bold text-[10px] uppercase">Rincian Menu / Barang:</p>
              {order.items && order.items.length > 0 ? (
                order.items.map((it, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex justify-between font-bold text-[11px]">
                      <span>{it.quantity}x {it.product.name}</span>
                      <span>Rp {(it.quantity * it.product.price).toLocaleString('id-ID')}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 pl-2">
                      @Rp {it.product.price.toLocaleString('id-ID')}
                    </div>
                    {it.notes && (
                      <div className="text-[9px] text-amber-900 bg-amber-50 px-1 py-0.5 rounded italic">
                        Catatan: {it.notes}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="flex justify-between">
                  <span>1x Layanan {order.serviceType}</span>
                  <span>Rp {order.total.toLocaleString('id-ID')}</span>
                </div>
              )}
            </div>

            <div className="my-1.5 text-slate-400 overflow-hidden">{divider}</div>

            {/* Totals */}
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal Item:</span>
                <span>Rp {order.subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Ongkir Kurir ({order.distanceKm} KM):</span>
                <span>Rp {order.deliveryFee.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Biaya Layanan:</span>
                <span>Rp {order.platformFee.toLocaleString('id-ID')}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-slate-700">
                  <span>Diskon Promo:</span>
                  <span>-Rp {order.discount.toLocaleString('id-ID')}</span>
                </div>
              )}
              
              <div className="my-1 text-slate-400 overflow-hidden">{doubleDivider}</div>
              
              <div className="flex justify-between font-extrabold text-sm pt-0.5">
                <span>TOTAL TAGIHAN:</span>
                <span>Rp {order.total.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-[10px] pt-1 border-t border-dashed border-slate-300">
                <span>METODE BAYAR:</span>
                <span className="font-bold uppercase">
                  {order.paymentMethod === 'cod' ? '💵 BAYAR TUNAI (COD)' : order.paymentMethod === 'qris' ? '📲 SCAN QRIS' : '🏦 TRANSFER BANK'}
                </span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span>STATUS PEMBAYARAN:</span>
                <span className="font-bold">
                  {order.paymentStatus === 'paid' ? 'LUNAS' : 'BAYAR SAAT TIBA'}
                </span>
              </div>
            </div>

            <div className="my-2 text-slate-400 overflow-hidden">{divider}</div>

            {/* Receipt Footer */}
            <div className="text-center space-y-0.5 text-[9px] text-slate-500 pt-1">
              <p className="font-bold text-slate-700">*** TERIMA KASIH ***</p>
              <p>Simpan struk ini sebagai bukti pesanan</p>
              <p>Layanan Pelanggan Arjawinangun Delivery</p>
              <p className="text-[8px] text-slate-400 mt-1">AWD • Mitra Usaha Lokal Cirebon</p>
            </div>
          </div>
        </div>

        {/* Modal Bottom Footer Notice */}
        <div className="p-3 bg-white border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between shrink-0">
          <span className="flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>Format kompatibel printer thermal Bluetooth 58mm / 80mm ESC/POS</span>
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
