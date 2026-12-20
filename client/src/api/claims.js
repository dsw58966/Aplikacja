import { todayISO } from '../utils/date';

// Zgłoszone reklamacje trzymamy osobno od zakupów: { [purchaseId]: 'RRRR-MM-DD' (data zgłoszenia) }.
// Osobny klucz, bo formularz edycji zapisuje zakup od nowa i zgubiłby dodatkowe pole.
const KEY = 'homevault-claims';

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
};

export const getClaims = async () => load();

// Zaznacza (claimed = true) albo cofa zgłoszenie reklamacji i zwraca wszystkie zgłoszenia
export async function setClaim(purchaseId, claimed) {
  const claims = load();
  if (claimed) claims[purchaseId] = todayISO();
  else delete claims[purchaseId];
  localStorage.setItem(KEY, JSON.stringify(claims));
  return claims;
}
