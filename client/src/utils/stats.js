import { warrantyStatus } from './warranty';

export function purchasesInYear(list, year) {
  return list.filter((p) => p.purchaseDate.startsWith(`${year}-`));
}

export function totalPrice(list) {
  return list.reduce((sum, p) => sum + p.price, 0);
}

// [{ category, total, count }] od największej sumy
export function byCategory(list) {
  const map = new Map();
  for (const p of list) {
    const row = map.get(p.category) ?? { category: p.category, total: 0, count: 0 };
    row.total += p.price;
    row.count += 1;
    map.set(p.category, row);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}

// Aktywne = jeszcze trwają (także te, które niedługo się kończą)
export function countActiveWarranties(list) {
  return list.filter((p) => ['active', 'soon'].includes(warrantyStatus(p.warrantyUntil))).length;
}

export function expiringSoon(list) {
  return list
    .filter((p) => warrantyStatus(p.warrantyUntil) === 'soon')
    .sort((a, b) => a.warrantyUntil.localeCompare(b.warrantyUntil));
}
