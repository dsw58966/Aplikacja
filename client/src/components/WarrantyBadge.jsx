// Znacznik gwarancji — @dsw58966
import Icon from './Icon';
import { daysLeft, daysText, warrantyStatus } from '../utils/warranty';
import './WarrantyBadge.css';

export default function WarrantyBadge({ until }) {
  const status = warrantyStatus(until);
  let text;
  if (status === 'none') text = 'Brak gwarancji';
  else if (status === 'expired') text = 'Gwarancja wygasła';
  else {
    const days = daysLeft(until);
    if (days === 0) text = 'Gwarancja kończy się dziś';
    else if (status === 'soon') text = `Gwarancja kończy się za ${daysText(days)}`;
    else text = `Gwarancja: jeszcze ${daysText(days)}`;
  }
  return (
    <span className={`badge badge--${status}`}>
      <Icon name={status === 'active' || status === 'soon' ? 'shieldCheck' : 'shield'} size={14} />
      {text}
    </span>
  );
}
