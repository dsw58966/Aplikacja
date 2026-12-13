import { parseISODate, todayISO } from './date';

export const SOON_DAYS = 30;

// Liczba dni od dzisiaj do końca gwarancji (ujemna, gdy już minęła)
export function daysLeft(until, today = todayISO()) {
  return Math.round((parseISODate(until) - parseISODate(today)) / 86400000);
}

// 'active' — więcej niż 30 dni, 'soon' — 30 dni lub mniej, 'expired' — po terminie, 'none' — brak gwarancji
export function warrantyStatus(until, today = todayISO()) {
  if (!until) return 'none';
  const days = daysLeft(until, today);
  if (days < 0) return 'expired';
  if (days <= SOON_DAYS) return 'soon';
  return 'active';
}

export function daysText(days) {
  return days === 1 ? '1 dzień' : `${days} dni`;
}
