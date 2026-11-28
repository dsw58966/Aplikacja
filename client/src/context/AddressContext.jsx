import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getAddresses } from '../api/addresses';

// Wybrany adres z nagłówka, wspólny dla całej aplikacji.
// '' = „Wszystkie adresy”; wybór zapamiętany w localStorage.
const KEY = 'homevault-active-address';
const AddressContext = createContext(null);

export function AddressProvider({ children }) {
  const [addresses, setAddresses] = useState([]);
  const [activeAddressId, setActiveAddressId] = useState(() => localStorage.getItem(KEY));

  useEffect(() => {
    getAddresses().then((list) => {
      setAddresses(list);
      const fallback = (list.find((a) => a.isDefault) ?? list[0])?.id ?? '';
      setActiveAddressId((current) =>
        current === '' || list.some((a) => a.id === current) ? current : fallback,
      );
    });
  }, []);

  useEffect(() => {
    if (activeAddressId !== null) localStorage.setItem(KEY, activeAddressId);
  }, [activeAddressId]);

  const value = useMemo(() => {
    const activeId = activeAddressId ?? '';
    return {
      addresses,
      activeAddressId: activeId,
      activeAddress: addresses.find((a) => a.id === activeId) ?? null,
      setActiveAddressId,
      addressName: (id) => addresses.find((a) => a.id === id)?.name ?? '—',
    };
  }, [addresses, activeAddressId]);

  return <AddressContext.Provider value={value}>{children}</AddressContext.Provider>;
}

export function useAddress() {
  return useContext(AddressContext);
}
