import React from 'react';
import { CATEGORIES, CATEGORY_HI } from '../../constants';
import { canBuy, freeOfTen, rupees } from '../../lib/shop';
import { useAppContext } from '../../store';
import { Product } from '../../types';
import { PressStrip } from '../Blister';
import { Button } from '../ui/UIComponents';
import { ProductCard } from './ProductCard';

interface Props {
  onBrowse: (category: string | null) => void;
  onOpen: (p: Product) => void;
}

export const Hero = ({ onShop }: { onShop: () => void }) => {
  const { t, language, settings } = useAppContext();
  return (
    <section className="stage on-dark overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-2 px-4 pt-10 md:grid-cols-[1fr_1.35fr] md:pt-6">
        <div className="relative z-10 md:py-16">
          <h1 className="text-5xl text-balance text-white sm:text-6xl lg:text-7xl">{t.heroTitle}</h1>
          <p className="mt-4 text-xl text-ivory/85">
            {language === 'en' ? `Free delivery on orders over ${rupees(settings.minFreeDelivery)}` : `${rupees(settings.minFreeDelivery)} से ऊपर के ऑर्डर पर मुफ्त डिलीवरी`}
          </p>
          <Button variant="secondary" size="lg" className="mt-7" onClick={onShop}>{t.shopNow}</Button>
        </div>
        <img src="/site/hero.webp" width={1500} height={1012} alt="" fetchPriority="high" className="w-full max-md:-mt-6 md:-mr-10 md:w-[calc(100%+2.5rem)] md:max-w-none" />
      </div>
    </section>
  );
};

export const Home = ({ onBrowse, onOpen }: Props) => {
  const { t, products, language } = useAppContext();
  const en = language === 'en';
  // The tablets shown pressed out are the ones the shop's price saves
  // ponytail: tablets are recognised by "mg" in the name; add a form field once other strengths are sold
  const best = products.filter(p => canBuy(p) && /\dmg/i.test(p.name_en)).sort((a, b) => freeOfTen(b) - freeOfTen(a))[0];

  return (
    <div className="space-y-16">
      <section>
        <h2 className="mb-5 text-3xl sm:text-4xl">{t.categories}</h2>
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#06170f] p-1.5 sm:gap-2 sm:p-2 md:grid-cols-4">
          {CATEGORIES.map(cat => {
            const n = products.filter(p => p.category === cat).length;
            return (
              <button key={cat} onClick={() => onBrowse(cat)} className="drawer relative text-[#17211d]">
                <span className="absolute inset-x-[12%] top-[13%] grid h-[41%] content-center text-center leading-tight">
                  <span className="text-[clamp(1rem,1.1vw+.7rem,1.35rem)] font-semibold">{en ? cat : CATEGORY_HI[cat]}</span>
                  <span className="text-sm max-sm:hidden">{n} {n === 1 ? t.productWord : t.productsWord}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-5 text-3xl sm:text-4xl">{t.featured}</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {products.slice(0, 4).map(p => <ProductCard key={p.id} product={p} onOpen={onOpen} />)}
        </div>
      </section>

      {best && (
        <section className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr] md:gap-14">
          <PressStrip key={best.id + freeOfTen(best)} out={freeOfTen(best)} label={t.tap} />
          <div>
            <h2 className="text-3xl sm:text-4xl">
              {en ? `About ${freeOfTen(best)} of 10 tablets free` : `10 में से करीब ${freeOfTen(best)} गोलियां मुफ़्त`}
            </h2>
            <p className="mt-3 text-lg text-soft">
              {en
                ? `${best.name_en} costs ${rupees(best.price)} here. The printed price is ${rupees(best.mrp)}.`
                : `${best.name_hi || best.name_en} यहां ${rupees(best.price)} में है। छपी हुई कीमत ${rupees(best.mrp)} है।`}
            </p>
            <Button variant="outline" className="mt-5" onClick={() => onOpen(best)}>{en ? best.name_en : best.name_hi || best.name_en}</Button>
          </div>
        </section>
      )}
    </div>
  );
};
