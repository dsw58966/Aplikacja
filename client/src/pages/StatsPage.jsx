// Statystyki — @dsw58966
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPurchases } from '../api/purchases';
import { useAddress } from '../context/AddressContext';
import Icon from '../components/Icon';
import StatTile from '../components/StatTile';
import { formatPrice } from '../utils/format';
import { byCategory, byMonth, countActiveWarranties, percentChange, purchasesInYear, totalPrice } from '../utils/stats';
import './StatsPage.css';

const currentYear = new Date().getFullYear();
const MONTHS = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const MONTHS_FULL = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];

// 12.4 → „+12%”, -3 → „−3%”, 0 → „0%”
function formatChange(pct) {
  const rounded = Math.round(pct);
  if (rounded > 0) return `+${rounded}%`;
  if (rounded < 0) return `−${Math.abs(rounded)}%`;
  return '0%';
}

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
  const total = totalPrice(inYear);
  const prevTotal = totalPrice(purchasesInYear(forAddress, year - 1));
  const change = percentChange(total, prevTotal);
  const categories = byCategory(inYear);
  const max = Math.max(...categories.map((c) => c.total), 0);
  const months = byMonth(inYear);
  const maxMonth = Math.max(...months, 0);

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
        <StatTile label={`Wydatki w ${year}`} value={formatPrice(total)} />
        <StatTile
          label={`Zmiana względem ${year - 1}`}
          value={change === null ? '—' : formatChange(change)}
          hint={prevTotal ? `${formatPrice(prevTotal)} w ${year - 1}` : `brak zakupów w ${year - 1}`}
        />
        <StatTile label={`Zakupy w ${year}`} value={inYear.length} />
        <StatTile label="Aktywne gwarancje" value={countActiveWarranties(forAddress)} hint="wszystkie lata" />
      </div>

      <h2>Wydatki miesięczne w {year}</h2>
      {inYear.length === 0 ? (
        <p className="muted">Brak zakupów w {year} roku.</p>
      ) : (
        <ol className="months">
          {months.map((sum, i) => (
            <li
              key={MONTHS[i]}
              className="month"
              title={`${MONTHS_FULL[i]}: ${formatPrice(sum)}`}
              aria-label={`${MONTHS_FULL[i]}: ${formatPrice(sum)}`}
            >
              <span className="month-track" aria-hidden="true">
                <span className="month-fill" style={{ height: `${maxMonth ? (sum / maxMonth) * 100 : 0}%` }} />
              </span>
              <span className="month-label" aria-hidden="true">{MONTHS[i]}</span>
            </li>
          ))}
        </ol>
      )}

      <h2>Wydatki według kategorii</h2>
      {categories.length === 0 ? (
        <p className="muted">Brak zakupów w {year} roku.</p>
      ) : (
        <ul className="bars">
          {categories.map((c) => (
            <li key={c.category} className="bar-row">
              <Link
                to={`/purchases?category=${encodeURIComponent(c.category)}`}
                className="bar-label"
                title={`Pokaż zakupy z kategorii „${c.category}”`}
              >
                {c.category}
              </Link>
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
