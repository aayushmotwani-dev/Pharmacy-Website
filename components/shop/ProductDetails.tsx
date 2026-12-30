import React from 'react';
import { FileText, Star } from 'lucide-react';
import { CATEGORY_HI } from '../../constants';
import { useAppContext } from '../../store';
import { Product } from '../../types';
import { Modal } from '../ui/UIComponents';
import { CartControl, HeartButton, Picture, Price, TypeBadge, useName } from './ProductCard';

export const formatDate = (iso: string, language: string) =>
  new Date(iso).toLocaleDateString(language === 'en' ? 'en-IN' : 'hi-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const ProductDetails: React.FC<{ product: Product; onClose: () => void }> = ({ product: p, onClose }) => {
  const { t, language } = useAppContext();
  const name = useName();
  const rows = [
    [t.generic, p.generic_name],
    [t.category, language === 'en' ? p.category : CATEGORY_HI[p.category]],
    [t.maker, p.manufacturer],
    [t.batch, p.batch_number],
    [t.expiry, p.expiry && formatDate(p.expiry, language)],
  ].filter(row => row[1]);

  return (
    <Modal isOpen onClose={onClose} title={name(p)} closeLabel={t.close}
      footer={<div className="flex items-center justify-between gap-4 px-2"><Price product={p} /><CartControl product={p} className="min-w-36" /></div>}>
      <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
        <div className="relative">
          <Picture product={p} className="aspect-square w-full rounded-lg max-sm:max-h-56" />
          <HeartButton product={p} className="absolute top-2 right-2" />
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <TypeBadge product={p} />
            {p.reviews > 0 && <span className="flex items-center gap-1 text-sm"><Star className="size-4 fill-brass text-brass" /> <b>{p.rating}</b> <span className="text-soft">({p.reviews} {t.rating})</span></span>}
          </div>
          <p className="text-lg leading-snug">{(language === 'en' ? p.description_en : p.description_hi) || p.description_en}</p>
          {p.type === 'Prescription' && <p className="flex gap-2 text-sm font-semibold text-warn"><FileText className="size-5 shrink-0" /> {t.prescriptionNote}</p>}
        </div>
      </div>
      <dl className="mt-5 divide-y divide-line border-y border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2"><dt className="text-soft">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
        ))}
      </dl>
    </Modal>
  );
};
