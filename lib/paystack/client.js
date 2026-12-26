const PAYSTACK_API_URL = 'https://api.paystack.co';

async function paystackRequest(path, options = {}) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    const error = new Error('PAYSTACK_SECRET_KEY is not configured.');
    error.code = 'PAYSTACK_NOT_CONFIGURED';
    throw error;
  }

  const response = await fetch(`${PAYSTACK_API_URL}${path}`, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let result;
  try {
    result = await response.json();
  } catch (error) {
    const providerError = new Error('Paystack returned an unreadable response.');
    providerError.code = 'PAYSTACK_INVALID_RESPONSE';
    providerError.cause = error;
    throw providerError;
  }

  if (!response.ok || !result || result.status !== true) {
    const providerError = new Error('Paystack rejected the transaction request.');
    providerError.code = 'PAYSTACK_API_ERROR';
    providerError.status = response.status;
    throw providerError;
  }

  return result.data;
}

function isMatchingSuccessfulPayment(transaction, order) {
  return Boolean(
    transaction
    && transaction.status === 'success'
    && transaction.reference === order.reference
    && transaction.currency === order.currency
    && Number(transaction.amount) === Number(order.amount_minor_units)
    && typeof transaction.customer?.email === 'string'
    && transaction.customer.email.toLowerCase() === order.customer_email.toLowerCase()
    && transaction.metadata
    && transaction.metadata.order_reference === order.reference
  );
}

module.exports = { paystackRequest, isMatchingSuccessfulPayment };
