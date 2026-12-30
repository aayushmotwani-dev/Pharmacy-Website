import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { CATEGORIES, CATEGORY_HI } from '../../constants';
import { useAppContext } from '../../store';
import { Product } from '../../types';
import { Button, Input } from '../ui/UIComponents';
import { ProductCard } from './ProductCard';

interface Props {
  category: string | null;
  setCategory: (c: string | null) => void;
  onOpen: (p: Product) => void;
}

export const Products = ({ category, setCategory, onOpen }: Props) => {
  const { t, products, language } = useAppContext();
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();

  const filtered = products.filter(p =>
    (!category || p.category === category) &&
    [p.name_en, p.name_hi, p.generic_name].some(name => name.toLowerCase().includes(query))
  );

  return (
    <div className="space-y-5">
      <h1 className="text-4xl">{t.products}</h1>
      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute top-3 left-3 size-5 text-soft" />
        <Input type="search" aria-label={t.search} placeholder={t.search} value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:flex-wrap">
        {[null, ...CATEGORIES].map(cat => (
          <button key={cat ?? 'all'} aria-pressed={category === cat} onClick={() => setCategory(cat)}
            className={`min-h-11 rounded-lg border px-4 font-semibold whitespace-nowrap ${category === cat ? 'border-action bg-action text-on-action' : 'border-line bg-card hover:bg-sunk'}`}>
            {cat ? (language === 'en' ? cat : CATEGORY_HI[cat]) : t.all}
          </button>
        ))}
      </div>
      {filtered.length ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map(p => <ProductCard key={p.id} product={p} onOpen={onOpen} />)}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line px-4 py-16 text-center">
          <p className="mb-4 text-lg">{t.nothingFound}</p>
          <Button variant="outline" onClick={() => { setSearch(''); setCategory(null); }}>{t.showAll}</Button>
        </div>
      )}
    </div>
  );
};
