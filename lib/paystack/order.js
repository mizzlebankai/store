const { products, metals, config } = require('../../assets/js/products.js');

class OrderValidationError extends Error {}

const requiredText = (value, label, maximumLength) => {
  if (typeof value !== 'string') throw new OrderValidationError(`Enter your ${label}.`);
  const text = value.trim();
  if (!text || text.length > maximumLength) throw new OrderValidationError(`Enter a valid ${label}.`);
  return text;
};

const optionalText = (value, label, maximumLength) => {
  if (value === undefined || value === null || value === '') return '';
  return requiredText(value, label, maximumLength);
};

function buildOrder(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new OrderValidationError('Checkout details are missing.');
  }

  const rawCustomer = input.customer;
  if (!rawCustomer || typeof rawCustomer !== 'object' || Array.isArray(rawCustomer)) {
    throw new OrderValidationError('Enter your contact and delivery details.');
  }

  const email = requiredText(rawCustomer.email, 'email address', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new OrderValidationError('Enter a valid email address.');
  }

  const phone = requiredText(rawCustomer.phone, 'phone number', 30);
  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    throw new OrderValidationError('Enter a valid phone number with its country code.');
  }

  const rawAddress = rawCustomer.shippingAddress;
  if (!rawAddress || typeof rawAddress !== 'object' || Array.isArray(rawAddress)) {
    throw new OrderValidationError('Enter your delivery address.');
  }

  const countryCode = requiredText(rawAddress.country, 'shipping country', 2).toUpperCase();
  const country = config.shippingCountries.find((entry) => entry.code === countryCode);
  if (!country) throw new OrderValidationError('Shipping is not available to that country.');

  const customer = {
    name: requiredText(rawCustomer.name, 'full name', 100),
    email,
    phone,
    shippingAddress: {
      line1: requiredText(rawAddress.line1, 'street address', 200),
      line2: optionalText(rawAddress.line2, 'address line', 100),
      city: requiredText(rawAddress.city, 'city', 100),
      region: requiredText(rawAddress.region, 'state or region', 100),
      postalCode: ['AE', 'GH'].includes(country.code)
        ? optionalText(rawAddress.postalCode, 'postal code', 30)
        : requiredText(rawAddress.postalCode, 'postal code', 30),
      country: country.code,
      countryName: country.name,
    },
  };

  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) {
    throw new OrderValidationError('Your bag is empty or contains too many different pieces.');
  }

  let amountMinorUnits = 0;
  const items = input.items.map((rawItem) => {
    if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
      throw new OrderValidationError('One of the selected pieces is invalid.');
    }

    const product = products.find((entry) => entry.id === rawItem.productId);
    if (!product) throw new OrderValidationError('One of the selected pieces is no longer available.');

    const metal = (product.metalOptions || metals).find((entry) => entry.name === rawItem.metal);
    if (!metal) throw new OrderValidationError(`Choose a valid metal for ${product.name}.`);

    if (typeof rawItem.size !== 'string' || !product.sizes.includes(rawItem.size)) {
      throw new OrderValidationError(`Choose a valid size for ${product.name}.`);
    }

    const quantity = Number(rawItem.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new OrderValidationError('Each quantity must be between 1 and 99.');
    }

    const unitPriceUsd = product.price + metal.delta;
    const unitPriceMinorUnits = Math.round(unitPriceUsd * 100);
    const lineTotalMinorUnits = unitPriceMinorUnits * quantity;
    if (!Number.isSafeInteger(lineTotalMinorUnits)) {
      throw new OrderValidationError('The order total is too large to process.');
    }

    amountMinorUnits += lineTotalMinorUnits;
    return {
      productId: product.id,
      sku: product.sku,
      name: product.name,
      metal: metal.name,
      size: rawItem.size,
      quantity,
      unitPriceMinorUnits,
      lineTotalMinorUnits,
    };
  });

  if (!Number.isSafeInteger(amountMinorUnits) || amountMinorUnits <= 0) {
    throw new OrderValidationError('The order total is invalid.');
  }

  return {
    customer,
    items,
    amountMinorUnits,
    currency: config.paymentCurrency,
  };
}

module.exports = { buildOrder, OrderValidationError };
