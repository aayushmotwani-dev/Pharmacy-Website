import React, { useState } from 'react';
import { LogIn, Moon, Pill, ShoppingCart, Store, Sun, User as UserIcon } from 'lucide-react';
import { useAppContext } from '../../store';
import { Product } from '../../types';
import { Cart } from './Cart';
import { Hero, Home } from './Home';
import { ProductDetails } from './ProductDetails';
import { Products } from './Products';
import { Profile } from './Profile';

type View = 'home' | 'products' | 'cart' | 'profile';

export const Shop = () => {
  const { t, cart, language, setLanguage, theme, toggleTheme, user, openLoginModal, products } = useAppContext();
  const [current, setView] = useState<View>('home');
  const [category, setCategory] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  // After a logout the profile has nothing to show
  const view = current === 'profile' && !user ? 'home' : current;
  const go = (next: View) => {
    if (next === 'profile' && !user) return openLoginModal();
    setView(next);
    window.scrollTo(0, 0);
  };
  const browse = (c: string | null) => { setCategory(c); go('products'); };
  const show = (p: Product) => setOpenId(p.id);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const opened = products.find(p => p.id === openId);

  const nav: { id: View; label: string; icon: React.ElementType }[] = [
    { id: 'home', label: t.home, icon: Store },
    { id: 'products', label: t.products, icon: Pill },
    { id: 'cart', label: t.cart, icon: ShoppingCart },
    { id: 'profile', label: user ? t.account : t.login, icon: user ? UserIcon : LogIn },
  ];

  return (
    <div className="flex min-h-dvh flex-col pb-20 md:pb-0">
      <header className="on-dark sticky top-0 z-40 bg-green-900 text-ivory">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <button onClick={() => go('home')} className="flex items-center gap-3 rounded-lg py-1 text-left">
            <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
              <path d="M20 5v30M5 20h30" stroke="var(--color-brass)" strokeWidth="9" />
            </svg>
            <span className="font-semibold tracking-tight leading-none">
              <span className="block text-2xl">{language === 'en' ? 'Generic Meds' : 'जेनेरिक मेड्स'}</span>
              <span className="mt-0.5 block text-sm">{language === 'en' ? 'Jabalpur' : 'जबलपुर'}</span>
            </span>
          </button>
          <div className="flex items-center gap-1 sm:gap-2">
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
              {nav.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => go(id)} aria-current={view === id ? 'page' : undefined}
                  className={`relative flex min-h-11 items-center gap-2 px-3 font-medium ${view === id ? 'text-white shadow-[inset_0_-2px_0_var(--color-brass)]' : 'text-ivory/85 hover:text-white'}`}>
                  <Icon className="size-5" /> {label}
                  {id === 'cart' && count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ivory px-1 text-xs font-bold text-green-900">{count}</span>}
                </button>
              ))}
            </nav>
            <button onClick={toggleTheme} aria-label={theme === 'light' ? t.dark : t.light} className="grid size-11 place-items-center rounded-lg hover:bg-white/10">
              {theme === 'light' ? <Moon className="size-5" /> : <Sun className="size-5" />}
            </button>
            <button onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')} lang={language === 'en' ? 'hi' : 'en'}
              className="min-h-10 rounded-lg border border-ivory/50 px-3 font-semibold hover:bg-white/10">
              {language === 'en' ? 'हिन्दी' : 'English'}
            </button>
          </div>
        </div>
      </header>

      {view === 'home' && <Hero onShop={() => browse(null)} />}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-16">
        {view === 'home' && <Home onBrowse={browse} onOpen={show} />}
        {view === 'products' && <Products category={category} setCategory={setCategory} onOpen={show} />}
        {/* A login on the cart page starts the form again with the saved address */}
        {view === 'cart' && <Cart key={user?.id} onShop={() => browse(null)} onAccount={() => go('profile')} />}
        {view === 'profile' && <Profile onOpen={show} />}
      </main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        {nav.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => go(id)} aria-current={view === id ? 'page' : undefined}
            className={`relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm ${view === id ? 'font-bold text-brand' : 'text-soft'}`}>
            <span className="relative">
              <Icon className="size-6" />
              {id === 'cart' && count > 0 && <span className="absolute -top-2 -right-3 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-xs font-bold text-white">{count}</span>}
            </span>
            {label}
          </button>
        ))}
      </nav>

      {opened && <ProductDetails product={opened} onClose={() => setOpenId(null)} />}
    </div>
  );
};
