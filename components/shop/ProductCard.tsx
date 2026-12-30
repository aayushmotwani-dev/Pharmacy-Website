import React from 'react';
import { Heart, Minus, Plus } from 'lucide-react';
import { canBuy, discountPercent, isExpired, rupees } from '../../lib/shop';
import { useAppContext } from '../../store';
import { Product } from '../../types';
import { Badge, Button } from '../ui/UIComponents';

export const useName = () => {
  const { language } = useAppContext();
  return (p: Product) => language === 'en' ? p.name_en : p.name_hi || p.name_en;
};

export const Price: React.FC<{ product: Product; large?: boolean }> = ({ product, large }) => {
  const { t } = useAppContext();
  const discount = discountPercent(product);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 leading-none">
      <span className={`font-semibold tracking-tight ${large ? 'text-4xl' : 'text-2xl sm:text-3xl'}`}>{rupees(product.price)}</span>
      {discount > 0 && <>
        <s className="text-soft">{rupees(product.mrp)}</s>
        <span className="text-sm font-bold text-good">{discount}% {t.discount}</span>
      </>}
    </p>
  );
};

export const TypeBadge: React.FC<{ product: Product }> = ({ product }) => {
  const { t } = useAppContext();
  return product.type === 'Prescription' ? <Badge variant="warning">{t.prescription}</Badge> : <Badge variant="success">{t.otc}</Badge>;
};

export const HeartButton: React.FC<{ product: Product; className?: string }> = ({ product, className = '' }) => {
  const { t, user, toggleWishlist } = useAppContext();
  const name = useName();
  const saved = !!user?.wishlist.includes(product.id);
  return (
    <button onClick={() => toggleWishlist(product.id)} aria-pressed={saved} aria-label={`${saved ? t.unsave : t.keep}: ${name(product)}`}
      className={`grid size-11 place-items-center rounded-full bg-white text-clay shadow-md hover:scale-105 ${className}`}>
      <Heart className={`size-5 ${saved ? 'fill-current' : ''}`} />
    </button>
  );
};

/** "Add to Cart" turns into minus and plus once the product is in the cart */
export const CartControl: React.FC<{ product: Product; className?: string }> = ({ product, className = '' }) => {
  const { t, cart, updateCartQuantity } = useAppContext();
  const name = useName();
  const quantity = cart.find(item => item.id === product.id)?.quantity ?? 0;

  if (!canBuy(product)) return <Button variant="outline" className={className} disabled>{isExpired(product) ? t.expired : t.outOfStock}</Button>;
  if (!quantity) {
    return (
      <Button className={className} aria-label={`${t.addToCart}: ${name(product)}`} onClick={() => updateCartQuantity(product.id, 1)}>
        <Plus className="size-4 shrink-0" /> {t.addToCart}
      </Button>
    );
  }
  return (
    <div className={`grid min-h-11 grid-cols-[44px_1fr_44px] items-center rounded-lg border-2 border-action ${className}`}>
      <button className="grid h-full min-h-10 place-items-center text-brand hover:bg-sunk" aria-label={`${t.less}: ${name(product)}`} onClick={() => updateCartQuantity(product.id, quantity - 1)}><Minus className="size-5" /></button>
      <span className="min-w-8 text-center text-lg font-bold" aria-label={`${t.quantity}: ${quantity}`}>{quantity}</span>
      <button className="grid h-full min-h-10 place-items-center text-brand hover:bg-sunk" aria-label={`${t.more}: ${name(product)}`} onClick={() => updateCartQuantity(product.id, quantity + 1)}><Plus className="size-5" /></button>
    </div>
  );
};

/** Product picture, or the first letter when the shop owner has not added one */
export const Picture: React.FC<{ product: Product; className?: string }> = ({ product, className = '' }) =>
  product.image
    ? <img src={product.image} alt="" loading="lazy" className={`bg-sunk object-cover ${className}`} />
    : <span className={`grid place-items-center bg-sunk font-semibold tracking-tight text-4xl text-soft ${className}`} aria-hidden="true">{product.name_en[0]}</span>;

export const ProductCard: React.FC<{ product: Product; onOpen: (p: Product) => void }> = ({ product, onOpen }) => {
  const name = useName();
  return (
    <article className="relative flex flex-col overflow-hidden rounded-xl border border-line bg-card transition-shadow hover:shadow-lg">
      <button onClick={() => onOpen(product)} className="flex flex-1 flex-col text-left -outline-offset-4">
        <Picture product={product} className="aspect-square w-full" />
        <span className="block px-3 pt-3 sm:px-4">
          <TypeBadge product={product} />
          <span className="mt-1.5 block text-lg leading-tight font-bold">{name(product)}</span>
          <span className="block text-sm text-soft">{product.generic_name}</span>
        </span>
      </button>
      <HeartButton product={product} className="absolute top-2 right-2" />
      <div className="space-y-3 p-3 sm:p-4">
        <Price product={product} />
        <CartControl product={product} className="w-full !px-2" />
      </div>
    </article>
  );
};
