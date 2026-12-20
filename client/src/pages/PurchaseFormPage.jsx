import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getPurchase, savePurchase } from '../api/purchases';
import { CATEGORIES } from '../data/mock';
import { useAddress } from '../context/AddressContext';
import { addMonths, formatDate, monthsBetween, todayISO } from '../utils/date';
import { parsePrice } from '../utils/format';

const emptyForm = () => ({
  name: '',
  addressId: '',
  category: CATEGORIES[0],
  purchaseDate: todayISO(),
  price: '',
  store: '',
  warrantyMonths: '24',
});

export default function PurchaseFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const copyId = id ? null : params.get('copy');
  return <PurchaseForm key={id ?? copyId ?? 'new'} id={id} copyId={copyId} />;
}

function PurchaseForm({ id, copyId }) {
  const sourceId = id ?? copyId;
  const navigate = useNavigate();
  const { addresses, activeAddressId } = useAddress();
  const [form, setForm] = useState(emptyForm);
  const [original, setOriginal] = useState(null);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [status, setStatus] = useState(sourceId ? 'loading' : 'ready');

  useEffect(() => {
    if (!sourceId) return;
    getPurchase(sourceId).then((p) => {
      if (!p) {
        setStatus('not-found');
        return;
      }
      const months = p.warrantyUntil ? monthsBetween(p.purchaseDate, p.warrantyUntil) : 0;
      if (id) setOriginal(p);
      setForm({
        name: p.name,
        addressId: p.addressId,
        category: p.category,
        purchaseDate: id ? p.purchaseDate : todayISO(),
        price: String(p.price).replace('.', ','),
        store: p.store ?? '',
        warrantyMonths: months === null ? '' : String(months),
      });
      setStatus('ready');
    });
  }, [id, sourceId]);

  useEffect(() => {
    if (form.addressId || addresses.length === 0) return;
    const fallback = activeAddressId || (addresses.find((a) => a.isDefault) ?? addresses[0]).id;
    setForm((f) => (f.addressId ? f : { ...f, addressId: fallback }));
  }, [addresses, activeAddressId, form.addressId]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function warrantyUntilFor(f) {
    if (f.warrantyMonths === '') return original?.warrantyUntil ?? null;
    const months = Number(f.warrantyMonths);
    return months > 0 && f.purchaseDate ? addMonths(f.purchaseDate, months) : null;
  }

  function validate() {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Podaj nazwę (co najmniej 2 znaki).';
    if (!form.addressId) e.addressId = 'Wybierz adres.';
    if (!form.purchaseDate) e.purchaseDate = 'Podaj datę zakupu.';
    else if (form.purchaseDate > todayISO()) e.purchaseDate = 'Data zakupu nie może być z przyszłości.';
    const price = parsePrice(form.price);
    if (!(price > 0)) e.price = 'Cena musi być liczbą większą od 0.';
    else if (price > 10_000_000) e.price = 'Cena jest za duża.';
    const months = form.warrantyMonths;
    const keepsOldDate = months === '' && original?.warrantyUntil;
    if (!keepsOldDate && !/^\d{1,3}$/.test(months)) e.warrantyMonths = 'Podaj liczbę miesięcy (0 = brak gwarancji).';
    else if (Number(months) > 120) e.warrantyMonths = 'Maksymalnie 120 miesięcy.';
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setSaveError('');
    if (Object.keys(e).length) return;

    let saved;
    try {
      saved = await savePurchase({
        ...(id ? { id } : {}),
        name: form.name.trim(),
        addressId: form.addressId,
        category: form.category,
        purchaseDate: form.purchaseDate,
        price: Math.round(parsePrice(form.price) * 100) / 100,
        store: form.store.trim(),
        warrantyUntil: warrantyUntilFor(form),
      });
    } catch (err) {
      setSaveError(err.message);
      return;
    }
    navigate(id ? `/purchases/${saved.id}` : '/purchases');
  }

  if (status === 'loading') return <p>Ładowanie…</p>;
  if (status === 'not-found') {
    return (
      <section>
        <h1>Nie znaleziono zakupu</h1>
        <Link to="/purchases">← Wróć do listy</Link>
      </section>
    );
  }

  const until = warrantyUntilFor(form);
  const field = (name) => ({
    id: name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });
  const error = (name) =>
    errors[name] && <small id={`${name}-error`} className="error" role="alert">{errors[name]}</small>;

  return (
    <form className="form panel" onSubmit={submit} noValidate>
      <h1>{id ? 'Edytuj zakup' : copyId ? 'Dodaj podobny zakup' : 'Nowy zakup'}</h1>
      <p className="form-lead muted">
        {id && 'Zmień dane i zapisz.'}
        {copyId && 'Dane są skopiowane z wybranego zakupu, data zakupu to dzisiaj. Zmień, co trzeba, i zapisz.'}
        {!sourceId && 'Wpisz dane z paragonu — gwarancję policzymy automatycznie.'}
      </p>

      <div className="field">
        <label htmlFor="name">Nazwa</label>
        <input {...field('name')} value={form.name} onChange={set('name')} placeholder="np. Pralka Bosch" />
        {error('name')}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="addressId">Adres</label>
          <select {...field('addressId')} value={form.addressId} onChange={set('addressId')}>
            {addresses.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          {error('addressId')}
        </div>
        <div className="field">
          <label htmlFor="category">Kategoria</label>
          <select id="category" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="purchaseDate">Data zakupu</label>
          <input {...field('purchaseDate')} type="date" max={todayISO()} value={form.purchaseDate} onChange={set('purchaseDate')} />
          {error('purchaseDate')}
        </div>
        <div className="field">
          <label htmlFor="price">Cena (zł)</label>
          <input {...field('price')} inputMode="decimal" value={form.price} onChange={set('price')} placeholder="np. 1499,99" />
          {error('price')}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="store">Sklep</label>
          <input id="store" value={form.store} onChange={set('store')} placeholder="np. RTV Euro AGD" />
        </div>
        <div className="field">
          <label htmlFor="warrantyMonths">Gwarancja (miesiące)</label>
          <input {...field('warrantyMonths')} inputMode="numeric" value={form.warrantyMonths} onChange={set('warrantyMonths')} />
          {error('warrantyMonths') || (
            <small className="hint">
              {until ? `Gwarancja do ${formatDate(until)}` : 'Bez gwarancji'}
              {form.warrantyMonths === '' && original?.warrantyUntil && ' (bez zmian)'}
            </small>
          )}
        </div>
      </div>

      {saveError && <p className="save-error" role="alert">{saveError}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn--primary">Zapisz</button>
        <Link to={id ? `/purchases/${id}` : '/purchases'} className="btn">Anuluj</Link>
      </div>
    </form>
  );
}
