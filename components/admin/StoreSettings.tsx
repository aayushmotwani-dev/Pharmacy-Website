import React, { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { useAppContext } from '../../store';
import { ShopSettings } from '../../types';
import { Card, Input, Textarea } from '../ui/UIComponents';

export const StoreSettings = () => {
  const { settings, updateSettings } = useAppContext();
  const [local, setLocal] = useState(settings);
  const saving = JSON.stringify(local) !== JSON.stringify(settings);

  // Save shortly after the last change
  useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => updateSettings(local), 800);
    return () => clearTimeout(timer);
  });

  const text = (key: 'name' | 'owner' | 'address' | 'phone') =>
    ({ value: local[key], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setLocal({ ...local, [key]: e.target.value }) });
  const number = (key: keyof ShopSettings) =>
    ({ type: 'number', min: 0, value: local[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setLocal({ ...local, [key]: Math.max(0, Number(e.target.value)) }) });

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl">Store Settings</h2>
        <p role="status" className={`flex items-center gap-1 font-bold ${saving ? 'text-warn' : 'text-good'}`}>
          {saving ? <><Loader2 className="size-4 animate-spin" /> Saving...</> : <><Check className="size-4" /> Saved</>}
        </p>
      </div>
      <Card className="space-y-4 p-5">
        <h3 className="text-xl">General Info</h3>
        <Input label="Store Name" {...text('name')} />
        <Input label="Owner Name" {...text('owner')} />
        <Textarea label="Address" {...text('address')} />
        <Input label="Phone" type="tel" {...text('phone')} />
      </Card>
      <Card className="space-y-4 p-5">
        <h3 className="text-xl">Delivery & Loyalty</h3>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Input label="Delivery Radius (km)" {...number('deliveryRadiusKm')} />
          <Input label="Delivery Charge (₹)" {...number('deliveryCharge')} />
          <Input label="Min Order for Free Delivery" {...number('minFreeDelivery')} />
          <Input label="Loyalty Point Value (₹)" step="0.01" {...number('pointValue')} helperText="1 Point = ? Rupees" />
        </div>
      </Card>
    </div>
  );
};
