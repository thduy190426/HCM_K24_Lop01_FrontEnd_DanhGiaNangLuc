import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import Layout from '../components/Layout.jsx';
import ProductForm from '../components/ProductForm.jsx';

export default function ProductEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  async function loadData() {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get('/categories'),
      ]);
      setProduct(prodRes.data);
      setCategories(catRes.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
        setError('Không tìm thấy sản phẩm');
      } else {
        setError(err.response?.data?.message || 'Không thể tải thông tin sản phẩm');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id]);

  async function handleUpdate(payload) {
    await api.put(`/products/${id}`, payload);
    navigate('/products', { state: { toast: 'Đã cập nhật sản phẩm' } });
  }

  return (
    <Layout>
      <div className="page-toolbar">
        <h1>Sửa sản phẩm</h1>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải...
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" data-testid="error-message">
          <p>{error}</p>
          {notFound ? (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate('/products')}
            >
              Quay lại danh sách
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              data-testid="retry-button"
              onClick={loadData}
            >
              Thử lại
            </button>
          )}
        </div>
      )}

      {!loading && !error && product && (
        <ProductForm
          initialValues={product}
          categories={categories}
          onSubmit={handleUpdate}
          onCancel={() => navigate('/products')}
        />
      )}
    </Layout>
  );
}
