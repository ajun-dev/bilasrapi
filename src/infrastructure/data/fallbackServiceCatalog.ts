import type { ServiceCatalog } from '../../domain/entities/laundryTypes';

/**
 * Embedded resilient fallback catalog matching `/api/v1/services.json`
 * so BilasRapi remains usable when offline or when static API fetch fails.
 */
export const FALLBACK_SERVICE_CATALOG: ServiceCatalog = {
  version: '1.0.0',
  currency: 'IDR',
  updatedAt: '2026-12-19T08:00:00+07:00',
  deliveryPolicy: {
    freeThresholdIdr: 50000,
    standardFeeIdr: 10000,
  },
  services: [
    {
      id: 'kiloan-reguler-48h',
      category: 'kiloan',
      pricingModel: 'per_kg',
      name: 'Cuci Komplit Reguler 48 Jam',
      description:
        'Cuci terpisah per pelanggan, pengeringan terkontrol, setrika uap, dan lipat rapi beraroma segar.',
      unitPriceIdr: 8000,
      turnaroundHours: 48,
      unitLabel: 'kg',
      recommendedFor: ['Katun', 'Denim', 'Pakaian Harian'],
      badge: 'Paling Populer',
    },
    {
      id: 'kiloan-kilat-24h',
      category: 'kiloan',
      pricingModel: 'per_kg',
      name: 'Cuci Kilat 24 Jam',
      description:
        'Proses prioritas selesai keesokan hari dengan setrika uap presisi dan kemasan antidebu.',
      unitPriceIdr: 12000,
      turnaroundHours: 24,
      unitLabel: 'kg',
      recommendedFor: ['Pakaian Kerja', 'Katun', 'Seragam'],
      badge: 'Prioritas',
    },
    {
      id: 'kiloan-ekspres-6h',
      category: 'kiloan',
      pricingModel: 'per_kg',
      name: 'Cuci Ekspres 6 Jam',
      description:
        'Layanan kilat hari yang sama untuk kebutuhan mendesak dengan mesin pengering suhu rendah.',
      unitPriceIdr: 18000,
      turnaroundHours: 6,
      unitLabel: 'kg',
      recommendedFor: ['Perjalanan Dinas', 'Kebutuhan Mendesak'],
      badge: 'Tercepat',
    },
    {
      id: 'kiloan-setrika-saja',
      category: 'kiloan',
      pricingModel: 'per_kg',
      name: 'Setrika Saja',
      description:
        'Setrika uap profesional untuk pakaian yang sudah bersih agar bebas kusut dan siap pakai.',
      unitPriceIdr: 6000,
      turnaroundHours: 24,
      unitLabel: 'kg',
      recommendedFor: ['Kemeja', 'Katun', 'Batik Tulis'],
    },
    {
      id: 'satuan-bed-cover-king',
      category: 'satuan',
      pricingModel: 'per_item',
      name: 'Bed Cover King',
      description:
        'Pencucian drum berkapasitas besar, bilas higienis antitungau, dan pengeringan menyeluruh.',
      unitPriceIdr: 45000,
      turnaroundHours: 48,
      unitLabel: 'buah',
      recommendedFor: ['Linen Kamar', 'Katun'],
    },
    {
      id: 'satuan-jas-blazer',
      category: 'satuan',
      pricingModel: 'per_item',
      name: 'Jas / Blazer',
      description:
        'Perawatan wet-clean lembut menjaga struktur bahu, serat wol, batik tulis, dan sutra halus.',
      unitPriceIdr: 35000,
      turnaroundHours: 48,
      unitLabel: 'potong',
      recommendedFor: ['Wol / Rajut', 'Sutra', 'Batik Tulis'],
      badge: 'Perawatan Halus',
    },
    {
      id: 'satuan-sepatu-sneakers',
      category: 'satuan',
      pricingModel: 'per_item',
      name: 'Sepatu Sneakers',
      description:
        'Pembersihan manual sikat halus, pembersih midsole, deodorisasi, dan pengeringan alami tanpa oven.',
      unitPriceIdr: 40000,
      turnaroundHours: 48,
      unitLabel: 'pasang',
      recommendedFor: ['Sepatu Kanvas', 'Sneakers Harian'],
    },
    {
      id: 'satuan-karpet',
      category: 'satuan',
      pricingModel: 'per_item',
      name: 'Karpet',
      description:
        'Penyedotan debu mendalam, sampo serat lembut, dan pengeringan datar agar tidak berbau apek.',
      unitPriceIdr: 55000,
      turnaroundHours: 48,
      unitLabel: 'lembar',
      recommendedFor: ['Karpet Ruang Tamu', 'Sajadah Tebal'],
    },
    {
      id: 'satuan-gorden',
      category: 'satuan',
      pricingModel: 'per_item',
      name: 'Gorden',
      description:
        'Pencucian rendah putaran dan perapian lipatan uap agar serat blackout tetap terjaga.',
      unitPriceIdr: 30000,
      turnaroundHours: 48,
      unitLabel: 'helai',
      recommendedFor: ['Gorden Rumah', 'Vitrase'],
    },
    {
      id: 'satuan-boneka',
      category: 'satuan',
      pricingModel: 'per_item',
      name: 'Boneka',
      description:
        'Cuci higienis ramah anak dengan detergen lembut untuk menjaga kelembutan bulu sintetis.',
      unitPriceIdr: 25000,
      turnaroundHours: 24,
      unitLabel: 'buah',
      recommendedFor: ['Boneka Anak', 'Bantal Dekorasi'],
    },
  ],
  addOns: [
    {
      id: 'addon-hypoallergenic-fragrance',
      name: 'Pewangi Hypoallergenic',
      description: 'Formula lembut bebas pewarna, aman untuk kulit sensitif dan pakaian bayi.',
      pricingModel: 'per_kg',
      unitPriceIdr: 3000,
    },
    {
      id: 'addon-stain-removal',
      name: 'Penghilang Noda Membandel',
      description: 'Pra-perawatan enzimatik terarah untuk noda kopi, minyak, kerah, atau tinta.',
      pricingModel: 'per_item',
      unitPriceIdr: 8000,
    },
  ],
};
