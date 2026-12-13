import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AddressProvider } from './context/AddressContext.jsx';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AddressProvider>
        <App />
      </AddressProvider>
    </BrowserRouter>
  </StrictMode>,
);
