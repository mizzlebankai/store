const crypto = require('node:crypto');
const {
  findOrder,
  markOrderPaid,
} = require('../../lib/paystack/database');
const { paystackRequest, isMatchingSuccessfulPayment } = require('../../lib/paystack/client');

const sendError = (res, status, message) => res.status(status).json({ error: message });

async function readRawBody(req) {
  const chunks = [];
  let totalLength = 0;

  for await (const chunk of req) {
    totalLength += chunk.length;
    if (totalLength > 1024 * 1024) {
      const error = new Error('Webhook body is too large.');
      error.code = 'WEBHOOK_BODY_TOO_LARGE';
      throw error;
    }
    chunks.push(chunk);
  }

  return Buffer.concat(chunks);
}

function hasValidSignature(rawBody, signature, secretKey) {
  if (typeof signature !== 'string' || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = crypto.createHmac('sha512', secretKey).update(rawBody).digest();
  const received = Buffer.from(signature, 'hex');
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

module.exports = async function handlePaystackWebhook(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendError(res, 405, 'Use POST for the Paystack webhook.');
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || !process.env.DATABASE_URL) {
    console.error('Paystack webhook requires PAYSTACK_SECRET_KEY and DATABASE_URL.');
    return sendError(res, 503, 'Webhook processing is not configured.');
  }

  try {
    const rawBody = await readRawBody(req);
    const signature = req.headers['x-paystack-signature'];
    if (!hasValidSignature(rawBody, signature, secretKey)) {
      return sendError(res, 401, 'Invalid Paystack signature.');
    }

    let event;
    try {
      event = JSON.parse(rawBody.toString('utf8'));
    } catch (error) {
      console.error('Paystack webhook sent invalid JSON.', error);
      return sendError(res, 400, 'Invalid webhook payload.');
    }

    if (!event || typeof event !== 'object' || Array.isArray(event)) {
      return sendError(res, 400, 'Invalid webhook payload.');
    }

    if (event.event !== 'charge.success') {
      return res.status(200).json({ received: true });
    }

    const reference = event.data && event.data.reference;
    if (typeof reference !== 'string') return sendError(res, 400, 'Webhook reference is missing.');

    const order = await findOrder(reference);
    if (!order) {
      console.warn('Paystack webhook received an unknown order reference.', { reference });
      return res.status(200).json({ received: true });
    }

    const transaction = await paystackRequest(`/transaction/verify/${encodeURIComponent(reference)}`);
    if (!isMatchingSuccessfulPayment(transaction, order)) {
      console.error('Paystack webhook transaction did not match the stored order.', { reference });
      return sendError(res, 409, 'Transaction does not match the order.');
    }

    await markOrderPaid(reference);
    return res.status(200).json({ received: true });
  } catch (error) {
    if (error.code === 'WEBHOOK_BODY_TOO_LARGE') {
      return sendError(res, 413, 'Webhook payload is too large.');
    }
    console.error('Paystack webhook processing failed.', error);
    return sendError(res, 500, 'Webhook processing failed.');
  }
};

module.exports.config = { api: { bodyParser: false } };
