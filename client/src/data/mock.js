import { addDays, addMonths, todayISO } from '../utils/date';

// Daty liczone od dzisiaj, żeby w demo zawsze były gwarancje aktywne, kończące się i wygasłe.
const today = todayISO();
const daysAgo = (n) => addDays(today, -n);
const warrantyEndsIn = (days) => addDays(today, days);

export const CATEGORIES = ['elektronika', 'AGD', 'meble', 'narzędzia', 'inne'];

export const addresses = [
  { id: 'a1', name: 'Mieszkanie Wrocław', city: 'Wrocław', isDefault: true },
  { id: 'a2', name: 'Dom rodziców', city: 'Opole', isDefault: false },
];

export const purchases = [
  {
    id: 'p1', addressId: 'a1', name: 'Laptop Lenovo', category: 'elektronika',
    purchaseDate: daysAgo(60), price: 3499, store: 'x-kom',
    warrantyUntil: addMonths(daysAgo(60), 24),
  },
  {
    id: 'p2', addressId: 'a1', name: 'Pralka Bosch', category: 'AGD',
    purchaseDate: addMonths(warrantyEndsIn(20), -24), price: 1899, store: 'RTV Euro AGD',
    warrantyUntil: warrantyEndsIn(20),
  },
  {
    id: 'p3', addressId: 'a2', name: 'Odkurzacz Dyson', category: 'AGD',
    purchaseDate: addMonths(warrantyEndsIn(-45), -24), price: 2199, store: 'Media Expert',
    warrantyUntil: warrantyEndsIn(-45),
  },
  {
    id: 'p4', addressId: 'a1', name: 'Sofa Kivik', category: 'meble',
    purchaseDate: daysAgo(200), price: 2499, store: 'IKEA',
    warrantyUntil: addMonths(daysAgo(200), 24),
  },
  {
    id: 'p5', addressId: 'a2', name: 'Telewizor Samsung 55"', category: 'elektronika',
    purchaseDate: daysAgo(30), price: 2799, store: 'Media Markt',
    warrantyUntil: addMonths(daysAgo(30), 24),
  },
  {
    id: 'p6', addressId: 'a2', name: 'Wiertarka Bosch', category: 'narzędzia',
    purchaseDate: daysAgo(300), price: 459, store: 'Castorama',
    warrantyUntil: addMonths(daysAgo(300), 12),
  },
  {
    id: 'p7', addressId: 'a1', name: 'Krzesło biurowe', category: 'meble',
    purchaseDate: daysAgo(15), price: 549, store: 'IKEA',
    warrantyUntil: null,
  },
];
