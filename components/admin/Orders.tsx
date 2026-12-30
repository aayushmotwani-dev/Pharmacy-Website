import React from 'react';
import { rupees } from '../../lib/shop';
import { useAppContext } from '../../store';
import { Order } from '../../types';
import { STEPS } from '../shop/Cart';
import { Card } from '../ui/UIComponents';

export const Orders = () => {
  const { orders, updateOrderStatus } = useAppContext();
  if (!orders.length) return <p className="rounded-xl border border-dashed border-line py-16 text-center text-soft">No orders yet</p>;
  return (
    <Card>
      <ul className="divide-y divide-line">
        {orders.map(order => (
          <li key={order.id} className="grid grid-cols-2 items-center gap-x-4 gap-y-2 p-4 md:grid-cols-[90px_1.2fr_1.6fr_80px_170px]">
            <div>
              <p className="font-semibold tracking-tight text-lg">#{order.id.slice(-6)}</p>
              <p className="text-sm text-soft">{new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
            </div>
            <div className="max-md:text-right">
              <p className="font-semibold">{order.address.street}</p>
              <p className="text-sm text-soft">{order.address.zip}</p>
            </div>
            <p className="text-soft max-md:col-span-2">{order.items.map(i => `${i.quantity} × ${i.name_en}`).join(', ')}</p>
            <p className="text-lg font-bold">{rupees(order.total)}</p>
            <select
              aria-label={`Status of order ${order.id.slice(-6)}`}
              value={order.status}
              onChange={e => updateOrderStatus(order.id, e.target.value as Order['status'])}
              className={`min-h-11 w-full rounded-lg border-2 bg-card px-3 font-bold ${order.status === 'Pending' ? 'border-warn text-warn' : order.status === 'Delivered' ? 'border-good text-good' : 'border-line'}`}
            >
              {STEPS.map(s => <option key={s}>{s}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </Card>
  );
};
