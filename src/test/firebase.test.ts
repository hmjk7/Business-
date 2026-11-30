import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { firebaseConfig } from '../services/firebase';
import {
  bootstrapAndSubscribeStore,
  normalizeCustomerKey,
  safeFirebaseKey,
  stripUndefined,
  syncContactMessage,
  syncCustomerOnLogin,
  syncNewsletterSubscriber,
} from '../services/firebaseStore';
import { initialProducts } from '../data/products';

const mocks = vi.hoisted(() => {
  const fsState = {
    metaExists: false,
    products: [] as unknown[],
    customers: new Map<string, unknown>(),
    setDocCalls: [] as Array<{ path: string; data: unknown }>,
    batchSets: [] as Array<{ path: string; data: unknown }>,
    batchCommits: 0,
    connectionChecks: 0,
  };
  const rtdbState = {
    store: null as unknown,
    setCalls: [] as Array<{ path: string; data: unknown }>,
  };
  return { fsState, rtdbState };
});

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({ __mock: 'firestore' })),
  collection: vi.fn((_db, name: string) => ({ __type: 'collection', path: name })),
  doc: vi.fn((_db, col: string, id: string) => ({ __type: 'doc', path: `${col}/${id}` })),
  getDocFromServer: vi.fn(async () => {
    mocks.fsState.connectionChecks += 1;
    return { exists: () => false, data: () => undefined };
  }),
  getDoc: vi.fn(async (refObj: { path: string }) => {
    if (refObj.path === 'store/meta') {
      return {
        exists: () => mocks.fsState.metaExists,
        data: () => (mocks.fsState.metaExists ? { seeded: true, version: 1 } : undefined),
      };
    }
    if (refObj.path.startsWith('customers/')) {
      const key = refObj.path.slice('customers/'.length);
      const data = mocks.fsState.customers.get(key);
      return {
        exists: () => Boolean(data),
        data: () => data,
      };
    }
    return { exists: () => false, data: () => undefined };
  }),
  getDocs: vi.fn(async (refObj: { path: string }) => {
    const items = refObj.path === 'products' ? mocks.fsState.products : [];
    return {
      docs: items.map((item) => ({ data: () => item })),
    };
  }),
  setDoc: vi.fn(async (refObj: { path: string }, data: unknown) => {
    mocks.fsState.setDocCalls.push({ path: refObj.path, data });
  }),
  updateDoc: vi.fn(async () => undefined),
  deleteDoc: vi.fn(async () => undefined),
  onSnapshot: vi.fn(() => () => undefined),
  writeBatch: vi.fn(() => ({
    set: (refObj: { path: string }, data: unknown) => {
      mocks.fsState.batchSets.push({ path: refObj.path, data });
    },
    delete: vi.fn(),
    commit: async () => {
      mocks.fsState.batchCommits += 1;
    },
  })),
}));

vi.mock('firebase/database', () => ({
  getDatabase: vi.fn(() => ({ __mock: 'rtdb' })),
  ref: vi.fn((_rtdb, path: string) => ({ path })),
  get: vi.fn(async (refObj: { path: string }) => ({
    exists: () => Boolean(refObj.path === 'store' && mocks.rtdbState.store),
    val: () => (refObj.path === 'store' ? mocks.rtdbState.store : null),
  })),
  set: vi.fn(async (refObj: { path: string }, data: unknown) => {
    mocks.rtdbState.setCalls.push({ path: refObj.path, data });
  }),
  update: vi.fn(async () => undefined),
  remove: vi.fn(async () => undefined),
  onValue: vi.fn(() => () => undefined),
}));

describe('Firebase dual-database integration', () => {
  beforeEach(() => {
    mocks.fsState.metaExists = false;
    mocks.fsState.products = [];
    mocks.fsState.customers.clear();
    mocks.fsState.setDocCalls = [];
    mocks.fsState.batchSets = [];
    mocks.fsState.batchCommits = 0;
    mocks.fsState.connectionChecks = 0;
    mocks.rtdbState.store = null;
    mocks.rtdbState.setCalls = [];
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('connects using the exact watch-2f9a9 Firestore and Realtime Database config', () => {
    expect(firebaseConfig).toEqual({
      apiKey: 'AIzaSyDFBlxvVUmPTeX0FkfFU0kZOHWqY6Uk13M',
      authDomain: 'watch-2f9a9.firebaseapp.com',
      databaseURL: 'https://watch-2f9a9-default-rtdb.asia-southeast1.firebasedatabase.app',
      projectId: 'watch-2f9a9',
      storageBucket: 'watch-2f9a9.firebasestorage.app',
      messagingSenderId: '876301474941',
      appId: '1:876301474941:web:24efe871fa741b0b9fa514',
    });
  });

  it('sanitizes RTDB keys and strips undefined fields cleanly', () => {
    expect(safeFirebaseKey('amina.rahman@example.com')).toBe('amina_rahman@example_com');
    expect(normalizeCustomerKey('Amina.Rahman@Example.COM')).toBe('user-amina_rahman@example_com');
    expect(stripUndefined({ a: 1, b: undefined, nested: { ok: 'yes', drop: undefined } })).toEqual({
      a: 1,
      nested: { ok: 'yes' },
    });
  });

  it('auto-seeds default watches into both Firestore and RTDB when empty', async () => {
    const onProducts = vi.fn();
    const onSettings = vi.fn();
    const unsubscribe = bootstrapAndSubscribeStore(
      {
        onProducts,
        onOrders: vi.fn(),
        onCoupons: vi.fn(),
        onSettings,
        onTaxonomy: vi.fn(),
      },
      { forceInTests: true },
    );

    await vi.waitFor(() => expect(onProducts).toHaveBeenCalled());
    expect(mocks.fsState.connectionChecks).toBe(1);
    expect(mocks.fsState.batchCommits).toBe(1);
    expect(mocks.fsState.batchSets.some((entry) => entry.path === 'products/p01')).toBe(true);
    expect(mocks.rtdbState.setCalls.some((entry) => entry.path === 'store')).toBe(true);
    expect(onProducts).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: initialProducts[0].id })]));
    expect(onSettings).toHaveBeenCalled();
    unsubscribe();
  });

  it('merges customer wishlist and saved addresses on login across both databases', async () => {
    const key = normalizeCustomerKey('amina@example.com');
    mocks.fsState.customers.set(key, {
      id: 'user-amina@example.com',
      name: 'Amina Rahman',
      email: 'amina@example.com',
      phone: '01712345678',
      role: 'customer',
      addresses: [
        {
          id: 'addr-1',
          label: 'Home',
          fullName: 'Amina Rahman',
          phone: '01712345678',
          division: 'Dhaka',
          district: 'Dhaka',
          area: 'Banani',
          address: 'House 12',
        },
      ],
      wishlist: ['p03'],
      updatedAt: '2026-11-30T00:00:00.000Z',
    });

    const merged = await syncCustomerOnLogin(
      {
        id: 'user-amina@example.com',
        name: 'Amina',
        email: 'amina@example.com',
        role: 'customer',
        addresses: [],
      },
      ['p01'],
      { forceInTests: true },
    );

    expect(merged?.wishlist).toEqual(['p03', 'p01']);
    expect(merged?.user.addresses).toHaveLength(1);
    expect(merged?.user.phone).toBe('01712345678');
    expect(mocks.fsState.setDocCalls.some((entry) => entry.path === `customers/${key}`)).toBe(true);
    expect(mocks.rtdbState.setCalls.some((entry) => entry.path === `customers/${key}`)).toBe(true);
  });

  it('persists contact inquiries and newsletter signups to Firestore and RTDB', async () => {
    await syncContactMessage(
      {
        name: 'Nusrat',
        email: 'nusrat@example.com',
        phone: '01700000000',
        subject: 'Choosing a watch',
        message: 'Looking for advice on an automatic daily watch.',
        createdAt: '2026-11-30T07:00:00.000Z',
      },
      { forceInTests: true },
    );
    await syncNewsletterSubscriber('Reader@Example.com', { forceInTests: true });

    expect(mocks.fsState.setDocCalls.some((entry) => entry.path.startsWith('contactMessages/'))).toBe(true);
    expect(mocks.rtdbState.setCalls.some((entry) => entry.path.startsWith('contactMessages/'))).toBe(true);
    expect(mocks.fsState.setDocCalls.some((entry) => entry.path === 'newsletterSubscribers/reader@example_com')).toBe(true);
    expect(mocks.rtdbState.setCalls.some((entry) => entry.path === 'newsletterSubscribers/reader@example_com')).toBe(true);
  });
});
