import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import Layout from '../components/Layout.jsx';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState('');

  async function loadProducts() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/products', { params: { page: 1, limit: 8 } });
      setProducts(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function handleConfirmDelete() {
    if (!deletingProduct || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      setDeletingProduct(null);
      setToast('Đã xoá sản phẩm');
      await loadProducts();
    } catch (err) {
      setDeletingProduct(null);
      setError(err.response?.data?.message || 'Không thể xoá sản phẩm');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout>
      {toast && (
        <div className="toast" data-testid="toast" role="status">
          {toast}
        </div>
      )}

      <div className="page-toolbar">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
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
            onClick={loadProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          onEdit={(id) => navigate(`/products/${id}/edit`)}
          onDelete={(product) => setDeletingProduct(product)}
        />
      )}

      {deletingProduct && (
        <div className="modal-backdrop">
          <div
            className="confirm-dialog"
            data-testid="confirm-dialog"
            role="dialog"
            aria-modal="true"
          >
            <h2>Xác nhận xoá</h2>
            <p>
              Bạn có chắc chắn muốn xoá sản phẩm{' '}
              <strong>{deletingProduct.name}</strong>?
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="btn-secondary"
                data-testid="confirm-no"
                onClick={() => setDeletingProduct(null)}
                disabled={deleting}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="btn-primary"
                data-testid="confirm-yes"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Đang xoá...' : 'Đồng ý'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
