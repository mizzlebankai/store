(() => {
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  const whatsappNumber = '233533017024';
  const whatsappUrl = (message = '') => {
    const query = message ? `?text=${encodeURIComponent(message)}` : '';
    return `https://wa.me/${whatsappNumber}${query}`;
  };

  if (!header || !footer) return;

  header.innerHTML = `
    <div class="bg-obsidian text-white text-[10px] sm:text-[11px] tracking-[0.18em] uppercase py-2.5 px-4 text-center font-medium">
      <span>Fine Jewelry, Considered</span>
      <span class="mx-2 text-champagne">&bull;</span>
      <span>Explore the Collection or Start a Bespoke Inquiry</span>
    </div>
    <header id="main-header" class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-hairline transition-shadow duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 sm:h-20">
          <div class="flex items-center gap-3 sm:gap-4">
            <button id="mobile-menu-open" aria-label="Open menu" class="lg:hidden p-2 -ml-2 text-obsidian hover:text-champagne transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5"/>
              </svg>
            </button>
            <a href="index.html" class="flex items-center gap-2.5 group">
              <span class="brand-monogram w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-obsidian text-champagne border border-champagne/50 flex items-center justify-center font-display text-xs sm:text-sm font-semibold tracking-wider group-hover:bg-champagne group-hover:text-obsidian transition-colors">KH</span>
              <span class="flex flex-col leading-none">
                <span class="font-display text-base sm:text-xl font-semibold tracking-[0.22em] text-obsidian">KARAT HAUS</span>
                <span class="text-[8px] sm:text-[9px] tracking-[0.3em] uppercase text-neutral-500 mt-0.5">Fine Jewelry &bull; Vault</span>
              </span>
            </a>
          </div>
          <nav class="hidden lg:flex items-center gap-7 text-xs tracking-[0.16em] uppercase font-medium" aria-label="Main navigation">
            <a href="index.html" class="hover:text-champagne transition-colors py-2">Home</a>
            <a href="shop.html" class="hover:text-champagne transition-colors py-2">Shop</a>
            <a href="bespoke.html" class="hover:text-champagne transition-colors py-2">Bespoke</a>
            <a href="about.html" class="hover:text-champagne transition-colors py-2">Our Story</a>
            <a href="faq.html" class="hover:text-champagne transition-colors py-2">FAQ</a>
            <a href="contact.html" class="hover:text-champagne transition-colors py-2">Contact</a>
          </nav>
          <div class="flex items-center gap-2 sm:gap-4">
            <button id="search-toggle-btn" aria-label="Search catalog" class="p-2 text-obsidian hover:text-champagne transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z"/>
              </svg>
            </button>
            <a id="wishlist-btn" href="shop.html?wishlist=1" aria-label="Wishlist" class="relative p-2 text-obsidian hover:text-champagne transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"/>
              </svg>
              <span id="wishlist-count" class="hidden absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-champagne text-obsidian text-[10px] font-bold flex items-center justify-center">0</span>
            </a>
            <a id="cart-open-btn" href="cart.html" aria-label="Open shopping bag" class="relative flex items-center gap-1.5 p-2 text-obsidian hover:text-champagne transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"/>
              </svg>
              <span id="cart-count" class="min-w-[18px] h-[18px] px-1 rounded-full bg-obsidian text-white text-[10px] font-semibold flex items-center justify-center">0</span>
            </a>
          </div>
        </div>
      </div>
      <div id="search-bar" class="hidden border-t border-hairline bg-offwhite">
        <form action="shop.html" method="get" class="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <svg class="w-4 h-4 text-neutral-400 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z"/>
          </svg>
          <input id="live-search-input" name="q" type="search" placeholder="Search the collection..." class="w-full bg-transparent text-sm text-obsidian placeholder-neutral-400 focus:outline-none" />
          <button id="search-clear-btn" type="button" class="text-[11px] uppercase tracking-wider text-neutral-500 hover:text-obsidian hidden">Clear</button>
          <button id="search-close-btn" type="button" class="p-1 text-neutral-500 hover:text-obsidian" aria-label="Close search">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/>
            </svg>
          </button>
        </form>
      </div>
    </header>
    <div id="mobile-menu-overlay" class="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs hidden">
      <div id="mobile-menu-panel" class="drawer-panel -translate-x-full w-72 max-w-[85vw] h-full bg-white flex flex-col justify-between p-6 shadow-2xl">
        <div>
          <div class="flex items-center justify-between pb-6 border-b border-hairline">
            <span class="font-display text-lg tracking-[0.2em] font-semibold">KARAT HAUS</span>
            <button id="mobile-menu-close" aria-label="Close menu" class="p-1 text-obsidian hover:text-champagne">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <nav class="mt-6 flex flex-col gap-1 text-sm uppercase tracking-[0.16em]" aria-label="Mobile navigation">
            <a href="index.html" class="py-3 border-b border-hairline/60 hover:text-champagne">Home</a>
            <a href="shop.html" class="py-3 border-b border-hairline/60 hover:text-champagne">Shop All Pieces</a>
            <a href="bespoke.html" class="py-3 border-b border-hairline/60 hover:text-champagne">Bespoke</a>
            <a href="about.html" class="py-3 border-b border-hairline/60 hover:text-champagne">Our Story</a>
            <a href="faq.html" class="py-3 border-b border-hairline/60 hover:text-champagne">FAQ</a>
            <a href="contact.html" class="py-3 hover:text-champagne">Contact</a>
          </nav>
        </div>
        <div class="pt-6 border-t border-hairline text-xs text-neutral-500 space-y-2">
          <p class="uppercase tracking-[0.15em] text-obsidian font-medium">Speak with KARAT HAUS</p>
          <a href="${whatsappUrl('Hello KARAT HAUS')}" target="_blank" rel="noopener noreferrer" class="hover:text-obsidian">WhatsApp +233 53 301 7024</a>
        </div>
      </div>
    </div>
  `;

  footer.innerHTML = `
    <footer class="bg-obsidian text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          <div class="lg:col-span-5">
            <a href="index.html" class="flex items-center gap-2.5 mb-5">
              <span class="w-9 h-9 rounded-full border border-champagne/60 text-champagne flex items-center justify-center font-display text-sm font-semibold">KH</span>
              <span class="font-display text-xl tracking-[0.22em]">KARAT HAUS</span>
            </a>
            <p class="text-sm text-neutral-400 font-light leading-relaxed max-w-sm">Founded in Accra in 2020 by third-generation jeweler Kwame Asante, KARAT HAUS brings fine jewelry, diamond sourcing, and authenticated pre-owned watches together.</p>
            <a href="${whatsappUrl('Hello KARAT HAUS, I have a question about the collection.')}" target="_blank" rel="noopener noreferrer" class="inline-flex mt-6 px-6 py-3 bg-champagne text-obsidian text-xs font-semibold uppercase tracking-[0.18em] rounded-full hover:bg-white transition-colors">Message us on WhatsApp</a>
          </div>
          <div class="lg:col-span-2">
            <h2 class="text-xs font-semibold uppercase tracking-[0.2em] text-champagne mb-4">Collections</h2>
            <ul class="space-y-2.5 text-sm text-neutral-400">
              <li><a href="shop.html?category=Necklaces" class="hover:text-white transition-colors">Necklaces</a></li>
              <li><a href="shop.html?category=Watches" class="hover:text-white transition-colors">Luxury Watches</a></li>
              <li><a href="shop.html?category=Rings" class="hover:text-white transition-colors">Rings</a></li>
              <li><a href="shop.html?category=Bracelets" class="hover:text-white transition-colors">Bracelets</a></li>
              <li><a href="shop.html?category=Earrings" class="hover:text-white transition-colors">Earrings</a></li>
            </ul>
          </div>
          <div class="lg:col-span-2">
            <h2 class="text-xs font-semibold uppercase tracking-[0.2em] text-champagne mb-4">Client Care</h2>
            <ul class="space-y-2.5 text-sm text-neutral-400">
              <li><a href="bespoke.html" class="hover:text-white transition-colors">Custom Orders</a></li>
              <li><a href="faq.html#shipping" class="hover:text-white transition-colors">Shipping &amp; Returns</a></li>
              <li><a href="faq.html#sizing" class="hover:text-white transition-colors">Sizing Guide</a></li>
              <li><a href="faq.html#care" class="hover:text-white transition-colors">Care &amp; Warranty</a></li>
              <li><a href="policies.html" class="hover:text-white transition-colors">Store Policies</a></li>
              <li><a href="contact.html" class="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
          <div class="lg:col-span-3">
            <h2 class="text-xs font-semibold uppercase tracking-[0.2em] text-champagne mb-4">Contact</h2>
            <div class="space-y-3 text-sm text-neutral-400">
              <a href="tel:+233533017024" class="block hover:text-white">+233 53 301 7024</a>
              <a href="${whatsappUrl('Hello KARAT HAUS')}" target="_blank" rel="noopener noreferrer" class="block hover:text-white">Chat on WhatsApp</a>
              <p class="text-xs">For product, bespoke, and order questions.</p>
              <div class="pt-2 text-xs leading-relaxed">
                <p class="font-medium text-white">Accra Flagship Vault</p>
                <p>14 Boundary Rd, East Legon, Accra</p>
                <p>Mon–Sat, 10:00 AM–7:00 PM GMT</p>
              </div>
              <div class="text-xs leading-relaxed">
                <p class="font-medium text-white">Atlanta Design Studio</p>
                <p>3255 Peachtree Rd NE, Buckhead</p>
                <p>By private appointment</p>
              </div>
            </div>
          </div>
        </div>
        <div class="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500 uppercase tracking-[0.16em]">
          <p>&copy; <span id="footer-year"></span> KARAT HAUS.</p>
          <p>Fine jewelry &amp; bespoke design.</p>
        </div>
      </div>
    </footer>
  `;

  const currentPath = window.location.pathname.endsWith('/')
    ? `${window.location.pathname}index.html`
    : window.location.pathname;
  header.querySelectorAll('nav a').forEach((link) => {
    const isCurrentPage = new URL(link.getAttribute('href'), window.location.href).pathname === currentPath;
    link.classList.toggle('text-champagne', isCurrentPage);
    if (isCurrentPage) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  document.getElementById('footer-year').textContent = new Date().getFullYear();
  document.getElementById('toast-container').innerHTML = '';

  const readList = (key) => JSON.parse(localStorage.getItem(key) || '[]');
  const updateBadges = () => {
    const cartCount = readList('kh_cart').reduce((sum, item) => sum + item.qty, 0);
    const wishlist = readList('kh_wishlist');
    const cartBadge = document.getElementById('cart-count');
    const wishlistBadge = document.getElementById('wishlist-count');

    cartBadge.textContent = cartCount;
    wishlistBadge.textContent = wishlist.length;
    wishlistBadge.classList.toggle('hidden', wishlist.length === 0);
  };

  const showToast = (message) => {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'bg-obsidian text-white text-xs px-5 py-3.5 rounded-full shadow-2xl border border-champagne/40 flex items-center gap-2.5';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  window.KaratSite = {
    updateBadges,
    showToast,
    openWhatsApp: (message) => window.location.assign(whatsappUrl(message)),
  };
  updateBadges();

  document.addEventListener('error', (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    if (image.dataset.imageFallback === 'hide') image.style.display = 'none';
    else if (image.dataset.imageFallback === 'fade') image.style.opacity = '0';
  }, true);

  document.getElementById('mobile-menu-open').addEventListener('click', () => {
    document.getElementById('mobile-menu-overlay').classList.remove('hidden');
    requestAnimationFrame(() => document.getElementById('mobile-menu-panel').classList.remove('-translate-x-full'));
  });

  const closeMobileMenu = () => {
    document.getElementById('mobile-menu-panel').classList.add('-translate-x-full');
    setTimeout(() => document.getElementById('mobile-menu-overlay').classList.add('hidden'), 300);
  };

  document.getElementById('mobile-menu-close').addEventListener('click', closeMobileMenu);
  document.getElementById('mobile-menu-overlay').addEventListener('click', (event) => {
    if (event.target.id === 'mobile-menu-overlay') closeMobileMenu();
  });
  document.getElementById('search-toggle-btn').addEventListener('click', () => {
    const searchBar = document.getElementById('search-bar');
    searchBar.classList.toggle('hidden');
    if (!searchBar.classList.contains('hidden')) document.getElementById('live-search-input').focus();
  });
  document.getElementById('search-close-btn').addEventListener('click', () => {
    document.getElementById('search-bar').classList.add('hidden');
  });
  document.getElementById('search-clear-btn').addEventListener('click', () => {
    const input = document.getElementById('live-search-input');
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMobileMenu();
      document.getElementById('search-bar').classList.add('hidden');
    }
  });
})();
