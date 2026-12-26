const crypto = require('node:crypto');
const { buildOrder, OrderValidationError } = require('../../lib/paystack/order');
const {
  createOrder,
  markInitializationFailed,
} = require('../../lib/paystack/database');
const { paystackRequest } = require('../../lib/paystack/client');

const sendError = (res, status, message) => res.status(status).json({ error: message });

function getCallbackUrl() {
  if (!process.env.PUBLIC_SITE_URL) {
    const error = new Error('PUBLIC_SITE_URL is not configured.');
    error.code = 'SITE_URL_NOT_CONFIGURED';
    throw error;
  }

  let siteUrl;
  try {
    siteUrl = new URL(process.env.PUBLIC_SITE_URL);
  } catch (error) {
    const configError = new Error('PUBLIC_SITE_URL is invalid.');
    configError.code = 'SITE_URL_NOT_CONFIGURED';
    configError.cause = error;
    throw configError;
  }

  const localHttp = siteUrl.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(siteUrl.hostname);
  if (siteUrl.protocol !== 'https:' && !localHttp) {
    const error = new Error('PUBLIC_SITE_URL must use HTTPS.');
    error.code = 'SITE_URL_NOT_CONFIGURED';
    throw error;
  }

  return new URL('/payment-result.html', siteUrl.origin).toString();
}

module.exports = async function initializePaystackTransaction(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendError(res, 405, 'Use POST to start checkout.');
  }

  let order;
  try {
    order = buildOrder(req.body);
  } catch (error) {
    if (error instanceof OrderValidationError) return sendError(res, 400, error.message);
    console.error('Checkout order validation failed.', error);
    return sendError(res, 400, 'Checkout details could not be validated.');
  }

  let callbackUrl;
  try {
    callbackUrl = getCallbackUrl();
  } catch (error) {
    console.error('Paystack checkout configuration is incomplete.', error.code);
    return sendError(res, 503, 'Online checkout is not configured yet. Please contact KARAT HAUS.');
  }

  if (!process.env.PAYSTACK_SECRET_KEY || !process.env.DATABASE_URL) {
    console.error('Paystack checkout requires PAYSTACK_SECRET_KEY and DATABASE_URL.');
    return sendError(res, 503, 'Online checkout is not configured yet. Please contact KARAT HAUS.');
  }

  const reference = `KH-${crypto.randomUUID()}`;
  const orderRecord = { ...order, reference };
  let orderCreated = false;

  try {
    await createOrder(orderRecord);
    orderCreated = true;

    const transaction = await paystackRequest('/transaction/initialize', {
      method: 'POST',
      body: {
        email: order.customer.email,
        amount: order.amountMinorUnits,
        currency: order.currency,
        reference,
        callback_url: callbackUrl,
        metadata: {
          order_reference: reference,
          items: order.items,
          customer: order.customer,
        },
      },
    });

    const authorizationUrl = new URL(transaction.authorization_url);
    if (authorizationUrl.hostname !== 'checkout.paystack.com') {
      throw new Error('Paystack returned an unexpected checkout URL.');
    }

    return res.status(200).json({ reference, authorizationUrl: authorizationUrl.href });
  } catch (error) {
    if (orderCreated) {
      try {
        await markInitializationFailed(reference);
      } catch (databaseError) {
        console.error('Could not update the failed order initialization.', databaseError);
      }
    }

    if (error.code === 'PAYSTACK_NOT_CONFIGURED' || error.code === 'DATABASE_NOT_CONFIGURED') {
      console.error('Paystack checkout configuration is incomplete.', error.code);
      return sendError(res, 503, 'Online checkout is not configured yet. Please contact KARAT HAUS.');
    }

    console.error('Could not initialize Paystack checkout.', error);
    return sendError(res, 502, 'Paystack could not start checkout. Please try again.');
  }
};
