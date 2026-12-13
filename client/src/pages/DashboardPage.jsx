// Strona główna — @dsw58966
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPurchases } from '../api/purchases';
import { useAddress } from '../context/AddressContext';
import Icon from '../components/Icon';
import StatTile from '../components/StatTile';
import WarrantyBadge from '../components/WarrantyBadge';
import { formatDate } from '../utils/date';
import { formatPrice } from '../utils/format';
import { countActiveWarranties, expiringSoon, purchasesInYear, totalPrice } from '../utils/stats';
import './DashboardPage.css';

export default function DashboardPage() {
  const [items, setItems] = useState(null);
  const { activeAddressId, activeAddress } = useAddress();

  useEffect(() => {
    getPurchases().then(setItems);
  }, []);

  if (!items) return <p>Ładowanie…</p>;

  const year = new Date().getFullYear();
  const forAddress = items.filter((p) => !activeAddressId || p.addressId === activeAddressId);
  const thisYear = purchasesInYear(forAddress, year);
  const soon = expiringSoon(forAddress);

  return (
    <section>
      <div className="page-head">
        <span className="page-icon"><Icon name="home" size={30} /></span>
        <h1>Strona główna</h1>
        <span className="page-sub">{activeAddress ? activeAddress.name : 'Wszystkie adresy'}</span>
      </div>

      <div className="stat-tiles">
        <StatTile label={`Wydatki w ${year}`} value={formatPrice(totalPrice(thisYear))} />
        <StatTile label={`Zakupy w ${year}`} value={thisYear.length} />
        <StatTile label="Aktywne gwarancje" value={countActiveWarranties(forAddress)} />
      </div>

      <div className="dashboard-section">
        <h2>Gwarancje kończące się w ciągu 30 dni</h2>
        {soon.length === 0 ? (
          <p className="muted">Żadna gwarancja nie kończy się w ciągu 30 dni.</p>
        ) : (
          <ul className="warranty-soon">
            {soon.map((p) => (
              <li key={p.id}>
                <Link to={`/purchases/${p.id}`}>{p.name}</Link>
                <span className="muted">do {formatDate(p.warrantyUntil)}</span>
                <WarrantyBadge until={p.warrantyUntil} />
              </li>
            ))}
          </ul>
        )}
        <Link to="/warranties">Wszystkie gwarancje →</Link>
      </div>
    </section>
  );
}
