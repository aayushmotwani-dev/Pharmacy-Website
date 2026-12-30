import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { daysLeft, lastSevenDays, rupees } from '../../lib/shop';
import { useAppContext } from '../../store';
import { Badge, Card } from '../ui/UIComponents';

export const LOW_STOCK = 50;
export const SOON_DAYS = 90;

export const Dashboard = () => {
  const { orders, products } = useAppContext();
  const low = products.filter(p => p.stock < LOW_STOCK);
  const expiring = products.filter(p => (daysLeft(p.expiry) ?? Infinity) < SOON_DAYS);
  const facts = [
    ['Total Sales', rupees(orders.reduce((sum, o) => sum + o.total, 0))],
    ['Total Orders', orders.length],
    ['Low Stock Items', low.length],
  ];

  return (
    <div className="space-y-6">
      <dl className="grid divide-line rounded-xl border border-line bg-card max-sm:divide-y sm:grid-cols-3 sm:divide-x">
        {facts.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-2 px-5 py-4 sm:block">
            <dt className="text-soft">{label}</dt>
            <dd className="font-semibold tracking-tight text-3xl leading-tight sm:text-4xl">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <h2 className="text-2xl">Weekly Sales Performance</h2>
          <p className="mb-4 text-soft">The last seven days, from the orders in this shop.</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lastSevenDays(orders)} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--soft)', fontSize: 14 }} axisLine={false} tickLine={false} />
                <YAxis width={56} tickFormatter={rupees} tick={{ fill: 'var(--soft)', fontSize: 14 }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={value => [rupees(Number(value)), 'Sales']}
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--ink)' }}
                  itemStyle={{ color: 'var(--ink)' }}
                  cursor={{ fill: 'var(--sunk)' }}
                />
                <Bar dataKey="sales" fill="var(--action)" radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-2 text-2xl">To reorder</h2>
          {low.length + expiring.length === 0 && <p className="text-soft">Nothing is low and nothing expires soon.</p>}
          <ul className="divide-y divide-line">
            {low.map(p => <li key={p.id} className="flex items-center justify-between gap-3 py-2.5"><span className="font-semibold">{p.name_en}</span><Badge variant="warning">{p.stock} left</Badge></li>)}
            {expiring.map(p => <li key={`${p.id}-expiry`} className="flex items-center justify-between gap-3 py-2.5"><span className="font-semibold">{p.name_en}</span><Badge variant="error">{daysLeft(p.expiry)! < 0 ? 'Expired' : `Expires in ${daysLeft(p.expiry)} days`}</Badge></li>)}
          </ul>
        </Card>
      </div>
    </div>
  );
};
