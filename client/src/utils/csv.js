import { todayISO } from './date';

const HEADERS = ['Nazwa', 'Kategoria', 'Adres', 'Data zakupu', 'Cena (zł)', 'Sklep', 'Gwarancja do'];

function escapeCell(value) {
  const text = String(value ?? '');
  return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function purchasesToCsv(purchases, addressName) {
  const rows = purchases.map((p) => [
    p.name,
    p.category,
    addressName(p.addressId),
    p.purchaseDate,
    p.price.toFixed(2).replace('.', ','),
    p.store,
    p.warrantyUntil,
  ]);
  return [HEADERS, ...rows].map((row) => row.map(escapeCell).join(';')).join('\r\n');
}

export function downloadCsv(csv) {
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `homevault-zakupy-${todayISO()}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
