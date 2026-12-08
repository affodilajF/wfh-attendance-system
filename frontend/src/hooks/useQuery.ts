import { toApiError, type ApiError } from '@/lib/error';
import { useEffect, useRef, useState } from 'react';

interface QueryState<R> {
  key: string;
  nonce: number;
  data?: R;
  error?: ApiError;
}

export function useQuery<R, P>(fetcher: (params: P, signal: AbortSignal) => Promise<R>, params: P) {
  const key = JSON.stringify(params);
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState<QueryState<R> | null>(null);

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    const controller = new AbortController();
    fetcherRef
      .current(JSON.parse(key) as P, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ key, nonce, data });
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setState({ key, nonce, error: toApiError(err) });
      });
    return () => controller.abort();
  }, [key, nonce]);

  const current = state && state.key === key && state.nonce === nonce ? state : null;

  return {
    data: current?.data,
    error: current?.error ?? null,
    loading: current === null,
    reload: () => setNonce((n) => n + 1),
  };
}
