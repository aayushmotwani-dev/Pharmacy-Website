import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { TRANSLATIONS } from './constants';
import { canBuy } from './lib/shop';
import { DataService } from './services/dataService';
import { CartItem, CartLine, Language, Order, Product, ShopSettings, Theme, User } from './types';

type NoticeType = 'success' | 'error';

function useShop() {
  const [user, setUser] = useState<User | null>(DataService.getSession);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [language, setLanguageState] = useState<Language>(DataService.getLanguage);
  const [theme, setTheme] = useState<Theme>(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  const [products, setProducts] = useState<Product[]>(DataService.getProducts);
  const [orders, setOrders] = useState<Order[]>(DataService.getOrders);
  const [settings, setSettings] = useState<ShopSettings>(DataService.getSettings);
  const [lines, setLines] = useState<CartLine[]>(DataService.getCart);
  const [notification, setNotification] = useState<{ message: string; type: NoticeType } | null>(null);
  const timer = useRef(0);
  const t = TRANSLATIONS[language];

  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);
  useEffect(() => { document.documentElement.lang = language; }, [language]);

  // Price and stock always come from the catalogue, so an edit in the admin panel reaches the cart
  const cart: CartItem[] = lines.flatMap(line => {
    const product = products.find(p => p.id === line.id);
    return product && canBuy(product) ? [{ ...product, quantity: Math.min(line.quantity, product.stock) }] : [];
  });

  const showNotification = (message: string, type: NoticeType) => {
    clearTimeout(timer.current);
    setNotification({ message, type });
    timer.current = window.setTimeout(() => setNotification(null), 3000);
  };

  const setLanguage = (next: Language) => { setLanguageState(next); DataService.saveLanguage(next); };
  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    DataService.saveTheme(next);
  };

  const login = (email: string, role: 'admin' | 'customer') => {
    const found = DataService.login(email, role);
    if (!found) return showNotification(t.wrongLogin, 'error');
    setUser(found);
    DataService.saveSession(found);
    setIsLoginModalOpen(false);
    showNotification(`${t.hello}, ${found.name}!`, 'success');
  };

  const saveCart = (next: CartLine[]) => { setLines(next); DataService.saveCart(next); };

  const logout = () => {
    setUser(null);
    DataService.saveSession(null);
    saveCart([]);
    showNotification(t.bye, 'success');
  };

  const saveProducts = (next: Product[], message?: string) => {
    if (!DataService.saveProducts(next)) return showNotification('The browser storage is full. Use fewer or smaller pictures.', 'error');
    setProducts(next);
    if (message) showNotification(message, 'success');
  };
  const updateProduct = (product: Product) => {
    saveProducts(products.map(p => p.id === product.id ? product : p), 'Product updated successfully');
  };
  const addProduct = (product: Product) => {
    saveProducts([...products, product], 'Product added successfully');
  };
  const deleteProduct = (id: string) => {
    saveProducts(products.filter(p => p.id !== id), 'Product deleted');
  };

  const removeFromCart = (id: string) => saveCart(lines.filter(line => line.id !== id));
  const updateCartQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) return removeFromCart(id);
    const product = products.find(p => p.id === id);
    if (!product || !canBuy(product)) return showNotification(t.outOfStock, 'error');
    if (quantity > product.stock) return showNotification(language === 'en' ? `Only ${product.stock} in stock` : `स्टॉक में केवल ${product.stock}`, 'error');
    saveCart(lines.some(line => line.id === id) ? lines.map(line => line.id === id ? { id, quantity } : line) : [...lines, { id, quantity }]);
  };

  const placeOrder = (order: Order) => {
    const nextOrders = [order, ...orders];
    setOrders(nextOrders);
    DataService.saveOrders(nextOrders);
    saveProducts(products.map(p => {
      const bought = order.items.find(item => item.id === p.id)?.quantity ?? 0;
      return bought ? { ...p, stock: Math.max(0, p.stock - bought) } : p;
    }));
    if (user) {
      const points = user.points - order.pointsRedeemed + Math.floor(order.total / settings.loyaltyRatio);
      setUser({ ...user, points });
      DataService.savePoints(user.email, points);
    }
    saveCart([]);
    showNotification(t.placed, 'success');
  };

  const updateOrderStatus = (id: string, status: Order['status']) => {
    const next = orders.map(o => o.id === id ? { ...o, status } : o);
    setOrders(next);
    DataService.saveOrders(next);
    showNotification(`Order status updated to ${status}`, 'success');
  };

  const toggleWishlist = (id: string) => {
    if (!user) return setIsLoginModalOpen(true);
    const wishlist = user.wishlist.includes(id) ? user.wishlist.filter(w => w !== id) : [...user.wishlist, id];
    setUser({ ...user, wishlist });
    DataService.saveWishlist(user.email, wishlist);
  };

  const updateSettings = (next: ShopSettings) => { setSettings(next); DataService.saveSettings(next); };

  return {
    t, user, login, logout, language, setLanguage, theme, toggleTheme,
    products, addProduct, updateProduct, deleteProduct,
    cart, removeFromCart, updateCartQuantity,
    orders, placeOrder, updateOrderStatus, settings, updateSettings, toggleWishlist,
    notification, showNotification,
    isLoginModalOpen, openLoginModal: () => setIsLoginModalOpen(true), closeLoginModal: () => setIsLoginModalOpen(false),
  };
}

const AppContext = createContext<ReturnType<typeof useShop> | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AppContext.Provider value={useShop()}>{children}</AppContext.Provider>
);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
