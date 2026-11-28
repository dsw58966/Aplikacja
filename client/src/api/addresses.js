import { addresses as seed } from '../data/mock';

const KEY = 'homevault-addresses';

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? seed;
  } catch {
    return seed;
  }
};

export const getAddresses = async () => load();
