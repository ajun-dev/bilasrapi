import type { LaundryOrder } from '../entities/laundryTypes';

export interface LaundryOrderRepository {
  getAll(): readonly LaundryOrder[];
  findByTrackingCode(trackingCode: string): LaundryOrder | null;
  save(order: LaundryOrder): readonly LaundryOrder[];
  update(order: LaundryOrder): readonly LaundryOrder[];
  hasStorageWarning(): boolean;
}
