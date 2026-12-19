const test = require('node:test');
const assert = require('node:assert');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

const invalidQuantities = [-1, 0, 1.5, NaN, 'abc'];

test('invalid order quantities are rejected by inventory checks', () => {
  const products = [{ id: 1, name: 'Rice', stock: 10, reserved: 0 }];

  for (const qty of invalidQuantities) {
    assert.strictEqual(inventory.check(products, [{ id: 1, qty }]).ok, false, `qty=${String(qty)}`);
  }
});

test('invalid order quantities are rejected before an order is added', () => {
  for (const qty of invalidQuantities) {
    const db = { nextOrderId: 1001, orders: [] };

    assert.throws(() => orders.add(db, {
      items: [{ id: 1, qty }]
    }), /quantity must be a positive integer/i, `qty=${String(qty)}`);
    assert.strictEqual(db.orders.length, 0);
  }
});
