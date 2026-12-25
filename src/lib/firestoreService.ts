import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  limit,
  orderBy,
  serverTimestamp,
  increment,
  Unsubscribe,
} from 'firebase/firestore';
import { deleteUser } from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType, isFallbackMode } from './firebase';
import {
  UserProfile,
  Merchant,
  Product,
  LocalServiceItem,
  Order,
  OrderStatus,
  FeedbackItem,
  DonationCampaign,
  EmergencyRequest,
  getOrderProgressPercent,
} from '../types';

// Bumped to v3 so old dummy product caches are automatically cleared
const LOCAL_STORAGE_PREFIX = 'awd_local_v3_';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function removeUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      result[k] = v;
    }
  }
  return result;
}

/**
 * PRODUCT CLICK RANKING CACHE (most-clicked first)
 */
export function loadProductClickMap(): Record<string, number> {
  return readLocal<Record<string, number>>('product_clicks', {});
}

export async function incrementProductClick(productId: string): Promise<void> {
  const clicks = loadProductClickMap();
  clicks[productId] = (clicks[productId] || 0) + 1;
  writeLocal('product_clicks', clicks);

  const localProducts = readLocal<Product[]>('products', []);
  if (localProducts.length > 0) {
    writeLocal(
      'products',
      localProducts.map((p) =>
        p.id === productId ? { ...p, clickCount: (p.clickCount || 0) + 1 } : p
      )
    );
  }

  if (isFallbackMode || !db) return;
  try {
    await updateDoc(doc(db, 'products', productId), {
      clickCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    // Silently keep local click count if unauthenticated or offline
    console.warn('Click count synced locally only:', err instanceof Error ? err.message : err);
  }
}

/**
 * USER PROFILE (Public + Private PII isolation)
 */
export async function saveUserProfile(user: UserProfile): Promise<void> {
  writeLocal(`user_${user.id}`, user);
  if (isFallbackMode || !db || !auth?.currentUser || auth.currentUser.uid !== user.id) {
    return;
  }

  const publicData = removeUndefined({
    id: user.id,
    name: user.name,
    avatar: user.avatar,
    role: user.role === 'admin' ? 'customer' : user.role,
    status: user.status,
    points: Number(user.points) || 0,
    referralCode: user.referralCode,
    district: user.district,
    merchantId: user.merchantId,
    credibilityScore: user.credibilityScore || { plus: 100, minus: 0, totalScore: 100 },
    updatedAt: serverTimestamp(),
  });

  const privateData = removeUndefined({
    email: user.email,
    phone: user.phone,
    address: user.address,
    ktpNumber: user.ktpNumber || '',
    updatedAt: serverTimestamp(),
  });

  try {
    const userRef = doc(db, 'users', user.id);
    const existing = await getDoc(userRef);
    if (!existing.exists()) {
      await setDoc(userRef, { ...publicData, createdAt: serverTimestamp() });
    } else {
      const updatePatch: Record<string, unknown> = {
        name: publicData.name,
        avatar: publicData.avatar,
        district: publicData.district,
        updatedAt: serverTimestamp(),
      };
      if (user.merchantId && !existing.data().merchantId) {
        updatePatch.merchantId = user.merchantId;
      }
      await updateDoc(userRef, updatePatch);
    }

    const privateRef = doc(db, 'users', user.id, 'private', 'info');
    await setDoc(privateRef, privateData, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.id}`);
  }
}

export async function loadUserProfile(uid: string): Promise<UserProfile | null> {
  if (isFallbackMode || !db || !auth?.currentUser || auth.currentUser.uid !== uid) {
    return readLocal<UserProfile | null>(`user_${uid}`, null);
  }
  try {
    const [pubSnap, privSnap] = await Promise.all([
      getDoc(doc(db, 'users', uid)),
      getDoc(doc(db, 'users', uid, 'private', 'info')),
    ]);
    if (!pubSnap.exists()) return null;
    const pub = pubSnap.data();
    const priv = privSnap.exists() ? privSnap.data() : {};
    return {
      id: uid,
      name: pub.name || 'Warga Arjawinangun',
      phone: priv.phone || '',
      email: priv.email || auth.currentUser.email || '',
      avatar: pub.avatar || auth.currentUser.photoURL || '',
      role: pub.role || 'customer',
      status: pub.status || 'active',
      points: Number(pub.points) || 0,
      referralCode: pub.referralCode || `AWD-${uid.slice(0, 6).toUpperCase()}`,
      merchantId: pub.merchantId || undefined,
      address: priv.address || '',
      district: pub.district || 'Jungjang, Arjawinangun',
      createdAt:
        typeof pub.createdAt?.toDate === 'function'
          ? pub.createdAt.toDate().toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
      ktpNumber: priv.ktpNumber || undefined,
      credibilityScore: pub.credibilityScore || { plus: 100, minus: 0, totalScore: 100 },
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    return readLocal<UserProfile | null>(`user_${uid}`, null);
  }
}

/**
 * MERCHANTS (Toko — strictly 1 store per user via deterministic id `store_${ownerId}`)
 */
export async function fetchMerchants(fallback: Merchant[] = []): Promise<Merchant[]> {
  const localData = readLocal<Merchant[]>('merchants', fallback);
  if (isFallbackMode || !db) return localData;
  try {
    const snap = await getDocs(query(collection(db, 'merchants'), limit(50)));
    if (snap.empty) return localData;
    const items = snap.docs.map((d) => ({ ...(d.data() as Merchant), id: d.id }));
    writeLocal('merchants', items);
    return items;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'merchants');
    return localData;
  }
}

export async function createStoreRecord(
  merchantInput: Omit<Merchant, 'id' | 'ownerId'>,
  ownerId: string
): Promise<{ ok: boolean; merchant?: Merchant; error?: string }> {
  const storeId = `store_${ownerId}`;
  const existingLocal = readLocal<Merchant[]>('merchants', []);
  if (existingLocal.some((m) => m.id === storeId || m.ownerId === ownerId)) {
    return { ok: false, error: 'Akun Anda sudah memiliki 1 toko terdaftar.' };
  }

  const newMerchant: Merchant = {
    ...merchantInput,
    id: storeId,
    ownerId,
  };

  if (!isFallbackMode && db && auth?.currentUser && auth.currentUser.uid === ownerId) {
    try {
      const storeRef = doc(db, 'merchants', storeId);
      const existingSnap = await getDoc(storeRef);
      if (existingSnap.exists()) {
        return { ok: false, error: 'Setiap warga hanya boleh memiliki 1 toko.' };
      }
      await setDoc(storeRef, {
        ...removeUndefined(newMerchant as unknown as Record<string, unknown>),
        ownerId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `merchants/${storeId}`);
      return { ok: false, error: 'Gagal menyimpan toko ke server. Pastikan Anda sudah login.' };
    }
  }

  writeLocal('merchants', [newMerchant, ...existingLocal]);
  return { ok: true, merchant: newMerchant };
}

export async function updateStoreOpenRecord(merchantId: string, isOpen: boolean): Promise<void> {
  const local = readLocal<Merchant[]>('merchants', []);
  writeLocal(
    'merchants',
    local.map((m) => (m.id === merchantId ? { ...m, isOpen } : m))
  );
  if (isFallbackMode || !db || !auth?.currentUser) return;
  try {
    await updateDoc(doc(db, 'merchants', merchantId), {
      isOpen,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `merchants/${merchantId}`);
  }
}

/**
 * PRODUCTS (Produk — ranked by clickCount descending)
 */
export async function fetchProducts(fallback: Product[] = []): Promise<Product[]> {
  const localData = readLocal<Product[]>('products', fallback);
  const clickMap = loadProductClickMap();
  const hydrateClicks = (items: Product[]) =>
    items.map((p) => ({
      ...p,
      clickCount: Math.max(Number(p.clickCount || 0), Number(clickMap[p.id] || 0)),
    }));

  if (isFallbackMode || !db) return hydrateClicks(localData);
  try {
    const snap = await getDocs(query(collection(db, 'products'), limit(100)));
    if (snap.empty) return hydrateClicks(localData);
    const items = snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
    const merged = hydrateClicks(items);
    writeLocal('products', merged);
    return merged;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
    return hydrateClicks(localData);
  }
}

export async function createProductRecord(product: Product): Promise<void> {
  const withClicks: Product = { ...product, clickCount: product.clickCount || 0 };
  const existing = readLocal<Product[]>('products', []);
  writeLocal('products', [withClicks, ...existing]);
  if (isFallbackMode || !db || !auth?.currentUser) return;
  try {
    await setDoc(doc(db, 'products', withClicks.id), {
      ...removeUndefined(withClicks as unknown as Record<string, unknown>),
      ownerId: auth.currentUser.uid,
      clickCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `products/${withClicks.id}`);
  }
}

export async function toggleProductStockRecord(productId: string, inStock: boolean): Promise<void> {
  const existing = readLocal<Product[]>('products', []);
  writeLocal(
    'products',
    existing.map((p) => (p.id === productId ? { ...p, inStock } : p))
  );
  if (isFallbackMode || !db || !auth?.currentUser) return;
  try {
    await updateDoc(doc(db, 'products', productId), {
      inStock,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `products/${productId}`);
  }
}

/**
 * LOCAL SERVICES (Jasa & Tukang Warga)
 */
export async function fetchLocalServices(fallback: LocalServiceItem[] = []): Promise<LocalServiceItem[]> {
  const localData = readLocal<LocalServiceItem[]>('localServices', fallback);
  if (isFallbackMode || !db) return localData;
  try {
    const snap = await getDocs(query(collection(db, 'localServices'), limit(60)));
    if (snap.empty) return localData;
    const items = snap.docs.map((d) => ({ ...(d.data() as LocalServiceItem), id: d.id }));
    writeLocal('localServices', items);
    return items;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'localServices');
    return localData;
  }
}

export async function createLocalServiceRecord(service: LocalServiceItem): Promise<void> {
  const existing = readLocal<LocalServiceItem[]>('localServices', []);
  writeLocal('localServices', [service, ...existing]);
  if (isFallbackMode || !db || !auth?.currentUser) return;
  try {
    await setDoc(doc(db, 'localServices', service.id), {
      ...removeUndefined(service as unknown as Record<string, unknown>),
      ownerId: auth.currentUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `localServices/${service.id}`);
  }
}

/**
 * ORDERS (Kurir 6 Tahap + COD/QRIS/Transfer + Poin)
 */
export function loadLocalOrders(fallback: Order[] = []): Order[] {
  return readLocal<Order[]>('orders', fallback);
}

export function saveLocalOrders(orders: Order[]): void {
  writeLocal('orders', orders);
}

export function subscribeUserOrders(
  userId: string,
  onOrders: (orders: Order[]) => void
): Unsubscribe {
  if (isFallbackMode || !db || !auth?.currentUser || auth.currentUser.uid !== userId) {
    onOrders(readLocal<Order[]>('orders', []));
    return () => {};
  }
  const q = query(
    collection(db, 'orders'),
    where('customerId', '==', userId),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const remoteOrders = snap.docs.map((d) => ({ ...(d.data() as Order), id: d.id }));
      onOrders(remoteOrders);
      writeLocal('orders', remoteOrders);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    }
  );
}

export async function createOrderRecord(order: Order): Promise<void> {
  const existing = readLocal<Order[]>('orders', []);
  writeLocal('orders', [order, ...existing]);
  if (isFallbackMode || !db || !auth?.currentUser) return;
  try {
    await setDoc(doc(db, 'orders', order.id), {
      ...removeUndefined(order as unknown as Record<string, unknown>),
      customerId: auth.currentUser.uid,
      status: 'pending',
      paymentStatus: 'pending',
      progressPercent: getOrderProgressPercent('pending'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `orders/${order.id}`);
  }
}

export async function advanceOrderStatusRecord(
  orderId: string,
  nextStatus: OrderStatus,
  courierMeta?: {
    courierId: string;
    courierName: string;
    courierPhone: string;
    courierVehicle: string;
    courierPhoto: string;
  }
): Promise<void> {
  const progressPercent = getOrderProgressPercent(nextStatus);
  const existing = readLocal<Order[]>('orders', []);
  const updated = existing.map((o) =>
    o.id === orderId
      ? {
          ...o,
          status: nextStatus,
          progressPercent,
          paymentStatus: nextStatus === 'completed' ? 'paid' : o.paymentStatus,
          pointsAwarded: nextStatus === 'completed' ? 25 : o.pointsAwarded,
          ...(courierMeta || {}),
        }
      : o
  );
  writeLocal('orders', updated);

  if (isFallbackMode || !db || !auth?.currentUser) return;
  try {
    const patch: Record<string, unknown> = {
      status: nextStatus,
      progressPercent,
      updatedAt: serverTimestamp(),
    };
    if (nextStatus === 'completed') {
      patch.paymentStatus = 'paid';
      patch.pointsAwarded = 25;
    }
    if (courierMeta) {
      patch.courierId = courierMeta.courierId;
      patch.courierName = courierMeta.courierName;
      patch.courierPhone = courierMeta.courierPhone;
      patch.courierVehicle = courierMeta.courierVehicle;
      patch.courierPhoto = courierMeta.courierPhoto;
    }
    await updateDoc(doc(db, 'orders', orderId), patch);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
  }
}

/**
 * FEEDBACK / KOTAK SARAN
 */
export async function submitFeedbackRecord(item: FeedbackItem): Promise<{ savedToCloud: boolean }> {
  const existing = readLocal<FeedbackItem[]>('feedback', []);
  writeLocal('feedback', [item, ...existing]);
  if (isFallbackMode || !db || !auth?.currentUser) {
    return { savedToCloud: false };
  }
  try {
    await setDoc(doc(db, 'feedback', item.id), {
      id: item.id,
      userId: auth.currentUser.uid,
      userName: item.userName,
      category: item.category,
      message: item.message,
      rating: item.rating,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { savedToCloud: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `feedback/${item.id}`);
    return { savedToCloud: false };
  }
}

export async function fetchFeedbackRecords(): Promise<FeedbackItem[]> {
  const local = readLocal<FeedbackItem[]>('feedback', []);
  if (isFallbackMode || !db || !auth?.currentUser) return local;
  try {
    const snap = await getDocs(
      query(
        collection(db, 'feedback'),
        where('userId', '==', auth.currentUser.uid),
        orderBy('createdAt', 'desc'),
        limit(20)
      )
    );
    if (snap.empty) return local;
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId,
        userName: data.userName || 'Warga AWD',
        category: data.category || 'saran',
        message: data.message || '',
        rating: Number(data.rating) || 5,
        status: data.status || 'open',
        createdAt:
          typeof data.createdAt?.toDate === 'function'
            ? data.createdAt.toDate().toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0],
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'feedback');
    return local;
  }
}

/**
 * DONATIONS (Donasi Warga)
 */
export async function fetchDonations(fallback: DonationCampaign[] = []): Promise<DonationCampaign[]> {
  const localData = readLocal<DonationCampaign[]>('donations', fallback);
  if (isFallbackMode || !db) return localData;
  try {
    const snap = await getDocs(
      query(collection(db, 'donations'), where('status', '==', 'approved'), limit(30))
    );
    if (snap.empty) return localData;
    return snap.docs.map((d) => ({ ...(d.data() as DonationCampaign), id: d.id }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'donations');
    return localData;
  }
}

export async function submitDonationCampaignRecord(campaign: DonationCampaign): Promise<void> {
  const localData = readLocal<DonationCampaign[]>('donations', []);
  writeLocal('donations', [campaign, ...localData]);
  if (isFallbackMode || !db || !auth?.currentUser) return;
  try {
    await setDoc(doc(db, 'donations', campaign.id), {
      ...removeUndefined(campaign as unknown as Record<string, unknown>),
      organizerId: auth.currentUser.uid,
      status: 'pending_approval',
      collectedAmount: 0,
      donorCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `donations/${campaign.id}`);
  }
}

/**
 * EMERGENCIES (Tolong / SOS)
 */
export async function submitEmergencyRecord(req: EmergencyRequest): Promise<void> {
  const localData = readLocal<EmergencyRequest[]>('emergencies', []);
  writeLocal('emergencies', [req, ...localData]);
  if (isFallbackMode || !db || !auth?.currentUser) return;
  try {
    await setDoc(doc(db, 'emergencies', req.id), {
      ...removeUndefined(req as unknown as Record<string, unknown>),
      userId: auth.currentUser.uid,
      status: 'searching',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `emergencies/${req.id}`);
  }
}

/**
 * HAPUS AKUN (Delete Account)
 */
export async function deleteUserAccountData(userId: string): Promise<{ deletedAuth: boolean; message: string }> {
  try {
    localStorage.removeItem(LOCAL_STORAGE_PREFIX + `user_${userId}`);
    localStorage.removeItem(LOCAL_STORAGE_PREFIX + 'feedback');
    localStorage.removeItem(LOCAL_STORAGE_PREFIX + 'orders');
  } catch {
    // ignore
  }

  if (isFallbackMode || !db || !auth?.currentUser || auth.currentUser.uid !== userId) {
    return {
      deletedAuth: false,
      message: 'Data akun lokal berhasil dihapus dari perangkat ini.',
    };
  }

  try {
    await deleteDoc(doc(db, 'users', userId, 'private', 'info'));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${userId}/private/info`);
  }

  try {
    await deleteDoc(doc(db, 'users', userId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${userId}`);
  }

  try {
    await deleteUser(auth.currentUser);
    return {
      deletedAuth: true,
      message: 'Akun Firebase dan seluruh data profil Anda telah dihapus permanen.',
    };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === 'auth/requires-recent-login') {
      return {
        deletedAuth: false,
        message: 'Data profil sudah dihapus. Untuk menghapus login Google secara penuh, silakan masuk ulang lalu ulangi hapus akun.',
      };
    }
    return {
      deletedAuth: false,
      message: 'Data profil sudah dihapus dan sesi Anda telah dikeluarkan.',
    };
  }
}
