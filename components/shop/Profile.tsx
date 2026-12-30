import React from 'react';
import { LogOut } from 'lucide-react';
import { rupees } from '../../lib/shop';
import { useAppContext } from '../../store';
import { Product } from '../../types';
import { Button, Card } from '../ui/UIComponents';
import { OrderSteps } from './Cart';
import { ProductCard } from './ProductCard';
import { formatDate } from './ProductDetails';

export const Profile: React.FC<{ onOpen: (p: Product) => void }> = ({ onOpen }) => {
  const { t, language, user, orders, logout, settings, products } = useAppContext();
  if (!user) return null;
  const mine = orders.filter(o => o.userId === user.id);
  const saved = products.filter(p => user.wishlist.includes(p.id));

  return (
    <div className="space-y-10">
      <section className="grid gap-6 md:grid-cols-[minmax(0,430px)_1fr] md:items-center">
        <div className="stage flex aspect-[1.6] w-full flex-col justify-between rounded-2xl p-5 text-ivory sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="font-semibold tracking-tight text-xl leading-none">{language === 'en' ? 'Generic Meds' : 'जेनेरिक मेड्स'}</span>
            <span className="rounded bg-brass px-2 text-sm font-bold text-[#2a1f05]">{t.gold}</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-sm">{t.loyaltyPoints}</p><p className="font-semibold tracking-tight text-4xl leading-none">{user.points}</p></div>
            <div><p className="text-sm">{t.wallet}</p><p className="font-semibold tracking-tight text-4xl leading-none">{rupees(user.points * settings.pointValue)}</p></div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-x-3">
            <span className="text-lg font-bold">{user.name}</span>
            {user.pointsExpiry && <span className="text-sm">{t.expiry}: {formatDate(user.pointsExpiry, language)}</span>}
          </div>
        </div>
        <div>
          <h1 className="text-4xl">{t.myAccount}</h1>
          <p className="mt-1 mb-5 text-lg text-soft">{user.email}</p>
          <Button variant="outline" onClick={logout}><LogOut className="size-4" /> {t.logout}</Button>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-3xl">{t.history}</h2>
        {mine.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {mine.map(order => (
              <li key={order.id}>
                <Card className="space-y-4 p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-xl">#{order.id.slice(-6)}</h3>
                    <span className="text-soft">{formatDate(order.date, language)}</span>
                  </div>
                  <ul className="border-y border-line py-2">
                    {order.items.map(i => <li key={i.id} className="flex justify-between gap-3"><span>{i.quantity} × {language === 'en' ? i.name_en : i.name_hi || i.name_en}</span><span>{rupees(i.price * i.quantity)}</span></li>)}
                  </ul>
                  <p className="flex justify-between text-lg font-bold"><span>{t.total}</span><span>{rupees(order.total)}</span></p>
                  <OrderSteps status={order.status} />
                </Card>
              </li>
            ))}
          </ul>
        ) : <p className="rounded-xl border border-dashed border-line py-10 text-center text-soft">{t.noOrders}</p>}
      </section>

      <section>
        <h2 className="mb-4 text-3xl">{t.wishlist}</h2>
        {saved.length
          ? <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">{saved.map(p => <ProductCard key={p.id} product={p} onOpen={onOpen} />)}</div>
          : <p className="rounded-xl border border-dashed border-line py-10 text-center text-soft">{t.wishlistEmpty}</p>}
      </section>
    </div>
  );
};
