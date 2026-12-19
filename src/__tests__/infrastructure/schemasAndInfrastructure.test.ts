import { describe, expect, it, vi } from 'vitest';
import {
  createBookingFormSchema,
  serviceCatalogSchema,
  trackingQuerySchema,
} from '../../domain/entities/schemas';
import { HttpServiceCatalogProvider } from '../../infrastructure/api/httpServiceCatalogProvider';
import { FALLBACK_SERVICE_CATALOG } from '../../infrastructure/data/fallbackServiceCatalog';
import { InMemoryOrderRepository } from '../../infrastructure/repositories/inMemoryOrderRepository';
import { LocalStorageOrderRepository } from '../../infrastructure/repositories/localStorageOrderRepository';

describe('Zod boundary schemas and infrastructure adapters', () => {
  it('validates booking form inputs with Bahasa Indonesia error messages', () => {
    const schema = createBookingFormSchema('2026-12-19');

    const valid = schema.safeParse({
      customerName: 'Raka Pratama',
      whatsappNumber: '+62812-3456-7890',
      address: 'Jl. Tebet Barat Dalam IV No. 22, Jakarta Selatan',
      pickupDate: '2026-12-19',
      pickupSlot: 'morning',
      careNotes: 'Tolong lipat rapi.',
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.whatsappNumber).toBe('+6281234567890');
    }

    const invalid = schema.safeParse({
      customerName: 'A',
      whatsappNumber: '0215551234',
      address: 'Pendek',
      pickupDate: '2026-12-18',
      pickupSlot: 'morning',
      careNotes: '',
    });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      const messages = invalid.error.issues.map((issue) => issue.message);
      expect(messages.some((msg) => msg.includes('minimal 2 karakter'))).toBe(true);
      expect(messages.some((msg) => msg.includes('WhatsApp Indonesia'))).toBe(true);
      expect(messages.some((msg) => msg.includes('minimal hari ini'))).toBe(true);
    }
  });

  it('normalizes and validates tracking code queries', () => {
    const parsed = trackingQuerySchema.safeParse('br-2026-k4m9');
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toBe('#BR-2026-K4M9');
    }

    const bad = trackingQuerySchema.safeParse('INVALID-123');
    expect(bad.success).toBe(false);
  });

  it('validates the embedded fallback service catalog strictly against Zod schema', () => {
    const result = serviceCatalogSchema.safeParse(FALLBACK_SERVICE_CATALOG);
    expect(result.success).toBe(true);
  });

  it('HttpServiceCatalogProvider falls back cleanly with RFC 9457 ProblemDetails on HTTP 404 or invalid schema', async () => {
    const mockFetch404 = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ message: 'not found' }), {
        status: 404,
        statusText: 'Not Found',
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const provider404 = new HttpServiceCatalogProvider({ fetchFn: mockFetch404 });
    const result404 = await provider404.fetchCatalog();

    expect(result404.source).toBe('fallback');
    expect(result404.problem?.status).toBe(404);
    expect(result404.catalog.services.length).toBeGreaterThan(0);

    const mockFetchInvalid = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ version: 'bad', currency: 'USD' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const providerInvalid = new HttpServiceCatalogProvider({ fetchFn: mockFetchInvalid });
    const resultInvalid = await providerInvalid.fetchCatalog();

    expect(resultInvalid.source).toBe('fallback');
    expect(resultInvalid.problem?.status).toBe(422);
  });

  it('LocalStorageOrderRepository seeds 2 demo orders when empty and recovers from corrupted JSON', () => {
    const backingStore = new Map<string, string>();
    const fakeStorage: Storage = {
      get length() {
        return backingStore.size;
      },
      clear: () => {
        backingStore.clear();
      },
      getItem: (key: string) => backingStore.get(key) ?? null,
      key: (index: number) => Array.from(backingStore.keys())[index] ?? null,
      removeItem: (key: string) => {
        backingStore.delete(key);
      },
      setItem: (key: string, value: string) => {
        backingStore.set(key, value);
      },
    };

    const repo = new LocalStorageOrderRepository({ storage: fakeStorage });
    expect(repo.getAll()).toHaveLength(2);
    expect(repo.findByTrackingCode('BR-2026-K4M9')?.customerName).toBe('Nadia Kusuma');
    expect(repo.hasStorageWarning()).toBe(false);

    // Corrupt storage and verify resilient recovery
    fakeStorage.setItem('bilasrapi:orders:v1', '{broken-json');
    const recoveredRepo = new LocalStorageOrderRepository({ storage: fakeStorage });
    expect(recoveredRepo.getAll()).toHaveLength(2);
    expect(recoveredRepo.hasStorageWarning()).toBe(true);

    // Verify InMemoryOrderRepository LSP interchangeability
    const memoryRepo = new InMemoryOrderRepository();
    expect(memoryRepo.getAll()).toHaveLength(2);
    expect(memoryRepo.findByTrackingCode('#BR-2026-R7T2')?.customerName).toBe('Budi Santoso');
  });
});
