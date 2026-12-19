import { useCallback, useEffect, useState } from 'react';
import type { ProblemDetails, ServiceCatalog } from '../../domain/entities/laundryTypes';
import type { ServiceCatalogProvider } from '../../domain/ports/serviceCatalogProvider';

export interface UseServiceCatalogState {
  readonly status: 'loading' | 'ready';
  readonly catalog: ServiceCatalog | null;
  readonly source: 'remote' | 'fallback' | null;
  readonly problem: ProblemDetails | null;
  readonly reload: () => void;
}

export function useServiceCatalog(provider: ServiceCatalogProvider): UseServiceCatalogState {
  const [status, setStatus] = useState<'loading' | 'ready'>('loading');
  const [catalog, setCatalog] = useState<ServiceCatalog | null>(null);
  const [source, setSource] = useState<'remote' | 'fallback' | null>(null);
  const [problem, setProblem] = useState<ProblemDetails | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const reload = useCallback(() => {
    setReloadNonce((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function load(): Promise<void> {
      setStatus('loading');
      try {
        const result = await provider.fetchCatalog(controller.signal);
        if (!isActive) {
          return;
        }
        setCatalog(result.catalog);
        setSource(result.source);
        setProblem(result.problem ?? null);
        setStatus('ready');
      } catch (error: unknown) {
        if (!isActive) {
          return;
        }
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setStatus('ready');
      }
    }

    void load();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [provider, reloadNonce]);

  return {
    status,
    catalog,
    source,
    problem,
    reload,
  };
}
