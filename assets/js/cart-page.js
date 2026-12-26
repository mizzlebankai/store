(() => {
  const formatPrice = window.KaratStore.formatPrice;

  const renderCart = () => {
    const cart = window.KaratStore.getCart();
    const container = document.getElementById('cart-items');
    const empty = document.getElementById('cart-empty');
    const checkoutButton = document.getElementById('checkout-btn');
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

    empty.classList.toggle('hidden', cart.length !== 0);
    checkoutButton.disabled = cart.length === 0;
    container.innerHTML = cart.map((item) => `
      <article class="flex gap-4 border border-hairline rounded-2xl p-3 sm:p-4">
        <div class="w-24 sm:w-28 aspect-[4/5] rounded-xl overflow-hidden bg-offwhite shrink-0 img-fallback">
          <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover" data-image-fallback="fade" />
        </div>
        <div class="flex-1 min-w-0 flex flex-col justify-between py-1">
          <div class="flex justify-between gap-3">
            <div><p class="text-[10px] uppercase tracking-[0.14em] text-neutral-400">${item.metal}</p><h2 class="text-sm font-semibold mt-1">${item.name}</h2><p class="text-xs text-neutral-500 mt-1">${item.size}</p></div>
            <button type="button" data-action="remove" data-cart-key='${item.key}' aria-label="Remove ${item.name}" class="text-xs text-neutral-400 hover:text-red-600">Remove</button>
          </div>
          <div class="flex items-center justify-between mt-4">
            <div class="flex items-center border border-hairline rounded-full">
              <button type="button" data-action="quantity" data-cart-key='${item.key}' data-delta="-1" aria-label="Decrease quantity" class="w-8 h-8">−</button>
              <span class="w-8 text-center text-xs">${item.qty}</span>
              <button type="button" data-action="quantity" data-cart-key='${item.key}' data-delta="1" aria-label="Increase quantity" class="w-8 h-8">+</button>
            </div>
            <span class="text-sm font-semibold">${formatPrice(item.unitPrice * item.qty)}</span>
          </div>
        </div>
      </article>
    `).join('');

    document.getElementById('cart-subtotal').textContent = formatPrice(subtotal);
    document.getElementById('cart-total').textContent = formatPrice(subtotal);
    document.getElementById('checkout-summary').textContent = `${count} ${count === 1 ? 'piece' : 'pieces'} · product subtotal ${formatPrice(subtotal)}`;
  };

  const closeCheckout = () => {
    document.getElementById('checkout-modal').classList.add('hidden');
    document.getElementById('checkout-modal').classList.remove('flex');
  };

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest('[data-action]');
    if (control) {
      const cart = window.KaratStore.getCart();
      if (control.dataset.action === 'remove') {
        window.KaratStore.saveCart(cart.filter((item) => item.key !== control.dataset.cartKey));
        renderCart();
      } else if (control.dataset.action === 'quantity') {
        const item = cart.find((entry) => entry.key === control.dataset.cartKey);
        if (!item) return;
        item.qty += Number(control.dataset.delta);
        window.KaratStore.saveCart(cart.filter((entry) => entry.qty > 0));
        renderCart();
      }
    }

    if (event.target.id === 'checkout-btn' && window.KaratStore.getCart().length > 0) {
      const modal = document.getElementById('checkout-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    } else if (event.target.id === 'checkout-close' || event.target.id === 'checkout-modal') {
      if (event.target.id !== 'checkout-modal' || event.target === document.getElementById('checkout-modal')) closeCheckout();
    }
  });

  document.getElementById('checkout-form').addEventListener('submit', (event) => {
    event.preventDefault();
    window.KaratCheckout.submit(event.currentTarget, window.KaratStore.getCart());
  });

  document.getElementById('checkout-modal').addEventListener('click', (event) => {
    if (event.target.id === 'checkout-modal') closeCheckout();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeCheckout();
  });
  document.addEventListener('error', (event) => {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.dataset.imageFallback === 'fade') image.style.opacity = '0';
  }, true);

  renderCart();
})();
