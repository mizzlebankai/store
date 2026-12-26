// ---------------------------------------------------------
    // PRODUCT CATALOG DATA (12 Curated Luxury Pieces)
    // ---------------------------------------------------------
    const PRODUCTS = window.KARAT_PRODUCTS;
    const METALS = window.KARAT_METALS;

    const CATEGORIES = ['All', 'Necklaces', 'Watches', 'Rings', 'Bracelets', 'Earrings'];
    const queryParams = new URLSearchParams(window.location.search);
    const requestedCategory = queryParams.get('category');

    // ---------------------------------------------------------
    // STATE
    // ---------------------------------------------------------
    let state = {
      activeCategory: CATEGORIES.includes(requestedCategory) ? requestedCategory : 'All',
      sortBy: 'featured',
      searchQuery: queryParams.get('q') || '',
      onlyWishlist: queryParams.get('wishlist') === '1',
      wishlist: JSON.parse(localStorage.getItem('kh_wishlist') || '[]'),
      cart: JSON.parse(localStorage.getItem('kh_cart') || '[]'),
      qvProduct: null,
      qvMetal: METALS[0],
      qvSize: '',
      qvQty: 1,
    };

    const fmt = (amount) => `USD ${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    // ---------------------------------------------------------
    // RENDER CATEGORY FILTER PILLS
    // ---------------------------------------------------------
    function renderCategoryPills() {
      const container = document.getElementById('category-filters');
      container.innerHTML = CATEGORIES.map((cat) => {
        const active = !state.onlyWishlist && state.activeCategory === cat;
        return `
          <button
            data-action="category-set" data-category="${cat}"
            class="px-5 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium whitespace-nowrap transition-colors border ${
              active
                ? 'bg-obsidian text-white border-obsidian'
                : 'bg-white text-obsidian border-hairline hover:border-obsidian'
            }"
          >${cat}</button>
        `;
      }).join('');
    }

    // ---------------------------------------------------------
    // RENDER PRODUCT GRID
    // ---------------------------------------------------------
    function renderProducts() {
      const grid = document.getElementById('product-grid');
      const empty = document.getElementById('empty-catalog-state');
      const countEl = document.getElementById('catalog-count');
      const banner = document.getElementById('active-filter-banner');
      const bannerText = document.getElementById('active-filter-text');

      let items = [...PRODUCTS];

      if (state.onlyWishlist) {
        items = items.filter((p) => state.wishlist.includes(p.id));
        banner.classList.remove('hidden');
        bannerText.textContent = `Showing Saved Wishlist Pieces (${items.length})`;
      } else if (state.searchQuery.trim() !== '') {
        const q = state.searchQuery.toLowerCase();
        items = items.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        );
        banner.classList.remove('hidden');
        bannerText.textContent = `Search results for "${state.searchQuery}" (${items.length})`;
      } else {
        banner.classList.add('hidden');
        if (state.activeCategory !== 'All') {
          items = items.filter((p) => p.category === state.activeCategory);
        }
      }

      if (state.sortBy === 'price-asc') items.sort((a, b) => a.price - b.price);
      if (state.sortBy === 'price-desc') items.sort((a, b) => b.price - a.price);

      countEl.textContent = `Showing ${items.length} ${items.length === 1 ? 'Piece' : 'Pieces'}`;

      if (items.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }

      empty.classList.add('hidden');
      grid.innerHTML = items
        .map((p) => {
          const wishActive = state.wishlist.includes(p.id);
          return `
            <article class="product-card group bg-white rounded-2xl border border-hairline overflow-hidden flex flex-col hover:shadow-xl transition-shadow duration-300">
              <!-- Image Container -->
              <div class="relative aspect-[4/5] bg-neutral-100 overflow-hidden img-fallback">
                <img
                  src="${p.image}"
                  alt="${p.name}"
                  class="w-full h-full object-cover cursor-pointer"
                  data-action="quick-view-open" data-product-id="${p.id}" data-image-fallback="fade"
                />

                <!-- Badge -->
                <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-obsidian/90 text-champagne text-[9px] font-semibold uppercase tracking-[0.16em]">
                  ${p.badge}
                </span>

                <!-- Wishlist Toggle -->
                <button
                  data-action="wishlist-toggle" data-product-id="${p.id}"
                  aria-label="Toggle wishlist"
                  class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 border border-hairline flex items-center justify-center transition-colors hover:border-champagne"
                >
                  <svg class="w-4 h-4 ${wishActive ? 'text-champagne fill-champagne' : 'text-obsidian'}" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"/>
                  </svg>
                </button>

                <!-- Hover Quick View Button -->
                <button
                  data-action="quick-view-open" data-product-id="${p.id}"
                  class="quick-view-btn absolute bottom-3 left-3 right-3 py-2.5 bg-white/95 backdrop-blur-sm text-obsidian text-[10px] font-semibold uppercase tracking-[0.2em] rounded-full hover:bg-obsidian hover:text-white transition-colors"
                >
                  Quick View
                </button>
              </div>

              <!-- Info -->
              <div class="p-4 flex flex-col flex-1 justify-between">
                <div>
                  <div class="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-neutral-400">
                    <span>${p.category}</span>
                    <span class="max-w-[58%] truncate text-right">${p.material}</span>
                  </div>
                  <h3 class="mt-1.5 leading-snug">
                    <a href="product.html?id=${p.id}" class="font-medium text-sm text-obsidian hover:text-champagne transition-colors">${p.name}</a>
                  </h3>
                </div>

                <div class="mt-4 pt-3 border-t border-hairline/70 flex items-center justify-between">
                  <div>
                    <p class="text-sm font-semibold text-obsidian">${fmt(p.price)}</p>
                    <!-- Metal Swatch Dots -->
                    <div class="flex items-center gap-1.5 mt-1.5">
                      ${(p.metalOptions || METALS).map((option) => `
                        <span class="w-2.5 h-2.5 rounded-full border border-neutral-300 ${option.swatch}" title="${option.name}"></span>
                      `).join('')}
                    </div>
                  </div>
                  <button
                    data-action="cart-quick-add" data-product-id="${p.id}"
                    class="px-3.5 py-2 rounded-full bg-obsidian text-white text-[10px] font-semibold uppercase tracking-[0.14em] hover:bg-champagne hover:text-obsidian transition-colors"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join('');
    }

    // ---------------------------------------------------------
    // FILTER & NAVIGATION HELPERS
    // ---------------------------------------------------------
    function setCategory(cat) {
      state.onlyWishlist = false;
      state.activeCategory = cat;
      renderCategoryPills();
      renderProducts();
    }

    function filterAndScroll(cat) {
      setCategory(cat);
      document.getElementById('catalog-section').scrollIntoView({ behavior: 'smooth' });
    }

    function resetAndScrollTop(e) {
      e.preventDefault();
      clearSpecialFilters();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function clearSpecialFilters() {
      state.onlyWishlist = false;
      state.searchQuery = '';
      state.activeCategory = 'All';
      document.getElementById('live-search-input').value = '';
      document.getElementById('search-clear-btn').classList.add('hidden');
      renderCategoryPills();
      renderProducts();
    }

    function openWishlistView() {
      state.onlyWishlist = true;
      renderCategoryPills();
      renderProducts();
      document.getElementById('catalog-section').scrollIntoView({ behavior: 'smooth' });
    }

    function toggleWishlist(productId) {
      const idx = state.wishlist.indexOf(productId);
      if (idx > -1) {
        state.wishlist.splice(idx, 1);
        showToast('Removed from your wishlist.');
      } else {
        state.wishlist.push(productId);
        showToast('Saved to your wishlist.');
      }
      localStorage.setItem('kh_wishlist', JSON.stringify(state.wishlist));
      updateWishlistBadge();
      renderProducts();
    }

    function updateWishlistBadge() {
      const el = document.getElementById('wishlist-count');
      if (state.wishlist.length > 0) {
        el.textContent = state.wishlist.length;
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }

    // ---------------------------------------------------------
    // QUICK-VIEW MODAL LOGIC
    // ---------------------------------------------------------
    function openQuickView(productId) {
      const p = PRODUCTS.find((item) => item.id === productId);
      if (!p) return;

      state.qvProduct = p;
      state.qvMetal = (p.metalOptions || METALS)[0];
      state.qvSize = p.sizes[0];
      state.qvQty = 1;

      document.getElementById('qv-image').style.opacity = '1';
      document.getElementById('qv-image').src = p.image;
      document.getElementById('qv-image').alt = p.name;
      document.getElementById('qv-badge').textContent = p.badge;
      document.getElementById('qv-sku').textContent = `SKU: ${p.sku}`;
      document.getElementById('qv-title').textContent = p.name;
      document.getElementById('qv-desc').textContent = p.description;
      document.getElementById('qv-material').textContent = p.material;
      document.getElementById('qv-size-heading').textContent = `Select ${p.sizeType}`;
      document.getElementById('qv-qty').textContent = '1';

      renderQvOptions();
      updateQvPrice();

      const modal = document.getElementById('quick-view-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.style.overflow = 'hidden';
    }

    function renderQvOptions() {
      const p = state.qvProduct;
      document.getElementById('qv-metal-label').textContent = state.qvMetal.name;

      const metalOptions = p.metalOptions || METALS;
      document.getElementById('qv-metal-selector').classList.toggle('hidden', metalOptions.length === 1);
      document.getElementById('qv-size-selector').classList.toggle('hidden', p.sizes.length === 1);
      document.getElementById('qv-metal-options').innerHTML = metalOptions.map((m, idx) => {
        const active = m.name === state.qvMetal.name;
        return `
          <button
            data-action="quick-view-metal" data-metal-index="${idx}"
            class="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border transition-colors ${
              active ? 'border-obsidian bg-obsidian text-white' : 'border-hairline hover:border-obsidian'
            }"
          >
            <span class="w-3 h-3 rounded-full border border-neutral-300 ${m.swatch}"></span>
            ${m.name.replace('14K ', '')}
          </button>
        `;
      }).join('');

      document.getElementById('qv-size-options').innerHTML = p.sizes
        .map((s) => {
          const active = s === state.qvSize;
          return `
            <button
              data-action="quick-view-size" data-size='${s}'
              class="px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                active ? 'border-obsidian bg-obsidian text-white' : 'border-hairline hover:border-obsidian'
              }"
            >${s}</button>
          `;
        })
        .join('');
    }

    function selectQvMetal(idx) {
      state.qvMetal = (state.qvProduct.metalOptions || METALS)[idx];
      renderQvOptions();
      updateQvPrice();
    }

    function selectQvSize(size) {
      state.qvSize = size;
      renderQvOptions();
    }

    function changeQvQty(delta) {
      state.qvQty = Math.max(1, state.qvQty + delta);
      document.getElementById('qv-qty').textContent = state.qvQty;
    }

    function updateQvPrice() {
      const unitPrice = state.qvProduct.price + state.qvMetal.delta;
      document.getElementById('qv-price').textContent = fmt(unitPrice);
    }

    function addFromQuickView() {
      const p = state.qvProduct;
      const unitPrice = p.price + state.qvMetal.delta;
      addItemToCart(p, state.qvMetal.name, state.qvSize, unitPrice, state.qvQty);
      closeQuickView();
      openCartDrawer();
    }

    function closeQuickView() {
      const modal = document.getElementById('quick-view-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.style.overflow = '';
    }

    // ---------------------------------------------------------
    // SHOPPING BAG (CART) LOGIC
    // ---------------------------------------------------------
    function quickAddToCart(productId) {
      const p = PRODUCTS.find((item) => item.id === productId);
      if (!p) return;
      const metal = (p.metalOptions || METALS)[0];
      addItemToCart(p, metal.name, p.sizes[0], p.price + metal.delta, 1);
      openCartDrawer();
    }

    function addItemToCart(product, metal, size, unitPrice, qty) {
      const key = `${product.id}__${metal}__${size}`;
      const existing = state.cart.find((item) => item.key === key);
      if (existing) {
        existing.qty += qty;
      } else {
        state.cart.push({
          key,
          id: product.id,
          name: product.name,
          image: product.image,
          metal,
          size,
          unitPrice,
          qty,
        });
      }
      saveAndRenderCart();
      showToast(`Added "${product.name}" to your bag.`);
    }

    function updateCartQty(key, delta) {
      const item = state.cart.find((i) => i.key === key);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        state.cart = state.cart.filter((i) => i.key !== key);
      }
      saveAndRenderCart();
    }

    function removeFromCart(key) {
      state.cart = state.cart.filter((i) => i.key !== key);
      saveAndRenderCart();
    }

    function saveAndRenderCart() {
      localStorage.setItem('kh_cart', JSON.stringify(state.cart));
      const totalCount = state.cart.reduce((sum, i) => sum + i.qty, 0);
      document.getElementById('cart-count').textContent = totalCount;
      document.getElementById('cart-drawer-subtitle').textContent = `${totalCount} ${totalCount === 1 ? 'item' : 'items'} selected`;

      const container = document.getElementById('cart-items-container');
      const checkoutBtn = document.getElementById('checkout-btn');

      if (state.cart.length === 0) {
        container.innerHTML = `
          <div class="h-full flex flex-col items-center justify-center text-center py-12">
            <div class="w-14 h-14 rounded-full bg-offwhite flex items-center justify-center text-neutral-400 mb-3">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.4" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"/>
              </svg>
            </div>
            <p class="font-display text-base uppercase tracking-[0.1em]">Your bag is empty</p>
            <p class="text-xs text-neutral-500 mt-1">Explore the vault to add solid gold &amp; diamond pieces.</p>
          </div>
        `;
        checkoutBtn.disabled = true;
      } else {
        checkoutBtn.disabled = false;
        container.innerHTML = state.cart
          .map(
            (item) => `
              <div class="flex gap-3.5 pb-4 border-b border-hairline">
                <div class="w-20 h-24 rounded-xl overflow-hidden bg-offwhite shrink-0 img-fallback">
                  <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover" data-image-fallback="fade" />
                </div>
                <div class="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div class="flex items-start justify-between gap-2">
                      <h4 class="text-xs font-semibold text-obsidian leading-snug line-clamp-2">${item.name}</h4>
                      <button data-action="cart-remove" data-cart-key='${item.key}' class="text-neutral-400 hover:text-red-600 text-xs shrink-0" aria-label="Remove item">✕</button>
                    </div>
                    <p class="text-[11px] text-neutral-500 mt-0.5">${item.metal} &bull; ${item.size}</p>
                  </div>

                  <div class="flex items-center justify-between mt-2">
                    <div class="flex items-center border border-hairline rounded-full">
                      <button data-action="cart-quantity" data-cart-key='${item.key}' data-delta="-1" class="w-6 h-6 text-xs hover:bg-offwhite rounded-full">-</button>
                      <span class="w-6 text-center text-xs font-medium">${item.qty}</span>
                      <button data-action="cart-quantity" data-cart-key='${item.key}' data-delta="1" class="w-6 h-6 text-xs hover:bg-offwhite rounded-full">+</button>
                    </div>
                    <span class="text-xs font-semibold text-obsidian">${fmt(item.unitPrice * item.qty)}</span>
                  </div>
                </div>
              </div>
            `
          )
          .join('');
      }

      const subtotal = state.cart.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);

      document.getElementById('cart-subtotal').textContent = fmt(subtotal);
      document.getElementById('cart-total').textContent = fmt(subtotal);
    }

    function openCartDrawer() {
      const overlay = document.getElementById('cart-overlay');
      const drawer = document.getElementById('cart-drawer');
      overlay.classList.remove('hidden');
      requestAnimationFrame(() => drawer.classList.remove('translate-x-full'));
      document.body.style.overflow = 'hidden';
    }

    function closeCartDrawer() {
      const overlay = document.getElementById('cart-overlay');
      const drawer = document.getElementById('cart-drawer');
      drawer.classList.add('translate-x-full');
      setTimeout(() => {
        overlay.classList.add('hidden');
        document.body.style.overflow = '';
      }, 300);
    }

    // ---------------------------------------------------------
    // CHECKOUT & CUSTOM MODALS
    // ---------------------------------------------------------
    function openCheckoutModal() {
      if (state.cart.length === 0) return;
      const subtotal = state.cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
      const totalCount = state.cart.reduce((s, i) => s + i.qty, 0);

      document.getElementById('checkout-summary-items').textContent = `${totalCount} ${totalCount === 1 ? 'piece' : 'pieces'}`;
      document.getElementById('checkout-summary-total').textContent = fmt(subtotal);

      closeCartDrawer();
      const modal = document.getElementById('checkout-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.style.overflow = 'hidden';
    }

    function closeCheckoutModal() {
      const modal = document.getElementById('checkout-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.style.overflow = '';
    }

    function openCustomModal() {
      document.getElementById('custom-form-view').classList.remove('hidden');
      const modal = document.getElementById('custom-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.style.overflow = 'hidden';
    }

    function closeCustomModal() {
      const modal = document.getElementById('custom-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.style.overflow = '';
    }

    // ---------------------------------------------------------
    // MOBILE MENU
    // ---------------------------------------------------------
    function openMobileMenu() {
      document.getElementById('mobile-menu-overlay').classList.remove('hidden');
      requestAnimationFrame(() => document.getElementById('mobile-menu-panel').classList.remove('-translate-x-full'));
    }

    function closeMobileMenu() {
      document.getElementById('mobile-menu-panel').classList.add('-translate-x-full');
      setTimeout(() => document.getElementById('mobile-menu-overlay').classList.add('hidden'), 300);
    }

    function mobileFilter(cat) {
      closeMobileMenu();
      filterAndScroll(cat);
    }

    // ---------------------------------------------------------
    // TOAST NOTIFICATION
    // ---------------------------------------------------------
    function showToast(message) {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      toast.className = 'bg-obsidian text-white text-xs px-5 py-3.5 rounded-full shadow-2xl border border-champagne/40 flex items-center gap-2.5 transition-all duration-300 translate-y-4 opacity-0';
      toast.innerHTML = `<span class="w-2 h-2 rounded-full bg-champagne"></span><span>${message}</span>`;
      container.appendChild(toast);

      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-4', 'opacity-0');
      });

      setTimeout(() => {
        toast.classList.add('translate-y-2', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
      }, 2800);
    }

    // ---------------------------------------------------------
    // EVENT LISTENERS & INIT
    // ---------------------------------------------------------
    document.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;

      const control = event.target.closest('[data-action]');
      if (!control) return;

      const { action } = control.dataset;
      switch (action) {
        case 'reset-top':
          resetAndScrollTop(event);
          break;
        case 'filter':
          filterAndScroll(control.dataset.category);
          break;
        case 'mobile-filter':
          mobileFilter(control.dataset.category);
          break;
        case 'category-set':
          setCategory(control.dataset.category);
          break;
        case 'wishlist-open':
          openWishlistView();
          break;
        case 'custom-open':
          if (control.hasAttribute('data-close-mobile')) closeMobileMenu();
          openCustomModal();
          break;
        case 'filters-clear':
          clearSpecialFilters();
          break;
        case 'toast':
          showToast(control.dataset.message);
          break;
        case 'quick-view-open':
          openQuickView(control.dataset.productId);
          break;
        case 'wishlist-toggle':
          toggleWishlist(control.dataset.productId);
          break;
        case 'cart-quick-add':
          quickAddToCart(control.dataset.productId);
          break;
        case 'quick-view-metal':
          selectQvMetal(Number(control.dataset.metalIndex));
          break;
        case 'quick-view-size':
          selectQvSize(control.dataset.size);
          break;
        case 'quick-view-quantity':
          changeQvQty(Number(control.dataset.delta));
          break;
        case 'quick-view-add':
          addFromQuickView();
          break;
        case 'quick-view-close':
          closeQuickView();
          break;
        case 'cart-remove':
          removeFromCart(control.dataset.cartKey);
          break;
        case 'cart-quantity':
          updateCartQty(control.dataset.cartKey, Number(control.dataset.delta));
          break;
        case 'checkout-open':
          openCheckoutModal();
          break;
        case 'checkout-close':
          closeCheckoutModal();
          break;
        case 'custom-close':
          closeCustomModal();
          break;
      }
    });

    document.addEventListener('error', (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement)) return;

      if (image.dataset.imageFallback === 'hide') {
        image.style.display = 'none';
      } else {
        image.style.opacity = '0';
      }
    }, true);

    document.addEventListener('DOMContentLoaded', () => {
      renderCategoryPills();
      renderProducts();
      saveAndRenderCart();
      updateWishlistBadge();

      // Sort Dropdown
      document.getElementById('sort-select').addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        renderProducts();
      });

      // Search Toggle & Live Filtering
      const searchInput = document.getElementById('live-search-input');
      const searchClear = document.getElementById('search-clear-btn');

      searchInput.value = state.searchQuery;
      searchClear.classList.toggle('hidden', !state.searchQuery);
      searchInput.addEventListener('input', (e) => {
        state.onlyWishlist = false;
        state.searchQuery = e.target.value;
        searchClear.classList.toggle('hidden', !e.target.value);
        renderProducts();
      });
      searchClear.addEventListener('click', () => {
        searchInput.value = '';
        state.searchQuery = '';
        searchClear.classList.add('hidden');
        renderProducts();
      });

      // Cart listeners
      document.getElementById('cart-close-btn').addEventListener('click', closeCartDrawer);
      document.getElementById('cart-overlay').addEventListener('click', (e) => {
        if (e.target.id === 'cart-overlay') closeCartDrawer();
      });

      // Modal backdrop clicks
      document.getElementById('quick-view-modal').addEventListener('click', (e) => {
        if (e.target.id === 'quick-view-modal') closeQuickView();
      });
      document.getElementById('checkout-modal').addEventListener('click', (e) => {
        if (e.target.id === 'checkout-modal') closeCheckoutModal();
      });
      document.getElementById('custom-modal').addEventListener('click', (e) => {
        if (e.target.id === 'custom-modal') closeCustomModal();
      });

      document.getElementById('checkout-form').addEventListener('submit', (e) => {
        e.preventDefault();
        window.KaratCheckout.submit(e.currentTarget, state.cart);
      });

      // Custom quote submit
      document.getElementById('custom-quote-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fields = new FormData(e.currentTarget);
        const message = [
          'Hello KARAT HAUS, I have a bespoke jewelry inquiry.',
          `Name: ${fields.get('name')}`,
          `Email: ${fields.get('email')}`,
          `Piece type: ${fields.get('pieceType')}`,
          `Preferred metal: ${fields.get('metal')}`,
          `Budget: ${fields.get('budget')}`,
          `Design brief: ${fields.get('description')}`,
        ].join('\n');
        window.KaratSite.openWhatsApp(message);
      });

      // Keyboard ESC closes all overlays
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeQuickView();
          closeCartDrawer();
          closeCheckoutModal();
          closeCustomModal();
          closeMobileMenu();
        }
      });
    });
