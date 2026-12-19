import {
  ADDON_ID_HYPOALLERGENIC,
  ADDON_ID_STAIN_REMOVAL,
  HALF_KG_UNITS_PER_KG,
  MAX_KILOAN_HALF_KG_UNITS,
  MAX_SATUAN_ITEM_QUANTITY,
  MAX_STAIN_REMOVAL_ITEMS,
  MIN_KILOAN_HALF_KG_UNITS,
  PICKUP_SLOTS,
  WIB_UTC_OFFSET,
} from '../constants/laundryConstants';
import type {
  EstimateInput,
  EstimateLineItem,
  LaundryAddOn,
  LaundryEstimate,
  LaundryService,
  PickupSlotId,
  PricingModel,
  ServiceCatalog,
  TurnaroundHours,
} from '../entities/laundryTypes';

type PricingStrategy = (params: { units: number; unitPriceIdr: number }) => number;

/**
 * Open/Closed pricing strategy map: new pricing models extend this map
 * without altering the core estimator aggregation routine.
 */
const PRICING_STRATEGIES: Readonly<Record<PricingModel, PricingStrategy>> = {
  per_kg: ({ units, unitPriceIdr }) => calculateHalfKgPriceIdr(units, unitPriceIdr),
  per_item: ({ units, unitPriceIdr }) => calculatePerItemPriceIdr(units, unitPriceIdr),
};

export function clampHalfKgUnits(units: number): number {
  const integerUnits = Math.trunc(units);
  if (integerUnits <= 0) {
    return 0;
  }
  return Math.min(MAX_KILOAN_HALF_KG_UNITS, Math.max(MIN_KILOAN_HALF_KG_UNITS, integerUnits));
}

export function clampItemQuantity(
  quantity: number,
  maxQuantity = MAX_SATUAN_ITEM_QUANTITY,
): number {
  const integerQty = Math.trunc(quantity);
  return Math.min(maxQuantity, Math.max(0, integerQty));
}

/**
 * Computes exact integer IDR cost from integer half-kilogram units.
 * Avoids floating-point multiplication (e.g., 0.5 * 3) completely.
 */
export function calculateHalfKgPriceIdr(halfKgUnits: number, pricePerKgIdr: number): number {
  if (!Number.isInteger(halfKgUnits) || halfKgUnits < 0) {
    throw new RangeError('halfKgUnits must be a non-negative integer.');
  }
  if (!Number.isInteger(pricePerKgIdr) || pricePerKgIdr < 0) {
    throw new RangeError('pricePerKgIdr must be a non-negative integer.');
  }
  if (pricePerKgIdr % HALF_KG_UNITS_PER_KG !== 0) {
    throw new RangeError('pricePerKgIdr must be divisible by 2 for exact half-kilogram math.');
  }
  const pricePerHalfKgIdr = pricePerKgIdr / HALF_KG_UNITS_PER_KG;
  return halfKgUnits * pricePerHalfKgIdr;
}

export function calculatePerItemPriceIdr(quantity: number, pricePerItemIdr: number): number {
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new RangeError('quantity must be a non-negative integer.');
  }
  if (!Number.isInteger(pricePerItemIdr) || pricePerItemIdr < 0) {
    throw new RangeError('pricePerItemIdr must be a non-negative integer.');
  }
  return quantity * pricePerItemIdr;
}

/**
 * Formats integer half-kilogram units into Indonesian weight notation (e.g., 7 -> "3,5 kg")
 * using pure integer division and modulo.
 */
export function formatHalfKilogramWeight(halfKgUnits: number): string {
  const safeUnits = Math.max(0, Math.trunc(halfKgUnits));
  const wholeKg = Math.trunc(safeUnits / HALF_KG_UNITS_PER_KG);
  const decimalDigit = (safeUnits % HALF_KG_UNITS_PER_KG) * 5;
  return `${wholeKg},${decimalDigit} kg`;
}

function buildKiloanLineItem(
  service: LaundryService | undefined,
  halfKgUnits: number,
): EstimateLineItem | null {
  if (service === undefined || halfKgUnits <= 0) {
    return null;
  }
  const clampedUnits = clampHalfKgUnits(halfKgUnits);
  const lineTotalIdr = PRICING_STRATEGIES[service.pricingModel]({
    units: clampedUnits,
    unitPriceIdr: service.unitPriceIdr,
  });

  return {
    id: service.id,
    label: service.name,
    quantityLabel: formatHalfKilogramWeight(clampedUnits),
    unitPriceIdr: service.unitPriceIdr,
    lineTotalIdr,
    kind: 'kiloan',
  };
}

function buildSatuanLineItems(
  services: readonly LaundryService[],
  quantities: Readonly<Record<string, number>>,
): { items: readonly EstimateLineItem[]; maxTurnaround: TurnaroundHours | null } {
  const items: EstimateLineItem[] = [];
  let maxTurnaround: TurnaroundHours | null = null;

  for (const service of services) {
    if (service.category !== 'satuan') {
      continue;
    }
    const rawQty = quantities[service.id] ?? 0;
    const qty = clampItemQuantity(rawQty);
    if (qty <= 0) {
      continue;
    }
    const lineTotalIdr = PRICING_STRATEGIES[service.pricingModel]({
      units: qty,
      unitPriceIdr: service.unitPriceIdr,
    });
    items.push({
      id: service.id,
      label: service.name,
      quantityLabel: `${qty} ${service.unitLabel}`,
      unitPriceIdr: service.unitPriceIdr,
      lineTotalIdr,
      kind: 'satuan',
    });
    if (maxTurnaround === null || service.turnaroundHours > maxTurnaround) {
      maxTurnaround = service.turnaroundHours;
    }
  }

  return { items, maxTurnaround };
}

function buildAddOnLineItems(params: {
  addOns: readonly LaundryAddOn[];
  kiloanHalfKgUnits: number;
  hasKiloanSelected: boolean;
  enableHypoallergenicFragrance: boolean;
  stainRemovalItemCount: number;
}): readonly EstimateLineItem[] {
  const items: EstimateLineItem[] = [];
  const fragranceAddOn = params.addOns.find((addOn) => addOn.id === ADDON_ID_HYPOALLERGENIC);
  const stainAddOn = params.addOns.find((addOn) => addOn.id === ADDON_ID_STAIN_REMOVAL);

  if (
    fragranceAddOn !== undefined &&
    params.enableHypoallergenicFragrance &&
    params.hasKiloanSelected &&
    params.kiloanHalfKgUnits > 0
  ) {
    const clampedUnits = clampHalfKgUnits(params.kiloanHalfKgUnits);
    items.push({
      id: fragranceAddOn.id,
      label: fragranceAddOn.name,
      quantityLabel: formatHalfKilogramWeight(clampedUnits),
      unitPriceIdr: fragranceAddOn.unitPriceIdr,
      lineTotalIdr: PRICING_STRATEGIES[fragranceAddOn.pricingModel]({
        units: clampedUnits,
        unitPriceIdr: fragranceAddOn.unitPriceIdr,
      }),
      kind: 'addon',
    });
  }

  const stainCount = clampItemQuantity(params.stainRemovalItemCount, MAX_STAIN_REMOVAL_ITEMS);
  if (stainAddOn !== undefined && stainCount > 0) {
    items.push({
      id: stainAddOn.id,
      label: stainAddOn.name,
      quantityLabel: `${stainCount} item`,
      unitPriceIdr: stainAddOn.unitPriceIdr,
      lineTotalIdr: PRICING_STRATEGIES[stainAddOn.pricingModel]({
        units: stainCount,
        unitPriceIdr: stainAddOn.unitPriceIdr,
      }),
      kind: 'addon',
    });
  }

  return items;
}

export function calculateLaundryEstimate(params: {
  catalog: ServiceCatalog;
  input: EstimateInput;
}): LaundryEstimate {
  const { catalog, input } = params;
  const selectedKiloan =
    input.kiloanServiceId !== null
      ? catalog.services.find(
          (service) => service.id === input.kiloanServiceId && service.category === 'kiloan',
        )
      : undefined;

  const kiloanLine = buildKiloanLineItem(selectedKiloan, input.kiloanHalfKgUnits);
  const satuanResult = buildSatuanLineItems(catalog.services, input.satuanQuantities);
  const hasCoreServices = kiloanLine !== null || satuanResult.items.length > 0;

  const addOnLines = hasCoreServices
    ? buildAddOnLineItems({
        addOns: catalog.addOns,
        kiloanHalfKgUnits: input.kiloanHalfKgUnits,
        hasKiloanSelected: kiloanLine !== null,
        enableHypoallergenicFragrance: input.enableHypoallergenicFragrance,
        stainRemovalItemCount: input.stainRemovalItemCount,
      })
    : [];

  const lineItems: EstimateLineItem[] = [
    ...(kiloanLine !== null ? [kiloanLine] : []),
    ...satuanResult.items,
    ...addOnLines,
  ];

  const subtotalIdr = lineItems.reduce((sum, item) => sum + item.lineTotalIdr, 0);
  const { freeThresholdIdr, standardFeeIdr } = catalog.deliveryPolicy;
  const isFreeDelivery = input.includeCourierDelivery && subtotalIdr >= freeThresholdIdr;
  const deliveryFeeIdr =
    input.includeCourierDelivery && subtotalIdr > 0 && !isFreeDelivery ? standardFeeIdr : 0;
  const remainingForFreeDeliveryIdr =
    input.includeCourierDelivery && subtotalIdr > 0 && subtotalIdr < freeThresholdIdr
      ? freeThresholdIdr - subtotalIdr
      : 0;

  const turnaroundCandidates: TurnaroundHours[] = [];
  if (selectedKiloan !== undefined && kiloanLine !== null) {
    turnaroundCandidates.push(selectedKiloan.turnaroundHours);
  }
  if (satuanResult.maxTurnaround !== null) {
    turnaroundCandidates.push(satuanResult.maxTurnaround);
  }

  const maxTurnaroundHours: TurnaroundHours =
    turnaroundCandidates.length > 0
      ? turnaroundCandidates.reduce<TurnaroundHours>((max, hours) => (hours > max ? hours : max), 6)
      : 48;

  return {
    lineItems,
    subtotalIdr,
    deliveryFeeIdr,
    totalIdr: subtotalIdr + deliveryFeeIdr,
    isFreeDelivery,
    remainingForFreeDeliveryIdr,
    maxTurnaroundHours,
    hasSelectedItems: hasCoreServices,
  };
}

function padTwoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Computes estimated completion timestamp in WIB (UTC+07:00) by adding the
 * maximum turnaround duration (6h / 24h / 48h) to the end of the selected pickup slot.
 */
export function computeEstimatedCompletion(params: {
  pickupDateIso: string;
  pickupSlot: PickupSlotId;
  turnaroundHours: TurnaroundHours;
}): string {
  const slotMeta = PICKUP_SLOTS.find((slot) => slot.id === params.pickupSlot) ?? PICKUP_SLOTS[0];
  const baseDate = new Date(
    `${params.pickupDateIso}T${padTwoDigits(slotMeta.endHourWib)}:00:00${WIB_UTC_OFFSET}`,
  );
  const completedMs = baseDate.getTime() + params.turnaroundHours * 60 * 60 * 1000;
  // Convert to WIB local wall-clock fields (+7 hours from UTC) for deterministic ISO output.
  const wibWallDate = new Date(completedMs + 7 * 60 * 60 * 1000);
  const year = wibWallDate.getUTCFullYear();
  const month = padTwoDigits(wibWallDate.getUTCMonth() + 1);
  const day = padTwoDigits(wibWallDate.getUTCDate());
  const hour = padTwoDigits(wibWallDate.getUTCHours());
  const minute = padTwoDigits(wibWallDate.getUTCMinutes());

  return `${year}-${month}-${day}T${hour}:${minute}:00${WIB_UTC_OFFSET}`;
}

export function getTodayIsoInWib(now: Date = new Date()): string {
  const wibWallDate = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const year = wibWallDate.getUTCFullYear();
  const month = padTwoDigits(wibWallDate.getUTCMonth() + 1);
  const day = padTwoDigits(wibWallDate.getUTCDate());
  return `${year}-${month}-${day}`;
}

export function getNowIsoInWib(now: Date = new Date()): string {
  const wibWallDate = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const year = wibWallDate.getUTCFullYear();
  const month = padTwoDigits(wibWallDate.getUTCMonth() + 1);
  const day = padTwoDigits(wibWallDate.getUTCDate());
  const hour = padTwoDigits(wibWallDate.getUTCHours());
  const minute = padTwoDigits(wibWallDate.getUTCMinutes());
  const second = padTwoDigits(wibWallDate.getUTCSeconds());
  return `${year}-${month}-${day}T${hour}:${minute}:${second}${WIB_UTC_OFFSET}`;
}
