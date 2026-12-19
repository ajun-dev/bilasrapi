import {
  CATALOG_REQUEST_TIMEOUT_MS,
  SERVICE_CATALOG_ENDPOINT,
} from '../../domain/constants/laundryConstants';
import type { ServiceCatalog } from '../../domain/entities/laundryTypes';
import { serviceCatalogSchema } from '../../domain/entities/schemas';
import type {
  CatalogFetchResult,
  ServiceCatalogProvider,
} from '../../domain/ports/serviceCatalogProvider';
import { FALLBACK_SERVICE_CATALOG } from '../data/fallbackServiceCatalog';
import {
  createProblemDetails,
  normalizeUnknownErrorToProblem,
  tryParseProblemDetails,
} from './problemDetails';

export interface HttpServiceCatalogOptions {
  readonly endpoint?: string;
  readonly timeoutMs?: number;
  readonly fetchFn?: typeof fetch;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException
    ? error.name === 'AbortError'
    : error instanceof Error && error.name === 'AbortError';
}

export class HttpServiceCatalogProvider implements ServiceCatalogProvider {
  private readonly endpoint: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  public constructor(options: HttpServiceCatalogOptions = {}) {
    this.endpoint = options.endpoint ?? SERVICE_CATALOG_ENDPOINT;
    this.timeoutMs = options.timeoutMs ?? CATALOG_REQUEST_TIMEOUT_MS;
    this.fetchFn = options.fetchFn ?? ((input, init) => fetch(input, init));
  }

  public async fetchCatalog(externalSignal?: AbortSignal): Promise<CatalogFetchResult> {
    const timeoutController = new AbortController();
    const timeoutState = { expired: false };

    const timerId = setTimeout(() => {
      timeoutState.expired = true;
      timeoutController.abort();
    }, this.timeoutMs);

    const onExternalAbort = (): void => {
      timeoutController.abort();
    };

    if (externalSignal !== undefined) {
      if (externalSignal.aborted) {
        clearTimeout(timerId);
        throw new DOMException('Request aborted by caller', 'AbortError');
      }
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
      const response = await this.fetchFn(this.endpoint, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: timeoutController.signal,
      });

      if (!response.ok) {
        let serverProblem = null;
        try {
          const errorJson: unknown = await response.json();
          serverProblem = tryParseProblemDetails(errorJson);
        } catch {
          serverProblem = null;
        }

        const problem =
          serverProblem ??
          createProblemDetails({
            slug: 'catalog-http-error',
            title: response.statusText || 'HTTP Error',
            status: response.status >= 400 && response.status <= 599 ? response.status : 500,
            detail: `Failed to fetch service catalog with HTTP status ${response.status}.`,
            instance: this.endpoint,
          });

        return {
          catalog: FALLBACK_SERVICE_CATALOG,
          source: 'fallback',
          problem,
        };
      }

      const rawPayload: unknown = await response.json();
      const validated = serviceCatalogSchema.safeParse(rawPayload);

      if (!validated.success) {
        const problem = createProblemDetails({
          slug: 'catalog-schema-invalid',
          title: 'Unprocessable Content',
          status: 422,
          detail: validated.error.issues[0]?.message ?? 'Catalog payload failed Zod validation.',
          instance: this.endpoint,
        });
        return {
          catalog: FALLBACK_SERVICE_CATALOG,
          source: 'fallback',
          problem,
        };
      }

      return {
        catalog: validated.data as ServiceCatalog,
        source: 'remote',
      };
    } catch (error: unknown) {
      if (externalSignal?.aborted === true) {
        throw error;
      }

      if (timeoutState.expired || isAbortError(error)) {
        const problem = createProblemDetails({
          slug: 'request-timeout',
          title: 'Gateway Timeout',
          status: 504,
          detail: 'Catalog request exceeded timeout threshold.',
          instance: this.endpoint,
        });
        return {
          catalog: FALLBACK_SERVICE_CATALOG,
          source: 'fallback',
          problem,
        };
      }

      const problem = normalizeUnknownErrorToProblem({
        error,
        instance: this.endpoint,
      });
      return {
        catalog: FALLBACK_SERVICE_CATALOG,
        source: 'fallback',
        problem,
      };
    } finally {
      clearTimeout(timerId);
      if (externalSignal !== undefined) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  }
}
