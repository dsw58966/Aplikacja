import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PurchasesPage from './pages/PurchasesPage.jsx';
import PurchaseDetailsPage from './pages/PurchaseDetailsPage.jsx';
import PurchaseFormPage from './pages/PurchaseFormPage.jsx';
import AddressesPage from './pages/AddressesPage.jsx';
import WarrantiesPage from './pages/WarrantiesPage.jsx';
import StatsPage from './pages/StatsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="purchases" element={<PurchasesPage />} />
        <Route path="purchases/new" element={<PurchaseFormPage key="new" />} />
        <Route path="purchases/:id" element={<PurchaseDetailsPage />} />
        <Route path="purchases/:id/edit" element={<PurchaseFormPage key="edit" />} />
        <Route path="addresses" element={<AddressesPage />} />
        <Route path="warranties" element={<WarrantiesPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
