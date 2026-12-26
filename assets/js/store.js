(() => {
  const getCart = () => JSON.parse(localStorage.getItem('kh_cart') || '[]');
  const saveCart = (cart) => {
    localStorage.setItem('kh_cart', JSON.stringify(cart));
    window.KaratSite.updateBadges();
  };

  const addItem = (cart, product, metal, size, unitPrice, quantity) => {
    const key = `${product.id}__${metal}__${size}`;
    const existing = cart.find((item) => item.key === key);

    if (existing) {
      existing.qty += quantity;
    } else {
      cart.push({
        key,
        id: product.id,
        name: product.name,
        image: product.image,
        metal,
        size,
        unitPrice,
        qty: quantity,
      });
    }

    return cart;
  };

  window.KaratStore = {
    getCart,
    saveCart,
    addItem,
    formatPrice: (amount) => `USD ${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`,
  };
})();
