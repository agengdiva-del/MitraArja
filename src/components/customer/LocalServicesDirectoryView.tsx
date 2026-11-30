import React, { useState } from 'react';
import { LocalServiceItem, LocalServiceCategory } from '../../types';
import { 
  Wrench, 
  Search, 
  MapPin, 
  Phone, 
  Award, 
  CheckCircle2, 
  Plus, 
  X, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  ExternalLink,
  ChevronRight,
  Filter,
  Check,
  Tag,
  ThumbsUp,
  ThumbsDown,
  UserCheck
} from 'lucide-react';

interface LocalServicesDirectoryViewProps {
  services: LocalServiceItem[];
  onRegisterService: (newService: LocalServiceItem) => void;
}

export const LocalServicesDirectoryView: React.FC<LocalServicesDirectoryViewProps> = ({
  services,
  onRegisterService
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Registration Form State
  const [regName, setRegName] = useState('');
  const [regSkill, setRegSkill] = useState('');
  const [regCategory, setRegCategory] = useState<LocalServiceCategory>('pertukangan');
  const [regPhone, setRegPhone] = useState('');
  const [regDistrict, setRegDistrict] = useState('Jungjang, Arjawinangun');
  const [regAddress, setRegAddress] = useState('');
  const [regPrice, setRegPrice] = useState('Mulai Rp 50.000');
  const [regExperience, setRegExperience] = useState<number>(5);
  const [regDesc, setRegDesc] = useState('');
  const [regAvatar, setRegAvatar] = useState('https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80');

  // Categories Filter Pills
  const categories = [
    { id: 'all', label: 'Semua Jasa', icon: '🛠️' },
    { id: 'pertukangan', label: 'Pertukangan & Pipa', icon: '🪚' },
    { id: 'elektronik', label: 'AC & Elektronik', icon: '❄️' },
    { id: 'kebersihan', label: 'Bersih Rumah', icon: '🧹' },
    { id: 'otomotif', label: 'Montir Panggilan', icon: '🛵' },
    { id: 'personal', label: 'Cukur Rambut', icon: '✂️' },
    { id: 'jahit', label: 'Jahit & Permak', icon: '🧵' }
  ];

  // Districts in Arjawinangun
  const districts = [
    'all',
    'Jungjang, Arjawinangun',
    'Kebonturi, Arjawinangun',
    'Tegalgubug, Arjawinangun',
    'Sende, Arjawinangun',
    'Rawagatel, Arjawinangun'
  ];

  // Filtered Services List
  const filteredServices = services.filter(srv => {
    // Category filter
    if (selectedCategory !== 'all' && srv.category !== selectedCategory) {
      return false;
    }
    // District filter
    if (selectedDistrict !== 'all' && !srv.district.toLowerCase().includes(selectedDistrict.toLowerCase().replace(', arjawinangun', ''))) {
      return false;
    }
    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = srv.name.toLowerCase().includes(q);
      const matchSkill = srv.skillTitle.toLowerCase().includes(q);
      const matchDesc = srv.description.toLowerCase().includes(q);
      const matchDistrict = srv.district.toLowerCase().includes(q);
      const matchTag = srv.tags.some(t => t.toLowerCase().includes(q));
      return matchName || matchSkill || matchDesc || matchDistrict || matchTag;
    }
    return true;
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regSkill.trim() || !regPhone.trim()) return;

    // Clean whatsapp number
    let cleanWa = regPhone.replace(/[^0-9]/g, '');
    if (cleanWa.startsWith('0')) {
      cleanWa = '62' + cleanWa.slice(1);
    } else if (!cleanWa.startsWith('62')) {
      cleanWa = '62' + cleanWa;
    }

    const newServiceItem: LocalServiceItem = {
      id: `srv_${Date.now()}`,
      name: regName.trim(),
      skillTitle: regSkill.trim(),
      category: regCategory,
      categoryLabel: categories.find(c => c.id === regCategory)?.label || 'Jasa Warga',
      avatar: regAvatar,
      phone: regPhone.trim(),
      whatsappNumber: cleanWa,
      experienceYears: Number(regExperience) || 1,
      district: regDistrict,
      address: regAddress.trim() || regDistrict,
      priceEstimate: regPrice.trim() || 'Sesuai kesepakatan',
      description: regDesc.trim() || `Penyedia jasa ${regSkill.trim()} terpercaya di wilayah ${regDistrict}.`,
      tags: [regSkill.split(' ')[0], regCategory, 'Arjawinangun'],
      credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
      rating: 5.0,
      reviewCount: 1,
      isAvailable: true,
      isVerified: true
    };

    onRegisterService(newServiceItem);
    setShowRegisterModal(false);

    // Reset Form
    setRegName('');
    setRegSkill('');
    setRegPhone('');
    setRegDesc('');
  };

  return (
    <div className="space-y-2 pb-20">
      
      {/* Header Banner: Direktori Jasa Warga Arjawinangun (Ultra Ringkas & Padat) */}
      <div 
        className="relative overflow-hidden text-white p-2.5 sm:p-3 rounded-b-2xl shadow-sm -mx-4 -mt-4 mb-1.5 bg-cover bg-center"
        style={{ backgroundImage: "url('/sky-bg.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/90 via-blue-900/85 to-sky-800/80 pointer-events-none" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="p-1 bg-sky-500/30 rounded-lg border border-sky-300/40 backdrop-blur-sm shrink-0">
                <Wrench className="w-3.5 h-3.5 text-sky-200" />
              </span>
              <div className="min-w-0">
                <h1 className="text-sm font-black text-white leading-tight drop-shadow-sm truncate">
                  Direktori Jasa & Tukang
                </h1>
                <p className="text-[10px] text-sky-200 leading-tight">Hubungi langsung via WhatsApp</p>
              </div>
            </div>

            {/* Tombol Daftarkan Jasa */}
            <button
              onClick={() => setShowRegisterModal(true)}
              className="py-1 px-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-extrabold text-[10px] rounded-lg flex items-center gap-1 shadow-2xs transition-all cursor-pointer shrink-0"
            >
              <Plus className="w-3 h-3 stroke-[3]" />
              <span>+ Jasa Anda</span>
            </button>
          </div>

          {/* Quick Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tukang ledeng, servis AC, montir, cukur..."
              className="w-full pl-8 pr-7 py-1.5 bg-white text-slate-900 text-xs font-semibold rounded-xl shadow-xs border-none focus:ring-2 focus:ring-sky-400 focus:outline-none placeholder:text-slate-400 placeholder:font-normal"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Kategori Jasa (Scrollable Horizontal Compact Pills) */}
      <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[11px] font-bold">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`py-1 px-2.5 rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${
              selectedCategory === cat.id
                ? 'bg-blue-600 text-white shadow-2xs font-extrabold'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <span className="text-xs">{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Area & Wilayah Selector Filter (Compact 1-Line) */}
      <div className="flex items-center justify-between text-[11px] px-1 py-0.5">
        <div className="flex items-center gap-1 text-slate-500 font-semibold min-w-0">
          <MapPin className="w-3 h-3 text-blue-600 shrink-0" />
          <span className="shrink-0">Wilayah:</span>
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="bg-slate-100 border border-slate-200 rounded-md px-1.5 py-0.5 font-bold text-slate-800 text-[11px] focus:outline-none truncate"
          >
            <option value="all">Semua Desa di Arjawinangun</option>
            <option value="Jungjang">Desa Jungjang</option>
            <option value="Kebonturi">Desa Kebonturi</option>
            <option value="Tegalgubug">Desa Tegalgubug</option>
            <option value="Sende">Desa Sende</option>
            <option value="Rawagatel">Desa Rawagatel</option>
          </select>
        </div>

        <span className="text-[10px] font-bold text-slate-400 shrink-0 pl-1">
          <strong className="text-blue-700 font-black">{filteredServices.length}</strong> Ahli
        </span>
      </div>

      {/* ============================================================== */}
      {/* SERVICE DIRECTORY CARDS LIST (COMPACT SINGLE-SCREEN VIEW) */}
      {/* ============================================================== */}
      {filteredServices.length === 0 ? (
        <div className="py-8 text-center bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
          <div className="w-10 h-10 mx-auto rounded-xl bg-sky-50 flex items-center justify-center text-blue-600">
            <Wrench className="w-5 h-5 stroke-1" />
          </div>
          <h3 className="font-extrabold text-xs text-slate-800">Penyedia Jasa Belum Ditemukan</h3>
          <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
            Belum ada listing untuk pencarian "{searchQuery || selectedCategory}". Coba ubah kata kunci atau daftarkan keahlian Anda.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedDistrict('all');
            }}
            className="px-3 py-1.5 bg-blue-50 text-blue-700 font-bold text-xs rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-1.5">
          {filteredServices.map(service => {
            const waMessage = encodeURIComponent(
              `Halo Pak/Mas/Mbak ${service.name}, saya melihat profil jasa "${service.skillTitle}" Anda di aplikasi AWD Arjawinangun. Apakah sedang bisa melayani panggilan? Terima kasih.`
            );
            const waLink = `https://wa.me/${service.whatsappNumber}?text=${waMessage}`;
            const telLink = `tel:${service.phone}`;

            const cred = service.credibilityScore || { plus: 100, minus: 0, totalScore: 100 };
            const isExpanded = expandedId === service.id;

            return (
              <div 
                key={service.id}
                className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-xl p-2 sm:p-2.5 shadow-2xs hover:shadow-xs transition-all relative overflow-hidden"
              >
                {/* Horizontal Compact Item Row */}
                <div className="flex items-center gap-2.5">
                  {/* Foto Profil Penyedia Jasa (Ukuran Pas & Cepat Tampil) */}
                  <div className="relative shrink-0">
                    <img 
                      src={service.avatar} 
                      alt={service.name}
                      className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover border border-slate-100 shadow-2xs bg-slate-100"
                      loading="eager"
                      decoding="async"
                    />
                    {service.isAvailable && (
                      <span 
                        className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" 
                        title="Tersedia & Siap Dipanggil"
                      />
                    )}
                  </div>

                  {/* Info Utama: Nama, Keahlian, Skor Kredibilitas, Lokasi & Tarif */}
                  <div className="min-w-0 flex-1">
                    {/* Baris 1: Nama Lengkap + Verified + Badge Kredibilitas */}
                    <div className="flex items-center gap-1.5 flex-wrap leading-tight">
                      <h3 className="font-black text-xs text-slate-900 truncate">
                        {service.name}
                      </h3>
                      {service.isVerified && (
                        <span title="Terverifikasi AWD">
                          <CheckCircle2 className="w-3 h-3 text-blue-600 fill-blue-100 shrink-0" />
                        </span>
                      )}
                      {/* Skor Kredibilitas (+ / -) */}
                      <span 
                        title={`Skor Kredibilitas: +${cred.plus} / -${cred.minus}`}
                        className="inline-flex items-center gap-0.5 text-[9px] font-black bg-slate-100 text-slate-700 px-1 py-0.2 rounded border border-slate-200 shrink-0"
                      >
                        <span className="text-emerald-700">+{cred.plus}</span>
                        <span className="text-slate-300">/</span>
                        <span className="text-rose-600">-{cred.minus}</span>
                      </span>
                    </div>

                    {/* Baris 2: Keahlian Utama (Biru Menonjol & Jelas) */}
                    <div className="text-[11px] font-bold text-blue-700 truncate leading-tight mt-0.5">
                      {service.skillTitle}
                    </div>

                    {/* Baris 3: Wilayah & Estimasi Biaya */}
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold truncate leading-tight mt-0.5">
                      <span className="flex items-center gap-0.5 text-slate-600 truncate">
                        <MapPin className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                        {service.district.split(',')[0]}
                      </span>
                      <span>•</span>
                      <span className="text-slate-700 font-bold">{service.priceEstimate}</span>
                      <span>•</span>
                      <span className="text-slate-400">{service.experienceYears} Thn</span>
                    </div>
                  </div>

                  {/* Aksi Cepat: Telepon & WhatsApp Langsung */}
                  <div className="flex items-center gap-1 shrink-0">
                    {/* Direct Phone Call Button */}
                    <a
                      href={telLink}
                      title={`Hubungi telepon ${service.phone}`}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 flex items-center justify-center transition-all"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-600" />
                    </a>

                    {/* Direct WhatsApp Interactive Button (format https://wa.me/62...) */}
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Hubungi langsung via WhatsApp"
                      className="h-7 sm:h-8 px-2 sm:px-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-[11px] sm:text-xs rounded-lg flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                    >
                      <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.353.101.174.449.741.964 1.2 1.009.897 1.488.948 1.69.86.202-.087.318-.405.419-.55.101-.144.202-.116.347-.058.145.058.917.433 1.076.512.159.08.266.116.304.188.038.072.038.419-.106.824zM12 2C6.477 2 2 6.477 2 12c0 1.891.524 3.662 1.435 5.178L2 22l4.957-1.408C8.423 21.493 10.155 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2z"/>
                      </svg>
                      <span>WA</span>
                    </a>

                    {/* Accordion Toggle Chevron */}
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : service.id)}
                      className="w-5 h-7 sm:h-8 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
                      title="Lihat detail layanan"
                    >
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Dropdown Accordion jika dibuka */}
                {isExpanded && (
                  <div className="mt-2 pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600 animate-in fade-in">
                    <p className="text-[11px] leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100">
                      {service.description}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 flex-wrap gap-1">
                      <div className="flex gap-1 flex-wrap">
                        {service.tags.map((t, idx) => (
                          <span key={idx} className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">#{t}</span>
                        ))}
                      </div>
                      <span className="font-bold text-slate-800">Alamat: {service.address}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Floating CTA / Info Box at bottom - Compact */}
      <div className="p-3 bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl text-white space-y-1.5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-sky-300 shrink-0" />
            <h4 className="font-extrabold text-xs">Punya Keahlian di Arjawinangun?</h4>
          </div>
          <button
            onClick={() => setShowRegisterModal(true)}
            className="py-1 px-2.5 bg-white hover:bg-sky-50 text-blue-950 font-black text-[11px] rounded-lg shadow-2xs transition-all cursor-pointer flex items-center gap-1"
          >
            <Plus className="w-3 h-3 text-blue-700 stroke-[3]" />
            <span>Daftar Gratis</span>
          </button>
        </div>
        <p className="text-[10px] text-sky-100 leading-snug">
          Dapatkan order langsung ke WhatsApp Anda tanpa potongan atau perantara di wilayah Arjawinangun & sekitarnya.
        </p>
      </div>

      {/* ============================================================== */}
      {/* MODAL PENDAFTARAN JASA WARGA LOKAL */}
      {/* ============================================================== */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl space-y-4 text-xs max-h-[92vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-blue-50 text-blue-600 rounded-xl">
                  <Wrench className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Daftarkan Jasa Anda</h3>
                  <p className="text-[11px] text-slate-500">Direktori Jasa Warga Arjawinangun (AWD)</p>
                </div>
              </div>
              <button
                onClick={() => setShowRegisterModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Nama Lengkap / Panggilan Anda *
                </label>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Contoh: Pak Rustam / Kang Agus AC"
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Jenis Jasa / Keahlian Utama *
                </label>
                <input
                  type="text"
                  value={regSkill}
                  onChange={(e) => setRegSkill(e.target.value)}
                  placeholder="Contoh: Tukang Ledeng & Pompa Air / Teknisi AC"
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kategori Jasa *</label>
                  <select
                    value={regCategory}
                    onChange={(e) => setRegCategory(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-xs"
                  >
                    <option value="pertukangan">Pertukangan & Pipa</option>
                    <option value="elektronik">AC & Elektronik</option>
                    <option value="kebersihan">Bersih Rumah</option>
                    <option value="otomotif">Montir & Bengkel</option>
                    <option value="personal">Cukur & Grooming</option>
                    <option value="jahit">Jahit & Permak</option>
                    <option value="lainnya">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pengalaman (Tahun)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={regExperience}
                    onChange={(e) => setRegExperience(parseInt(e.target.value) || 1)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Nomor WhatsApp Langsung *
                  </label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    required
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400">Untuk tombol wa.me pelanggan</span>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Perkiraan Biaya / Tarif</label>
                  <input
                    type="text"
                    value={regPrice}
                    onChange={(e) => setRegPrice(e.target.value)}
                    placeholder="Mulai Rp 50.000 / panggil"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Wilayah Desa di Arjawinangun *</label>
                <select
                  value={regDistrict}
                  onChange={(e) => setRegDistrict(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-xs"
                >
                  <option value="Jungjang, Arjawinangun">Desa Jungjang, Arjawinangun</option>
                  <option value="Kebonturi, Arjawinangun">Desa Kebonturi, Arjawinangun</option>
                  <option value="Tegalgubug, Arjawinangun">Desa Tegalgubug, Arjawinangun</option>
                  <option value="Sende, Arjawinangun">Desa Sende, Arjawinangun</option>
                  <option value="Rawagatel, Arjawinangun">Desa Rawagatel, Arjawinangun</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Deskripsi Layanan & Keunggulan</label>
                <textarea
                  rows={2}
                  value={regDesc}
                  onChange={(e) => setRegDesc(e.target.value)}
                  placeholder="Jelaskan spesialisasi Anda, peralatan, jaminan rapi, atau garansi..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-[11px] text-emerald-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Jasa Anda akan langsung aktif dengan badge kredibilitas awal (+100 poin) dan nomor WhatsApp langsung tanpa perantara.
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Simpan & Tampilkan di Direktori JASA</span>
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
