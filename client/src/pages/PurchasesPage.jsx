// Lista zakupów z filtrem — @Pro100D
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getPurchases } from '../api/purchases';
import { CATEGORIES } from '../data/mock';
import { useAddress } from '../context/AddressContext';
import Icon from '../components/Icon';
import WarrantyBadge from '../components/WarrantyBadge';
import { downloadCsv, purchasesToCsv } from '../utils/csv';
import { formatDate } from '../utils/date';
import { formatPrice } from '../utils/format';

const SORTS = {
  'date-desc': (a, b) => b.purchaseDate.localeCompare(a.purchaseDate),
  'date-asc': (a, b) => a.purchaseDate.localeCompare(b.purchaseDate),
  'price-desc': (a, b) => b.price - a.price,
  'price-asc': (a, b) => a.price - b.price,
};
const SORT_FIELDS = [
  ['date', 'Data', 'od najnowszych', 'od najstarszych'],
  ['price', 'Cena', 'od najdroższych', 'od najtańszych'],
];

// Zamyka okienko (menu, filtry) po kliknięciu obok albo klawiszem Esc
function useCloseOnOutside(open, close, selector) {
  useEffect(() => {
    if (!open) return;
    const onEvent = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !e.target.closest(selector)) close();
    };
    document.addEventListener('mousedown', onEvent);
    document.addEventListener('keydown', onEvent);
    return () => {
      document.removeEventListener('mousedown', onEvent);
      document.removeEventListener('keydown', onEvent);
    };
  }, [open, close, selector]);
}

export default function PurchasesPage() {
  const [items, setItems] = useState(null);
  const [params, setParams] = useSearchParams();
  const [menuFor, setMenuFor] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { activeAddressId, activeAddress, addressName } = useAddress();

  // Filtry są w adresie strony (?q=...&from=...), więc zostają po odświeżeniu
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'date-desc';
  const [sortField, sortDir] = sort.split('-');

  useEffect(() => {
    getPurchases().then(setItems);
  }, []);

  useCloseOnOutside(menuFor !== null, () => setMenuFor(null), '.card-menu');
  useCloseOnOutside(filtersOpen, () => setFiltersOpen(false), '.filters-anchor');

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  function clearFilters() {
    const next = new URLSearchParams();
    if (params.get('sort')) next.set('sort', params.get('sort'));
    setParams(next, { replace: true });
  }

  // Kliknięcie aktywnego pola odwraca kierunek, nowe pole zaczyna od malejąco
  function chooseSort(field) {
    const dir = field === sortField && sortDir === 'desc' ? 'asc' : 'desc';
    setFilter('sort', `${field}-${dir}` === 'date-desc' ? '' : `${field}-${dir}`);
  }

  if (!items) return <p>Ładowanie…</p>;

  const forAddress = items.filter((p) => !activeAddressId || p.addressId === activeAddressId);
  const shown = forAddress
    .filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((p) => !category || p.category === category)
    .filter((p) => !from || p.purchaseDate >= from)
    .filter((p) => !to || p.purchaseDate <= to)
    .sort(SORTS[sort]);

  const tags = [
    category && { key: 'category', label: category },
    from && { key: 'from', label: `od ${formatDate(from)}` },
    to && { key: 'to', label: `do ${formatDate(to)}` },
  ].filter(Boolean);

  return (
    <section>
      <div className="page-head">
        <span className="page-icon"><Icon name="bag" size={30} /></span>
        <h1>Zakupy</h1>
        <Link to="/addresses" className="page-sub">{activeAddress ? activeAddress.name : 'Wszystkie adresy'}</Link>
      </div>

      <div className="toolbar">
        <label className="search">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Szukaj po nazwie…"
            aria-label="Szukaj po nazwie"
            value={q}
            onChange={(e) => setFilter('q', e.target.value)}
          />
        </label>

        <div className="filters-anchor">
          <button
            type="button"
            className={`btn ${tags.length ? 'btn--primary' : ''}`}
            aria-expanded={filtersOpen}
            aria-controls="filters-popover"
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <Icon name="sliders" size={18} />
            Filtry{tags.length > 0 && ` (${tags.length})`}
          </button>

          {filtersOpen && (
            <div id="filters-popover" className="popover" role="dialog" aria-label="Filtry">
              <label className="popover-field">
                <span>Kategoria</span>
                <select value={category} onChange={(e) => setFilter('category', e.target.value)}>
                  <option value="">Wszystkie kategorie</option>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <div className="popover-field">
                <span>Okres zakupu</span>
                <div className="date-range">
                  <input type="date" aria-label="Od" value={from} max={to || undefined} onChange={(e) => setFilter('from', e.target.value)} />
                  <span className="muted">–</span>
                  <input type="date" aria-label="Do" value={to} min={from || undefined} onChange={(e) => setFilter('to', e.target.value)} />
                </div>
              </div>
              <div className="popover-actions">
                {tags.length > 0 && <button type="button" className="btn btn--ghost" onClick={clearFilters}>Wyczyść</button>}
                <button type="button" className="btn btn--primary" onClick={() => setFiltersOpen(false)}>Gotowe</button>
              </div>
            </div>
          )}
        </div>

        <div className="segmented" role="group" aria-label="Sortowanie">
          {SORT_FIELDS.map(([field, label, descText, ascText]) => {
            const active = field === sortField;
            return (
              <button
                key={field}
                type="button"
                aria-pressed={active}
                title={active ? (sortDir === 'desc' ? descText : ascText) : `Sortuj: ${label.toLowerCase()}`}
                onClick={() => chooseSort(field)}
              >
                {label}
                {active && <Icon name={sortDir === 'desc' ? 'arrowDown' : 'arrowUp'} size={15} />}
              </button>
            );
          })}
        </div>
      </div>

      {tags.length > 0 && (
        <div className="active-filters">
          {tags.map((t) => (
            <span key={t.key} className="tag">
              {t.label}
              <button type="button" aria-label={`Usuń filtr: ${t.label}`} onClick={() => setFilter(t.key, '')}>
                <Icon name="x" size={14} />
              </button>
            </span>
          ))}
          <button type="button" className="link-btn" onClick={clearFilters}>Wyczyść wszystko</button>
        </div>
      )}

      {forAddress.length === 0 ? (
        <div className="empty">
          <p>Brak zakupów. Dodaj pierwszy paragon.</p>
          <Link to="/purchases/new" className="btn btn--primary">+ Dodaj zakup</Link>
        </div>
      ) : (
        <>
          <div className="results-head">
            <p className="found">Znaleziono: {shown.length}</p>
            <button
              type="button"
              className="btn"
              title="Zapisz widoczną listę (z filtrami) do pliku CSV"
              disabled={shown.length === 0}
              onClick={() => downloadCsv(purchasesToCsv(shown, addressName))}
            >
              <Icon name="download" size={18} />
              Eksportuj CSV
            </button>
          </div>
          {shown.length === 0 && <p className="muted">Brak zakupów dla wybranych filtrów.</p>}
          <ul className="cards">
            {shown.map((p) => (
              <li key={p.id} className="card">
                <div className="card-body">
                  <Link to={`/purchases/${p.id}`} className="card-title">{p.name}</Link>
                  <span className="muted">
                    {p.category} · {formatDate(p.purchaseDate)}
                    {!activeAddressId && ` · ${addressName(p.addressId)}`}
                  </span>
                  <span>
                    <strong>{formatPrice(p.price)}</strong>
                    {p.store && ` · ${p.store}`}
                  </span>
                  <WarrantyBadge until={p.warrantyUntil} />
                </div>
                <div className="card-menu">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Więcej opcji: ${p.name}`}
                    aria-haspopup="menu"
                    aria-expanded={menuFor === p.id}
                    onClick={() => setMenuFor(menuFor === p.id ? null : p.id)}
                  >
                    <Icon name="more" />
                  </button>
                  {menuFor === p.id && (
                    <div className="menu" role="menu">
                      <Link role="menuitem" to={`/purchases/${p.id}`}><Icon name="eye" size={16} /> Szczegóły</Link>
                      <Link role="menuitem" to={`/purchases/${p.id}/edit`}><Icon name="pencil" size={16} /> Edytuj</Link>
                      <Link role="menuitem" to={`/purchases/new?copy=${p.id}`}><Icon name="copy" size={16} /> Dodaj podobny</Link>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
