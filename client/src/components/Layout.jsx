import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAddress } from '../context/AddressContext';
import BackgroundWaves from './BackgroundWaves';

const links = [
  { to: '/', label: 'Strona główna', end: true },
  { to: '/purchases', label: 'Zakupy' },
  { to: '/warranties', label: 'Gwarancje' },
  { to: '/stats', label: 'Statystyki' },
  { to: '/addresses', label: 'Adresy' },
];

export default function Layout() {
  const { addresses, activeAddressId, setActiveAddressId } = useAddress();

  return (
    <>
      <BackgroundWaves />
      <header className="header">
        <Link to="/" className="logo">HomeVault</Link>
        <nav className="nav">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <label className="address-picker">
            <span>Adres:</span>
            <select value={activeAddressId} onChange={(e) => setActiveAddressId(e.target.value)}>
              <option value="">Wszystkie adresy</option>
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </label>
          <Link to="/purchases/new" className="btn btn--primary">+ Dodaj zakup</Link>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </>
  );
}
