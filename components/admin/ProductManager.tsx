import React, { useState } from 'react';
import { Camera, Edit, ImagePlus, Plus, Search, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../../constants';
import { daysLeft, discountPercent, rupees } from '../../lib/shop';
import { useAppContext } from '../../store';
import { Product } from '../../types';
import { Picture } from '../shop/ProductCard';
import { Badge, Button, Card, Input, Modal, Select, Textarea } from '../ui/UIComponents';
import { LOW_STOCK, SOON_DAYS } from './Dashboard';

const EMPTY: Product = {
  id: '', name_en: '', name_hi: '', generic_name: '', category: CATEGORIES[0], price: 0, mrp: 0, stock: 0, type: 'OTC',
  expiry: '', batch_number: '', manufacturer: '', description_en: '', description_hi: '', image: '', rating: 0, reviews: 0,
};

// Shrink the picture and keep it as data, so it is still there after a reload
async function pictureData(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; // JPEG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

/** File picker and drop area in one; hands over the finished picture */
const PhotoDrop: React.FC<{ label: string; className?: string; onPhoto: (image: string) => void; children: React.ReactNode }> = ({ label, className = '', onPhoto, children }) => {
  const { showNotification } = useAppContext();
  const [over, setOver] = useState(false);
  const take = async (file?: File) => {
    if (!file) return;
    try { onPhoto(await pictureData(file)); } catch { showNotification('This file is not a readable image', 'error'); }
  };
  return (
    <label
      className={`cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brass ${over ? 'outline-3 outline-brass' : ''} ${className}`}
      onDragOver={e => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
    >
      <input type="file" accept="image/*" aria-label={label} className="sr-only" onChange={e => { take(e.target.files?.[0]); e.target.value = ''; }} />
      {children}
    </label>
  );
};

const ProductForm: React.FC<{ product: Product; onSave: (p: Product) => void; onClose: () => void }> = ({ product, onSave, onClose }) => {
  const { showNotification } = useAppContext();
  const [form, setForm] = useState(product);
  const [checked, setChecked] = useState(false);
  const set = (change: Partial<Product>) => setForm(f => ({ ...f, ...change }));
  const discount = discountPercent(form);

  // An empty number field gives NaN, so ask for valid values instead of excluding wrong ones
  const errors = {
    name: form.name_en.trim() ? undefined : 'Name is required',
    price: form.price > 0 ? undefined : 'Must be > 0',
    mrp: form.mrp >= 0 ? undefined : 'Must be 0 or more',
    stock: form.stock >= 0 ? undefined : 'Must be 0 or more',
  };
  const save = () => {
    setChecked(true);
    if (Object.values(errors).some(Boolean)) return showNotification('Please fix validation errors', 'error');
    onSave({ ...form, name_en: form.name_en.trim() });
  };
  const text = (key: 'name_en' | 'name_hi' | 'generic_name' | 'manufacturer' | 'batch_number' | 'expiry') =>
    ({ value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [key]: e.target.value }) });
  const number = (key: 'price' | 'mrp' | 'stock', parse: (s: string) => number) =>
    ({ type: 'number', min: 0, value: Number.isNaN(form[key]) ? '' : form[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [key]: parse(e.target.value) }) });

  return (
    <Modal isOpen onClose={onClose} title={product.id ? 'Edit Product' : 'Add New Product'}
      footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save}>Save Product</Button></div>}>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <PhotoDrop label="Click to upload image" onPhoto={image => set({ image })} className="group relative block size-36 shrink-0 overflow-hidden rounded-xl border-2 border-dashed border-line">
            {form.image ? <Picture product={form} className="size-full" /> : <span className="grid size-full place-items-center bg-sunk"><ImagePlus className="size-9 text-soft" /></span>}
          </PhotoDrop>
          <div className="space-y-2">
            <p className="font-semibold">{form.image ? 'Click the picture to replace it' : 'Click to upload image'}</p>
            <p className="text-sm text-soft">Or drop a photo on it. JPG, PNG or WebP.</p>
            {form.image && <Button size="sm" variant="outline" onClick={() => set({ image: '' })}>Remove picture</Button>}
          </div>
        </div>
        <Input label="Product Name (English)" {...text('name_en')} error={checked ? errors.name : undefined} />
        <Input label="Product Name (Hindi)" lang="hi" {...text('name_hi')} />
        <Input label="Generic Name" {...text('generic_name')} />
        <fieldset className="rounded-lg bg-sunk p-4">
          <legend className="float-left mb-2 w-full font-bold">Pricing & Discount</legend>
          <div className="clear-both grid grid-cols-2 gap-4">
            <Input label="Selling Price (₹)" {...number('price', parseFloat)} step="0.5" error={checked ? errors.price : undefined} />
            <Input label="MRP (Original Price) (₹)" {...number('mrp', parseFloat)} step="0.5" error={checked ? errors.mrp : undefined} helperText={form.mrp > 0 ? 'Displayed as crossed out' : 'Optional'} />
          </div>
          {discount > 0 && <p className="mt-3 font-bold text-good">Calculated Discount: {discount}% OFF</p>}
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Stock Quantity" {...number('stock', s => parseInt(s))} error={checked ? errors.stock : undefined} />
          <Select label="Category" value={form.category} onChange={e => set({ category: e.target.value })} options={CATEGORIES.map(c => ({ label: c, value: c }))} />
          <Select label="Type" value={form.type} onChange={e => set({ type: e.target.value as Product['type'] })} options={['OTC', 'Prescription'].map(v => ({ label: v, value: v }))} />
          <Input label="Expiry Date" type="date" {...text('expiry')} />
          <Input label="Manufacturer" {...text('manufacturer')} />
          <Input label="Batch Number" {...text('batch_number')} />
        </div>
        <Textarea label="Description (English)" value={form.description_en} onChange={e => set({ description_en: e.target.value })} />
        <Textarea label="Description (Hindi)" lang="hi" value={form.description_hi} onChange={e => set({ description_hi: e.target.value })} />
      </div>
    </Modal>
  );
};

export const ProductManager = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const query = searchTerm.trim().toLowerCase();
  const filtered = products.filter(p => [p.name_en, p.name_hi, p.generic_name].some(n => n.toLowerCase().includes(query)));

  const save = (p: Product) => {
    if (p.id) updateProduct(p); else addProduct({ ...p, id: Date.now().toString() });
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-3 left-3 size-5 text-soft" />
          <Input type="search" aria-label="Search products" placeholder="Search products..." className="pl-10" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <Button className="sm:ml-auto" onClick={() => setEditing(EMPTY)}><Plus className="size-5" /> Add Product</Button>
      </div>

      <Card>
        {!filtered.length && <p className="p-10 text-center text-soft">No product matches this search.</p>}
        <ul className="divide-y divide-line">
          {filtered.map(p => {
            const left = daysLeft(p.expiry);
            return (
              <li key={p.id} className="grid grid-cols-[64px_1fr_auto] items-center gap-x-4 gap-y-1 p-3 sm:px-4 md:grid-cols-[64px_1.5fr_1fr_1fr_1fr_auto]">
                <PhotoDrop label={`Upload a photo of ${p.name_en}`} onPhoto={image => updateProduct({ ...p, image })} className="relative block size-16 rounded-lg">
                  <Picture product={p} className="size-full rounded-lg" />
                  <span className="absolute -right-1.5 -bottom-1.5 grid size-7 place-items-center rounded-full bg-action text-on-action"><Camera className="size-4" /></span>
                </PhotoDrop>
                <div className="min-w-0"><p className="leading-tight font-bold">{p.name_en}</p><p className="text-sm text-soft">{p.generic_name}</p></div>
                <div className="flex md:order-last">
                  <button aria-label={`Edit ${p.name_en}`} onClick={() => setEditing(p)} className="grid size-11 place-items-center rounded-lg hover:bg-sunk"><Edit className="size-5" /></button>
                  <button aria-label={`Delete ${p.name_en}`} onClick={() => setDeleting(p)} className="grid size-11 place-items-center rounded-lg text-bad hover:bg-sunk"><Trash2 className="size-5" /></button>
                </div>
                <p className="text-soft max-md:hidden">{p.category}</p>
                <p className="max-md:col-start-2"><b className="text-lg">{rupees(p.price)}</b> {discountPercent(p) > 0 && <><s className="text-sm text-soft">{rupees(p.mrp)}</s> <span className="text-sm font-bold text-good">{discountPercent(p)}% OFF</span></>}</p>
                <p className="flex flex-wrap gap-1 max-md:col-span-2 max-md:col-start-2">
                  <Badge variant={p.stock < LOW_STOCK ? 'error' : 'success'}>{p.stock} in stock</Badge>
                  {left !== null && left < SOON_DAYS && <Badge variant="error">{left < 0 ? 'Expired' : `${left} days left`}</Badge>}
                </p>
              </li>
            );
          })}
        </ul>
      </Card>

      {editing && <ProductForm product={editing} onSave={save} onClose={() => setEditing(null)} />}
      <Modal isOpen={!!deleting} onClose={() => setDeleting(null)} title="Confirm Deletion"
        footer={<div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => { deleteProduct(deleting!.id); setDeleting(null); }}>Delete Permanently</Button>
        </div>}>
        <p className="mb-2 text-lg font-bold">{deleting?.name_en}</p>
        <p>Are you sure you want to delete this product? This action cannot be undone.</p>
      </Modal>
    </div>
  );
};
