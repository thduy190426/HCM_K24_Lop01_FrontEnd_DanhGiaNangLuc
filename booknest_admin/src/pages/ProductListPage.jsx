import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import Layout from '../components/Layout.jsx';
import ProductTable from '../components/ProductTable.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_LIMIT = 8;

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const qParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';
  const statusParam = searchParams.get('status') || '';
  const rawPage = Number(searchParams.get('page'));
  const pageParam = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebounce(searchInput, 500);

  const [categories, setCategories] = useState([]);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toast, setToast] = useState('');

  const { data: products, total, loading, error, reload } = useProductSearch({
    q: qParam,
    category: categoryParam,
    status: statusParam,
    page: pageParam,
    limit: PAGE_LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  useEffect(() => {
    const trimmedInput = searchInput.trim();
    const trimmedDebounced = debouncedSearch.trim();
    if (trimmedDebounced === trimmedInput && trimmedDebounced !== qParam) {
      updateParams({ q: trimmedDebounced, page: 1 });
    }
  }, [debouncedSearch, searchInput, qParam]);

  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      navigate(
        { pathname: location.pathname, search: location.search },
        { replace: true, state: {} },
      );
    }
  }, [location.state, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  function updateParams(updates) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  }

  function handleCategoryChange(e) {
    updateParams({ category: e.target.value, page: 1 });
  }

  function handleStatusChange(e) {
    updateParams({ status: e.target.value, page: 1 });
  }

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages) return;
    updateParams({ page: nextPage });
  }

  async function handleConfirmDelete() {
    if (!deletingProduct || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      setDeletingProduct(null);
      setToast('Đã xoá sản phẩm');
      reload();
    } catch (err) {
      setDeletingProduct(null);
      setDeleteError(err.response?.data?.message || 'Không thể xoá sản phẩm');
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

      <div className="filter-bar">
        <input
          type="text"
          className="filter-search"
          data-testid="search-input"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Tìm theo tên hoặc SKU..."
          aria-label="Tìm kiếm sản phẩm"
        />
        <select
          className="filter-select"
          data-testid="category-filter"
          value={categoryParam}
          onChange={handleCategoryChange}
          aria-label="Lọc theo danh mục"
        >
          <option value="">Tất cả</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          className="filter-select"
          data-testid="status-filter"
          value={statusParam}
          onChange={handleStatusChange}
          aria-label="Lọc theo trạng thái"
        >
          <option value="">Tất cả</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
      </div>

      {deleteError && (
        <div className="form-general-error" data-testid="error-message">
          {deleteError}
        </div>
      )}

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
            onClick={reload}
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

      {!loading && !error && (
        <div className="pagination" data-testid="pagination">
          <button
            type="button"
            className="btn-secondary"
            data-testid="page-prev"
            disabled={pageParam <= 1}
            onClick={() => handlePageChange(pageParam - 1)}
          >
            Trước
          </button>
          <span className="page-current" data-testid="page-current">
            {pageParam} / {totalPages}
          </span>
          <button
            type="button"
            className="btn-secondary"
            data-testid="page-next"
            disabled={pageParam >= totalPages}
            onClick={() => handlePageChange(pageParam + 1)}
          >
            Sau
          </button>
        </div>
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
