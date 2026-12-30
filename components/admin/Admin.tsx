import React, { useState } from 'react';
import { LayoutDashboard, LogOut, Moon, Package, Settings, ShoppingBag, Sun } from 'lucide-react';
import { useAppContext } from '../../store';
import { Button } from '../ui/UIComponents';
import { Dashboard } from './Dashboard';
import { Orders } from './Orders';
import { ProductManager } from './ProductManager';
import { StoreSettings } from './StoreSettings';

const VIEWS = {
  dashboard: { label: 'Dashboard', icon: LayoutDashboard, page: Dashboard },
  products: { label: 'Products', icon: Package, page: ProductManager },
  orders: { label: 'Orders', icon: ShoppingBag, page: Orders },
  settings: { label: 'Settings', icon: Settings, page: StoreSettings },
};
type View = keyof typeof VIEWS;

export default function Admin() {
  const { logout, theme, toggleTheme, orders, settings } = useAppContext();
  const [view, setView] = useState<View>('dashboard');
  const { label: title, page: Page } = VIEWS[view];
  const pending = orders.filter(o => o.status === 'Pending').length;

  return (
    <div className="min-h-dvh pb-20 lg:grid lg:grid-cols-[250px_1fr] lg:pb-0">
      <aside className="stage on-dark sticky top-0 hidden h-dvh flex-col p-4 text-ivory lg:flex">
        <p className="mx-3 mt-3 mb-9 leading-tight"><span className="block font-semibold tracking-tight text-xl">Admin Panel</span><span className="text-sm">{settings.name}</span></p>
        <nav aria-label="Admin" className="flex-1 space-y-1">
          {(Object.keys(VIEWS) as View[]).map(id => {
            const { label, icon: Icon } = VIEWS[id];
            return (
              <button key={id} onClick={() => setView(id)} aria-current={view === id ? 'page' : undefined}
                className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-lg ${view === id ? 'bg-white/12 font-semibold text-white shadow-[inset_3px_0_0_var(--color-brass)]' : 'hover:bg-white/10'}`}>
                <Icon className="size-5" /> {label}
                {id === 'orders' && pending > 0 && <span className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-clay px-1.5 text-sm font-bold text-white">{pending}</span>}
              </button>
            );
          })}
        </nav>
        <button onClick={logout} className="flex min-h-12 items-center gap-3 rounded-lg px-3 text-lg hover:bg-white/10"><LogOut className="size-5" /> Logout</button>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-card px-4 py-2 sm:px-6">
          <h1 className="text-3xl">{title}</h1>
          <div className="flex items-center gap-2">
            <span className="hidden font-semibold sm:block">Dad (Owner)</span>
            <button onClick={toggleTheme} aria-label={theme === 'light' ? 'Dark theme' : 'Light theme'} className="grid size-11 place-items-center rounded-lg hover:bg-sunk">
              {theme === 'light' ? <Moon className="size-5" /> : <Sun className="size-5" />}
            </button>
            <Button variant="ghost" className="!px-3 lg:hidden" aria-label="Logout" onClick={logout}><LogOut className="size-5" /></Button>
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-6"><Page /></main>
      </div>

      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        {(Object.keys(VIEWS) as View[]).map(id => {
          const { label, icon: Icon } = VIEWS[id];
          return (
            <button key={id} onClick={() => { setView(id); window.scrollTo(0, 0); }} aria-current={view === id ? 'page' : undefined}
              className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm ${view === id ? 'font-bold text-brand' : 'text-soft'}`}>
              <Icon className="size-6" /> {label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
