import type { ProblemDetails, ServiceCatalog } from '../entities/laundryTypes';

export interface CatalogFetchResult {
  readonly catalog: ServiceCatalog;
  readonly source: 'remote' | 'fallback';
  readonly problem?: ProblemDetails;
}

export interface ServiceCatalogProvider {
  fetchCatalog(signal?: AbortSignal): Promise<CatalogFetchResult>;
}
