(() => {
  const product = window.KARAT_PRODUCTS.find((item) => item.id === new URLSearchParams(window.location.search).get('id'));
  const container = document.getElementById('product-detail');

  if (!product) {
    container.innerHTML = `
      <section class="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 class="font-display text-2xl uppercase tracking-[0.08em]">Piece Not Found</h1>
        <p class="text-sm text-neutral-500 mt-3">That item is not in the current collection.</p>
        <a href="shop.html" class="inline-flex mt-6 px-7 py-3 bg-obsidian text-white text-xs uppercase tracking-[0.18em] rounded-full">Return to the Vault</a>
      </section>
    `;
    return;
  }

  const metalOptions = product.metalOptions || window.KARAT_METALS;
  let metal = metalOptions[0];
  let size = product.sizes[0];
  let quantity = 1;

  document.title = `${product.name} — KARAT HAUS`;
  container.innerHTML = `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <a href="shop.html?category=${encodeURIComponent(product.category)}" class="text-xs uppercase tracking-[0.16em] text-neutral-500 hover:text-champagne">← ${product.category}</a>
      <div class="grid md:grid-cols-2 gap-8 lg:gap-14 mt-6 items-start">
        <div class="relative aspect-square rounded-3xl overflow-hidden bg-offwhite img-fallback">
          <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" data-image-fallback="fade" />
          <span class="absolute top-4 left-4 px-3 py-1 rounded-full bg-obsidian/90 text-champagne text-[10px] uppercase tracking-[0.16em]">${product.badge}</span>
        </div>
        <div class="py-2">
          <p class="text-[10px] uppercase tracking-[0.2em] text-neutral-400">SKU: ${product.sku}</p>
          <h1 class="font-display text-2xl sm:text-4xl tracking-[0.04em] mt-2 leading-snug">${product.name}</h1>
          <p class="text-2xl font-semibold mt-4" id="detail-price"></p>
          <p class="text-sm text-neutral-600 leading-relaxed mt-5">${product.description}</p>
          <dl class="py-4 mt-5 border-y border-hairline">
            <div><dt class="text-[9px] uppercase tracking-[0.16em] text-neutral-400">Material shown</dt><dd class="text-xs font-semibold mt-1">${product.material}</dd></div>
          </dl>
          <div class="mt-5 ${metalOptions.length === 1 ? 'hidden' : ''}">
            <p class="text-[11px] uppercase tracking-[0.16em] text-neutral-500 mb-2">Metal: <span id="detail-metal-label" class="text-obsidian font-semibold"></span></p>
            <div id="detail-metals" class="flex flex-wrap gap-2"></div>
          </div>
          <div class="mt-5 ${product.sizes.length === 1 ? 'hidden' : ''}">
            <p class="text-[11px] uppercase tracking-[0.16em] text-neutral-500 mb-2">Select ${product.sizeType}</p>
            <div id="detail-sizes" class="flex flex-wrap gap-2"></div>
          </div>
          <div class="mt-7 flex items-center gap-3">
            <div class="flex items-center border border-hairline rounded-full px-2 py-1.5">
              <button type="button" data-action="quantity" data-delta="-1" aria-label="Decrease quantity" class="w-8 h-8 rounded-full hover:bg-offwhite">−</button>
              <span id="detail-quantity" class="w-8 text-center text-sm font-semibold">1</span>
              <button type="button" data-action="quantity" data-delta="1" aria-label="Increase quantity" class="w-8 h-8 rounded-full hover:bg-offwhite">+</button>
            </div>
            <button type="button" data-action="add" class="flex-1 py-3.5 bg-obsidian text-white text-xs font-semibold uppercase tracking-[0.2em] rounded-full hover:bg-champagne hover:text-obsidian">Add to Bag</button>
          </div>
          <p class="text-xs text-neutral-500 mt-4">Product subtotal is charged in USD through Paystack. Delivery is quoted separately after checkout.</p>
        </div>
      </div>
    </section>
  `;

  const renderOptions = () => {
    document.getElementById('detail-metal-label').textContent = metal.name;
    document.getElementById('detail-price').textContent = window.KaratStore.formatPrice(product.price + metal.delta);
    document.getElementById('detail-metals').innerHTML = metalOptions.map((option, index) => `
      <button type="button" data-action="metal" data-index="${index}" class="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border ${metal.name === option.name ? 'border-obsidian bg-obsidian text-white' : 'border-hairline hover:border-obsidian'}">
        <span class="w-3 h-3 rounded-full border border-neutral-300 ${option.swatch}"></span>${option.name.replace('14K ', '')}
      </button>
    `).join('');
    document.getElementById('detail-sizes').innerHTML = product.sizes.map((option) => `
      <button type="button" data-action="size" data-size='${option}' class="px-4 py-1.5 rounded-full text-xs font-medium border ${size === option ? 'border-obsidian bg-obsidian text-white' : 'border-hairline hover:border-obsidian'}">${option}</button>
    `).join('');
  };

  renderOptions();

  container.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest('[data-action]');
    if (!control) return;

    if (control.dataset.action === 'metal') {
      metal = metalOptions[Number(control.dataset.index)];
      renderOptions();
    } else if (control.dataset.action === 'size') {
      size = control.dataset.size;
      renderOptions();
    } else if (control.dataset.action === 'quantity') {
      quantity = Math.max(1, quantity + Number(control.dataset.delta));
      document.getElementById('detail-quantity').textContent = quantity;
    } else if (control.dataset.action === 'add') {
      const cart = window.KaratStore.addItem(window.KaratStore.getCart(), product, metal.name, size, product.price + metal.delta, quantity);
      window.KaratStore.saveCart(cart);
      window.KaratSite.showToast(`Added "${product.name}" to your bag.`);
    }
  });

  document.addEventListener('error', (event) => {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.dataset.imageFallback === 'fade') image.style.opacity = '0';
  }, true);
})();
