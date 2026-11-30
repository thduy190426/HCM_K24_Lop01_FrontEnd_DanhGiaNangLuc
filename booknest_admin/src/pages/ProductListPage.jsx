import ProductTable from '../components/ProductTable.jsx';
import sampleProducts from '../data/sample.js';

const sortedProducts = [...sampleProducts].sort(
  (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id,
);

export default function ProductListPage() {
  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-inner">BookNest Admin</div>
      </header>
      <main className="app-main">
        <div className="page-toolbar">
          <h1>Sản phẩm</h1>
          <button type="button" className="btn-primary" data-testid="add-button">
            Thêm sản phẩm
          </button>
        </div>
        <ProductTable products={sortedProducts} />
      </main>
    </div>
  );
}
