// Gwarancje — @dsw58966
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getPurchases } from '../api/purchases';
import { useAddress } from '../context/AddressContext';
import Icon from '../components/Icon';
import WarrantyBadge from '../components/WarrantyBadge';
import { formatDate } from '../utils/date';
import { warrantyStatus } from '../utils/warranty';
import './WarrantiesPage.css';

const TABS = [
  ['soon', 'Kończące się'],
  ['active', 'Aktywne'],
  ['expired', 'Wygasłe'],
];
const EMPTY_TEXT = {
  soon: 'Żadna gwarancja nie kończy się w ciągu 30 dni.',
  active: 'Brak aktywnych gwarancji.',
  expired: 'Brak wygasłych gwarancji.',
};

export default function WarrantiesPage() {
  const [items, setItems] = useState(null);
  const [params, setParams] = useSearchParams();
  const { activeAddressId } = useAddress();
  const tab = TABS.some(([key]) => key === params.get('tab')) ? params.get('tab') : 'soon';

  useEffect(() => {
    getPurchases().then(setItems);
  }, []);

  if (!items) return <p>Ładowanie…</p>;

  const forAddress = items.filter((p) => !activeAddressId || p.addressId === activeAddressId);
  const countFor = (key) => forAddress.filter((p) => warrantyStatus(p.warrantyUntil) === key).length;
  const shown = forAddress
    .filter((p) => warrantyStatus(p.warrantyUntil) === tab)
    .sort((a, b) =>
      tab === 'expired'
        ? b.warrantyUntil.localeCompare(a.warrantyUntil)
        : a.warrantyUntil.localeCompare(b.warrantyUntil),
    );

  return (
    <section>
      <div className="page-head">
        <span className="page-icon"><Icon name="shieldCheck" size={30} /></span>
        <h1>Gwarancje</h1>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={`tab tab--${key}`}
            onClick={() => setParams({ tab: key }, { replace: true })}
          >
            {label} ({countFor(key)})
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {shown.length === 0 && <p className="muted">{EMPTY_TEXT[tab]}</p>}
        <ul className="warranty-list">
          {shown.map((p) => (
            <li key={p.id}>
              <Link to={`/purchases/${p.id}`}>{p.name}</Link>
              <span className="muted">do {formatDate(p.warrantyUntil)}</span>
              <WarrantyBadge until={p.warrantyUntil} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
