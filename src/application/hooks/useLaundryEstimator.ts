import { useCallback, useMemo, useState } from 'react';
import {
  DEFAULT_KILOAN_HALF_KG_UNITS,
  MAX_KILOAN_HALF_KG_UNITS,
  MAX_SATUAN_ITEM_QUANTITY,
  MAX_STAIN_REMOVAL_ITEMS,
  MIN_KILOAN_HALF_KG_UNITS,
} from '../../domain/constants/laundryConstants';
import type {
  EstimateInput,
  LaundryEstimate,
  ServiceCatalog,
} from '../../domain/entities/laundryTypes';
import {
  calculateLaundryEstimate,
  clampHalfKgUnits,
  clampItemQuantity,
} from '../../domain/services/laundryEstimator';

const INITIAL_ESTIMATE_INPUT: EstimateInput = {
  kiloanServiceId: 'kiloan-reguler-48h',
  kiloanHalfKgUnits: DEFAULT_KILOAN_HALF_KG_UNITS,
  satuanQuantities: {},
  enableHypoallergenicFragrance: false,
  stainRemovalItemCount: 0,
  includeCourierDelivery: true,
};

export interface UseLaundryEstimatorResult {
  readonly input: EstimateInput;
  readonly estimate: LaundryEstimate | null;
  readonly selectKiloanService: (serviceId: string | null) => void;
  readonly setKiloanHalfKgUnits: (units: number) => void;
  readonly stepKiloanHalfKgUnits: (delta: number) => void;
  readonly setSatuanQuantity: (serviceId: string, quantity: number) => void;
  readonly stepSatuanQuantity: (serviceId: string, delta: number) => void;
  readonly setEnableHypoallergenicFragrance: (enabled: boolean) => void;
  readonly setStainRemovalItemCount: (count: number) => void;
  readonly setIncludeCourierDelivery: (include: boolean) => void;
  readonly selectRecommendedService: (serviceId: string) => void;
  readonly resetEstimator: () => void;
}

export function useLaundryEstimator(catalog: ServiceCatalog | null): UseLaundryEstimatorResult {
  const [input, setInput] = useState<EstimateInput>(INITIAL_ESTIMATE_INPUT);

  const selectKiloanService = useCallback((serviceId: string | null) => {
    setInput((prev) => ({
      ...prev,
      kiloanServiceId: serviceId,
      kiloanHalfKgUnits:
        serviceId === null
          ? 0
          : prev.kiloanHalfKgUnits > 0
            ? prev.kiloanHalfKgUnits
            : DEFAULT_KILOAN_HALF_KG_UNITS,
    }));
  }, []);

  const setKiloanHalfKgUnits = useCallback((units: number) => {
    setInput((prev) => ({
      ...prev,
      kiloanHalfKgUnits: clampHalfKgUnits(units),
    }));
  }, []);

  const stepKiloanHalfKgUnits = useCallback((delta: number) => {
    setInput((prev) => {
      if (prev.kiloanServiceId === null) {
        return prev;
      }
      const nextUnits = Math.min(
        MAX_KILOAN_HALF_KG_UNITS,
        Math.max(MIN_KILOAN_HALF_KG_UNITS, prev.kiloanHalfKgUnits + delta),
      );
      return {
        ...prev,
        kiloanHalfKgUnits: nextUnits,
      };
    });
  }, []);

  const setSatuanQuantity = useCallback((serviceId: string, quantity: number) => {
    const clamped = clampItemQuantity(quantity, MAX_SATUAN_ITEM_QUANTITY);
    setInput((prev) => ({
      ...prev,
      satuanQuantities: {
        ...prev.satuanQuantities,
        [serviceId]: clamped,
      },
    }));
  }, []);

  const stepSatuanQuantity = useCallback((serviceId: string, delta: number) => {
    setInput((prev) => {
      const current = prev.satuanQuantities[serviceId] ?? 0;
      const clamped = clampItemQuantity(current + delta, MAX_SATUAN_ITEM_QUANTITY);
      return {
        ...prev,
        satuanQuantities: {
          ...prev.satuanQuantities,
          [serviceId]: clamped,
        },
      };
    });
  }, []);

  const setEnableHypoallergenicFragrance = useCallback((enabled: boolean) => {
    setInput((prev) => ({
      ...prev,
      enableHypoallergenicFragrance: enabled,
    }));
  }, []);

  const setStainRemovalItemCount = useCallback((count: number) => {
    const clamped = clampItemQuantity(count, MAX_STAIN_REMOVAL_ITEMS);
    setInput((prev) => ({
      ...prev,
      stainRemovalItemCount: clamped,
    }));
  }, []);

  const setIncludeCourierDelivery = useCallback((include: boolean) => {
    setInput((prev) => ({
      ...prev,
      includeCourierDelivery: include,
    }));
  }, []);

  const selectRecommendedService = useCallback(
    (serviceId: string) => {
      if (catalog === null) {
        return;
      }
      const matched = catalog.services.find((service) => service.id === serviceId);
      if (matched === undefined) {
        return;
      }
      if (matched.category === 'kiloan') {
        setInput((prev) => ({
          ...prev,
          kiloanServiceId: matched.id,
          kiloanHalfKgUnits:
            prev.kiloanHalfKgUnits >= MIN_KILOAN_HALF_KG_UNITS
              ? prev.kiloanHalfKgUnits
              : DEFAULT_KILOAN_HALF_KG_UNITS,
        }));
      } else {
        setInput((prev) => {
          const current = prev.satuanQuantities[matched.id] ?? 0;
          return {
            ...prev,
            satuanQuantities: {
              ...prev.satuanQuantities,
              [matched.id]: Math.max(1, current),
            },
          };
        });
      }
    },
    [catalog],
  );

  const resetEstimator = useCallback(() => {
    setInput(INITIAL_ESTIMATE_INPUT);
  }, []);

  const estimate = useMemo<LaundryEstimate | null>(() => {
    if (catalog === null) {
      return null;
    }
    return calculateLaundryEstimate({ catalog, input });
  }, [catalog, input]);

  return {
    input,
    estimate,
    selectKiloanService,
    setKiloanHalfKgUnits,
    stepKiloanHalfKgUnits,
    setSatuanQuantity,
    stepSatuanQuantity,
    setEnableHypoallergenicFragrance,
    setStainRemovalItemCount,
    setIncludeCourierDelivery,
    selectRecommendedService,
    resetEstimator,
  };
}
