import type { CartItem, Order, Product, ShopSettings } from '../types.ts';

const DAY = 86_400_000;

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });

export const discountPercent = ({ price, mrp }: Pick<Product, 'price' | 'mrp'>) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

/** How many tablets out of ten the discount is worth */
export const freeOfTen = (p: Pick<Product, 'price' | 'mrp'>) => Math.round(discountPercent(p) / 10);

/** Whole days until the expiry date; null when no date is stored */
export const daysLeft = (expiry: string, now = new Date()) =>
  expiry ? Math.ceil((new Date(expiry).getTime() - now.getTime()) / DAY) : null;

export const isExpired = (p: Pick<Product, 'expiry'>, now = new Date()) => (daysLeft(p.expiry, now) ?? 1) < 0;

export const canBuy = (p: Product) => p.stock > 0 && !isExpired(p);

export function billFor(items: Pick<CartItem, 'price' | 'quantity'>[], settings: ShopSettings, balance: number, wanted: number) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // Points pay for the medicines, not for the delivery
  const maxPoints = settings.pointValue > 0 ? Math.floor(Math.min(balance, subtotal / settings.pointValue)) : 0;
  const points = Math.min(wanted, maxPoints);
  const discount = points * settings.pointValue;
  const delivery = subtotal >= settings.minFreeDelivery ? 0 : settings.deliveryCharge;
  return {
    subtotal, maxPoints, points, discount, delivery,
    total: Math.max(0, subtotal + delivery - discount),
    untilFree: Math.max(0, settings.minFreeDelivery - subtotal),
  };
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** Sales of today and the six days before, oldest first */
export function lastSevenDays(orders: Pick<Order, 'date' | 'total'>[], now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i);
    const sales = orders.filter(o => dayKey(new Date(o.date)) === dayKey(day)).reduce((sum, o) => sum + o.total, 0);
    return { name: day.toLocaleDateString('en-IN', { weekday: 'short' }), sales };
  });
}
