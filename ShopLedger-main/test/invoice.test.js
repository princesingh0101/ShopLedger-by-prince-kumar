const test = require('node:test');
const assert = require('node:assert');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, price, qty, hsn, gstRate) {
  return { name, sku: name.toUpperCase().replace(/\s+/g, '-'), price, qty, hsn, gstRate };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 invoice uses 5% and 12% HSN slabs',
    order: {
      id: 1001,
      items: [item('Rice', 640, 1, '1006'), item('Ghee', 450, 1, '0405')],
      coupon: ''
    },
    invoice: { subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176, gst: [5, 12] },
    checkout: { subtotal: 1090, discount: 0, tax: 86, total: 1176, gst: [5, 12] }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1002 applies SAVE10 before tax',
    order: {
      id: 1002,
      items: [item('Rice', 640, 1, '1006'), item('Coffee', 900, 1, '0901')],
      coupon: 'SAVE10'
    },
    invoice: { subtotal: 1540, discount: 150, tax: 175.1, cgst: 87.55, sgst: 87.55, total: 1565.1, gst: [5, 18] },
    checkout: { subtotal: 1540, discount: 150, tax: 175.1, total: 1565.1, gst: [5, 18] }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1004 applies the SAVE10 ₹150 cap before tax',
    order: {
      id: 1004,
      items: [item('Sunflower Oil', 1120, 2, '1512')],
      coupon: 'SAVE10'
    },
    invoice: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, gst: [5] },
    checkout: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5, gst: [5] }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 matches checkout when every item is an 18% HSN slab',
    order: {
      id: 1008,
      items: [item('Coffee', 900, 1, '0901'), item('Tea', 500, 1, '0902')],
      coupon: ''
    },
    invoice: { subtotal: 1400, discount: 0, tax: 252, cgst: 126, sgst: 126, total: 1652, gst: [18, 18] },
    checkout: { subtotal: 1400, discount: 0, tax: 252, total: 1652, gst: [18, 18] }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const actualInvoice = invoice.computeInvoiceFigures(scenario.order);
    const actualCheckout = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepStrictEqual({
      subtotal: actualInvoice.subtotal,
      discount: actualInvoice.discount,
      tax: actualInvoice.tax,
      cgst: actualInvoice.cgst,
      sgst: actualInvoice.sgst,
      total: actualInvoice.total,
      gst: actualInvoice.rows.map((row) => row.gstPercent)
    }, scenario.invoice);

    assert.deepStrictEqual({
      subtotal: actualCheckout.subtotal,
      discount: actualCheckout.discount,
      tax: actualCheckout.tax,
      total: actualCheckout.total,
      gst: actualCheckout.lines.map((line) => line.gstPercent)
    }, scenario.checkout);
  });
}

test('Invoice matches checkout GST, capped discount, subtotal, and total', () => {
  for (const scenario of cases) {
    const actualInvoice = invoice.computeInvoiceFigures(scenario.order);
    const actualCheckout = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepStrictEqual({
      subtotal: actualInvoice.subtotal,
      discount: actualInvoice.discount,
      tax: actualInvoice.tax,
      total: actualInvoice.total,
      gst: actualInvoice.rows.map((row) => row.gstPercent)
    }, {
      subtotal: actualCheckout.subtotal,
      discount: actualCheckout.discount,
      tax: actualCheckout.tax,
      total: actualCheckout.total,
      gst: actualCheckout.lines.map((line) => line.gstPercent)
    });
  }
});
