const test = require('node:test');
const assert = require('node:assert');

const config = require('../config');
const tax = require('../lib/tax');
const coupons = require('../lib/coupons');
const reports = require('../lib/reports');

test('tax rejects explicit GST rates outside the finite 0-100 range', () => {
  assert.strictEqual(tax.getRateForItem({ gstRate: Infinity, hsn: '1006' }), 0.05);
  assert.strictEqual(tax.getRateForItem({ gstRate: -5, hsn: '1006' }), 0.05);
  assert.strictEqual(tax.getRateForItem({ gstRate: 101, hsn: '1006' }), 0.05);
});

test('tax matches a longer HSN by its configured prefix', () => {
  assert.strictEqual(tax.getRateForItem({ hsn: '100612' }), 0.05);
});

test('dashboard revenue metrics exclude pending orders', () => {
  const db = {
    orders: [
      { status: 'completed', subtotal: 100, discount: 10, tax: 5, total: 95 },
      { status: 'pending', subtotal: 200, discount: 20, tax: 10, total: 190 }
    ],
    customers: [],
    products: []
  };

  const summary = reports.getDashboardSummary(db);

  assert.strictEqual(summary.grossRevenue, 95);
  assert.strictEqual(summary.totalTaxCollected, 5);
  assert.strictEqual(summary.totalDiscountGiven, 10);
});

test('GST reconciliation detects subtotal and discount discrepancies', () => {
  const db = {
    orders: [{
      id: 1,
      status: 'completed',
      date: '01/01/2022',
      items: [{ name: 'Rice', sku: 'RICE', price: 100, qty: 1, hsn: '1006' }],
      coupon: '',
      subtotal: 90,
      discount: 10,
      tax: 5,
      total: 105
    }]
  };

  const result = reports.getGstReconciliation(db);

  assert.strictEqual(result.mismatchCount, 1);
  assert.strictEqual(result.rows[0].matched, false);
});

test('coupon calculation rejects invalid subtotal and coupon configuration values', () => {
  assert.strictEqual(coupons.calculateDiscount(NaN, 'SAVE10'), 0);
  assert.strictEqual(coupons.calculateDiscount(Infinity, 'SAVE10'), 0);
  assert.strictEqual(coupons.calculateDiscount(-1, 'SAVE10'), 0);

  config.coupons.BAD_PERCENT = { type: 'percent', value: -10, minOrder: 0, maxDiscount: 10, active: true };
  config.coupons.BAD_CAP = { type: 'percent', value: 10, minOrder: 0, maxDiscount: -1, active: true };
  config.coupons.BAD_FLAT = { type: 'flat', value: -50, minOrder: 0, active: true };
  try {
    assert.strictEqual(coupons.calculateDiscount(100, 'BAD_PERCENT'), 0);
    assert.strictEqual(coupons.calculateDiscount(100, 'BAD_CAP'), 0);
    assert.strictEqual(coupons.calculateDiscount(100, 'BAD_FLAT'), 0);
  } finally {
    delete config.coupons.BAD_PERCENT;
    delete config.coupons.BAD_CAP;
    delete config.coupons.BAD_FLAT;
  }
});
