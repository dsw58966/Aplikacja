// Daty trzymamy jako tekst „RRRR-MM-DD” i liczymy w lokalnej strefie czasowej,
// żeby „dzisiaj” zgadzało się z kalendarzem użytkownika.

export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO() {
  return toISODate(new Date());
}

export function addDays(iso, days) {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

// 31.01 + 1 miesiąc = 28/29.02 (a nie 3.03, jak w zwykłym setMonth)
export function addMonths(iso, months) {
  const [y, m, d] = iso.split('-').map(Number);
  const target = new Date(y, m - 1 + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d, lastDay));
  return toISODate(target);
}

// Ile pełnych miesięcy dzieli dwie daty — albo null, jeśli to nie jest równa liczba miesięcy
export function monthsBetween(fromIso, toIso) {
  const from = parseISODate(fromIso);
  const to = parseISODate(toIso);
  const months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  return addMonths(fromIso, months) === toIso ? months : null;
}

export function formatDate(iso) {
  return parseISODate(iso).toLocaleDateString('pl-PL');
}
