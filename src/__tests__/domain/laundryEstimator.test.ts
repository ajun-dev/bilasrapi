import { describe, expect, it } from 'vitest';
import {
  calculateHalfKgPriceIdr,
  calculateLaundryEstimate,
  computeEstimatedCompletion,
  formatHalfKilogramWeight,
} from '../../domain/services/laundryEstimator';
import { FALLBACK_SERVICE_CATALOG } from '../../infrastructure/data/fallbackServiceCatalog';

describe('laundryEstimator — integer half-kg and IDR arithmetic', () => {
  it('computes exact integer IDR for half-kilogram increments without float drift', () => {
    expect(calculateHalfKgPriceIdr(2, 8000)).toBe(8000); // 1.0 kg
    expect(calculateHalfKgPriceIdr(7, 8000)).toBe(28000); // 3.5 kg
    expect(calculateHalfKgPriceIdr(7, 3000)).toBe(10500); // 3.5 kg * Rp3.000/kg
    expect(calculateHalfKgPriceIdr(60, 18000)).toBe(540000); // 30.0 kg max
  });

  it('rejects non-integer or odd per-kg tariffs', () => {
    expect(() => calculateHalfKgPriceIdr(1.5, 8000)).toThrow(RangeError);
    expect(() => calculateHalfKgPriceIdr(3, 8001)).toThrow(RangeError);
  });

  it('formats integer half-kg units using Indonesian decimal comma', () => {
    expect(formatHalfKilogramWeight(2)).toBe('1,0 kg');
    expect(formatHalfKilogramWeight(7)).toBe('3,5 kg');
    expect(formatHalfKilogramWeight(60)).toBe('30,0 kg');
  });

  it('applies Rp10.000 courier fee when subtotal is below Rp50.000 and waives it at >= Rp50.000', () => {
    const belowThreshold = calculateLaundryEstimate({
      catalog: FALLBACK_SERVICE_CATALOG,
      input: {
        kiloanServiceId: 'kiloan-reguler-48h',
        kiloanHalfKgUnits: 9, // 4.5 kg * 8000 = 36000
        satuanQuantities: {},
        enableHypoallergenicFragrance: true, // 4.5 kg * 3000 = 13500 -> subtotal = 49500
        stainRemovalItemCount: 0,
        includeCourierDelivery: true,
      },
    });

    expect(belowThreshold.subtotalIdr).toBe(49500);
    expect(belowThreshold.isFreeDelivery).toBe(false);
    expect(belowThreshold.deliveryFeeIdr).toBe(10000);
    expect(belowThreshold.remainingForFreeDeliveryIdr).toBe(500);
    expect(belowThreshold.totalIdr).toBe(59500);

    const exactThreshold = calculateLaundryEstimate({
      catalog: FALLBACK_SERVICE_CATALOG,
      input: {
        kiloanServiceId: 'kiloan-reguler-48h',
        kiloanHalfKgUnits: 10, // 5.0 kg * 8000 = 40000
        satuanQuantities: {},
        enableHypoallergenicFragrance: false,
        stainRemovalItemCount: 2, // 2 * 8000 = 16000 -> subtotal = 56000
        includeCourierDelivery: true,
      },
    });

    expect(exactThreshold.subtotalIdr).toBe(56000);
    expect(exactThreshold.isFreeDelivery).toBe(true);
    expect(exactThreshold.deliveryFeeIdr).toBe(0);
    expect(exactThreshold.remainingForFreeDeliveryIdr).toBe(0);
    expect(exactThreshold.totalIdr).toBe(56000);
  });

  it('combines kiloan, satuan, and add-ons and takes maximum turnaround hours', () => {
    const estimate = calculateLaundryEstimate({
      catalog: FALLBACK_SERVICE_CATALOG,
      input: {
        kiloanServiceId: 'kiloan-ekspres-6h',
        kiloanHalfKgUnits: 4, // 2.0 kg * 18000 = 36000
        satuanQuantities: {
          'satuan-boneka': 1, // 25000 (24h)
        },
        enableHypoallergenicFragrance: true, // 2.0 kg * 3000 = 6000
        stainRemovalItemCount: 1, // 8000
        includeCourierDelivery: true,
      },
    });

    expect(estimate.subtotalIdr).toBe(75000);
    expect(estimate.deliveryFeeIdr).toBe(0);
    expect(estimate.totalIdr).toBe(75000);
    expect(estimate.maxTurnaroundHours).toBe(24);
    expect(estimate.lineItems).toHaveLength(4);
  });

  it('computes accurate WIB completion ISO timestamps for 6h, 24h, and 48h turnaround', () => {
    expect(
      computeEstimatedCompletion({
        pickupDateIso: '2026-12-19',
        pickupSlot: 'morning', // ends 11:00 WIB
        turnaroundHours: 6,
      }),
    ).toBe('2026-12-19T17:00:00+07:00');

    expect(
      computeEstimatedCompletion({
        pickupDateIso: '2026-12-19',
        pickupSlot: 'afternoon', // ends 16:00 WIB
        turnaroundHours: 24,
      }),
    ).toBe('2026-12-20T16:00:00+07:00');

    expect(
      computeEstimatedCompletion({
        pickupDateIso: '2026-12-19',
        pickupSlot: 'evening', // ends 20:00 WIB
        turnaroundHours: 48,
      }),
    ).toBe('2026-12-21T20:00:00+07:00');
  });
});
