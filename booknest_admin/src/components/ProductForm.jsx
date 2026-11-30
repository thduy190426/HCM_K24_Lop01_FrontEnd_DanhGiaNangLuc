import { useState } from 'react';

const SKU_RE = /^[A-Z]{2}-\d{5}$/;

function validateForm(values) {
  const errors = {};
  const trimmedName = values.name.trim();
  if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }
  if (!SKU_RE.test(values.sku.trim())) {
    errors.sku = 'SKU phải đúng định dạng AB-12345 (2 chữ in hoa, gạch ngang, 5 chữ số)';
  }
  if (!values.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }
  const priceNum = Number(values.price);
  if (values.price === '' || Number.isNaN(priceNum) || priceNum <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }
  const stockNum = Number(values.stock);
  if (
    values.stock === '' ||
    Number.isNaN(stockNum) ||
    !Number.isInteger(stockNum) ||
    stockNum < 0
  ) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }
  return errors;
}

export default function ProductForm({
  initialValues,
  categories = [],
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({
    name: initialValues?.name ?? '',
    sku: initialValues?.sku ?? '',
    category: initialValues?.category ?? '',
    price: initialValues?.price !== undefined ? String(initialValues.price) : '',
    stock: initialValues?.stock !== undefined ? String(initialValues.stock) : '',
    status: initialValues?.status ?? 'active',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        sku: values.sku.trim(),
        category: values.category,
        price: Number(values.price),
        stock: Number(values.stock),
        status: values.status,
      });
    } catch (err) {
      const field = err.response?.data?.field;
      const message = err.response?.data?.message || 'Không thể lưu sản phẩm';
      if (field) {
        setErrors((prev) => ({ ...prev, [field]: message }));
      } else {
        setErrors((prev) => ({ ...prev, form: message }));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="product-form"
      data-testid="product-form"
      onSubmit={handleSubmit}
      noValidate
    >
      {errors.form && (
        <div className="form-general-error" data-testid="error-message">
          {errors.form}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="product-name">Tên sản phẩm</label>
        <input
          id="product-name"
          name="name"
          type="text"
          value={values.name}
          onChange={handleChange}
          placeholder="Nhập tên sản phẩm"
        />
        {errors.name && (
          <p className="field-error" data-testid="field-error-name">
            {errors.name}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="product-sku">SKU</label>
        <input
          id="product-sku"
          name="sku"
          type="text"
          value={values.sku}
          onChange={handleChange}
          placeholder="Ví dụ: VH-00001"
        />
        {errors.sku && (
          <p className="field-error" data-testid="field-error-sku">
            {errors.sku}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="product-category">Danh mục</label>
        <select
          id="product-category"
          name="category"
          value={values.category}
          onChange={handleChange}
        >
          <option value="">-- Chọn danh mục --</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="field-error" data-testid="field-error-category">
            {errors.category}
          </p>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="product-price">Giá (VNĐ)</label>
          <input
            id="product-price"
            name="price"
            type="number"
            value={values.price}
            onChange={handleChange}
            placeholder="Ví dụ: 135000"
          />
          {errors.price && (
            <p className="field-error" data-testid="field-error-price">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="product-stock">Tồn kho</label>
          <input
            id="product-stock"
            name="stock"
            type="number"
            value={values.stock}
            onChange={handleChange}
            placeholder="Ví dụ: 10"
          />
          {errors.stock && (
            <p className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </p>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="product-status">Trạng thái</label>
        <select
          id="product-status"
          name="status"
          value={values.status}
          onChange={handleChange}
        >
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
        {errors.status && (
          <p className="field-error" data-testid="field-error-status">
            {errors.status}
          </p>
        )}
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Huỷ
        </button>
        <button
          type="submit"
          className="btn-primary"
          data-testid="submit-button"
          disabled={submitting}
        >
          {submitting ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </form>
  );
}
