import React, { useState, useEffect, useCallback } from 'react';
import {
  UserProfile,
  UserRole,
  Merchant,
  Product,
  CourierProfile,
  Order,
  CartItem,
  BannerAd,
  FraudAlert,
  AdminStats,
  OrderStatus,
  ServiceType,
  AuthInitialTab,
  DonationCampaign,
  EmergencyRequest,
  LocalServiceItem,
  getOrderProgressPercent,
} from './types';
import {
  INITIAL_USERS,
  INITIAL_MERCHANTS,
  INITIAL_PRODUCTS,
  INITIAL_COURIERS,
  INITIAL_ADS,
  INITIAL_ORDERS,
  INITIAL_FRAUD_ALERTS,
  INITIAL_ADMIN_STATS,
  INITIAL_DONATIONS,
  INITIAL_EMERGENCIES,
  INITIAL_LOCAL_SERVICES,
} from './data/mockData';
import { useFirebaseAuth } from './components/common/FirebaseProvider';
import {
  fetchMerchants,
  fetchProducts,
  fetchLocalServices,
  fetchDonations,
  createStoreRecord,
  updateStoreOpenRecord,
  createProductRecord,
  toggleProductStockRecord,
  incrementProductClick,
  createLocalServiceRecord,
  loadLocalOrders,
  saveLocalOrders,
  subscribeUserOrders,
  createOrderRecord,
  advanceOrderStatusRecord,
  submitDonationCampaignRecord,
  submitEmergencyRecord,
  deleteUserAccountData,
  saveUserProfile,
} from './lib/firestoreService';

import { SplashScreen } from './components/common/SplashScreen';
import { AuthModal } from './components/auth/AuthModal';
import { HomeScreen } from './components/customer/HomeScreen';
import { StoreDetailModal } from './components/customer/StoreDetailModal';
import { PackageDeliveryModal } from './components/customer/PackageDeliveryModal';
import { DonationModal } from './components/customer/DonationModal';
import { EmergencyHelpModal } from './components/customer/EmergencyHelpModal';
import { CartCheckoutModal } from './components/customer/CartCheckoutModal';
import { OrderTrackingModal } from './components/customer/OrderTrackingModal';
import { ChatModal } from './components/customer/ChatModal';
import { OrdersHistoryView } from './components/customer/OrdersHistoryView';
import { CustomerProfileView } from './components/customer/CustomerProfileView';
import { LocalServicesDirectoryView } from './components/customer/LocalServicesDirectoryView';
import { MerchantDashboard } from './components/merchant/MerchantDashboard';
import { CourierDashboard } from './components/courier/CourierDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { BackendAdminModal } from './components/auth/BackendAdminModal';
import { DriverLogo } from './components/common/DriverLogo';
import { OjekRideModal } from './components/customer/OjekRideModal';

import {
  Home,
  ShoppingBag,
  User,
  Store,
  Bike,
  LogOut,
  Heart,
  AlertTriangle,
  Wrench,
  Coins,
} from 'lucide-react';

export default function App() {
  const { authReady, firebaseUser, profile, signInWithGoogle, signOutFirebase } = useFirebaseAuth();

  const isAutostart = typeof window !== 'undefined' && window.location.search.includes('autostart=1');

  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USERS[0]);
  const [currentRole, setCurrentRole] = useState<UserRole>('customer');
  const [showSplash, setShowSplash] = useState(!isAutostart);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<AuthInitialTab>('google');
  const [showBackendAdminModal, setShowBackendAdminModal] = useState(false);
  const [showMyStoreManager, setShowMyStoreManager] = useState(false);

  // Real data hydrated from Firestore (empty clean defaults, zero dummy products)
  const [merchants, setMerchants] = useState<Merchant[]>(INITIAL_MERCHANTS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [courier, setCourier] = useState<CourierProfile>(INITIAL_COURIERS[0]);
  const [orders, setOrders] = useState<Order[]>(() => loadLocalOrders(INITIAL_ORDERS));
  const [banners] = useState<BannerAd[]>(INITIAL_ADS);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>(INITIAL_FRAUD_ALERTS);
  const [adminStats] = useState<AdminStats>(INITIAL_ADMIN_STATS);
  const [donations, setDonations] = useState<DonationCampaign[]>(INITIAL_DONATIONS);
  const [emergencies, setEmergencies] = useState<EmergencyRequest[]>(INITIAL_EMERGENCIES);
  const [localServices, setLocalServices] = useState<LocalServiceItem[]>(INITIAL_LOCAL_SERVICES);

  // Sync authenticated Firebase profile (locked single mode)
  useEffect(() => {
    if (profile) {
      setCurrentUser(profile);
      setCurrentRole(profile.role);
    }
  }, [profile]);

  // Initial Firestore hydration
  useEffect(() => {
    let active = true;
    Promise.all([
      fetchMerchants(INITIAL_MERCHANTS),
      fetchProducts(INITIAL_PRODUCTS),
      fetchLocalServices(INITIAL_LOCAL_SERVICES),
      fetchDonations(INITIAL_DONATIONS),
    ]).then(([m, p, s, d]) => {
      if (!active) return;
      setMerchants(m);
      setProducts(p);
      setLocalServices(s);
      setDonations(d);
    });
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to user's orders when Firebase Auth is ready
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const unsub = subscribeUserOrders(firebaseUser.uid, (remoteOrders) => {
      if (remoteOrders.length > 0) {
        setOrders(remoteOrders);
      }
    });
    return () => unsub();
  }, [authReady, firebaseUser]);

  // Discreet backend admin shortcut (?backend=admin or Ctrl+Shift+A)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('backend') === 'admin' || urlParams.get('admin') === 'backend') {
      setShowBackendAdminModal(true);
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') || (e.altKey && e.key.toLowerCase() === 'a')) {
        e.preventDefault();
        setShowBackendAdminModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    saveLocalOrders(orders);
  }, [orders]);

  // Cart & Modals
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCustomerTab, setActiveCustomerTab] = useState<'home' | 'orders' | 'services' | 'profile'>('home');
  const [selectedMerchantForDetail, setSelectedMerchantForDetail] = useState<Merchant | null>(null);
  const [showOjekModal, setShowOjekModal] = useState(false);
  const [showPackageDelivery, setShowPackageDelivery] = useState(false);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showCartCheckout, setShowCartCheckout] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [activeChatOrderId, setActiveChatOrderId] = useState<string | null>(null);

  const activeOrder = orders.find((o) => !['completed', 'cancelled'].includes(o.status)) || null;
  const userStore =
    merchants.find(
      (m) => m.ownerId === currentUser.id || m.id === `store_${currentUser.id}` || m.id === currentUser.merchantId
    ) || null;

  const handleOpenAuth = (tab: AuthInitialTab = 'google') => {
    setAuthInitialTab(tab);
    setShowAuthModal(true);
  };

  const handleSplashGoogleLogin = useCallback(async (): Promise<boolean> => {
    const loggedIn = await signInWithGoogle('customer');
    if (loggedIn) {
      setCurrentUser(loggedIn);
      setCurrentRole(loggedIn.role);
      setShowSplash(false);
      return true;
    }
    return false;
  }, [signInWithGoogle]);

  const handleLogout = async () => {
    await signOutFirebase();
    setCurrentUser(INITIAL_USERS[0]);
    setCurrentRole('customer');
    setShowMyStoreManager(false);
    setActiveCustomerTab('home');
    setShowSplash(true);
  };

  const handleDeleteAccount = async () => {
    const res = await deleteUserAccountData(currentUser.id);
    await signOutFirebase();
    setCurrentUser(INITIAL_USERS[0]);
    setCurrentRole('customer');
    setShowMyStoreManager(false);
    setOrders([]);
    setShowSplash(true);
    return res;
  };

  // Single store creation per user
  const handleCreateStore = async (
    storeInput: Omit<Merchant, 'id' | 'ownerId'>
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await createStoreRecord(storeInput, currentUser.id);
    if (res.ok && res.merchant) {
      setMerchants((prev) => [res.merchant!, ...prev.filter((m) => m.id !== res.merchant!.id)]);
      const updatedUser: UserProfile = { ...currentUser, merchantId: res.merchant.id };
      setCurrentUser(updatedUser);
      await saveUserProfile(updatedUser);
    }
    return res;
  };

  // Click-count ranking increment
  const handleProductClick = (prod: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === prod.id ? { ...p, clickCount: (p.clickCount || 0) + 1 } : p))
    );
    incrementProductClick(prod.id);
  };

  // Cart Handlers
  const handleAddToCart = (product: Product, quantity = 1, notes = '') => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity, notes: notes || item.notes }
            : item
        );
      }
      return [...prev, { product, quantity, notes }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
      );
    }
  };

  // Order Placement
  const handlePlaceOrder = (newOrderData: Partial<Order>) => {
    const fullOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber: newOrderData.orderNumber || `AWD-${Date.now().toString().slice(-6)}`,
      customerId: currentUser.id,
      customerName: currentUser.name,
      customerPhone: currentUser.phone,
      merchantId: newOrderData.merchantId,
      merchantName: newOrderData.merchantName,
      serviceType: newOrderData.serviceType || 'food',
      items: newOrderData.items || [],
      pickupAddress: newOrderData.pickupAddress || 'Arjawinangun',
      destinationAddress: newOrderData.destinationAddress || currentUser.address,
      distanceKm: newOrderData.distanceKm || 2.0,
      deliveryNotes: newOrderData.deliveryNotes,
      status: 'pending',
      paymentMethod: newOrderData.paymentMethod || 'cod',
      paymentStatus: newOrderData.paymentMethod === 'cod' ? 'pending' : 'paid',
      subtotal: newOrderData.subtotal || 0,
      deliveryFee: newOrderData.deliveryFee || 8000,
      platformFee: newOrderData.platformFee || 1500,
      discount: newOrderData.discount || 0,
      total: newOrderData.total || 0,
      courierEarned: newOrderData.courierEarned || 7200,
      merchantEarned: newOrderData.merchantEarned || 0,
      platformCommission: newOrderData.platformCommission || 2000,
      createdAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      estimatedMinutes: newOrderData.estimatedMinutes || 20,
      progressPercent: getOrderProgressPercent('pending'),
    };

    setOrders((prev) => [fullOrder, ...prev]);
    createOrderRecord(fullOrder);
    setTrackingOrder(fullOrder);
  };

  // 6-Stage Courier & Order Status Advancement
  const handleAdvanceOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    const percent = getOrderProgressPercent(nextStatus);
    const courierMeta = {
      courierId: courier.id,
      courierName: courier.name,
      courierPhone: courier.phone,
      courierVehicle: courier.vehicle,
      courierPhoto: courier.photo,
    };

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          status: nextStatus,
          progressPercent: percent,
          paymentStatus: nextStatus === 'completed' ? 'paid' : o.paymentStatus,
          pointsAwarded: nextStatus === 'completed' ? 25 : o.pointsAwarded,
          courierId: o.courierId || courierMeta.courierId,
          courierName: o.courierName || courierMeta.courierName,
          courierPhone: o.courierPhone || courierMeta.courierPhone,
          courierVehicle: o.courierVehicle || courierMeta.courierVehicle,
          courierPhoto: o.courierPhoto || courierMeta.courierPhoto,
        };
      })
    );

    advanceOrderStatusRecord(orderId, nextStatus, courierMeta);

    if (nextStatus === 'completed') {
      const updatedUser: UserProfile = {
        ...currentUser,
        points: currentUser.points + 25,
        credibilityScore: {
          plus: (currentUser.credibilityScore?.plus ?? 100) + 1,
          minus: currentUser.credibilityScore?.minus ?? 0,
          totalScore: (currentUser.credibilityScore?.totalScore ?? 100) + 1,
        },
      };
      setCurrentUser(updatedUser);
      saveUserProfile(updatedUser);
    }

    if (trackingOrder && trackingOrder.id === orderId) {
      setTrackingOrder((prev) =>
        prev
          ? {
              ...prev,
              status: nextStatus,
              progressPercent: percent,
              courierName: prev.courierName || courier.name,
              courierVehicle: prev.courierVehicle || courier.vehicle,
              courierPhone: prev.courierPhone || courier.phone,
            }
          : null
      );
    }
  };

  const handleCourierAcceptOrder = (orderId: string) => {
    handleAdvanceOrderStatus(orderId, 'courier_assigned');
    const order = orders.find((o) => o.id === orderId);
    setCourier((prev) => ({
      ...prev,
      earningsToday: prev.earningsToday + (order?.courierEarned || 8000),
      completedOrdersToday: prev.completedOrdersToday + 1,
    }));
  };

  const handleDonate = (campaignId: string, amount: number) => {
    setDonations((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? { ...c, collectedAmount: c.collectedAmount + amount, donorCount: c.donorCount + 1 }
          : c
      )
    );
    setCurrentUser((prev) => ({
      ...prev,
      points: prev.points + 15,
      credibilityScore: {
        plus: (prev.credibilityScore?.plus ?? 100) + 5,
        minus: prev.credibilityScore?.minus ?? 0,
        totalScore: (prev.credibilityScore?.totalScore ?? 100) + 5,
      },
    }));
  };

  const handleSubmitNewCampaign = (
    newCamp: Omit<DonationCampaign, 'id' | 'collectedAmount' | 'donorCount' | 'createdAt' | 'status'>
  ) => {
    const fullCamp: DonationCampaign = {
      ...newCamp,
      id: `don_${Date.now()}`,
      collectedAmount: 0,
      donorCount: 0,
      status: 'pending_approval',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setDonations((prev) => [fullCamp, ...prev]);
    submitDonationCampaignRecord(fullCamp);
  };

  const handleApproveDonation = (campaignId: string, adminNote?: string) => {
    setDonations((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              status: 'approved',
              adminApprovalNote: adminNote || 'Terverifikasi oleh Admin AWD',
              approvedAt: new Date().toISOString().split('T')[0],
            }
          : c
      )
    );
  };

  const handleRejectDonation = (campaignId: string) => {
    setDonations((prev) => prev.map((c) => (c.id === campaignId ? { ...c, status: 'rejected' } : c)));
  };

  const handleSubmitEmergency = (req: Omit<EmergencyRequest, 'id' | 'status' | 'createdAt'>) => {
    const fullReq: EmergencyRequest = {
      ...req,
      id: `emg_${Date.now()}`,
      status: 'searching',
      createdAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };
    setEmergencies((prev) => [fullReq, ...prev]);
    submitEmergencyRecord(fullReq);
  };

  const handleOpenService = (service: ServiceType) => {
    if (service === 'ride') setShowOjekModal(true);
    else if (service === 'delivery' || service === 'jastip') setShowPackageDelivery(true);
    else if (service === 'donation') setShowDonationModal(true);
    else if (service === 'emergency') setShowEmergencyModal(true);
    else if (service === 'food' || service === 'grocery' || service === 'pharmacy' || service === 'umkm') {
      const target = merchants.find((m) => m.serviceType === service) || merchants[0];
      if (target) {
        setSelectedMerchantForDetail(target);
      } else {
        setShowMyStoreManager(true);
      }
    }
  };

  const handleToggleStoreOpen = (merchantId: string, isOpen: boolean) => {
    setMerchants((prev) => prev.map((m) => (m.id === merchantId ? { ...m, isOpen } : m)));
    updateStoreOpenRecord(merchantId, isOpen);
  };

  const handleAddProduct = (newProd: Omit<Product, 'id'>) => {
    const fullProd: Product = { ...newProd, id: `prod_${Date.now()}`, clickCount: 0 };
    setProducts((prev) => [fullProd, ...prev]);
    createProductRecord(fullProd);
  };

  const handleToggleProductStock = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    const nextStock = !target.inStock;
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, inStock: nextStock } : p)));
    toggleProductStockRecord(productId, nextStock);
  };

  const handleRegisterLocalService = (newSrv: LocalServiceItem) => {
    setLocalServices((prev) => [newSrv, ...prev]);
    createLocalServiceRecord(newSrv);
  };

  const activeModeLabel =
    currentRole === 'admin'
      ? 'Admin'
      : currentRole === 'merchant'
        ? 'Mode Toko'
        : currentRole === 'courier'
          ? 'Mode Kurir'
          : 'Mode Warga';

  // Splash Screen
  if (showSplash) {
    return (
      <div className="w-full min-h-screen bg-sky-500 font-sans antialiased">
        <SplashScreen
          onStart={() => setShowSplash(false)}
          onOpenAuth={handleOpenAuth}
          onOpenBackendAdmin={() => setShowBackendAdminModal(true)}
          onGoogleLogin={handleSplashGoogleLogin}
        />
        <AuthModal
          isOpen={showAuthModal}
          initialTab={authInitialTab}
          onClose={() => setShowAuthModal(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setCurrentRole(user.role);
            setShowMyStoreManager(false);
            setShowSplash(false);
          }}
        />
        <BackendAdminModal
          isOpen={showBackendAdminModal}
          onClose={() => setShowBackendAdminModal(false)}
          onLoginSuccess={(adminUser) => {
            setCurrentUser(adminUser);
            setCurrentRole('admin');
            setShowMyStoreManager(false);
            setShowSplash(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col text-slate-900 font-sans antialiased relative bg-sky-300 bg-[url('/sky-bg.jpg')] bg-cover bg-center bg-fixed">
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-sky-400/15 via-sky-100/35 to-blue-100/55" />

      {/* CLEAN SINGLE-MODE HEADER (No Free Role Switcher) */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-sky-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Logo */}
          <button
            type="button"
            onClick={() => {
              if (currentRole === 'customer') {
                setShowMyStoreManager(false);
                setActiveCustomerTab('home');
              }
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          >
            <DriverLogo size="xs" showBadge={false} />
            <div className="flex flex-col leading-tight">
              <span className="text-sm sm:text-base font-black tracking-tight text-slate-900 uppercase">
                AWD <span className="text-sky-600">Delivery</span>
              </span>
              <span className="text-[10px] font-medium text-slate-500 hidden sm:block">
                Arjawinangun · Cirebon
              </span>
            </div>
          </button>

          {/* Center: Desktop Customer Navigation */}
          {currentRole === 'customer' && !showMyStoreManager && (
            <nav className="hidden md:flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveCustomerTab('home')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  activeCustomerTab === 'home' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={() => setActiveCustomerTab('orders')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer relative transition-colors ${
                  activeCustomerTab === 'orders' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pesanan
                {activeOrder && <span className="w-1.5 h-1.5 rounded-full bg-sky-600 absolute top-1.5 right-1.5" />}
              </button>
              <button
                type="button"
                onClick={() => setActiveCustomerTab('services')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  activeCustomerTab === 'services' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Jasa
              </button>
              <button
                type="button"
                onClick={() => setShowDonationModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer transition-colors"
              >
                Donasi
              </button>
              <button
                type="button"
                onClick={() => setShowEmergencyModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors flex items-center gap-1"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>SOS</span>
              </button>
            </nav>
          )}

          {/* Right: Points + Locked Active Mode + Logout */}
          <div className="flex items-center gap-2 shrink-0">
            {currentRole === 'customer' && (
              <button
                type="button"
                onClick={() => {
                  setShowMyStoreManager(false);
                  setActiveCustomerTab('profile');
                }}
                className="flex items-center gap-1 px-2.5 min-h-[38px] bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl text-xs font-bold text-amber-900 cursor-pointer tabular-nums"
                title="Poin Reward Anda"
              >
                <Coins className="w-3.5 h-3.5 text-amber-600" />
                <span>{currentUser.points}</span>
              </button>
            )}

            <span className="hidden sm:inline-flex items-center gap-1 px-3 min-h-[38px] bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700">
              {currentRole === 'merchant' ? (
                <Store className="w-3.5 h-3.5 text-amber-600" />
              ) : currentRole === 'courier' ? (
                <Bike className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <User className="w-3.5 h-3.5 text-sky-600" />
              )}
              <span>{activeModeLabel}</span>
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 min-h-[38px] bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-xl text-xs font-bold text-slate-700 hover:text-rose-700 cursor-pointer transition-colors"
              title="Keluar untuk mengganti mode"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="relative z-10 flex-1 w-full flex flex-col">
        {/* Warga mode managing their strictly 1 store */}
        {currentRole === 'customer' && showMyStoreManager && (
          <div className="w-full max-w-3xl mx-auto p-4 sm:p-6">
            <MerchantDashboard
              currentUser={currentUser}
              merchants={merchants}
              products={products}
              orders={orders}
              onCreateStore={handleCreateStore}
              onToggleStoreOpen={handleToggleStoreOpen}
              onAddProduct={handleAddProduct}
              onToggleStock={handleToggleProductStock}
              onUpdateOrderStatus={handleAdvanceOrderStatus}
              onBackToCustomer={() => setShowMyStoreManager(false)}
              onUpgradeMembership={(mId) => {
                setMerchants((prev) => prev.map((m) => (m.id === mId ? { ...m, isPremiumMember: true } : m)));
              }}
            />
          </div>
        )}

        {/* Warga Main App */}
        {currentRole === 'customer' && !showMyStoreManager && (
          <div className="w-full max-w-2xl mx-auto bg-white/82 backdrop-blur-sm min-h-[calc(100vh-64px)] shadow-sm border-x border-white/70 p-3 sm:p-4 relative pb-20 md:pb-10">
            {activeCustomerTab === 'home' && (
              <HomeScreen
                currentUser={currentUser}
                merchants={merchants}
                products={products}
                banners={banners}
                activeOrder={activeOrder}
                onSelectMerchant={(m) => setSelectedMerchantForDetail(m)}
                onProductClick={handleProductClick}
                onOpenService={handleOpenService}
                onOpenOrderTracking={(ord) => setTrackingOrder(ord)}
                onOpenMyStore={() => setShowMyStoreManager(true)}
                onNavigateTab={(tab) => setActiveCustomerTab(tab)}
              />
            )}

            {activeCustomerTab === 'orders' && (
              <OrdersHistoryView
                orders={orders}
                onTrackOrder={(ord) => setTrackingOrder(ord)}
                onOpenChat={(ordId) => setActiveChatOrderId(ordId)}
              />
            )}

            {activeCustomerTab === 'services' && (
              <LocalServicesDirectoryView
                services={localServices}
                onRegisterService={handleRegisterLocalService}
              />
            )}

            {activeCustomerTab === 'profile' && (
              <CustomerProfileView
                currentUser={currentUser}
                userStore={userStore ? { id: userStore.id, name: userStore.name } : null}
                onOpenMyStore={() => setShowMyStoreManager(true)}
                onLogout={handleLogout}
                onDeleteAccount={handleDeleteAccount}
              />
            )}

            {/* Mobile Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 md:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1 flex items-center justify-around z-30 h-16">
              <button
                type="button"
                onClick={() => setActiveCustomerTab('home')}
                className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] gap-0.5 text-[10px] font-bold cursor-pointer ${
                  activeCustomerTab === 'home' ? 'text-sky-700' : 'text-slate-400'
                }`}
              >
                <Home className="w-5 h-5" />
                <span>Beranda</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCustomerTab('orders')}
                className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] gap-0.5 text-[10px] font-bold relative cursor-pointer ${
                  activeCustomerTab === 'orders' ? 'text-sky-700' : 'text-slate-400'
                }`}
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Pesanan</span>
                {activeOrder && <span className="w-2 h-2 rounded-full bg-sky-600 absolute top-1 right-3" />}
              </button>

              <button
                type="button"
                onClick={() => setActiveCustomerTab('services')}
                className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] gap-0.5 text-[10px] font-bold cursor-pointer ${
                  activeCustomerTab === 'services' ? 'text-sky-700' : 'text-slate-400'
                }`}
              >
                <Wrench className="w-5 h-5" />
                <span>Jasa</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDonationModal(true)}
                className="flex flex-col items-center justify-center min-w-[56px] min-h-[44px] gap-0.5 text-[10px] font-bold text-slate-400 cursor-pointer"
              >
                <Heart className="w-5 h-5" />
                <span>Donasi</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCustomerTab('profile')}
                className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] gap-0.5 text-[10px] font-bold cursor-pointer ${
                  activeCustomerTab === 'profile' ? 'text-sky-700' : 'text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
                <span>Profil</span>
              </button>
            </nav>
          </div>
        )}

        {/* Locked Toko Mode */}
        {currentRole === 'merchant' && (
          <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
            <MerchantDashboard
              currentUser={currentUser}
              merchants={merchants}
              products={products}
              orders={orders}
              onCreateStore={handleCreateStore}
              onToggleStoreOpen={handleToggleStoreOpen}
              onAddProduct={handleAddProduct}
              onToggleStock={handleToggleProductStock}
              onUpdateOrderStatus={handleAdvanceOrderStatus}
              onUpgradeMembership={(mId) => {
                setMerchants((prev) => prev.map((m) => (m.id === mId ? { ...m, isPremiumMember: true } : m)));
              }}
            />
          </div>
        )}

        {/* Locked Kurir Mode */}
        {currentRole === 'courier' && (
          <div className="w-full max-w-3xl mx-auto p-4 sm:p-6">
            <CourierDashboard
              courier={courier}
              activeOrders={orders}
              onToggleOnline={(isOnline) => setCourier((c) => ({ ...c, isOnline }))}
              onAcceptOrder={handleCourierAcceptOrder}
              onRejectOrder={() => {}}
              onAdvanceOrderStatus={handleAdvanceOrderStatus}
              onOpenChat={(ordId) => setActiveChatOrderId(ordId)}
              onUpgradeCourierPremium={() => {
                setCourier((c) => ({ ...c, isPremiumMember: true, level: 'Platinum' }));
              }}
            />
          </div>
        )}

        {/* Locked Backend Admin Mode */}
        {currentRole === 'admin' && (
          <div className="w-full max-w-6xl mx-auto p-4 sm:p-6">
            <AdminDashboard
              stats={adminStats}
              fraudAlerts={fraudAlerts}
              merchants={merchants}
              couriers={INITIAL_COURIERS}
              orders={orders}
              banners={banners}
              donations={donations}
              onApproveDonation={handleApproveDonation}
              onRejectDonation={handleRejectDonation}
              onExitAdmin={handleLogout}
              onReviewFraud={(alertId, action) => {
                setFraudAlerts((prev) => prev.map((f) => (f.id === alertId ? { ...f, status: action } : f)));
              }}
              onUpdateCommissionRate={() => {}}
            />
          </div>
        )}
      </main>

      {/* MODALS */}
      <AuthModal
        isOpen={showAuthModal}
        initialTab={authInitialTab}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setCurrentRole(user.role);
          setShowMyStoreManager(false);
          setShowSplash(false);
        }}
      />

      <BackendAdminModal
        isOpen={showBackendAdminModal}
        onClose={() => setShowBackendAdminModal(false)}
        onLoginSuccess={(adminUser) => {
          setCurrentUser(adminUser);
          setCurrentRole('admin');
          setShowMyStoreManager(false);
          setShowSplash(false);
        }}
      />

      {selectedMerchantForDetail && (
        <StoreDetailModal
          merchant={selectedMerchantForDetail}
          products={products}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateCartQuantity}
          onOpenCart={() => setShowCartCheckout(true)}
          onClose={() => setSelectedMerchantForDetail(null)}
        />
      )}

      <OjekRideModal
        currentUser={currentUser}
        isOpen={showOjekModal}
        onClose={() => setShowOjekModal(false)}
        onSubmitOrder={handlePlaceOrder}
      />

      <PackageDeliveryModal
        currentUser={currentUser}
        isOpen={showPackageDelivery}
        onClose={() => setShowPackageDelivery(false)}
        onSubmitDelivery={handlePlaceOrder}
      />

      <DonationModal
        isOpen={showDonationModal}
        currentUser={currentUser}
        campaigns={donations}
        onClose={() => setShowDonationModal(false)}
        onDonate={handleDonate}
        onSubmitNewCampaign={handleSubmitNewCampaign}
      />

      <EmergencyHelpModal
        isOpen={showEmergencyModal}
        currentUser={currentUser}
        emergencies={emergencies}
        onClose={() => setShowEmergencyModal(false)}
        onSubmitEmergency={handleSubmitEmergency}
      />

      {(selectedMerchantForDetail || merchants[0]) && (
        <CartCheckoutModal
          cart={cart}
          merchant={selectedMerchantForDetail || merchants[0]}
          currentUser={currentUser}
          isOpen={showCartCheckout}
          onClose={() => setShowCartCheckout(false)}
          onUpdateQuantity={handleUpdateCartQuantity}
          onClearCart={() => setCart([])}
          onPlaceOrder={handlePlaceOrder}
        />
      )}

      {trackingOrder && (
        <OrderTrackingModal
          order={trackingOrder}
          isOpen={true}
          onClose={() => setTrackingOrder(null)}
          onOpenChat={(ordId) => setActiveChatOrderId(ordId)}
          onAdvanceStatus={handleAdvanceOrderStatus}
        />
      )}

      {activeChatOrderId && orders.find((o) => o.id === activeChatOrderId) && (
        <ChatModal
          order={orders.find((o) => o.id === activeChatOrderId)!}
          currentUser={currentUser}
          isOpen={true}
          onClose={() => setActiveChatOrderId(null)}
        />
      )}
    </div>
  );
}
