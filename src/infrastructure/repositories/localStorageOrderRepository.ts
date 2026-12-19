import { ORDERS_STORAGE_KEY } from '../../domain/constants/laundryConstants';
import type { LaundryOrder } from '../../domain/entities/laundryTypes';
import { laundryOrderListSchema, normalizeTrackingCodeQuery } from '../../domain/entities/schemas';
import type { LaundryOrderRepository } from '../../domain/ports/laundryOrderRepository';
import { createSeedDemoOrders } from '../data/seedDemoOrders';

export interface LocalStorageOrderRepositoryOptions {
  readonly storageKey?: string;
  readonly storage?: Storage;
  readonly seedOrdersFactory?: () => readonly LaundryOrder[];
}

export class LocalStorageOrderRepository implements LaundryOrderRepository {
  private readonly storageKey: string;
  private readonly storage: Storage | null;
  private readonly seedOrdersFactory: () => readonly LaundryOrder[];
  private memoryCache: readonly LaundryOrder[];
  private storageWarning = false;

  public constructor(options: LocalStorageOrderRepositoryOptions = {}) {
    this.storageKey = options.storageKey ?? ORDERS_STORAGE_KEY;
    this.storage = options.storage ?? LocalStorageOrderRepository.resolveBrowserStorage();
    this.seedOrdersFactory = options.seedOrdersFactory ?? createSeedDemoOrders;
    this.memoryCache = this.initializeOrders();
  }

  private static resolveBrowserStorage(): Storage | null {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
      return null;
    }
  }

  private initializeOrders(): readonly LaundryOrder[] {
    if (this.storage === null) {
      this.storageWarning = true;
      return this.seedOrdersFactory();
    }

    try {
      const rawValue = this.storage.getItem(this.storageKey);
      if (rawValue === null) {
        const seeded = this.seedOrdersFactory();
        this.persist(seeded);
        return seeded;
      }

      const parsedJson: unknown = JSON.parse(rawValue);
      const validated = laundryOrderListSchema.safeParse(parsedJson);
      if (!validated.success) {
        this.storageWarning = true;
        const recovered = this.seedOrdersFactory();
        this.persist(recovered);
        return recovered;
      }

      return validated.data;
    } catch {
      this.storageWarning = true;
      const recovered = this.seedOrdersFactory();
      this.persist(recovered);
      return recovered;
    }
  }

  private persist(orders: readonly LaundryOrder[]): void {
    this.memoryCache = orders;
    if (this.storage === null) {
      this.storageWarning = true;
      return;
    }
    try {
      this.storage.setItem(this.storageKey, JSON.stringify(orders));
    } catch {
      // Handle QuotaExceededError or private-mode write restrictions safely
      this.storageWarning = true;
    }
  }

  public getAll(): readonly LaundryOrder[] {
    return this.memoryCache;
  }

  public findByTrackingCode(trackingCode: string): LaundryOrder | null {
    const normalized = normalizeTrackingCodeQuery(trackingCode);
    if (normalized.length === 0) {
      return null;
    }
    return this.memoryCache.find((order) => order.trackingCode === normalized) ?? null;
  }

  public save(order: LaundryOrder): readonly LaundryOrder[] {
    const nextOrders = [order, ...this.memoryCache];
    this.persist(nextOrders);
    return nextOrders;
  }

  public update(order: LaundryOrder): readonly LaundryOrder[] {
    const nextOrders = this.memoryCache.map((existing) =>
      existing.id === order.id ? order : existing,
    );
    this.persist(nextOrders);
    return nextOrders;
  }

  public hasStorageWarning(): boolean {
    return this.storageWarning;
  }
}
