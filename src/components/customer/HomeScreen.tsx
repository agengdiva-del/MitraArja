import React, { useState, useMemo } from 'react';
import { Merchant, Product, Order, UserProfile, BannerAd, ServiceType } from '../../types';
import {
  Search,
  MapPin,
  Star,
  Bike,
  ArrowUpDown,
  Store,
  Award,
  MousePointerClick,
  Plus,
} from 'lucide-react';
import {
  UniversalAntarJemputIcon,
  UniversalKulinerIcon,
  UniversalPaketCepatIcon,
  UniversalSembakoIcon,
  UniversalApotekIcon,
  UniversalDonasiIcon,
  UniversalTolongIcon,
  UniversalJastipIcon,
  UniversalUmkmIcon,
  UniversalJasaWargaIcon,
} from '../common/UniversalServiceIcons';

interface HomeScreenProps {
  currentUser: UserProfile;
  merchants: Merchant[];
  products: Product[];
  banners: BannerAd[];
  activeOrder?: Order | null;
  onSelectMerchant: (merchant: Merchant) => void;
  onProductClick?: (product: Product) => void;
  onOpenService: (service: ServiceType) => void;
  onOpenOrderTracking: (order: Order) => void;
  onOpenMyStore?: () => void;
  onNavigateTab?: (tab: 'home' | 'orders' | 'services' | 'profile') => void;
}

type ProductSortOption = 'paling_diklik' | 'harga_asc' | 'harga_desc' | 'terbaru';

export const HomeScreen: React.FC<HomeScreenProps> = ({
  currentUser,
  merchants,
  products,
  activeOrder,
  onSelectMerchant,
  onProductClick,
  onOpenService,
  onOpenOrderTracking,
  onOpenMyStore,
  onNavigateTab,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentDistrict, setCurrentDistrict] = useState<string>(
    currentUser.district || 'Jungjang, Arjawinangun'
  );

  // Filter & Click-Ranking State
  const [selectedStoreType, setSelectedStoreType] = useState<string>('semua');
  const [selectedSort, setSelectedSort] = useState<ProductSortOption>('paling_diklik');
  const [selectedPriceRange, setSelectedPriceRange] = useState<'all' | 'under15' | '15to30' | 'above30'>('all');
  const [onlyInStock, setOnlyInStock] = useState(false);

  const mainMenus = [
    { id: 'ride' as ServiceType, name: 'Antar Jemput', icon: UniversalAntarJemputIcon },
    { id: 'food' as ServiceType, name: 'Kuliner', icon: UniversalKulinerIcon },
    { id: 'delivery' as ServiceType, name: 'Paket Cepat', icon: UniversalPaketCepatIcon },
    { id: 'grocery' as ServiceType, name: 'Sembako', icon: UniversalSembakoIcon },
    { id: 'pharmacy' as ServiceType, name: 'Apotek', icon: UniversalApotekIcon },
    { id: 'donation' as ServiceType, name: 'Donasi', icon: UniversalDonasiIcon },
    { id: 'emergency' as ServiceType, name: 'Tolong', icon: UniversalTolongIcon },
    { id: 'jastip' as ServiceType, name: 'Jasa Titip', icon: UniversalJastipIcon },
    { id: 'umkm' as ServiceType, name: 'UMKM', icon: UniversalUmkmIcon },
    { id: 'services' as const, name: 'Jasa & Tukang', icon: UniversalJasaWargaIcon, isNavTab: true },
  ];

  const storeTypes = [
    { id: 'semua', label: 'Semua' },
    { id: 'warung_makan', label: 'Warung Makan' },
    { id: 'jajanan', label: 'Jajanan' },
    { id: 'warung_sembako', label: 'Sembako' },
    { id: 'minuman', label: 'Minuman' },
    { id: 'apotek', label: 'Apotek' },
    { id: 'umkm', label: 'UMKM' },
  ];

  // Product Filter & Most-Clicked-First Ranking Algorithm
  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (onlyInStock) {
      list = list.filter((p) => p.inStock);
    }

    if (selectedStoreType !== 'semua') {
      list = list.filter((p) => {
        if (p.storeType) return p.storeType === selectedStoreType;
        if (selectedStoreType === 'warung_makan') return ['Ayam', 'Bakso', 'Mie', 'Sate', 'Makanan'].includes(p.category);
        if (selectedStoreType === 'jajanan') return ['Martabak', 'Jajanan'].includes(p.category);
        if (selectedStoreType === 'warung_sembako') return ['Sembako', 'Sayur', 'Buah', 'Air Galon'].includes(p.category);
        if (selectedStoreType === 'minuman') return ['Kopi', 'Minuman'].includes(p.category);
        if (selectedStoreType === 'apotek') return ['Obat Bebas', 'Vitamin', 'Alat Kesehatan'].includes(p.category);
        if (selectedStoreType === 'umkm') return p.category === 'UMKM Lokal';
        return true;
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.storeName && p.storeName.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (selectedPriceRange === 'under15') {
      list = list.filter((p) => p.price < 15000);
    } else if (selectedPriceRange === '15to30') {
      list = list.filter((p) => p.price >= 15000 && p.price <= 30000);
    } else if (selectedPriceRange === 'above30') {
      list = list.filter((p) => p.price > 30000);
    }

    // Ranking algorithm: most clicked first (tie-break by salesCount, then rating)
    if (selectedSort === 'paling_diklik') {
      list.sort((a, b) => {
        const clickDiff = (b.clickCount || 0) - (a.clickCount || 0);
        if (clickDiff !== 0) return clickDiff;
        const salesDiff = (b.salesCount || 0) - (a.salesCount || 0);
        if (salesDiff !== 0) return salesDiff;
        return (b.rating || 0) - (a.rating || 0);
      });
    } else if (selectedSort === 'harga_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (selectedSort === 'harga_desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (selectedSort === 'terbaru') {
      list.sort((a, b) => (b.createdAt || b.id).localeCompare(a.createdAt || a.id));
    }

    return list;
  }, [products, onlyInStock, selectedStoreType, searchQuery, selectedPriceRange, selectedSort]);

  const userCred = currentUser.credibilityScore || { plus: 100, minus: 0, totalScore: 100 };

  const handleClickProduct = (prod: Product) => {
    onProductClick?.(prod);
    const merchant = merchants.find((m) => m.id === prod.merchantId);
    if (merchant) {
      onSelectMerchant(merchant);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedStoreType('semua');
    setSelectedPriceRange('all');
    setSelectedSort('paling_diklik');
    setOnlyInStock(false);
  };

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    selectedStoreType !== 'semua' ||
    selectedPriceRange !== 'all' ||
    onlyInStock;

  return (
    <div className="space-y-3 pb-20">
      {/* Compact Location & Search Header */}
      <div className="relative overflow-hidden text-white p-3.5 rounded-2xl shadow-sm bg-sky-600 bg-[url('/sky-bg.jpg')] bg-cover bg-center">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/70 via-blue-900/55 to-sky-700/55 pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-sky-200 shrink-0" />
            <select
              value={currentDistrict}
              onChange={(e) => setCurrentDistrict(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-white border-none focus:outline-none cursor-pointer pr-2 truncate"
            >
              <option value="Jungjang, Arjawinangun" className="text-slate-900">Jungjang, Arjawinangun</option>
              <option value="Kebonturi, Arjawinangun" className="text-slate-900">Kebonturi, Arjawinangun</option>
              <option value="Tegalgubug, Arjawinangun" className="text-slate-900">Tegalgubug, Arjawinangun</option>
              <option value="Sende, Arjawinangun" className="text-slate-900">Sende, Arjawinangun</option>
              <option value="Rawagatel, Arjawinangun" className="text-slate-900">Rawagatel, Arjawinangun</option>
            </select>
          </div>

          <div className="flex items-center gap-1 bg-blue-950/60 backdrop-blur-xs px-2.5 py-1 rounded-xl text-[11px] font-bold shrink-0 tabular-nums">
            <Award className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="text-emerald-300">+{userCred.plus}</span>
            <span className="text-white/40">/</span>
            <span className="text-rose-300">-{userCred.minus}</span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mt-2.5 z-10">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari produk, warung, sembako, apotek..."
            className="w-full min-h-[40px] pl-9 pr-8 py-2 bg-white text-slate-900 rounded-xl text-xs font-medium placeholder-slate-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-sky-300"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-xs text-slate-500 hover:text-slate-800 font-bold cursor-pointer"
              aria-label="Hapus pencarian"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Active Order Banner */}
      {activeOrder && (
        <div
          onClick={() => onOpenOrderTracking(activeOrder)}
          className="p-3 bg-[#0B1D3A] rounded-2xl text-white shadow-sm cursor-pointer flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Bike className="w-4 h-4 text-sky-300" />
            </div>
            <div className="min-w-0 text-xs">
              <p className="font-bold truncate">{activeOrder.merchantName || 'Pesanan Aktif AWD'}</p>
              <p className="text-[11px] text-sky-200 truncate">{activeOrder.orderNumber} · {activeOrder.progressPercent}%</p>
            </div>
          </div>
          <span className="px-2.5 py-1 bg-white text-blue-950 font-black text-[11px] rounded-lg shrink-0">
            Lacak
          </span>
        </div>
      )}

      {/* 10 Layanan Grid (5x2) */}
      <div className="bg-white/95 p-2.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="grid grid-cols-5 gap-1 sm:gap-2">
          {mainMenus.map((menu) => {
            const IconComponent = menu.icon;
            return (
              <button
                key={menu.id}
                type="button"
                onClick={() => {
                  if (menu.isNavTab) onNavigateTab?.('services');
                  else onOpenService(menu.id as ServiceType);
                }}
                className="flex flex-col items-center gap-1 p-1 rounded-xl cursor-pointer transition-transform active:scale-95 hover:bg-sky-50"
              >
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center p-1 bg-white border border-slate-200/80 shadow-2xs">
                  <IconComponent className="w-8 h-8 sm:w-9 sm:h-9" />
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-800 text-center leading-tight line-clamp-1">
                  {menu.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Search Filter & Most-Clicked Ranking */}
      <div className="space-y-2.5 bg-white/95 p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-black text-slate-900 text-sm">Produk Warga &amp; UMKM</h3>
            <p className="text-[11px] text-slate-500">
              Produk paling banyak diklik otomatis tampil di atas
            </p>
          </div>
          <span className="text-[11px] font-bold text-sky-800 tabular-nums shrink-0">
            {filteredProducts.length} produk
          </span>
        </div>

        {/* Category filter chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {storeTypes.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelectedStoreType(st.id)}
              className={`min-h-[32px] px-3 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedStoreType === st.id
                  ? 'bg-[#0B1D3A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* Sort & Price Filters */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-slate-500 font-bold flex items-center gap-1">
            <ArrowUpDown className="w-3 h-3 text-sky-600" />
          </span>
          {(
            [
              { id: 'paling_diklik', label: 'Terbanyak Diklik' },
              { id: 'harga_asc', label: 'Termurah' },
              { id: 'harga_desc', label: 'Termahal' },
              { id: 'terbaru', label: 'Terbaru' },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedSort(s.id)}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer border transition-colors ${
                selectedSort === s.id
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {(
            [
              { id: 'all', label: 'Semua Harga' },
              { id: 'under15', label: '< 15rb' },
              { id: '15to30', label: '15–30rb' },
              { id: 'above30', label: '> 30rb' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPriceRange(p.id)}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer border transition-colors ${
                selectedPriceRange === p.id
                  ? 'bg-sky-50 text-sky-900 border-sky-400 font-bold'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setOnlyInStock((v) => !v)}
            className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer border transition-colors ${
              onlyInStock
                ? 'bg-emerald-50 text-emerald-800 border-emerald-400 font-bold'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            Tersedia Saja
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-2 py-1 text-rose-600 font-bold hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        {/* Product Grid or Clean Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="py-10 px-4 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-2.5">
            <Store className="w-8 h-8 text-sky-600 mx-auto" />
            <p className="font-black text-sm text-slate-900">
              {products.length === 0 ? 'Belum Ada Produk Terdaftar' : 'Produk Tidak Ditemukan'}
            </p>
            <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
              {products.length === 0
                ? 'Semua data contoh sudah dibersihkan. Buka toko Anda (maksimal 1 toko per warga) untuk mulai menambahkan produk asli.'
                : 'Coba ubah kata kunci pencarian atau reset filter yang aktif.'}
            </p>
            {products.length === 0 && onOpenMyStore ? (
              <button
                type="button"
                onClick={onOpenMyStore}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Buka Toko &amp; Tambah Produk</span>
              </button>
            ) : hasActiveFilter ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center min-h-[40px] px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Reset Filter
              </button>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-1">
            {filteredProducts.map((prod) => {
              const merchant = merchants.find((m) => m.id === prod.merchantId);
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => handleClickProduct(prod)}
                  className="text-left bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:border-sky-400 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="relative aspect-square w-full bg-slate-100 overflow-hidden">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {!prod.inStock && (
                      <div className="absolute inset-0 bg-slate-950/55 flex items-center justify-center">
                        <span className="bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                          Habis
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-2 flex flex-col justify-between flex-1 space-y-1">
                    <div>
                      <p className="text-[10px] text-slate-500 font-semibold truncate flex items-center gap-1">
                        <Store className="w-2.5 h-2.5 text-sky-600 shrink-0" />
                        <span className="truncate">{prod.storeName || merchant?.name || 'Toko Warga'}</span>
                      </p>
                      <h4 className="font-bold text-slate-900 text-xs line-clamp-2 leading-tight mt-0.5 min-h-[30px]">
                        {prod.name}
                      </h4>
                    </div>

                    <div className="space-y-0.5 pt-1">
                      <p className="text-xs sm:text-sm font-black text-rose-600 tabular-nums">
                        Rp {prod.price.toLocaleString('id-ID')}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 tabular-nums">
                        <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                          <Star className="w-3 h-3 fill-current" />
                          {prod.rating || 5.0}
                        </span>
                        <span className="flex items-center gap-0.5 text-sky-700 font-semibold">
                          <MousePointerClick className="w-2.5 h-2.5" />
                          {prod.clickCount || 0} klik
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Daftar Toko Aktif */}
      {merchants.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-black text-slate-900 text-sm">Toko Terdaftar</h3>
            <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
              {merchants.filter((m) => m.isOpen).length} buka
            </span>
          </div>
          <div className="space-y-2">
            {merchants.map((merchant) => (
              <button
                key={merchant.id}
                type="button"
                onClick={() => onSelectMerchant(merchant)}
                className="w-full text-left p-3 bg-white/95 border border-slate-200 rounded-2xl hover:border-sky-300 shadow-2xs flex gap-3 cursor-pointer transition-colors"
              >
                <img
                  src={merchant.logo}
                  alt={merchant.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">{merchant.name}</h4>
                    <span className={`text-[10px] font-bold shrink-0 ${merchant.isOpen ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {merchant.isOpen ? 'Buka' : 'Tutup'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {merchant.category} · {merchant.district}
                  </p>
                  <p className="text-[10px] text-sky-700 font-semibold mt-1">
                    Pembayaran langsung COD / QRIS
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
