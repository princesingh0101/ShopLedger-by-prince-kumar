const test = require('node:test');
const assert = require('node:assert');

const inventory = require('../lib/inventory');
const ledger = require('../lib/ledger');

test('inventory check allows an order using exactly all sellable stock', () => {
  const products = [{ id: 1, name: 'Rice', stock: 5, reserved: 0 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 5 }]), { ok: true });
});

test('inventory release restores stock using the order line item id', () => {
  const products = [{ id: 1, name: 'Rice', stock: 3, reserved: 2 }];
  const items = [{ id: 1, qty: 2 }];

  inventory.release(products, items);

  assert.strictEqual(products[0].stock, 5);
  assert.strictEqual(products[0].reserved, 0);
});

test('ledger settlement coerces a numeric string before adding it', () => {
  const db = {
    nextSettlementId: 1,
    customers: [{ id: 7, name: 'Asha', openingBalance: 0, totalBilled: 100, totalSettled: 20 }],
    settlements: []
  };

  const result = ledger.recordSettlement(db, 7, '30', 'cash', 'Payment');

  assert.strictEqual(result.ok, true);
  assert.strictEqual(db.customers[0].totalSettled, 50);
  assert.strictEqual(db.customers[0].balance, 50);
});

test('ledger rejects a settlement larger than the outstanding balance', () => {
  const db = {
    nextSettlementId: 1,
    customers: [{ id: 7, name: 'Asha', openingBalance: 0, totalBilled: 100, totalSettled: 20 }],
    settlements: []
  };

  const result = ledger.recordSettlement(db, 7, 81, 'cash', 'Overpayment');

  assert.strictEqual(result.ok, false);
  assert.match(result.error, /outstanding balance/i);
  assert.strictEqual(db.customers[0].totalSettled, 20);
  assert.strictEqual(db.settlements.length, 0);
});
