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
const save = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch (err) {
    const noSpace = err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED';
    throw new Error(
      noSpace
        ? 'Nie zapisano zmian: brak miejsca w pamięci przeglądarki. Usuń niepotrzebne zakupy i spróbuj ponownie.'
        : 'Nie zapisano zmian: przeglądarka zablokowała zapis danych. Sprawdź jej ustawienia i spróbuj ponownie.',
      { cause: err },
    );
  }
};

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
