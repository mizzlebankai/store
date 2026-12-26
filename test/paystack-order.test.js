const test = require('node:test');
const assert = require('node:assert/strict');
const { buildOrder, OrderValidationError } = require('../lib/paystack/order');
const { isMatchingSuccessfulPayment } = require('../lib/paystack/client');
const paystackWebhook = require('../api/paystack/webhook');

const validCustomer = {
  name: 'Amina Mensah',
  email: 'amina@example.com',
  phone: '+233 53 301 7024',
  shippingAddress: {
    line1: '14 Boundary Road',
    line2: '',
    city: 'Atlanta',
    region: 'Georgia',
    postalCode: '30305',
    country: 'US',
  },
};

test('calculates USD cents from the server catalog and selected metal', () => {
  const order = buildOrder({
    customer: validCustomer,
    items: [{ productId: 'kh-01', metal: '14K White Gold', size: '20"', quantity: 1 }],
  });

  assert.equal(order.currency, 'USD');
  assert.equal(order.amountMinorUnits, 500000);
  assert.equal(order.items[0].unitPriceMinorUnits, 500000);
});

test('ignores client-supplied prices when calculating an order', () => {
  const order = buildOrder({
    customer: validCustomer,
    items: [{
      productId: 'kh-01',
      metal: '14K Yellow Gold',
      size: '20"',
      quantity: 2,
      unitPrice: 1,
      amount: 1,
    }],
  });

  assert.equal(order.amountMinorUnits, 970000);
});

test('validates product-specific metal options for watches', () => {
  const order = buildOrder({
    customer: validCustomer,
    items: [{ productId: 'kh-03', metal: 'Stainless Steel', size: '7.0"', quantity: 1 }],
  });
  assert.equal(order.amountMinorUnits, 1490000);

  assert.throws(
    () => buildOrder({
      customer: validCustomer,
      items: [{ productId: 'kh-03', metal: '14K Yellow Gold', size: '7.0"', quantity: 1 }],
    }),
    OrderValidationError
  );
});

test('rejects invalid catalog variants and unsupported shipping countries', () => {
  assert.throws(
    () => buildOrder({
      customer: validCustomer,
      items: [{ productId: 'kh-01', metal: '14K Yellow Gold', size: '99"', quantity: 1 }],
    }),
    OrderValidationError
  );

  assert.throws(
    () => buildOrder({
      customer: {
        ...validCustomer,
        shippingAddress: { ...validCustomer.shippingAddress, country: 'NG' },
      },
      items: [{ productId: 'kh-01', metal: '14K Yellow Gold', size: '20"', quantity: 1 }],
    }),
    OrderValidationError
  );
});

test('allows Ghana orders without a postcode or digital address', () => {
  const order = buildOrder({
    customer: {
      ...validCustomer,
      shippingAddress: {
        ...validCustomer.shippingAddress,
        city: 'Accra',
        region: 'Greater Accra',
        postalCode: '',
        country: 'GH',
      },
    },
    items: [{ productId: 'kh-01', metal: '14K Yellow Gold', size: '20"', quantity: 1 }],
  });
  assert.equal(order.customer.shippingAddress.country, 'GH');
});

test('requires postal codes for supported destinations that use them', () => {
  assert.throws(
    () => buildOrder({
      customer: {
        ...validCustomer,
        shippingAddress: { ...validCustomer.shippingAddress, postalCode: '' },
      },
      items: [{ productId: 'kh-01', metal: '14K Yellow Gold', size: '20"', quantity: 1 }],
    }),
    OrderValidationError
  );

  const order = buildOrder({
    customer: {
      ...validCustomer,
      shippingAddress: {
        ...validCustomer.shippingAddress,
        region: 'Dubai',
        postalCode: '',
        country: 'AE',
      },
    },
    items: [{ productId: 'kh-01', metal: '14K Yellow Gold', size: '20"', quantity: 1 }],
  });
  assert.equal(order.customer.shippingAddress.country, 'AE');
});

test('accepts only a successful Paystack transaction matching the stored order', () => {
  const order = {
    reference: 'KH-12345678-1234-1234-1234-1234567890ab',
    amount_minor_units: 500000,
    currency: 'USD',
    customer_email: 'amina@example.com',
  };
  const transaction = {
    reference: order.reference,
    amount: 500000,
    currency: 'USD',
    status: 'success',
    customer: { email: 'AMINA@example.com' },
    metadata: { order_reference: order.reference },
  };

  assert.equal(isMatchingSuccessfulPayment(transaction, order), true);
  assert.equal(isMatchingSuccessfulPayment({ ...transaction, amount: 1 }, order), false);
  assert.equal(isMatchingSuccessfulPayment({ ...transaction, currency: 'GHS' }, order), false);
  assert.equal(isMatchingSuccessfulPayment({ ...transaction, status: 'failed' }, order), false);
});

test('webhook endpoint disables parsed-body handling for signature verification', () => {
  assert.deepEqual(paystackWebhook.config, { api: { bodyParser: false } });
});
