import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import Layout from '../components/Layout.jsx';
import ProductForm from '../components/ProductForm.jsx';

export default function ProductNewPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadCategories() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh mục');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleCreate(payload) {
    await api.post('/products', payload);
    navigate('/products', { state: { toast: 'Đã thêm sản phẩm' } });
  }

  return (
    <Layout>
      <div className="page-toolbar">
        <h1>Thêm sản phẩm</h1>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải...
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" data-testid="error-message">
          <p>{error}</p>
          <button
            type="button"
            className="btn-primary"
            data-testid="retry-button"
            onClick={loadCategories}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && (
        <ProductForm
          categories={categories}
          onSubmit={handleCreate}
          onCancel={() => navigate('/products')}
        />
      )}
    </Layout>
  );
}
