export const APP_VERSION = '1.0.0' as const;
export const CURRENCY_CODE = 'IDR' as const;
export const LOCALE_ID = 'id-ID' as const;
export const TIMEZONE_WIB = 'Asia/Jakarta' as const;
export const WIB_UTC_OFFSET = '+07:00' as const;

/**
 * Laundry weight is tracked strictly in integer half-kilogram units (1 unit = 0.5 kg)
 * to eliminate IEEE 754 floating-point precision drift during multiplication and addition.
 */
export const HALF_KG_UNITS_PER_KG = 2;
export const MIN_KILOAN_HALF_KG_UNITS = 2; // 1.0 kg
export const MAX_KILOAN_HALF_KG_UNITS = 60; // 30.0 kg
export const DEFAULT_KILOAN_HALF_KG_UNITS = 6; // 3.0 kg
export const MAX_SATUAN_ITEM_QUANTITY = 20;
export const MAX_STAIN_REMOVAL_ITEMS = 20;

export const ADDON_ID_HYPOALLERGENIC = 'addon-hypoallergenic-fragrance' as const;
export const ADDON_ID_STAIN_REMOVAL = 'addon-stain-removal' as const;

export const SERVICE_CATALOG_ENDPOINT = '/api/v1/services.json' as const;
export const CATALOG_REQUEST_TIMEOUT_MS = 6000;
export const ORDERS_STORAGE_KEY = 'bilasrapi:orders:v1' as const;
export const TRACKING_CODE_PREFIX = '#BR' as const;

export const PICKUP_SLOTS = [
  {
    id: 'morning',
    label: 'Pagi (08:00–11:00 WIB)',
    shortLabel: '08:00–11:00 WIB',
    startHourWib: 8,
    endHourWib: 11,
  },
  {
    id: 'afternoon',
    label: 'Siang (13:00–16:00 WIB)',
    shortLabel: '13:00–16:00 WIB',
    startHourWib: 13,
    endHourWib: 16,
  },
  {
    id: 'evening',
    label: 'Sore (17:00–20:00 WIB)',
    shortLabel: '17:00–20:00 WIB',
    startHourWib: 17,
    endHourWib: 20,
  },
] as const;

export const ORDER_STAGES = [
  {
    id: 'picked_up',
    stepNumber: 1,
    label: 'Dijemput Kurir',
    description: 'Kurir BilasRapi telah menerima cucian di lokasi Anda.',
    logNote: 'Cucian dijemput kurir dan dicatat masuk ke sistem.',
  },
  {
    id: 'weighed_and_washed',
    stepNumber: 2,
    label: 'Ditimbang & Dicuci',
    description: 'Cucian telah ditimbang ulang dan masuk mesin terpisah per pelanggan.',
    logNote: 'Penimbangan terverifikasi; pencucian higienis sedang berlangsung.',
  },
  {
    id: 'dried_and_ironed',
    stepNumber: 3,
    label: 'Dikeringkan & Disetrika',
    description: 'Pengeringan suhu terkontrol dan setrika uap sesuai standar serat kain.',
    logNote: 'Tahap pengeringan selesai; masuk proses setrika uap dan pelipatan.',
  },
  {
    id: 'quality_checked',
    stepNumber: 4,
    label: 'Pemeriksaan QC',
    description: 'Tim inspeksi memeriksa kebersihan noda, aroma, dan kelengkapan jumlah.',
    logNote: 'Lolos pemeriksaan kualitas (QC) dan dikemas rapi antidebu.',
  },
  {
    id: 'ready_for_delivery',
    stepNumber: 5,
    label: 'Siap Diantar / Selesai',
    description: 'Cucian siap dikirim kembali ke alamat Anda atau selesai diterima.',
    logNote: 'Pesanan siap diantar kurir ke alamat tujuan.',
  },
] as const;
