// Gwarancje — @dsw58966
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getPurchases, savePurchase } from '../api/purchases';
import { getClaims, setClaim } from '../api/claims';
import { useAddress } from '../context/AddressContext';
import Icon from '../components/Icon';
import WarrantyBadge from '../components/WarrantyBadge';
import { addMonths, formatDate } from '../utils/date';
import { warrantyStatus } from '../utils/warranty';
import './WarrantiesPage.css';

const TABS = [
  ['soon', 'Kończące się'],
  ['active', 'Aktywne'],
  ['expired', 'Wygasłe'],
  ['claim', 'Reklamacje'],
];
const EMPTY_TEXT = {
  soon: 'Żadna gwarancja nie kończy się w ciągu 30 dni.',
  active: 'Brak aktywnych gwarancji.',
  expired: 'Brak wygasłych gwarancji.',
  claim: 'Brak zgłoszonych reklamacji.',
};
const MAX_EXTEND_MONTHS = 60;

// Zwraca komunikat błędu albo null, gdy liczba miesięcy jest poprawna
function validateMonths(text) {
  const value = text.trim();
  if (!/^\d+$/.test(value)) return 'Podaj liczbę całkowitą miesięcy.';
  const months = Number(value);
  if (months < 1 || months > MAX_EXTEND_MONTHS) return `Podaj od 1 do ${MAX_EXTEND_MONTHS} miesięcy.`;
  return null;
}

function ExtendForm({ purchase, onSaved, onCancel }) {
  const [months, setMonths] = useState('12');
  const [error, setError] = useState(null);
  const inputId = `extend-${purchase.id}`;
  const preview = validateMonths(months) ? null : addMonths(purchase.warrantyUntil, Number(months));

  async function submit(ev) {
    ev.preventDefault();
    const e = validateMonths(months);
    setError(e);
    if (e) return;
    const saved = await savePurchase({
      ...purchase,
      warrantyUntil: addMonths(purchase.warrantyUntil, Number(months.trim())),
    });
    onSaved(saved);
  }

  return (
    <form className="extend-form" onSubmit={submit} noValidate>
      <label htmlFor={inputId}>Przedłuż o</label>
      <input
        id={inputId}
        type="number"
        inputMode="numeric"
        min="1"
        max={MAX_EXTEND_MONTHS}
        value={months}
        onChange={(e) => setMonths(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : `${inputId}-hint`}
        autoFocus
      />
      <span>mies.</span>
      <button type="submit" className="btn btn--primary">Zapisz</button>
      <button type="button" className="btn btn--ghost" onClick={onCancel}>Anuluj</button>
      {error ? (
        <small id={`${inputId}-error`} className="error" role="alert">{error}</small>
      ) : (
        preview && <small id={`${inputId}-hint`} className="hint">Nowy termin: {formatDate(preview)}</small>
      )}
    </form>
  );
}

export default function WarrantiesPage() {
  const [items, setItems] = useState(null);
  const [claims, setClaims] = useState({});
  const [extending, setExtending] = useState(null);
  const [message, setMessage] = useState('');
  const [params, setParams] = useSearchParams();
  const { activeAddressId } = useAddress();
  const tab = TABS.some(([key]) => key === params.get('tab')) ? params.get('tab') : 'soon';

  useEffect(() => {
    Promise.all([getPurchases(), getClaims()]).then(([list, c]) => {
      setClaims(c);
      setItems(list);
    });
  }, []);

  if (!items) return <p>Ładowanie…</p>;

  // Rzecz ze zgłoszoną reklamacją jest tylko w zakładce „Reklamacje”
  const tabOf = (p) => (p.warrantyUntil && claims[p.id] ? 'claim' : warrantyStatus(p.warrantyUntil));
  const forAddress = items.filter((p) => !activeAddressId || p.addressId === activeAddressId);
  const countFor = (key) => forAddress.filter((p) => tabOf(p) === key).length;
  const shown = forAddress
    .filter((p) => tabOf(p) === tab)
    .sort((a, b) => {
      if (tab === 'claim') return claims[b.id].localeCompare(claims[a.id]);
      if (tab === 'expired') return b.warrantyUntil.localeCompare(a.warrantyUntil);
      return a.warrantyUntil.localeCompare(b.warrantyUntil);
    });

  function changeTab(key) {
    setExtending(null);
    setMessage('');
    setParams({ tab: key }, { replace: true });
  }

  function handleExtended(saved) {
    setItems(items.map((p) => (p.id === saved.id ? saved : p)));
    setExtending(null);
    setMessage(`Gwarancja „${saved.name}” przedłużona do ${formatDate(saved.warrantyUntil)}.`);
  }

  async function toggleClaim(p, claimed) {
    setClaims(await setClaim(p.id, claimed));
    setExtending(null);
    setMessage(claimed ? `Zgłoszono reklamację: „${p.name}”.` : `Cofnięto zgłoszenie reklamacji: „${p.name}”.`);
  }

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
            onClick={() => changeTab(key)}
          >
            {label} ({countFor(key)})
          </button>
        ))}
      </div>

      <p className="warranty-message" role="status">{message}</p>

      <div role="tabpanel">
        {shown.length === 0 && <p className="muted">{EMPTY_TEXT[tab]}</p>}
        <ul className="warranty-list">
          {shown.map((p) => {
            const status = warrantyStatus(p.warrantyUntil);
            return (
              <li key={p.id}>
                <Link to={`/purchases/${p.id}`}>{p.name}</Link>
                <span className="muted">do {formatDate(p.warrantyUntil)}</span>
                <WarrantyBadge until={p.warrantyUntil} />

                <div className="warranty-actions">
                  {tab === 'claim' ? (
                    <>
                      <span className="claim-note">Reklamacja zgłoszona {formatDate(claims[p.id])}</span>
                      <button type="button" className="btn btn--ghost" onClick={() => toggleClaim(p, false)}>
                        Cofnij zgłoszenie
                      </button>
                    </>
                  ) : (
                    extending !== p.id && (
                      <>
                        <button type="button" className="btn" onClick={() => { setExtending(p.id); setMessage(''); }}>
                          Przedłuż
                        </button>
                        {status !== 'expired' && (
                          <button type="button" className="btn" onClick={() => toggleClaim(p, true)}>
                            Zgłoś reklamację
                          </button>
                        )}
                      </>
                    )
                  )}
                </div>

                {extending === p.id && (
                  <ExtendForm purchase={p} onSaved={handleExtended} onCancel={() => setExtending(null)} />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
