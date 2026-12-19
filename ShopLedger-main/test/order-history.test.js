const test = require('node:test');
const assert = require('node:assert');

const orders = require('../lib/orders');

test('Sorted newest first orders dates chronologically across years and months', () => {
  const db = {
    orders: [
      { id: 1001, date: '28/12/2021' },
      { id: 1002, date: '05/01/2022' },
      { id: 1004, date: '30/01/2022' },
      { id: 1008, date: '18/02/2022' },
      { id: 1009, date: '15/03/2022' }
    ]
  };

  const result = orders.list(db, { status: 'all' });

  assert.deepStrictEqual(
    result.map((order) => order.date),
    ['15/03/2022', '18/02/2022', '30/01/2022', '05/01/2022', '28/12/2021']
  );
});

test('Sorted newest first places 15/03/2022 before 30/01/2022 chronologically', () => {
  const db = {
    orders: [
      { id: 1004, date: '30/01/2022' },
      { id: 1009, date: '15/03/2022' }
    ]
  };

  const result = orders.list(db, { status: 'all' });

  assert.strictEqual(result[0].date, '15/03/2022');
  assert.strictEqual(result[1].date, '30/01/2022');
});

test('Date range fromDate filters chronologically across month boundaries', () => {
  const db = {
    orders: [
      { id: 1001, date: '28/12/2021' },
      { id: 1002, date: '05/01/2022' },
      { id: 1004, date: '30/01/2022' },
      { id: 1008, date: '18/02/2022' },
      { id: 1009, date: '15/03/2022' }
    ]
  };

  const result = orders.list(db, { status: 'all', from: '2022-02-01' });

  assert.deepStrictEqual(result.map((order) => order.date), ['15/03/2022', '18/02/2022']);
});

test('Date range toDate filters chronologically across month boundaries', () => {
  const db = {
    orders: [
      { id: 1001, date: '28/12/2021' },
      { id: 1002, date: '05/01/2022' },
      { id: 1004, date: '30/01/2022' },
      { id: 1008, date: '18/02/2022' },
      { id: 1009, date: '15/03/2022' }
    ]
  };

  const result = orders.list(db, { status: 'all', to: '2022-02-28' });

  assert.deepStrictEqual(result.map((order) => order.date), [
    '18/02/2022', '30/01/2022', '05/01/2022', '28/12/2021'
  ]);
});
