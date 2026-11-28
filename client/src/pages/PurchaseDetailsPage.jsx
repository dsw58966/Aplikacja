// Szczegóły zakupu — @Pro100D
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deletePurchase, getPurchase } from '../api/purchases';
import { useAddress } from '../context/AddressContext';
import WarrantyBadge from '../components/WarrantyBadge';
import { formatDate } from '../utils/date';
import { formatPrice } from '../utils/format';

export default function PurchaseDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addressName } = useAddress();
  const [purchase, setPurchase] = useState(undefined);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    getPurchase(id).then(setPurchase);
  }, [id]);

  async function remove() {
    await deletePurchase(id);
    navigate('/purchases');
  }

  if (purchase === undefined) return <p>Ładowanie…</p>;
  if (purchase === null) {
    return (
      <section>
        <h1>Nie znaleziono zakupu</h1>
        <Link to="/purchases">← Wróć do listy</Link>
      </section>
    );
  }

  return (
    <section className="panel details-panel">
      <Link to="/purchases" className="back-link">← Wróć do listy</Link>
      <div className="details-head">
        <h1>{purchase.name}</h1>
        <WarrantyBadge until={purchase.warrantyUntil} />
      </div>

      <dl className="details">
        <dt>Adres</dt>
        <dd>{addressName(purchase.addressId)}</dd>
        <dt>Kategoria</dt>
        <dd>{purchase.category}</dd>
        <dt>Data zakupu</dt>
        <dd>{formatDate(purchase.purchaseDate)}</dd>
        <dt>Cena</dt>
        <dd>{formatPrice(purchase.price)}</dd>
        <dt>Sklep</dt>
        <dd>{purchase.store || '—'}</dd>
        <dt>Gwarancja do</dt>
        <dd>{purchase.warrantyUntil ? formatDate(purchase.warrantyUntil) : 'brak gwarancji'}</dd>
      </dl>

      {confirming ? (
        <div className="confirm" role="alert">
          <span>Na pewno usunąć „{purchase.name}”?</span>
          <button type="button" className="btn btn--danger" onClick={remove}>Tak, usuń</button>
          <button type="button" className="btn" onClick={() => setConfirming(false)}>Nie</button>
        </div>
      ) : (
        <div className="form-actions">
          <Link to={`/purchases/${purchase.id}/edit`} className="btn btn--primary">Edytuj</Link>
          <button type="button" className="btn btn--danger" onClick={() => setConfirming(true)}>Usuń</button>
        </div>
      )}
    </section>
  );
}
