import {
  get,
  onValue,
  ref,
  remove,
  set,
  update,
} from 'firebase/database';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type { Address, Coupon, Order, OrderStatus, Product, Settings, User } from '../types';
import { initialProducts } from '../data/products';
import { defaultCoupons, defaultSettings, seedOrders } from '../data/store';
import { db, handleFirestoreError, isTestRuntime, OperationType, rtdb, testFirebaseConnection } from './firebase';

export interface TaxonomyState {
  customCategories: string[];
  customBrands: string[];
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer';
  addresses: Address[];
  wishlist: string[];
  updatedAt: string;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface StoreMeta {
  seeded: boolean;
  seededAt: string;
  version: number;
}

export interface StoreBootstrapHandlers {
  onProducts: (products: Product[]) => void;
  onOrders: (orders: Order[]) => void;
  onCoupons: (coupons: Coupon[]) => void;
  onSettings: (settings: Partial<Settings>) => void;
  onTaxonomy: (taxonomy: TaxonomyState) => void;
}

const initialIndexMap = new Map(initialProducts.map((product, index) => [product.id, index]));

export function safeFirebaseKey(raw: string): string {
  return raw.trim().replace(/[.#$/[\]]/g, '_');
}

export function normalizeCustomerKey(email: string): string {
  return `user-${safeFirebaseKey(email.trim().toLowerCase())}`;
}

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (entry !== undefined) {
        result[key] = stripUndefined(entry);
      }
    }
    return result as T;
  }
  return value;
}

export function sortProducts(items: Product[]): Product[] {
  return [...items].sort((a, b) => {
    const idxA = initialIndexMap.get(a.id);
    const idxB = initialIndexMap.get(b.id);
    if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
    if (idxA === undefined && idxB !== undefined) return -1;
    if (idxA !== undefined && idxB === undefined) return 1;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });
}

export function sortOrders(items: Order[]): Order[] {
  return [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function mapRecordList<T>(record: Record<string, T> | null | undefined): T[] {
  if (!record || typeof record !== 'object') return [];
  return Object.values(record).filter((item): item is T => Boolean(item));
}

function toRecordMap<T>(items: T[], getKey: (item: T) => string): Record<string, T> {
  const map: Record<string, T> = {};
  items.forEach((item) => {
    map[safeFirebaseKey(getKey(item))] = stripUndefined(item);
  });
  return map;
}

function mergeAddresses(primary: Address[], secondary: Address[]): Address[] {
  const merged = [...primary];
  secondary.forEach((candidate) => {
    const duplicate = merged.some(
      (existing) =>
        existing.id === candidate.id ||
        (existing.address === candidate.address &&
          existing.area === candidate.area &&
          existing.district === candidate.district),
    );
    if (!duplicate) merged.push(candidate);
  });
  return merged;
}

async function firestoreSetDoc(pathSegments: [string, string], data: unknown): Promise<void> {
  const path = `${pathSegments[0]}/${pathSegments[1]}`;
  try {
    await setDoc(doc(db, pathSegments[0], pathSegments[1]), stripUndefined(data) as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function firestoreDeleteDoc(pathSegments: [string, string]): Promise<void> {
  const path = `${pathSegments[0]}/${pathSegments[1]}`;
  try {
    await deleteDoc(doc(db, pathSegments[0], pathSegments[1]));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function seedDefaultsIntoFirestore(meta: StoreMeta): Promise<void> {
  const batch = writeBatch(db);
  initialProducts.forEach((product) => {
    batch.set(doc(db, 'products', safeFirebaseKey(product.id)), stripUndefined(product));
  });
  seedOrders.forEach((order) => {
    batch.set(doc(db, 'orders', safeFirebaseKey(order.id)), stripUndefined(order));
  });
  defaultCoupons.forEach((coupon) => {
    batch.set(doc(db, 'coupons', safeFirebaseKey(coupon.code)), stripUndefined(coupon));
  });
  batch.set(doc(db, 'store', 'settings'), stripUndefined(defaultSettings));
  batch.set(doc(db, 'store', 'taxonomy'), { customCategories: [], customBrands: [] });
  batch.set(doc(db, 'store', 'meta'), meta);
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'store/seed');
  }
}

async function seedDefaultsIntoRtdb(meta: StoreMeta): Promise<void> {
  await set(ref(rtdb, 'store'), {
    meta,
    settings: stripUndefined(defaultSettings),
    taxonomy: { customCategories: [], customBrands: [] },
    products: toRecordMap(initialProducts, (item) => item.id),
    orders: toRecordMap(seedOrders, (item) => item.id),
    coupons: toRecordMap(defaultCoupons, (item) => item.code),
  });
}

async function writeSnapshotToFirestore(snapshot: {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  settings: Partial<Settings>;
  taxonomy: TaxonomyState;
  meta: StoreMeta;
}): Promise<void> {
  const batch = writeBatch(db);
  snapshot.products.forEach((product) => {
    batch.set(doc(db, 'products', safeFirebaseKey(product.id)), stripUndefined(product));
  });
  snapshot.orders.forEach((order) => {
    batch.set(doc(db, 'orders', safeFirebaseKey(order.id)), stripUndefined(order));
  });
  snapshot.coupons.forEach((coupon) => {
    batch.set(doc(db, 'coupons', safeFirebaseKey(coupon.code)), stripUndefined(coupon));
  });
  batch.set(doc(db, 'store', 'settings'), stripUndefined({ ...defaultSettings, ...snapshot.settings }));
  batch.set(doc(db, 'store', 'taxonomy'), stripUndefined(snapshot.taxonomy));
  batch.set(doc(db, 'store', 'meta'), snapshot.meta);
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'store/sync');
  }
}

async function writeSnapshotToRtdb(snapshot: {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  settings: Partial<Settings>;
  taxonomy: TaxonomyState;
  meta: StoreMeta;
}): Promise<void> {
  await set(ref(rtdb, 'store'), {
    meta: snapshot.meta,
    settings: stripUndefined({ ...defaultSettings, ...snapshot.settings }),
    taxonomy: stripUndefined(snapshot.taxonomy),
    products: toRecordMap(snapshot.products, (item) => item.id),
    orders: toRecordMap(snapshot.orders, (item) => item.id),
    coupons: toRecordMap(snapshot.coupons, (item) => item.code),
  });
}

export function bootstrapAndSubscribeStore(
  handlers: StoreBootstrapHandlers,
  options: { forceInTests?: boolean } = {},
): () => void {
  if (isTestRuntime() && !options.forceInTests) {
    return () => undefined;
  }

  let disposed = false;
  let seeded = false;
  const unsubscribers: Array<() => void> = [];

  const emitProducts = (items: Product[]) => {
    if (!disposed) handlers.onProducts(sortProducts(items));
  };
  const emitOrders = (items: Order[]) => {
    if (!disposed) handlers.onOrders(sortOrders(items));
  };
  const emitCoupons = (items: Coupon[]) => {
    if (!disposed) handlers.onCoupons(items);
  };
  const emitSettings = (value: Partial<Settings>) => {
    if (!disposed) handlers.onSettings(value);
  };
  const emitTaxonomy = (value: TaxonomyState) => {
    if (!disposed) handlers.onTaxonomy(value);
  };

  const attachListeners = () => {
    if (disposed) return;

    unsubscribers.push(
      onSnapshot(
        collection(db, 'products'),
        (snap) => {
          const items = snap.docs.map((entry) => entry.data() as Product);
          if (items.length > 0 || seeded) emitProducts(items);
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'products');
          } catch {
            // Keep UI responsive using RTDB / cached state
          }
        },
      ),
    );

    unsubscribers.push(
      onSnapshot(
        collection(db, 'orders'),
        (snap) => {
          const items = snap.docs.map((entry) => entry.data() as Order);
          if (items.length > 0 || seeded) emitOrders(items);
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'orders');
          } catch {
            // Keep UI responsive using RTDB / cached state
          }
        },
      ),
    );

    unsubscribers.push(
      onSnapshot(
        collection(db, 'coupons'),
        (snap) => {
          const items = snap.docs.map((entry) => entry.data() as Coupon);
          if (items.length > 0 || seeded) emitCoupons(items);
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'coupons');
          } catch {
            // Keep UI responsive using RTDB / cached state
          }
        },
      ),
    );

    unsubscribers.push(
      onSnapshot(
        doc(db, 'store', 'settings'),
        (snap) => {
          if (snap.exists()) emitSettings(snap.data() as Partial<Settings>);
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.GET, 'store/settings');
          } catch {
            // Keep UI responsive using RTDB / cached state
          }
        },
      ),
    );

    unsubscribers.push(
      onSnapshot(
        doc(db, 'store', 'taxonomy'),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as Partial<TaxonomyState>;
            emitTaxonomy({
              customCategories: data.customCategories ?? [],
              customBrands: data.customBrands ?? [],
            });
          }
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.GET, 'store/taxonomy');
          } catch {
            // Keep UI responsive using RTDB / cached state
          }
        },
      ),
    );

    unsubscribers.push(
      onValue(ref(rtdb, 'store/products'), (snap) => {
        const items = mapRecordList<Product>(snap.val());
        if (items.length > 0 || seeded) emitProducts(items);
      }),
    );

    unsubscribers.push(
      onValue(ref(rtdb, 'store/orders'), (snap) => {
        const items = mapRecordList<Order>(snap.val());
        if (items.length > 0 || seeded) emitOrders(items);
      }),
    );

    unsubscribers.push(
      onValue(ref(rtdb, 'store/coupons'), (snap) => {
        const items = mapRecordList<Coupon>(snap.val());
        if (items.length > 0 || seeded) emitCoupons(items);
      }),
    );

    unsubscribers.push(
      onValue(ref(rtdb, 'store/settings'), (snap) => {
        const value = snap.val() as Partial<Settings> | null;
        if (value) emitSettings(value);
      }),
    );

    unsubscribers.push(
      onValue(ref(rtdb, 'store/taxonomy'), (snap) => {
        const value = snap.val() as Partial<TaxonomyState> | null;
        if (value) {
          emitTaxonomy({
            customCategories: value.customCategories ?? [],
            customBrands: value.customBrands ?? [],
          });
        }
      }),
    );
  };

  void (async () => {
    await testFirebaseConnection();

    let fsMeta: StoreMeta | null = null;
    let fsProducts: Product[] = [];
    let fsOrders: Order[] = [];
    let fsCoupons: Coupon[] = [];
    let fsSettings: Partial<Settings> | null = null;
    let fsTaxonomy: TaxonomyState | null = null;
    let fsReadable = true;

    try {
      const [metaSnap, productsSnap, ordersSnap, couponsSnap, settingsSnap, taxonomySnap] = await Promise.all([
        getDoc(doc(db, 'store', 'meta')),
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'orders')),
        getDocs(collection(db, 'coupons')),
        getDoc(doc(db, 'store', 'settings')),
        getDoc(doc(db, 'store', 'taxonomy')),
      ]);
      fsMeta = metaSnap.exists() ? (metaSnap.data() as StoreMeta) : null;
      fsProducts = productsSnap.docs.map((entry) => entry.data() as Product);
      fsOrders = ordersSnap.docs.map((entry) => entry.data() as Order);
      fsCoupons = couponsSnap.docs.map((entry) => entry.data() as Coupon);
      fsSettings = settingsSnap.exists() ? (settingsSnap.data() as Partial<Settings>) : null;
      fsTaxonomy = taxonomySnap.exists()
        ? {
            customCategories: (taxonomySnap.data() as Partial<TaxonomyState>).customCategories ?? [],
            customBrands: (taxonomySnap.data() as Partial<TaxonomyState>).customBrands ?? [],
          }
        : null;
    } catch {
      fsReadable = false;
    }

    let rtdbStore: {
      meta?: StoreMeta;
      products?: Record<string, Product>;
      orders?: Record<string, Order>;
      coupons?: Record<string, Coupon>;
      settings?: Partial<Settings>;
      taxonomy?: Partial<TaxonomyState>;
    } | null = null;
    let rtdbReadable = true;

    try {
      const rtdbSnap = await get(ref(rtdb, 'store'));
      rtdbStore = rtdbSnap.val();
    } catch {
      rtdbReadable = false;
    }

    const rtdbProducts = mapRecordList(rtdbStore?.products);
    const rtdbOrders = mapRecordList(rtdbStore?.orders);
    const rtdbCoupons = mapRecordList(rtdbStore?.coupons);
    const rtdbTaxonomy: TaxonomyState = {
      customCategories: rtdbStore?.taxonomy?.customCategories ?? [],
      customBrands: rtdbStore?.taxonomy?.customBrands ?? [],
    };

    const hasFsData = fsProducts.length > 0 || Boolean(fsMeta?.seeded);
    const hasRtdbData = rtdbProducts.length > 0 || Boolean(rtdbStore?.meta?.seeded);

    if (hasFsData) {
      seeded = true;
      emitProducts(fsProducts);
      if (fsOrders.length > 0 || fsMeta?.seeded) emitOrders(fsOrders);
      if (fsCoupons.length > 0 || fsMeta?.seeded) emitCoupons(fsCoupons);
      if (fsSettings) emitSettings(fsSettings);
      if (fsTaxonomy) emitTaxonomy(fsTaxonomy);

      if (rtdbReadable && !hasRtdbData) {
        const meta: StoreMeta = fsMeta ?? {
          seeded: true,
          seededAt: new Date().toISOString(),
          version: 1,
        };
        await writeSnapshotToRtdb({
          products: fsProducts,
          orders: fsOrders,
          coupons: fsCoupons,
          settings: fsSettings ?? defaultSettings,
          taxonomy: fsTaxonomy ?? { customCategories: [], customBrands: [] },
          meta,
        }).catch(() => undefined);
      }
    } else if (hasRtdbData) {
      seeded = true;
      emitProducts(rtdbProducts);
      if (rtdbOrders.length > 0 || rtdbStore?.meta?.seeded) emitOrders(rtdbOrders);
      if (rtdbCoupons.length > 0 || rtdbStore?.meta?.seeded) emitCoupons(rtdbCoupons);
      if (rtdbStore?.settings) emitSettings(rtdbStore.settings);
      emitTaxonomy(rtdbTaxonomy);

      if (fsReadable) {
        const meta: StoreMeta = rtdbStore?.meta ?? {
          seeded: true,
          seededAt: new Date().toISOString(),
          version: 1,
        };
        await writeSnapshotToFirestore({
          products: rtdbProducts,
          orders: rtdbOrders,
          coupons: rtdbCoupons,
          settings: rtdbStore?.settings ?? defaultSettings,
          taxonomy: rtdbTaxonomy,
          meta,
        }).catch(() => undefined);
      }
    } else if (fsReadable || rtdbReadable) {
      const meta: StoreMeta = {
        seeded: true,
        seededAt: new Date().toISOString(),
        version: 1,
      };
      seeded = true;
      await Promise.allSettled([
        fsReadable ? seedDefaultsIntoFirestore(meta) : Promise.resolve(),
        rtdbReadable ? seedDefaultsIntoRtdb(meta) : Promise.resolve(),
      ]);
      emitProducts(initialProducts);
      emitOrders(seedOrders);
      emitCoupons(defaultCoupons);
      emitSettings(defaultSettings);
      emitTaxonomy({ customCategories: [], customBrands: [] });
    }

    attachListeners();
  })();

  return () => {
    disposed = true;
    unsubscribers.forEach((unsub) => {
      try {
        unsub();
      } catch {
        // Ignore cleanup errors on already-closed listeners
      }
    });
  };
}

export async function syncProduct(product: Product): Promise<void> {
  if (isTestRuntime()) return;
  const key = safeFirebaseKey(product.id);
  const clean = stripUndefined(product);
  await Promise.allSettled([
    firestoreSetDoc(['products', key], clean),
    set(ref(rtdb, `store/products/${key}`), clean),
  ]);
}

export async function syncProductsBatch(products: Product[]): Promise<void> {
  if (isTestRuntime()) return;
  const batch = writeBatch(db);
  products.forEach((product) => {
    batch.set(doc(db, 'products', safeFirebaseKey(product.id)), stripUndefined(product));
  });
  await Promise.allSettled([
    batch.commit().catch((error) => handleFirestoreError(error, OperationType.WRITE, 'products')),
    set(ref(rtdb, 'store/products'), toRecordMap(products, (item) => item.id)),
  ]);
}

export async function removeProduct(productId: string): Promise<void> {
  if (isTestRuntime()) return;
  const key = safeFirebaseKey(productId);
  await Promise.allSettled([
    firestoreDeleteDoc(['products', key]),
    remove(ref(rtdb, `store/products/${key}`)),
  ]);
}

export async function syncOrder(order: Order): Promise<void> {
  if (isTestRuntime()) return;
  const key = safeFirebaseKey(order.id);
  const clean = stripUndefined(order);
  await Promise.allSettled([
    firestoreSetDoc(['orders', key], clean),
    set(ref(rtdb, `store/orders/${key}`), clean),
  ]);
}

export async function syncOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  if (isTestRuntime()) return;
  const key = safeFirebaseKey(orderId);
  await Promise.allSettled([
    updateDoc(doc(db, 'orders', key), { status }).catch(async (error) => {
      try {
        await setDoc(doc(db, 'orders', key), { status }, { merge: true });
      } catch {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${key}`);
      }
    }),
    update(ref(rtdb, `store/orders/${key}`), { status }),
  ]);
}

export async function syncSettings(settings: Settings): Promise<void> {
  if (isTestRuntime()) return;
  const clean = stripUndefined(settings);
  await Promise.allSettled([
    firestoreSetDoc(['store', 'settings'], clean),
    set(ref(rtdb, 'store/settings'), clean),
  ]);
}

export async function syncCoupon(coupon: Coupon): Promise<void> {
  if (isTestRuntime()) return;
  const key = safeFirebaseKey(coupon.code);
  const clean = stripUndefined(coupon);
  await Promise.allSettled([
    firestoreSetDoc(['coupons', key], clean),
    set(ref(rtdb, `store/coupons/${key}`), clean),
  ]);
}

export async function removeCoupon(code: string): Promise<void> {
  if (isTestRuntime()) return;
  const key = safeFirebaseKey(code);
  await Promise.allSettled([
    firestoreDeleteDoc(['coupons', key]),
    remove(ref(rtdb, `store/coupons/${key}`)),
  ]);
}

export async function syncTaxonomy(taxonomy: TaxonomyState): Promise<void> {
  if (isTestRuntime()) return;
  const clean = stripUndefined(taxonomy);
  await Promise.allSettled([
    firestoreSetDoc(['store', 'taxonomy'], clean),
    set(ref(rtdb, 'store/taxonomy'), clean),
  ]);
}

export async function resetFirebaseStoreData(): Promise<void> {
  if (isTestRuntime()) return;
  const meta: StoreMeta = {
    seeded: true,
    seededAt: new Date().toISOString(),
    version: 1,
  };

  try {
    const [existingProducts, existingOrders, existingCoupons] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'orders')),
      getDocs(collection(db, 'coupons')),
    ]);
    const deleteBatch = writeBatch(db);
    existingProducts.docs.forEach((entry) => deleteBatch.delete(entry.ref));
    existingOrders.docs.forEach((entry) => deleteBatch.delete(entry.ref));
    existingCoupons.docs.forEach((entry) => deleteBatch.delete(entry.ref));
    await deleteBatch.commit();
  } catch {
    // Proceed with seeding defaults even if cleanup query fails
  }

  await Promise.allSettled([
    seedDefaultsIntoFirestore(meta),
    seedDefaultsIntoRtdb(meta),
  ]);
}

export async function syncCustomerOnLogin(
  user: User,
  localWishlist: string[],
  options: { forceInTests?: boolean } = {},
): Promise<{ user: User; wishlist: string[] } | null> {
  if ((isTestRuntime() && !options.forceInTests) || user.role !== 'customer') return null;

  const key = normalizeCustomerKey(user.email);
  let remote: CustomerRecord | null = null;

  try {
    const snap = await getDoc(doc(db, 'customers', key));
    if (snap.exists()) {
      remote = snap.data() as CustomerRecord;
    }
  } catch {
    // Fallback to Realtime Database read
  }

  if (!remote) {
    try {
      const rtdbSnap = await get(ref(rtdb, `customers/${key}`));
      if (rtdbSnap.exists()) {
        remote = rtdbSnap.val() as CustomerRecord;
      }
    } catch {
      // Proceed with local record
    }
  }

  const mergedUser: User = {
    ...user,
    name: remote?.name && !user.name ? remote.name : user.name || remote?.name || '',
    phone: user.phone || remote?.phone,
    addresses: mergeAddresses(user.addresses, remote?.addresses ?? []),
  };
  const mergedWishlist = [...new Set([...(remote?.wishlist ?? []), ...localWishlist])];

  const payload: CustomerRecord = stripUndefined({
    id: mergedUser.id,
    name: mergedUser.name,
    email: mergedUser.email.trim().toLowerCase(),
    phone: mergedUser.phone,
    role: 'customer',
    addresses: mergedUser.addresses,
    wishlist: mergedWishlist,
    updatedAt: new Date().toISOString(),
  });

  await Promise.allSettled([
    firestoreSetDoc(['customers', key], payload),
    set(ref(rtdb, `customers/${key}`), payload),
  ]);

  return { user: mergedUser, wishlist: mergedWishlist };
}

export async function syncCustomerRecord(
  user: User | null,
  wishlist: string[],
  options: { forceInTests?: boolean } = {},
): Promise<void> {
  if ((isTestRuntime() && !options.forceInTests) || !user || user.role !== 'customer') return;
  const key = normalizeCustomerKey(user.email);
  const payload: CustomerRecord = stripUndefined({
    id: user.id,
    name: user.name,
    email: user.email.trim().toLowerCase(),
    phone: user.phone,
    role: 'customer',
    addresses: user.addresses,
    wishlist,
    updatedAt: new Date().toISOString(),
  });
  await Promise.allSettled([
    firestoreSetDoc(['customers', key], payload),
    set(ref(rtdb, `customers/${key}`), payload),
  ]);
}

export function subscribeToCustomer(
  email: string,
  onUpdate: (record: CustomerRecord) => void,
  options: { forceInTests?: boolean } = {},
): () => void {
  if (isTestRuntime() && !options.forceInTests) {
    return () => undefined;
  }

  const key = normalizeCustomerKey(email);
  let disposed = false;

  const unsubFs = onSnapshot(
    doc(db, 'customers', key),
    (snap) => {
      if (!disposed && snap.exists()) {
        onUpdate(snap.data() as CustomerRecord);
      }
    },
    () => undefined,
  );

  const unsubRtdb = onValue(ref(rtdb, `customers/${key}`), (snap) => {
    if (!disposed && snap.exists()) {
      onUpdate(snap.val() as CustomerRecord);
    }
  });

  return () => {
    disposed = true;
    try {
      unsubFs();
    } catch {
      // Ignore cleanup errors
    }
    try {
      unsubRtdb();
    } catch {
      // Ignore cleanup errors
    }
  };
}

export async function syncContactMessage(
  entry: ContactMessageInput,
  options: { forceInTests?: boolean } = {},
): Promise<void> {
  if (isTestRuntime() && !options.forceInTests) return;
  const id = `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const clean = stripUndefined({ ...entry, id });
  await Promise.allSettled([
    firestoreSetDoc(['contactMessages', id], clean),
    set(ref(rtdb, `contactMessages/${id}`), clean),
  ]);
}

export async function syncNewsletterSubscriber(
  email: string,
  options: { forceInTests?: boolean } = {},
): Promise<void> {
  if (isTestRuntime() && !options.forceInTests) return;
  const normalized = email.trim().toLowerCase();
  const key = safeFirebaseKey(normalized);
  const payload = {
    email: normalized,
    subscribedAt: new Date().toISOString(),
  };
  await Promise.allSettled([
    firestoreSetDoc(['newsletterSubscribers', key], payload),
    set(ref(rtdb, `newsletterSubscribers/${key}`), payload),
  ]);
}
