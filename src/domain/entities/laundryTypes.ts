import type { ORDER_STAGES, PICKUP_SLOTS } from '../constants/laundryConstants';

export type ServiceCategory = 'kiloan' | 'satuan';
export type PricingModel = 'per_kg' | 'per_item';
export type TurnaroundHours = 6 | 24 | 48;
export type PickupSlotId = (typeof PICKUP_SLOTS)[number]['id'];
export type OrderStageId = (typeof ORDER_STAGES)[number]['id'];

export interface DeliveryPolicy {
  readonly freeThresholdIdr: number;
  readonly standardFeeIdr: number;
}

export interface LaundryService {
  readonly id: string;
  readonly category: ServiceCategory;
  readonly pricingModel: PricingModel;
  readonly name: string;
  readonly description: string;
  readonly unitPriceIdr: number;
  readonly turnaroundHours: TurnaroundHours;
  readonly unitLabel: string;
  readonly recommendedFor: readonly string[];
  readonly badge?: string;
}

export interface LaundryAddOn {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly pricingModel: PricingModel;
  readonly unitPriceIdr: number;
}

export interface ServiceCatalog {
  readonly version: string;
  readonly currency: 'IDR';
  readonly updatedAt: string;
  readonly deliveryPolicy: DeliveryPolicy;
  readonly services: readonly LaundryService[];
  readonly addOns: readonly LaundryAddOn[];
}

export interface EstimateInput {
  readonly kiloanServiceId: string | null;
  readonly kiloanHalfKgUnits: number;
  readonly satuanQuantities: Readonly<Record<string, number>>;
  readonly enableHypoallergenicFragrance: boolean;
  readonly stainRemovalItemCount: number;
  readonly includeCourierDelivery: boolean;
}

export interface EstimateLineItem {
  readonly id: string;
  readonly label: string;
  readonly quantityLabel: string;
  readonly unitPriceIdr: number;
  readonly lineTotalIdr: number;
  readonly kind: 'kiloan' | 'satuan' | 'addon';
}

export interface LaundryEstimate {
  readonly lineItems: readonly EstimateLineItem[];
  readonly subtotalIdr: number;
  readonly deliveryFeeIdr: number;
  readonly totalIdr: number;
  readonly isFreeDelivery: boolean;
  readonly remainingForFreeDeliveryIdr: number;
  readonly maxTurnaroundHours: TurnaroundHours;
  readonly hasSelectedItems: boolean;
}

export interface BookingFormInput {
  readonly customerName: string;
  readonly whatsappNumber: string;
  readonly address: string;
  readonly pickupDate: string;
  readonly pickupSlot: PickupSlotId;
  readonly careNotes: string;
}

export interface OrderStageLogEntry {
  readonly stage: OrderStageId;
  readonly timestampIso: string;
  readonly note: string;
}

export interface LaundryOrder {
  readonly id: string;
  readonly trackingCode: string;
  readonly createdAtIso: string;
  readonly customerName: string;
  readonly whatsappNumber: string;
  readonly address: string;
  readonly pickupDate: string;
  readonly pickupSlot: PickupSlotId;
  readonly careNotes: string;
  readonly estimatedCompletionIso: string;
  readonly turnaroundHours: TurnaroundHours;
  readonly lineItems: readonly EstimateLineItem[];
  readonly subtotalIdr: number;
  readonly deliveryFeeIdr: number;
  readonly totalIdr: number;
  readonly includeCourierDelivery: boolean;
  readonly currentStage: OrderStageId;
  readonly stageHistory: readonly OrderStageLogEntry[];
  readonly isSimulatedDemo: boolean;
}

/**
 * RFC 9457 Problem Details for HTTP APIs.
 */
export interface ProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
  readonly instance?: string;
}

export type Iso3758SymbolCode =
  | 'wash_40'
  | 'wash_30_gentle'
  | 'wash_hand'
  | 'wash_do_not'
  | 'bleach_no'
  | 'bleach_non_chlorine'
  | 'iron_high'
  | 'iron_medium'
  | 'iron_low'
  | 'iron_do_not'
  | 'pro_wet_clean'
  | 'pro_dry_clean_p'
  | 'pro_no_dry_clean';

export interface Iso3758CareSymbol {
  readonly code: Iso3758SymbolCode;
  readonly categoryLabel: string;
  readonly label: string;
  readonly meaning: string;
}

export type FabricCategory = 'harian' | 'halus' | 'khusus';

export interface FabricCareGuideItem {
  readonly id: string;
  readonly fabricName: string;
  readonly category: FabricCategory;
  readonly categoryLabel: string;
  readonly summary: string;
  readonly symbols: readonly Iso3758CareSymbol[];
  readonly careTips: readonly string[];
  readonly recommendedServiceId: string;
  readonly recommendedServiceLabel: string;
}
