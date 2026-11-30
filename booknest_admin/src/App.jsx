import { Navigate, Route, Routes } from 'react-router-dom';
import ProductEditPage from './pages/ProductEditPage.jsx';
import ProductListPage from './pages/ProductListPage.jsx';
import ProductNewPage from './pages/ProductNewPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/products" replace />} />
      <Route path="/products" element={<ProductListPage />} />
      <Route path="/products/new" element={<ProductNewPage />} />
      <Route path="/products/:id/edit" element={<ProductEditPage />} />
    </Routes>
  );
}
