import React, { useState, useRef } from 'react';
import { Merchant, Product, Order, OrderStatus, UserProfile } from '../../types';
import {
  Store,
  ShoppingBag,
  Plus,
  Power,
  CheckCircle2,
  Camera,
  Upload,
  Check,
  Printer,
  AlertCircle,
  X,
  MousePointerClick,
} from 'lucide-react';
import { ThermalReceiptModal } from './ThermalReceiptModal';

interface MerchantDashboardProps {
  currentUser: UserProfile;
  merchants: Merchant[];
  products: Product[];
  orders: Order[];
  onCreateStore: (
    storeInput: Omit<Merchant, 'id' | 'ownerId'>
  ) => Promise<{ ok: boolean; error?: string }>;
  onToggleStoreOpen: (merchantId: string, isOpen: boolean) => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onToggleStock: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpgradeMembership: (merchantId: string) => void;
  onBackToCustomer?: () => void;
}

export const MerchantDashboard: React.FC<MerchantDashboardProps> = ({
  currentUser,
  merchants,
  products,
  orders,
  onCreateStore,
  onToggleStoreOpen,
  onAddProduct,
  onToggleStock,
  onUpdateOrderStatus,
  onBackToCustomer,
}) => {
  // Strictly ONE store per user account
  const myStore = merchants.find(
    (m) => m.ownerId === currentUser.id || m.id === `store_${currentUser.id}` || m.id === currentUser.merchantId
  );

  // Create Store Form State (only shown when user doesn't own a store yet)
  const [storeName, setStoreName] = useState('');
  const [storeCategory, setStoreCategory] = useState('Kuliner');
  const [storeServiceType, setStoreServiceType] = useState<'food' | 'grocery' | 'pharmacy' | 'umkm'>('food');
  const [storeAddress, setStoreAddress] = useState(currentUser.address || '');
  const [storeDistrict, setStoreDistrict] = useState(currentUser.district || 'Jungjang, Arjawinangun');
  const [storePhone, setStorePhone] = useState(currentUser.phone || '');
  const [storeHours, setStoreHours] = useState('08:00 - 21:00');
  const [storeError, setStoreError] = useState('');
  const [creatingStore, setCreatingStore] = useState(false);

  // Store Management Tabs
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');

  // Add Product Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Makanan');
  const [newProdStoreType, setNewProdStoreType] = useState<Product['storeType']>('warung_makan');
  const [newProdPrice, setNewProdPrice] = useState<number>(15000);
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState('');
  const [isCompressing, setIsCompressing] = useState(false);
  const [selectedOrderForPrint, setSelectedOrderForPrint] = useState<Order | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmitNewStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setStoreError('');
    if (!storeName.trim() || !storeAddress.trim()) {
      setStoreError('Mohon isi nama toko dan alamat lengkap toko.');
      return;
    }

    setCreatingStore(true);
    const res = await onCreateStore({
      name: storeName.trim(),
      category: storeCategory,
      serviceType: storeServiceType,
      rating: 5.0,
      totalOrders: 0,
      address: storeAddress.trim(),
      district: storeDistrict,
      distanceKm: 1.0,
      isOpen: true,
      isFeatured: false,
      isPremiumMember: false,
      banner: '/sky-bg.jpg',
      logo: '/assets/aistudio/media_1792569293732_ba721546_b056b7f0.png',
      openHours: storeHours,
      minOrder: 10000,
      phone: storePhone.trim(),
      credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
    });
    setCreatingStore(false);
    if (!res.ok) {
      setStoreError(res.error || 'Gagal membuat toko.');
    }
  };

  // Compress uploaded product photo cleanly
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 420;
        let width = img.width;
        let height = img.height;
        if (width > height && width > MAX_SIZE) {
          height *= MAX_SIZE / width;
          width = MAX_SIZE;
        } else if (height > MAX_SIZE) {
          width *= MAX_SIZE / height;
          height = MAX_SIZE;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          setNewProdImage(canvas.toDataURL('image/jpeg', 0.68));
        }
        setIsCompressing(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myStore || !newProdName.trim()) return;
    onAddProduct({
      merchantId: myStore.id,
      name: newProdName.trim(),
      category: newProdCategory,
      price: Math.max(0, Number(newProdPrice) || 0),
      description: newProdDesc.trim() || 'Produk lokal Arjawinangun',
      image: newProdImage || '/assets/aistudio/media_1792569293732_ba721546_b056b7f0.png',
      inStock: true,
      storeName: myStore.name,
      storeType: newProdStoreType,
      salesCount: 0,
      clickCount: 0,
      rating: 5.0,
      createdAt: new Date().toISOString(),
    });
    setNewProdName('');
    setNewProdDesc('');
    setNewProdImage('');
    setShowAddModal(false);
  };

  // EMPTY STATE: User doesn't own a store yet → Create strictly 1 store
  if (!myStore) {
    return (
      <div className="space-y-4 pb-20 max-w-lg mx-auto">
        {onBackToCustomer && (
          <button
            type="button"
            onClick={onBackToCustomer}
            className="text-xs font-bold text-sky-900 bg-white/85 px-3 py-2 rounded-xl border border-sky-200 cursor-pointer"
          >
            ← Kembali ke Beranda
          </button>
        )}

        <div className="bg-white/95 border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Buka Toko Anda</h2>
              <p className="text-xs text-slate-500">
                1 akun warga hanya boleh memiliki <strong>1 toko</strong>.
              </p>
            </div>
          </div>

          {storeError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{storeError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitNewStore} className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Nama Toko *</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Contoh: Warung Makan Barokah"
                required
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Jenis Layanan</label>
                <select
                  value={storeServiceType}
                  onChange={(e) => {
                    const v = e.target.value as 'food' | 'grocery' | 'pharmacy' | 'umkm';
                    setStoreServiceType(v);
                    setStoreCategory(
                      v === 'food'
                        ? 'Kuliner'
                        : v === 'grocery'
                          ? 'Sembako'
                          : v === 'pharmacy'
                            ? 'Apotek'
                            : 'UMKM Lokal'
                    );
                  }}
                  className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="food">Kuliner / Warung</option>
                  <option value="grocery">Sembako / Pasar</option>
                  <option value="pharmacy">Apotek</option>
                  <option value="umkm">UMKM Lokal</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Jam Buka</label>
                <input
                  type="text"
                  value={storeHours}
                  onChange={(e) => setStoreHours(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Desa / Wilayah</label>
              <select
                value={storeDistrict}
                onChange={(e) => setStoreDistrict(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="Jungjang, Arjawinangun">Jungjang, Arjawinangun</option>
                <option value="Kebonturi, Arjawinangun">Kebonturi, Arjawinangun</option>
                <option value="Tegalgubug, Arjawinangun">Tegalgubug, Arjawinangun</option>
                <option value="Sende, Arjawinangun">Sende, Arjawinangun</option>
                <option value="Rawagatel, Arjawinangun">Rawagatel, Arjawinangun</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Alamat Lengkap *</label>
              <input
                type="text"
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                placeholder="Jl. Ki Buyut Roda No. ..."
                required
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">No. WhatsApp Toko</label>
              <input
                type="tel"
                value={storePhone}
                onChange={(e) => setStorePhone(e.target.value)}
                placeholder="081234567890"
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <button
              type="submit"
              disabled={creatingStore}
              className="w-full min-h-[48px] py-3 bg-[#0B1D3A] hover:bg-blue-900 text-white font-black rounded-2xl text-sm cursor-pointer disabled:opacity-60"
            >
              {creatingStore ? 'Membuat Toko...' : 'Buat Toko Saya Sekarang'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const merchantProducts = products.filter((p) => p.merchantId === myStore.id);
  const merchantOrders = orders.filter((o) => o.merchantId === myStore.id);
  const todayRevenue = merchantOrders.reduce((sum, o) => sum + o.merchantEarned, 0);

  return (
    <div className="space-y-4 pb-20">
      {/* Header Toko Tunggal */}
      <div className="relative overflow-hidden bg-sky-500 bg-[url('/sky-bg.jpg')] bg-cover bg-center text-white p-5 rounded-3xl shadow-md">
        <div className="absolute inset-0 bg-gradient-to-b from-sky-700/40 via-blue-900/55 to-blue-950/80 pointer-events-none" />
        <div className="relative z-10 space-y-3">
          {onBackToCustomer && (
            <button
              type="button"
              onClick={onBackToCustomer}
              className="text-xs text-sky-100 hover:text-white font-bold cursor-pointer"
            >
              ← Kembali ke Beranda
            </button>
          )}

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
                Toko Saya (Maks. 1 Toko / Akun)
              </p>
              <h2 className="text-lg font-black text-white truncate">{myStore.name}</h2>
              <p className="text-xs text-sky-100 truncate">
                {myStore.category} · {myStore.district}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleStoreOpen(myStore.id, !myStore.isOpen)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0 ${
                myStore.isOpen
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                  : 'bg-rose-500 hover:bg-rose-600 text-white'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{myStore.isOpen ? 'Buka' : 'Tutup'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="p-3 bg-white/95 border border-slate-200 rounded-2xl">
          <p className="text-[10px] font-semibold text-slate-500">Produk</p>
          <p className="text-lg font-black text-slate-900 tabular-nums">{merchantProducts.length}</p>
        </div>
        <div className="p-3 bg-white/95 border border-slate-200 rounded-2xl">
          <p className="text-[10px] font-semibold text-slate-500">Pesanan</p>
          <p className="text-lg font-black text-slate-900 tabular-nums">{merchantOrders.length}</p>
        </div>
        <div className="p-3 bg-white/95 border border-slate-200 rounded-2xl">
          <p className="text-[10px] font-semibold text-slate-500">Omzet</p>
          <p className="text-sm font-black text-emerald-700 mt-1 tabular-nums">
            Rp {todayRevenue.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1.5 bg-white/90 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`min-h-[40px] rounded-xl cursor-pointer ${
            activeTab === 'products' ? 'bg-[#0B1D3A] text-white' : 'text-slate-600'
          }`}
        >
          Produk ({merchantProducts.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`min-h-[40px] rounded-xl cursor-pointer ${
            activeTab === 'orders' ? 'bg-[#0B1D3A] text-white' : 'text-slate-600'
          }`}
        >
          Pesanan ({merchantOrders.length})
        </button>
      </div>

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="w-full min-h-[46px] py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk Baru</span>
          </button>

          {merchantProducts.length === 0 ? (
            <div className="p-8 text-center bg-white/95 border border-dashed border-slate-300 rounded-2xl text-xs text-slate-500">
              Belum ada produk di toko Anda. Klik tombol di atas untuk mulai berjualan.
            </div>
          ) : (
            <div className="space-y-2">
              {merchantProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-3 bg-white/95 border border-slate-200 rounded-2xl flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.image}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-slate-900 truncate">{p.name}</h4>
                      <p className="text-[11px] font-black text-rose-600 tabular-nums">
                        Rp {p.price.toLocaleString('id-ID')}
                      </p>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1 tabular-nums">
                        <MousePointerClick className="w-2.5 h-2.5 text-sky-600" />
                        {p.clickCount || 0} kali diklik
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleStock(p.id)}
                    className={`min-h-[36px] px-3 rounded-xl font-bold text-xs cursor-pointer ${
                      p.inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {p.inStock ? 'Tersedia' : 'Habis'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-2.5">
          {merchantOrders.length === 0 ? (
            <div className="p-8 text-center bg-white/95 border border-slate-200 rounded-2xl text-xs text-slate-500 space-y-1.5">
              <ShoppingBag className="w-8 h-8 mx-auto text-slate-300" />
              <p className="font-bold text-slate-700">Belum Ada Pesanan Masuk</p>
            </div>
          ) : (
            merchantOrders.map((ord) => (
              <div key={ord.id} className="p-4 bg-white/95 border border-slate-200 rounded-2xl space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-500">#{ord.orderNumber}</span>
                  <span className="font-bold text-sky-700 capitalize">{ord.status}</span>
                </div>
                <p className="font-bold text-slate-900">{ord.customerName}</p>
                <p className="text-slate-600">{ord.destinationAddress}</p>
                <div className="flex flex-wrap gap-2 justify-end pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedOrderForPrint(ord)}
                    className="px-3 py-2 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak Struk</span>
                  </button>
                  {ord.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => onUpdateOrderStatus(ord.id, 'merchant_accepted')}
                      className="px-3 py-2 bg-sky-600 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Terima</span>
                    </button>
                  )}
                  {ord.status === 'merchant_accepted' && (
                    <button
                      type="button"
                      onClick={() => onUpdateOrderStatus(ord.id, 'courier_assigned')}
                      className="px-3 py-2 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Siap Kirim</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl space-y-3.5 text-xs max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-900 text-sm">Tambah Produk</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0 flex items-center justify-center">
                  {newProdImage ? (
                    <img src={newProdImage} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-5 h-5 text-slate-400" />
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full min-h-[40px] bg-sky-600 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isCompressing ? 'Memproses...' : 'Unggah Foto Produk'}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nama Produk *</label>
                <input
                  type="text"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="Nama barang atau menu"
                  required
                  className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kelompok</label>
                  <select
                    value={newProdStoreType}
                    onChange={(e) => {
                      const val = e.target.value as Product['storeType'];
                      setNewProdStoreType(val);
                      setNewProdCategory(
                        val === 'warung_makan'
                          ? 'Makanan'
                          : val === 'jajanan'
                            ? 'Jajanan'
                            : val === 'warung_sembako'
                              ? 'Sembako'
                              : val === 'minuman'
                                ? 'Minuman'
                                : val === 'apotek'
                                  ? 'Obat Bebas'
                                  : 'UMKM Lokal'
                      );
                    }}
                    className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="warung_makan">Warung Makan</option>
                    <option value="jajanan">Jajanan</option>
                    <option value="warung_sembako">Sembako</option>
                    <option value="minuman">Minuman</option>
                    <option value="apotek">Apotek</option>
                    <option value="umkm">UMKM</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Harga (Rp) *</label>
                  <input
                    type="number"
                    min={0}
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(parseInt(e.target.value, 10) || 0)}
                    required
                    className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Keterangan singkat produk..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] bg-[#0B1D3A] hover:bg-blue-900 text-white font-black rounded-xl cursor-pointer"
              >
                Simpan Produk
              </button>
            </form>
          </div>
        </div>
      )}

      <ThermalReceiptModal
        isOpen={!!selectedOrderForPrint}
        order={selectedOrderForPrint}
        merchant={myStore}
        onClose={() => setSelectedOrderForPrint(null)}
      />
    </div>
  );
};
