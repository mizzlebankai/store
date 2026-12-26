(() => {
  document.querySelectorAll('select[name="country"]').forEach((countrySelect) => {
    const postalCode = countrySelect.form.elements.postalCode;
    countrySelect.addEventListener('change', () => {
      postalCode.required = !['AE', 'GH'].includes(countrySelect.value);
    });
    postalCode.required = !['AE', 'GH'].includes(countrySelect.value);
  });

  const toOrderItem = (item) => ({
    productId: item.id,
    metal: item.metal,
    size: item.size,
    quantity: item.qty,
  });

  const submit = async (form, cart) => {
    const button = form.querySelector('button[type="submit"]');
    const errorMessage = form.querySelector('[data-checkout-error]');
    const originalLabel = button.dataset.label || button.textContent.trim();
    const fields = new FormData(form);

    errorMessage.classList.add('hidden');
    errorMessage.textContent = '';
    button.disabled = true;
    button.textContent = 'Connecting to Paystack...';

    try {
      const response = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: fields.get('name'),
            email: fields.get('email'),
            phone: fields.get('phone'),
            shippingAddress: {
              line1: fields.get('addressLine1'),
              line2: fields.get('addressLine2'),
              city: fields.get('city'),
              region: fields.get('region'),
              postalCode: fields.get('postalCode'),
              country: fields.get('country'),
            },
          },
          items: cart.map(toOrderItem),
        }),
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || 'Paystack checkout could not be started.');

      const checkoutUrl = new URL(result.authorizationUrl);
      if (checkoutUrl.hostname !== 'checkout.paystack.com') {
        throw new Error('Paystack returned an unexpected checkout address.');
      }

      window.location.assign(checkoutUrl.href);
    } catch (error) {
      console.error('Paystack checkout initialization failed.', error);
      errorMessage.textContent = error instanceof Error
        ? error.message
        : 'Unable to start checkout. Please try again.';
      errorMessage.classList.remove('hidden');
      button.disabled = false;
      button.textContent = originalLabel;
    }
  };

  window.KaratCheckout = { submit };
})();
