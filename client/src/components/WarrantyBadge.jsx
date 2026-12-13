import Icon from './Icon';
import { formatDate } from '../utils/date';

// Wersja tymczasowa — kolorowe statusy i liczbę dni dodaje funkcja „Gwarancje” (@dsw58966).
export default function WarrantyBadge({ until }) {
  return (
    <span className="badge">
      <Icon name="shield" size={14} />
      {until ? `Gwarancja do ${formatDate(until)}` : 'Brak gwarancji'}
    </span>
  );
}
