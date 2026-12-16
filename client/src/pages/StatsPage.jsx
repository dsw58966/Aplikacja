// Statystyki — @dsw58966
import { useEffect, useState } from 'react';
import { getPurchases } from '../api/purchases';
import { useAddress } from '../context/AddressContext';
import Icon from '../components/Icon';
import StatTile from '../components/StatTile';
import { formatPrice } from '../utils/format';
import { byCategory, countActiveWarranties, purchasesInYear, totalPrice } from '../utils/stats';
import './StatsPage.css';

const currentYear = new Date().getFullYear();

export default function StatsPage() {
  const [items, setItems] = useState(null);
  const [year, setYear] = useState(currentYear);
  const { activeAddressId, activeAddress } = useAddress();

  useEffect(() => {
    getPurchases().then(setItems);
  }, []);

  if (!items) return <p>Ładowanie…</p>;

  const forAddress = items.filter((p) => !activeAddressId || p.addressId === activeAddressId);
  const years = [...new Set([currentYear, ...forAddress.map((p) => Number(p.purchaseDate.slice(0, 4)))])].sort((a, b) => b - a);
  const inYear = purchasesInYear(forAddress, year);
  const categories = byCategory(inYear);
  const max = Math.max(...categories.map((c) => c.total), 0);

  return (
    <section>
      <div className="page-head">
        <span className="page-icon"><Icon name="chart" size={30} /></span>
        <h1>Statystyki</h1>
        <span className="page-sub">{activeAddress ? activeAddress.name : 'Wszystkie adresy'}</span>
        <label className="year-picker">
          Rok{' '}
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
      </div>

      <div className="stat-tiles">
        <StatTile label={`Wydatki w ${year}`} value={formatPrice(totalPrice(inYear))} />
        <StatTile label={`Zakupy w ${year}`} value={inYear.length} />
        <StatTile label="Aktywne gwarancje" value={countActiveWarranties(forAddress)} hint="wszystkie lata" />
      </div>

      <h2>Wydatki według kategorii</h2>
      {categories.length === 0 ? (
        <p className="muted">Brak zakupów w {year} roku.</p>
      ) : (
        <ul className="bars">
          {categories.map((c) => (
            <li key={c.category} className="bar-row">
              <span className="bar-label">{c.category}</span>
              <span className="bar-track" aria-hidden="true">
                <span className="bar-fill" style={{ width: `${(c.total / max) * 100}%` }} />
              </span>
              <span className="bar-value">
                {formatPrice(c.total)} <span className="muted">({c.count})</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
