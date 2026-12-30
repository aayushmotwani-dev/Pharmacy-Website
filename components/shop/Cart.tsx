import React, { useState } from 'react';
import { FileText, MapPin, ShoppingCart, Trash2 } from 'lucide-react';
import { STATUS_HI } from '../../constants';
import { billFor, rupees } from '../../lib/shop';
import { useAppContext } from '../../store';
import { Order } from '../../types';
import { Steps } from '../Blister';
import { Button, Card, Input } from '../ui/UIComponents';
import { CartControl, Picture, useName } from './ProductCard';

export const STEPS: Order['status'][] = ['Pending', 'Processing', 'Shipped', 'Delivered'];
export const OrderSteps: React.FC<{ status: Order['status'] }> = ({ status }) => {
  const { language } = useAppContext();
  return <Steps steps={STEPS.map(s => language === 'en' ? s : STATUS_HI[s])} done={STEPS.indexOf(status)} />;
};

export const Cart: React.FC<{ onShop: () => void; onAccount: () => void }> = ({ onShop, onAccount }) => {
  const { t, language, cart, removeFromCart, user, settings, placeOrder, openLoginModal, showNotification } = useAppContext();
  const name = useName();
  const [wanted, setWanted] = useState(0);
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [placed, setPlaced] = useState<Order | null>(null);
  const [address, setAddress] = useState(user?.addresses.find(a => a.isDefault) || user?.addresses[0] || { street: '', zip: '' });
  const bill = billFor(cart, settings, user?.points ?? 0, wanted);

  if (placed) {
    return (
      <Card className="rise mx-auto max-w-xl space-y-6 p-6 text-center sm:p-10">
        <h1 className="text-4xl">{t.placed}</h1>
        <p className="text-lg">{t.orderNo} #{placed.id.slice(-6)}, {rupees(placed.total)}</p>
        <OrderSteps status="Pending" />
        {user && <p className="text-soft">{t.trackIt}</p>}
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={onShop}>{t.keepShopping}</Button>
          {user && <Button variant="outline" onClick={onAccount}>{t.myAccount}</Button>}
        </div>
      </Card>
    );
  }

  if (!cart.length) {
    return (
      <div className="py-20 text-center">
        <ShoppingCart className="mx-auto mb-4 size-14 text-soft" strokeWidth={1.4} />
        <h1 className="mb-6 text-3xl">{t.emptyCart}</h1>
        <Button size="lg" onClick={onShop}>{t.shopNow}</Button>
      </div>
    );
  }

  const next = () => {
    if (step === 'cart') { setStep('checkout'); window.scrollTo(0, 0); return; }
    if (!address.street.trim() || !/^\d{6}$/.test(address.zip.trim())) return showNotification(t.needAddress, 'error');
    const order: Order = {
      id: Date.now().toString(),
      userId: user ? user.id : 'guest',
      items: cart,
      total: bill.total,
      discount: bill.discount,
      pointsRedeemed: bill.points,
      status: 'Pending',
      date: new Date().toISOString(),
      address: { ...address, id: 'temp', city: 'Jabalpur', state: 'MP', isDefault: false },
    };
    placeOrder(order);
    setPlaced(order);
    window.scrollTo(0, 0);
  };

  return (
    <div className="space-y-5">
      <h1 className="flex items-baseline gap-3 text-4xl">
        <span className={step === 'cart' ? '' : 'text-2xl text-soft'}>{t.cart}</span>
        <span className="text-2xl text-soft" aria-hidden="true">/</span>
        <span className={step === 'checkout' ? '' : 'text-2xl text-soft'}>{t.checkout}</span>
      </h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        {step === 'cart' ? (
          <ul className="divide-y divide-line rounded-xl border border-line bg-card">
            {cart.map(item => (
              <li key={item.id} className="grid grid-cols-[72px_1fr_auto] items-center gap-x-4 gap-y-2 p-4 sm:grid-cols-[72px_1fr_auto_80px_44px]">
                <Picture product={item} className="size-18 rounded-lg" />
                <div className="min-w-0">
                  <h2 className="font-sans text-lg leading-tight font-bold">{name(item)}</h2>
                  <p className="text-soft">{rupees(item.price)}</p>
                </div>
                <button onClick={() => removeFromCart(item.id)} aria-label={`${t.remove}: ${name(item)}`} className="grid size-11 place-items-center rounded-lg text-bad hover:bg-sunk sm:order-last"><Trash2 className="size-5" /></button>
                <CartControl product={item} className="max-sm:col-start-2 max-sm:w-36" />
                <p className="text-right text-lg font-bold">{rupees(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <Card className="space-y-4 p-5 sm:p-6">
            <h2 className="text-2xl">{t.deliveryDetails} {user ? '' : t.guest}</h2>
            <Input label={t.street} autoComplete="street-address" value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} />
            <Input label={t.pincode} inputMode="numeric" maxLength={6} autoComplete="postal-code" value={address.zip} onChange={e => setAddress({ ...address, zip: e.target.value })} />
            <p className="flex gap-2"><MapPin className="size-5 shrink-0 text-brand" />
              {language === 'en' ? `We deliver within ${settings.deliveryRadiusKm} km of Wright Town.` : `हम राइट टाउन से ${settings.deliveryRadiusKm} किमी के भीतर डिलीवरी करते हैं।`}</p>
            {cart.some(i => i.type === 'Prescription') && <p className="flex gap-2 font-semibold text-warn"><FileText className="size-5 shrink-0" /> {t.prescriptionNote}</p>}
          </Card>
        )}

        <div className="drop-shadow-lg">
          <section className="bill space-y-3 px-5 pt-5" aria-label={t.bill}>
            <h2 className="border-b-2 border-dashed border-line pb-2 text-2xl">{t.bill}</h2>
            <dl className="space-y-2">
              <div className="flex justify-between"><dt>{t.subtotal}</dt><dd>{rupees(bill.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>{t.delivery}</dt><dd>{bill.delivery ? rupees(bill.delivery) : <b className="text-good">{t.free}</b>}</dd></div>
              {bill.points > 0 && <div className="flex justify-between font-bold text-good"><dt>{t.discountRow} ({bill.points} {t.pts})</dt><dd>-{rupees(bill.discount)}</dd></div>}
            </dl>
            {bill.untilFree > 0 && (
              <div className="text-sm">
                <p className="mb-1">{language === 'en' ? `${rupees(bill.untilFree)} more for free delivery` : `मुफ़्त डिलीवरी के लिए ${rupees(bill.untilFree)} और`}</p>
                <div className="h-2 overflow-hidden rounded-full bg-sunk"><div className="h-full rounded-full bg-brass transition-[width]" style={{ width: `${(bill.subtotal / settings.minFreeDelivery) * 100}%` }} /></div>
              </div>
            )}
            {user && bill.maxPoints > 0 && (
              <label className="block border-y-2 border-dashed border-line py-3 font-semibold">
                {t.usePoints} ({user.points})
                <input type="range" min={0} max={bill.maxPoints} value={bill.points} onChange={e => setWanted(Number(e.target.value))} className="mt-1 block h-8 w-full accent-action" />
              </label>
            )}
            {!user && step === 'cart' && (
              <button onClick={openLoginModal} className="w-full border-y-2 border-dashed border-line py-3 text-left font-semibold text-brand underline underline-offset-4">{t.tip}</button>
            )}
            <p className="flex items-baseline justify-between font-semibold tracking-tight text-3xl"><span>{t.total}</span><span>{rupees(bill.total)}</span></p>
            <div className="flex gap-3 pt-1 pb-2">
              {step === 'checkout' && <Button variant="outline" size="lg" onClick={() => setStep('cart')}>{t.back}</Button>}
              <Button size="lg" className="flex-1" onClick={next}>{step === 'cart' ? t.proceed : t.confirm}</Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
