const {
  findOrder,
  markOrderPaid,
  markOrderFailed,
} = require('../../lib/paystack/database');
const { paystackRequest, isMatchingSuccessfulPayment } = require('../../lib/paystack/client');

const referencePattern = /^KH-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const sendError = (res, status, message) => res.status(status).json({ error: message });

module.exports = async function verifyPaystackTransaction(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendError(res, 405, 'Use GET to verify a payment.');
  }

  const reference = req.query && req.query.reference;
  if (typeof reference !== 'string' || !referencePattern.test(reference)) {
    return sendError(res, 400, 'A valid order reference is required.');
  }

  try {
    const order = await findOrder(reference);
    if (!order) return sendError(res, 404, 'No order matches this payment reference.');

    if (order.status === 'paid') {
      return res.status(200).json({ status: 'success', reference });
    }

    const transaction = await paystackRequest(`/transaction/verify/${encodeURIComponent(reference)}`);
    if (!isMatchingSuccessfulPayment(transaction, order)) {
      if (transaction.status === 'failed' || transaction.status === 'abandoned') {
        await markOrderFailed(reference);
        return res.status(200).json({ status: 'failed', reference });
      }
      if (transaction.status === 'success') {
        console.error('Paystack payment did not match the stored order.', { reference });
        return sendError(res, 409, 'The payment details did not match this order. Please contact KARAT HAUS.');
      }
      return res.status(200).json({ status: 'pending', reference });
    }

    await markOrderPaid(reference);
    return res.status(200).json({ status: 'success', reference });
  } catch (error) {
    if (error.code === 'PAYSTACK_NOT_CONFIGURED' || error.code === 'DATABASE_NOT_CONFIGURED') {
      console.error('Paystack verification configuration is incomplete.', error.code);
      return sendError(res, 503, 'Payment verification is not configured yet. Please try again later.');
    }
    console.error('Could not verify Paystack payment.', error);
    return sendError(res, 502, 'Payment verification is temporarily unavailable. Please retry.');
  }
};
