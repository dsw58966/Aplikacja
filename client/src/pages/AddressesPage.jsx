// Adresy — na razie tylko lista (zarządzanie adresami: COULD)
import { useEffect, useState } from 'react';
import { getPurchases } from '../api/purchases';
import { useAddress } from '../context/AddressContext';
import Icon from '../components/Icon';

export default function AddressesPage() {
  const { addresses, activeAddressId, setActiveAddressId } = useAddress();
  const [counts, setCounts] = useState({});

  useEffect(() => {
    getPurchases().then((list) => {
      const byAddress = {};
      for (const p of list) byAddress[p.addressId] = (byAddress[p.addressId] ?? 0) + 1;
      setCounts(byAddress);
    });
  }, []);

  return (
    <section>
      <div className="page-head">
        <span className="page-icon"><Icon name="pin" size={30} /></span>
        <h1>Adresy</h1>
      </div>
      <ul className="cards">
        {addresses.map((a) => (
          <li key={a.id} className="card">
            <div className="card-body">
              <strong className="card-title">{a.name}</strong>
              <span className="muted">{a.city}{a.isDefault && ' · domyślny'}</span>
              <span>Zakupy: {counts[a.id] ?? 0}</span>
              {a.id === activeAddressId ? (
                <span className="badge">Wybrany</span>
              ) : (
                <button type="button" className="btn" onClick={() => setActiveAddressId(a.id)}>Wybierz</button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="muted">Dodawanie i edycja adresów — wkrótce.</p>
    </section>
  );
}
