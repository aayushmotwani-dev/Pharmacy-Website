import { Product, Order, User, ShopSettings, Language, Theme, CartLine } from '../types';
import { MOCK_PRODUCTS, INITIAL_SETTINGS, MOCK_ADMIN_USER, MOCK_CUSTOMER_USER, sampleOrders } from '../constants';

// Keys for localStorage
const KEYS = {
  PRODUCTS: 'jabalpur_meds_products',
  ORDERS: 'jabalpur_meds_orders',
  SETTINGS: 'jabalpur_meds_settings',
  USERS: 'jabalpur_meds_users',
  CURRENT_USER: 'jabalpur_meds_current_user',
  WISHLISTS: 'jabalpur_meds_wishlists',
  CART: 'jabalpur_meds_cart',
  LANGUAGE: 'jabalpur_meds_language',
  THEME: 'jabalpur_meds_theme'
};

// Helper to load or initialize data
const loadData = <T,>(key: string, defaultData: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultData;
  } catch (e) {
    console.error(`Error loading ${key}`, e);
    return defaultData;
  }
};

/** False when the browser storage is full or blocked */
const saveData = <T,>(key: string, data: T): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error(`Error saving ${key}`, e);
    return false;
  }
};

// Service object
export const DataService = {
  // Browsers that saved the catalogue earlier still hold the old random photos; swap those for the sample pictures
  getProducts: (): Product[] => loadData(KEYS.PRODUCTS, MOCK_PRODUCTS).map(p =>
    p.image.startsWith('https://picsum.photos/')
      ? { ...p, image: MOCK_PRODUCTS.find(m => m.id === p.id)?.image ?? p.image }
      : p
  ),
  saveProducts: (products: Product[]) => saveData(KEYS.PRODUCTS, products),
  
  getOrders: (): Order[] => loadData(KEYS.ORDERS, null) ?? sampleOrders(),
  saveOrders: (orders: Order[]) => saveData(KEYS.ORDERS, orders),
  
  getSettings: (): ShopSettings => loadData(KEYS.SETTINGS, INITIAL_SETTINGS),
  saveSettings: (settings: ShopSettings) => saveData(KEYS.SETTINGS, settings),

  getCart: (): CartLine[] => loadData(KEYS.CART, []),
  saveCart: (cart: CartLine[]) => saveData(KEYS.CART, cart),

  getLanguage: (): Language => loadData<Language>(KEYS.LANGUAGE, 'en'),
  saveLanguage: (language: Language) => saveData(KEYS.LANGUAGE, language),
  saveTheme: (theme: Theme) => saveData(KEYS.THEME, theme),

  // Stay logged in after a reload
  getSession: (): User | null => {
    const s = loadData<{ email: string; role: 'admin' | 'customer' } | null>(KEYS.CURRENT_USER, null);
    return s && DataService.login(s.email, s.role);
  },
  saveSession: (user: User | null) => saveData(KEYS.CURRENT_USER, user && { email: user.email, role: user.role }),

  saveWishlist: (email: string, ids: string[]) =>
    saveData(KEYS.WISHLISTS, { ...loadData<Record<string, string[]>>(KEYS.WISHLISTS, {}), [email]: ids }),

  // Points are kept per email, so spent points stay spent after the next login
  savePoints: (email: string, points: number) =>
    saveData(KEYS.USERS, { ...loadData<Record<string, number>>(KEYS.USERS, {}), [email]: points }),

  // Simple Auth Simulation
  login: (email: string, role: 'admin' | 'customer'): User | null => {
    if (role === 'admin' && email === MOCK_ADMIN_USER.email) return MOCK_ADMIN_USER;
    if (role === 'customer') {
      // For demo, just return the mock customer if email matches, or create a new temp one
      const points = loadData<Record<string, number>>(KEYS.USERS, {})[email];
      const wishlist = loadData<Record<string, string[]>>(KEYS.WISHLISTS, {})[email];
      if (email === MOCK_CUSTOMER_USER.email) return { ...MOCK_CUSTOMER_USER, points: points ?? MOCK_CUSTOMER_USER.points, wishlist: wishlist ?? MOCK_CUSTOMER_USER.wishlist };
      return { ...MOCK_CUSTOMER_USER, id: `cust-${email}`, email, name: 'New Customer', points: points ?? 0, addresses: [], wishlist: wishlist ?? [] };
    }
    return null;
  }
};
