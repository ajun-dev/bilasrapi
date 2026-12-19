import type { LaundryOrder } from '../../domain/entities/laundryTypes';
import { normalizeTrackingCodeQuery } from '../../domain/entities/schemas';
import type { LaundryOrderRepository } from '../../domain/ports/laundryOrderRepository';
import { createSeedDemoOrders } from '../data/seedDemoOrders';

/**
 * In-memory test double implementing `LaundryOrderRepository` (strict LSP interchangeability).
 */
export class InMemoryOrderRepository implements LaundryOrderRepository {
  private orders: readonly LaundryOrder[];

  public constructor(initialOrders: readonly LaundryOrder[] = createSeedDemoOrders()) {
    this.orders = [...initialOrders];
  }

  public getAll(): readonly LaundryOrder[] {
    return this.orders;
  }

  public findByTrackingCode(trackingCode: string): LaundryOrder | null {
    const normalized = normalizeTrackingCodeQuery(trackingCode);
    if (normalized.length === 0) {
      return null;
    }
    return this.orders.find((order) => order.trackingCode === normalized) ?? null;
  }

  public save(order: LaundryOrder): readonly LaundryOrder[] {
    this.orders = [order, ...this.orders];
    return this.orders;
  }

  public update(order: LaundryOrder): readonly LaundryOrder[] {
    this.orders = this.orders.map((existing) => (existing.id === order.id ? order : existing));
    return this.orders;
  }

  public hasStorageWarning(): boolean {
    return false;
  }
}
