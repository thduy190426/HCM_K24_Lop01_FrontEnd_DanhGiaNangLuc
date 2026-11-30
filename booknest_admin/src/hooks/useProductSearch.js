import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  const q = params.q || '';
  const category = params.category || '';
  const status = params.status || '';
  const page = params.page || 1;
  const limit = params.limit || 8;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params: { q, category, status, page, limit },
          signal: controller.signal,
        });
        setData(res.data.data);
        setTotal(res.data.total);
      } catch (err) {
        if (
          err.name === 'CanceledError' ||
          err.code === 'ERR_CANCELED' ||
          controller.signal.aborted
        ) {
          return;
        }
        setError(
          err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm',
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadCount]);

  function reload() {
    setReloadCount((prev) => prev + 1);
  }

  return { data, total, loading, error, reload };
}
