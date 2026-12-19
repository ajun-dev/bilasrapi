import { z } from 'zod';
import { HALF_KG_UNITS_PER_KG } from '../constants/laundryConstants';

const INDONESIAN_WHATSAPP_PATTERN = /^(?:08|\+628)[0-9]{8,12}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TRACKING_CODE_PATTERN = /^#?BR-\d{4}-[A-Z0-9]{4}$/i;

export const deliveryPolicySchema = z
  .object({
    freeThresholdIdr: z.number().int().min(0),
    standardFeeIdr: z.number().int().min(0),
  })
  .strict();

export const laundryServiceSchema = z
  .object({
    id: z.string().min(3).max(64),
    category: z.enum(['kiloan', 'satuan']),
    pricingModel: z.enum(['per_kg', 'per_item']),
    name: z.string().min(2).max(80),
    description: z.string().min(5).max(200),
    unitPriceIdr: z.number().int().min(1000),
    turnaroundHours: z.union([z.literal(6), z.literal(24), z.literal(48)]),
    unitLabel: z.string().min(1).max(24),
    recommendedFor: z.array(z.string().min(1)).readonly(),
    badge: z.string().max(32).optional(),
  })
  .strict()
  .superRefine((service, ctx) => {
    if (service.pricingModel === 'per_kg' && service.unitPriceIdr % HALF_KG_UNITS_PER_KG !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['unitPriceIdr'],
        message: 'Tarif per kilogram harus bilangan genap agar perhitungan per 0,5 kg presisi.',
      });
    }
  });

export const laundryAddOnSchema = z
  .object({
    id: z.string().min(3).max(64),
    name: z.string().min(2).max(80),
    description: z.string().min(5).max(200),
    pricingModel: z.enum(['per_kg', 'per_item']),
    unitPriceIdr: z.number().int().min(1000),
  })
  .strict()
  .superRefine((addOn, ctx) => {
    if (addOn.pricingModel === 'per_kg' && addOn.unitPriceIdr % HALF_KG_UNITS_PER_KG !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['unitPriceIdr'],
        message: 'Tarif layanan tambahan per kilogram harus bilangan genap.',
      });
    }
  });

export const serviceCatalogSchema = z
  .object({
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    currency: z.literal('IDR'),
    updatedAt: z.string().min(10),
    deliveryPolicy: deliveryPolicySchema,
    services: z.array(laundryServiceSchema).min(1),
    addOns: z.array(laundryAddOnSchema).min(1),
  })
  .strict();

export const problemDetailsSchema = z
  .object({
    type: z.string().min(1),
    title: z.string().min(1),
    status: z.number().int().min(400).max(599),
    detail: z.string().min(1),
    instance: z.string().min(1).optional(),
  })
  .strict();

export const orderStageIdSchema = z.enum([
  'picked_up',
  'weighed_and_washed',
  'dried_and_ironed',
  'quality_checked',
  'ready_for_delivery',
]);

export const pickupSlotIdSchema = z.enum(['morning', 'afternoon', 'evening']);

export const estimateLineItemSchema = z
  .object({
    id: z.string().min(1),
    label: z.string().min(1),
    quantityLabel: z.string().min(1),
    unitPriceIdr: z.number().int().min(0),
    lineTotalIdr: z.number().int().min(0),
    kind: z.enum(['kiloan', 'satuan', 'addon']),
  })
  .strict();

export const orderStageLogEntrySchema = z
  .object({
    stage: orderStageIdSchema,
    timestampIso: z.string().min(10),
    note: z.string().min(1).max(200),
  })
  .strict();

export const laundryOrderSchema = z
  .object({
    id: z.string().min(3),
    trackingCode: z.string().regex(/^#BR-\d{4}-[A-Z0-9]{4}$/),
    createdAtIso: z.string().min(10),
    customerName: z.string().min(2).max(50),
    whatsappNumber: z.string().regex(INDONESIAN_WHATSAPP_PATTERN),
    address: z.string().min(10).max(160),
    pickupDate: z.string().regex(ISO_DATE_PATTERN),
    pickupSlot: pickupSlotIdSchema,
    careNotes: z.string().max(100),
    estimatedCompletionIso: z.string().min(10),
    turnaroundHours: z.union([z.literal(6), z.literal(24), z.literal(48)]),
    lineItems: z.array(estimateLineItemSchema).min(1),
    subtotalIdr: z.number().int().min(0),
    deliveryFeeIdr: z.number().int().min(0),
    totalIdr: z.number().int().min(0),
    includeCourierDelivery: z.boolean(),
    currentStage: orderStageIdSchema,
    stageHistory: z.array(orderStageLogEntrySchema).min(1),
    isSimulatedDemo: z.boolean(),
  })
  .strict();

export const laundryOrderListSchema = z.array(laundryOrderSchema);

export function normalizeWhatsappNumber(raw: string): string {
  return raw.trim().replace(/[\s-]/g, '');
}

export function normalizeTrackingCodeQuery(raw: string): string {
  const cleaned = raw.trim().toUpperCase();
  if (cleaned.length === 0) {
    return '';
  }
  return cleaned.startsWith('#') ? cleaned : `#${cleaned}`;
}

export const trackingQuerySchema = z
  .string()
  .trim()
  .max(20, 'Kode pelacakan terlalu panjang (maksimal 20 karakter).')
  .refine(
    (value) => value.length === 0 || TRACKING_CODE_PATTERN.test(value),
    'Format kode tidak valid. Gunakan format #BR-YYYY-XXXX (contoh: #BR-2026-K4M9).',
  )
  .transform(normalizeTrackingCodeQuery);

/**
 * Factory accepting `minPickupDateIso` (YYYY-MM-DD in WIB) so date validation
 * remains pure and deterministic across timezones and automated tests.
 */
export function createBookingFormSchema(minPickupDateIso: string): z.ZodType<{
  customerName: string;
  whatsappNumber: string;
  address: string;
  pickupDate: string;
  pickupSlot: 'morning' | 'afternoon' | 'evening';
  careNotes: string;
}> {
  return z.object({
    customerName: z
      .string()
      .trim()
      .min(2, 'Nama pelanggan minimal 2 karakter.')
      .max(50, 'Nama pelanggan maksimal 50 karakter.'),
    whatsappNumber: z
      .string()
      .transform(normalizeWhatsappNumber)
      .refine(
        (value) => INDONESIAN_WHATSAPP_PATTERN.test(value),
        'Masukkan nomor WhatsApp Indonesia yang valid (awalan 08 atau +628, 10–14 digit).',
      ),
    address: z
      .string()
      .trim()
      .min(10, 'Alamat & patokan minimal 10 karakter agar kurir mudah menemukan lokasi.')
      .max(160, 'Alamat & patokan maksimal 160 karakter.'),
    pickupDate: z
      .string()
      .regex(ISO_DATE_PATTERN, 'Pilih tanggal penjemputan yang valid.')
      .refine((value) => value >= minPickupDateIso, 'Tanggal penjemputan minimal hari ini (WIB).'),
    pickupSlot: pickupSlotIdSchema,
    careNotes: z.string().trim().max(100, 'Catatan perawatan maksimal 100 karakter.'),
  });
}
