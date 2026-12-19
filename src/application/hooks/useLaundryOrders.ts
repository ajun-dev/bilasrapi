import { useCallback, useMemo, useState } from 'react';
import { ORDER_STAGES } from '../../domain/constants/laundryConstants';
import type {
  BookingFormInput,
  LaundryEstimate,
  LaundryOrder,
} from '../../domain/entities/laundryTypes';
import { trackingQuerySchema } from '../../domain/entities/schemas';
import type { LaundryOrderRepository } from '../../domain/ports/laundryOrderRepository';
import { computeEstimatedCompletion, getNowIsoInWib } from '../../domain/services/laundryEstimator';
import {
  advanceOrderStage,
  generateTrackingCode,
  getOrderStageMeta,
} from '../../domain/services/orderStateMachine';

export interface CreateOrderParams {
  readonly booking: BookingFormInput;
  readonly estimate: LaundryEstimate;
  readonly includeCourierDelivery: boolean;
}

export interface UseLaundryOrdersResult {
  readonly orders: readonly LaundryOrder[];
  readonly selectedOrder: LaundryOrder | null;
  readonly searchQuery: string;
  readonly searchError: string | null;
  readonly notFoundCode: string | null;
  readonly storageWarning: boolean;
  readonly statusAnnouncement: string;
  readonly selectOrderById: (orderId: string) => void;
  readonly searchByTrackingCode: (rawQuery: string) => void;
  readonly clearSearch: () => void;
  readonly createOrder: (params: CreateOrderParams) => LaundryOrder;
  readonly advanceOrderById: (orderId: string) => LaundryOrder | null;
}

function createOrderId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `order-${Date.now()}`;
}

export function useLaundryOrders(repository: LaundryOrderRepository): UseLaundryOrdersResult {
  const [orders, setOrders] = useState<readonly LaundryOrder[]>(() => repository.getAll());
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    () => repository.getAll()[0]?.id ?? null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);
  const [notFoundCode, setNotFoundCode] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<boolean>(() =>
    repository.hasStorageWarning(),
  );
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const selectedOrder = useMemo<LaundryOrder | null>(() => {
    if (notFoundCode !== null) {
      return null;
    }
    if (selectedOrderId === null) {
      return orders[0] ?? null;
    }
    return orders.find((order) => order.id === selectedOrderId) ?? orders[0] ?? null;
  }, [notFoundCode, orders, selectedOrderId]);

  const selectOrderById = useCallback((orderId: string) => {
    setNotFoundCode(null);
    setSearchError(null);
    setSelectedOrderId(orderId);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchError(null);
    setNotFoundCode(null);
  }, []);

  const searchByTrackingCode = useCallback(
    (rawQuery: string) => {
      setSearchQuery(rawQuery);
      const parsed = trackingQuerySchema.safeParse(rawQuery);
      if (!parsed.success) {
        setSearchError(parsed.error.issues[0]?.message ?? 'Format kode pelacakan tidak valid.');
        setNotFoundCode(null);
        return;
      }

      setSearchError(null);
      if (parsed.data.length === 0) {
        setNotFoundCode(null);
        return;
      }

      const found = repository.findByTrackingCode(parsed.data);
      if (found === null) {
        setNotFoundCode(parsed.data);
        setStatusAnnouncement(`Pesanan dengan kode ${parsed.data} tidak ditemukan.`);
        return;
      }

      setNotFoundCode(null);
      setSelectedOrderId(found.id);
      setStatusAnnouncement(
        `Pesanan ${found.trackingCode} atas nama ${found.customerName} ditemukan.`,
      );
    },
    [repository],
  );

  const createOrder = useCallback(
    (params: CreateOrderParams): LaundryOrder => {
      const nowIso = getNowIsoInWib();
      const pickupYear = Number.parseInt(params.booking.pickupDate.slice(0, 4), 10) || 2026;
      const seedInput = [
        params.booking.customerName,
        params.booking.whatsappNumber,
        params.booking.pickupDate,
        params.booking.pickupSlot,
        nowIso,
        String(orders.length),
      ].join('|');

      let trackingCode = generateTrackingCode({ year: pickupYear, seedInput });
      let attempt = 1;
      while (repository.findByTrackingCode(trackingCode) !== null && attempt <= 10) {
        trackingCode = generateTrackingCode({
          year: pickupYear,
          seedInput: `${seedInput}#${attempt}`,
        });
        attempt += 1;
      }

      const estimatedCompletionIso = computeEstimatedCompletion({
        pickupDateIso: params.booking.pickupDate,
        pickupSlot: params.booking.pickupSlot,
        turnaroundHours: params.estimate.maxTurnaroundHours,
      });

      const firstStage = ORDER_STAGES[0];
      const newOrder: LaundryOrder = {
        id: createOrderId(),
        trackingCode,
        createdAtIso: nowIso,
        customerName: params.booking.customerName,
        whatsappNumber: params.booking.whatsappNumber,
        address: params.booking.address,
        pickupDate: params.booking.pickupDate,
        pickupSlot: params.booking.pickupSlot,
        careNotes: params.booking.careNotes,
        estimatedCompletionIso,
        turnaroundHours: params.estimate.maxTurnaroundHours,
        lineItems: params.estimate.lineItems,
        subtotalIdr: params.estimate.subtotalIdr,
        deliveryFeeIdr: params.estimate.deliveryFeeIdr,
        totalIdr: params.estimate.totalIdr,
        includeCourierDelivery: params.includeCourierDelivery,
        currentStage: firstStage.id,
        stageHistory: [
          {
            stage: firstStage.id,
            timestampIso: nowIso,
            note: firstStage.logNote,
          },
        ],
        isSimulatedDemo: false,
      };

      const updatedOrders = repository.save(newOrder);
      setOrders(updatedOrders);
      setSelectedOrderId(newOrder.id);
      setNotFoundCode(null);
      setSearchError(null);
      setStorageWarning(repository.hasStorageWarning());
      setStatusAnnouncement(
        `Pesanan simulasi ${newOrder.trackingCode} berhasil dibuat dan tersimpan di peramban.`,
      );
      return newOrder;
    },
    [orders.length, repository],
  );

  const advanceOrderById = useCallback(
    (orderId: string): LaundryOrder | null => {
      const target = orders.find((order) => order.id === orderId);
      if (target === undefined) {
        return null;
      }
      const nextOrder = advanceOrderStage({
        order: target,
        timestampIso: getNowIsoInWib(),
      });
      if (nextOrder === target) {
        return target;
      }

      const updatedOrders = repository.update(nextOrder);
      const nextStageMeta = getOrderStageMeta(nextOrder.currentStage);
      setOrders(updatedOrders);
      setStorageWarning(repository.hasStorageWarning());
      setStatusAnnouncement(
        `Status pesanan ${nextOrder.trackingCode} diperbarui ke tahap ${nextStageMeta.stepNumber}: ${nextStageMeta.label}.`,
      );
      return nextOrder;
    },
    [orders, repository],
  );

  return {
    orders,
    selectedOrder,
    searchQuery,
    searchError,
    notFoundCode,
    storageWarning,
    statusAnnouncement,
    selectOrderById,
    searchByTrackingCode,
    clearSearch,
    createOrder,
    advanceOrderById,
  };
}
