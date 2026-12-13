const priceFormat = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' });

export function formatPrice(value) {
  return priceFormat.format(value);
}

// „1 499,99” albo „1499.99” → 1499.99; niepoprawny tekst → NaN
export function parsePrice(text) {
  const normalized = String(text).replace(/\s/g, '').replace(',', '.');
  return normalized === '' ? NaN : Number(normalized);
}
