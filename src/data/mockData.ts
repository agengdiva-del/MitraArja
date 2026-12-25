import {
  UserProfile,
  Merchant,
  Product,
  CourierProfile,
  BannerAd,
  FraudAlert,
  AdminStats,
  Order,
  DonationCampaign,
  EmergencyRequest,
  LocalServiceItem,
} from '../types';

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'user_cust_1',
    name: 'Warga Arjawinangun',
    phone: '',
    email: '',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    role: 'customer',
    status: 'active',
    points: 0,
    referralCode: 'AWD-WARGA',
    address: '',
    district: 'Jungjang, Arjawinangun',
    createdAt: new Date().toISOString().split('T')[0],
    credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
  },
  {
    id: 'user_merchant_1',
    name: 'Mitra Toko AWD',
    phone: '',
    email: '',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    role: 'merchant',
    status: 'active',
    points: 0,
    referralCode: 'AWD-TOKO',
    address: '',
    district: 'Arjawinangun',
    createdAt: new Date().toISOString().split('T')[0],
    credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
  },
  {
    id: 'user_courier_1',
    name: 'Mitra Kurir AWD',
    phone: '',
    email: '',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    role: 'courier',
    status: 'active',
    points: 0,
    referralCode: 'AWD-KURIR',
    address: '',
    district: 'Arjawinangun',
    createdAt: new Date().toISOString().split('T')[0],
    credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
  },
  {
    id: 'user_admin_1',
    name: 'Admin AWD',
    phone: '',
    email: 'agengdiva@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    role: 'admin',
    status: 'active',
    points: 0,
    referralCode: 'AWD-ADMIN',
    address: '',
    district: 'Arjawinangun',
    createdAt: new Date().toISOString().split('T')[0],
    credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
  },
];

// Clean production defaults — zero dummy products/merchants/services/orders
export const INITIAL_MERCHANTS: Merchant[] = [];
export const INITIAL_PRODUCTS: Product[] = [];
export const INITIAL_COURIERS: CourierProfile[] = [
  {
    id: 'courier_1',
    name: 'Mitra Kurir AWD',
    phone: '',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    vehicle: 'Motor Operasional',
    licensePlate: '-',
    rating: 5.0,
    level: 'Bronze',
    isOnline: false,
    isPremiumMember: false,
    earningsToday: 0,
    completedOrdersToday: 0,
    credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
  },
];
export const INITIAL_ADS: BannerAd[] = [];
export const INITIAL_ORDERS: Order[] = [];
export const INITIAL_FRAUD_ALERTS: FraudAlert[] = [];
export const INITIAL_ADMIN_STATS: AdminStats = {
  gmv: 0,
  platformRevenue: 0,
  netProfit: 0,
  totalUsers: 0,
  totalMerchants: 0,
  totalCouriers: 0,
  totalOrders: 0,
  activeOrdersCount: 0,
  pendingDonationsCount: 0,
  activeEmergenciesCount: 0,
};
export const INITIAL_DONATIONS: DonationCampaign[] = [];
export const INITIAL_EMERGENCIES: EmergencyRequest[] = [];
export const INITIAL_LOCAL_SERVICES: LocalServiceItem[] = [];
