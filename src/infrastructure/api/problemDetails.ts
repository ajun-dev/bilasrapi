import type { ProblemDetails } from '../../domain/entities/laundryTypes';
import { problemDetailsSchema } from '../../domain/entities/schemas';

export const PROBLEM_TYPE_PREFIX = 'https://bilasrapi.local/problems' as const;

export function createProblemDetails(params: {
  slug: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
}): ProblemDetails {
  const base: ProblemDetails = {
    type: `${PROBLEM_TYPE_PREFIX}/${params.slug}`,
    title: params.title,
    status: params.status,
    detail: params.detail,
  };
  if (params.instance !== undefined) {
    return { ...base, instance: params.instance };
  }
  return base;
}

export function normalizeUnknownErrorToProblem(params: {
  error: unknown;
  instance: string;
}): ProblemDetails {
  if (params.error instanceof Error && params.error.name === 'TimeoutError') {
    return createProblemDetails({
      slug: 'request-timeout',
      title: 'Gateway Timeout',
      status: 504,
      detail: 'The service catalog request timed out before receiving a response.',
      instance: params.instance,
    });
  }

  return createProblemDetails({
    slug: 'network-unavailable',
    title: 'Service Unavailable',
    status: 503,
    detail:
      params.error instanceof Error
        ? params.error.message
        : 'Unable to connect to the static service catalog endpoint.',
    instance: params.instance,
  });
}

export function tryParseProblemDetails(payload: unknown): ProblemDetails | null {
  const parsed = problemDetailsSchema.safeParse(payload);
  return parsed.success ? (parsed.data as ProblemDetails) : null;
}

/**
 * Maps RFC 9457 Problem Details into natural, helpful Bahasa Indonesia user notices.
 */
export function mapProblemDetailsToUserMessage(problem: ProblemDetails): string {
  if (problem.status === 404) {
    return 'Katalog layanan versi terbaru tidak ditemukan. Menampilkan daftar harga cadangan luring.';
  }
  if (problem.status === 504) {
    return 'Koneksi ke katalog layanan melebihi batas waktu. Menampilkan daftar harga cadangan luring.';
  }
  if (problem.status === 422) {
    return 'Format data katalog layanan tidak sesuai standar. Menampilkan daftar harga cadangan luring.';
  }
  return 'Katalog layanan sedang diakses dalam mode cadangan luring. Seluruh kalkulator dan fitur tetap dapat digunakan.';
}
