import { purchases as seed } from '../data/mock';

// Zakupy trzymamy w localStorage przeglądarki. Funkcje są async, żeby kiedyś można było
// podmienić ich środek na zapytania do serwera bez zmieniania stron.
const KEY = 'homevault-purchases';

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? seed;
  } catch {
    return seed;
  }
};
const save = (list) => localStorage.setItem(KEY, JSON.stringify(list));

export const getPurchases = async () => load();
export const getPurchase = async (id) => load().find((p) => p.id === id) ?? null;

// Zapisuje nowy (bez id) albo zmieniony zakup i zwraca go
export async function savePurchase(purchase) {
  const list = load();
  if (purchase.id) {
    save(list.map((p) => (p.id === purchase.id ? purchase : p)));
    return purchase;
  }
  const created = { ...purchase, id: crypto.randomUUID() };
  save([...list, created]);
  return created;
}

export async function deletePurchase(id) {
  save(load().filter((p) => p.id !== id));
}
