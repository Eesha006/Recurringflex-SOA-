import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from './api/client.js';

/** Load data from the backend on mount; exposes reload() so pages can refresh after every action. */
export function useLoad(fetcher) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await fetcher());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload };
}

export const fmtDate = (v) => (v ? new Date(v).toLocaleString() : '—');
