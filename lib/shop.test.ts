import test from 'node:test';
import assert from 'node:assert/strict';
import { billFor, daysLeft, discountPercent, freeOfTen, isExpired, lastSevenDays, rupees } from './shop.ts';

const settings = { name: '', owner: '', address: '', phone: '', deliveryRadiusKm: 30, loyaltyRatio: 1, pointValue: 0.1, minFreeDelivery: 500, deliveryCharge: 50 };

test('discount against the printed price', () => {
  assert.equal(discountPercent({ price: 20, mrp: 30 }), 33);
  assert.equal(freeOfTen({ price: 20, mrp: 30 }), 3);
  assert.equal(discountPercent({ price: 20, mrp: 0 }), 0);
});

test('a small bill pays for delivery, a big one does not', () => {
  const small = billFor([{ price: 20, quantity: 2 }], settings, 0, 0);
  assert.deepEqual([small.delivery, small.total, small.untilFree], [50, 90, 460]);
  const big = billFor([{ price: 100, quantity: 5 }], settings, 0, 0);
  assert.deepEqual([big.delivery, big.total, big.untilFree], [0, 500, 0]);
});

test('points never cover more than the medicines or the balance', () => {
  const bill = billFor([{ price: 20, quantity: 1 }], settings, 450, 450);
  assert.deepEqual([bill.points, bill.discount, bill.total], [200, 20, 50]);
  assert.equal(billFor([{ price: 80, quantity: 2 }], settings, 100, 450).points, 100);
  assert.equal(billFor([{ price: 80, quantity: 2 }], { ...settings, pointValue: 0 }, 100, 50).points, 0);
});

test('sales are added up per day and old orders are left out', () => {
  const now = new Date(2026, 5, 10, 18);
  const week = lastSevenDays([
    { date: new Date(2026, 5, 10, 9).toISOString(), total: 100 },
    { date: new Date(2026, 5, 10, 12).toISOString(), total: 50 },
    { date: new Date(2026, 5, 4, 0, 5).toISOString(), total: 70 },
    { date: new Date(2026, 5, 3, 23).toISOString(), total: 999 },
  ], now);
  assert.deepEqual(week.map(d => d.sales), [70, 0, 0, 0, 0, 0, 150]);
});

test('expiry dates', () => {
  const now = new Date('2026-06-10T12:00:00Z');
  assert.equal(isExpired({ expiry: '2026-06-01' }, now), true);
  assert.equal(isExpired({ expiry: '2028-06-01' }, now), false);
  assert.equal(isExpired({ expiry: '' }, now), false);
  assert.equal(daysLeft('2026-06-20', now), 10);
});

test('rupees use Indian digit groups', () => assert.equal(rupees(123456.5), '₹1,23,456.5'));
