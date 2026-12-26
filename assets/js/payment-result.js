(() => {
  const heading = document.getElementById('payment-heading');
  const statusMessage = document.getElementById('payment-status');
  const referenceMessage = document.getElementById('payment-reference');
  const retryButton = document.getElementById('retry-verification');
  const params = new URLSearchParams(window.location.search);
  const reference = params.get('reference') || params.get('trxref');

  const showStatus = (title, message, showRetry) => {
    heading.textContent = title;
    statusMessage.textContent = message;
    retryButton.classList.toggle('hidden', !showRetry);
  };

  if (!reference) {
    showStatus('Payment not verified', 'No Paystack transaction reference was returned. Your bag has not been cleared.', false);
    return;
  }

  referenceMessage.textContent = `Order reference: ${reference}`;
  referenceMessage.classList.remove('hidden');

  const verifyPayment = async () => {
    retryButton.disabled = true;
    showStatus('Checking your payment', 'We’re verifying your Paystack transaction. Please keep this page open.', false);

    try {
      const response = await fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`);
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || 'Payment verification is temporarily unavailable.');

      if (result.status === 'success') {
        window.KaratStore.saveCart([]);
        showStatus('Order confirmed', 'Paystack confirmed your product payment. KARAT HAUS will follow up with the separately quoted delivery charge.', false);
      } else if (result.status === 'pending') {
        showStatus('Payment not confirmed yet', 'Your bag is still saved. If you completed payment, retry verification in a moment.', true);
      } else {
        showStatus('Payment not completed', 'Paystack did not confirm this payment. Your bag is still saved so you can try again.', false);
      }
    } catch (error) {
      console.error('Paystack payment verification failed.', error);
      showStatus(
        'Unable to verify payment',
        error instanceof Error ? error.message : 'Please retry verification. Your bag has not been cleared.',
        true
      );
    } finally {
      retryButton.disabled = false;
    }
  };

  retryButton.addEventListener('click', verifyPayment);
  verifyPayment();
})();
