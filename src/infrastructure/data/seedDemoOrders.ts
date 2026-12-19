import type { LaundryOrder } from '../../domain/entities/laundryTypes';

/**
 * Two realistic Indonesian demo orders pre-seeded ONLY when localStorage is empty
 * on a visitor's first visit so the Order Tracker is immediately explorable.
 */
export function createSeedDemoOrders(): readonly LaundryOrder[] {
  return [
    {
      id: 'demo-order-nadia-2026',
      trackingCode: '#BR-2026-K4M9',
      createdAtIso: '2026-12-19T08:15:00+07:00',
      customerName: 'Nadia Kusuma',
      whatsappNumber: '081294851120',
      address: 'Jl. Kemang Utara IX No. 14, Jakarta Selatan (sebelah apotek)',
      pickupDate: '2026-12-19',
      pickupSlot: 'morning',
      careNotes: 'Pisahkan kemeja putih kerja dari celana denim gelap.',
      estimatedCompletionIso: '2026-12-21T11:00:00+07:00',
      turnaroundHours: 48,
      lineItems: [
        {
          id: 'kiloan-reguler-48h',
          label: 'Cuci Komplit Reguler 48 Jam',
          quantityLabel: '4,5 kg',
          unitPriceIdr: 8000,
          lineTotalIdr: 36000,
          kind: 'kiloan',
        },
        {
          id: 'addon-hypoallergenic-fragrance',
          label: 'Pewangi Hypoallergenic',
          quantityLabel: '4,5 kg',
          unitPriceIdr: 3000,
          lineTotalIdr: 13500,
          kind: 'addon',
        },
      ],
      subtotalIdr: 49500,
      deliveryFeeIdr: 10000,
      totalIdr: 59500,
      includeCourierDelivery: true,
      currentStage: 'weighed_and_washed',
      stageHistory: [
        {
          stage: 'picked_up',
          timestampIso: '2026-12-19T09:10:00+07:00',
          note: 'Cucian dijemput kurir dan dicatat masuk ke sistem.',
        },
        {
          stage: 'weighed_and_washed',
          timestampIso: '2026-12-19T11:25:00+07:00',
          note: 'Penimbangan terverifikasi (4,5 kg); pencucian higienis sedang berlangsung.',
        },
      ],
      isSimulatedDemo: true,
    },
    {
      id: 'demo-order-budi-2026',
      trackingCode: '#BR-2026-R7T2',
      createdAtIso: '2026-12-18T13:20:00+07:00',
      customerName: 'Budi Santoso',
      whatsappNumber: '+6281382749901',
      address: 'Apartemen Menteng Park Tower A Lt. 12, Jakarta Pusat (titip resepsionis)',
      pickupDate: '2026-12-18',
      pickupSlot: 'afternoon',
      careNotes: 'Noda kopi di bagian lengan jas navy.',
      estimatedCompletionIso: '2026-12-20T16:00:00+07:00',
      turnaroundHours: 48,
      lineItems: [
        {
          id: 'satuan-jas-blazer',
          label: 'Jas / Blazer',
          quantityLabel: '1 potong',
          unitPriceIdr: 35000,
          lineTotalIdr: 35000,
          kind: 'satuan',
        },
        {
          id: 'satuan-sepatu-sneakers',
          label: 'Sepatu Sneakers',
          quantityLabel: '1 pasang',
          unitPriceIdr: 40000,
          lineTotalIdr: 40000,
          kind: 'satuan',
        },
        {
          id: 'addon-stain-removal',
          label: 'Penghilang Noda Membandel',
          quantityLabel: '1 item',
          unitPriceIdr: 8000,
          lineTotalIdr: 8000,
          kind: 'addon',
        },
      ],
      subtotalIdr: 83000,
      deliveryFeeIdr: 0,
      totalIdr: 83000,
      includeCourierDelivery: true,
      currentStage: 'quality_checked',
      stageHistory: [
        {
          stage: 'picked_up',
          timestampIso: '2026-12-18T14:05:00+07:00',
          note: 'Cucian dijemput kurir dan dicatat masuk ke sistem.',
        },
        {
          stage: 'weighed_and_washed',
          timestampIso: '2026-12-18T16:40:00+07:00',
          note: 'Pra-perawatan noda dan pencucian satuan selesai.',
        },
        {
          stage: 'dried_and_ironed',
          timestampIso: '2026-12-19T10:15:00+07:00',
          note: 'Pengeringan terkontrol dan setrika uap struktur jas selesai.',
        },
        {
          stage: 'quality_checked',
          timestampIso: '2026-12-19T15:30:00+07:00',
          note: 'Lolos pemeriksaan kualitas (QC) dan dikemas rapi antidebu.',
        },
      ],
      isSimulatedDemo: true,
    },
  ];
}
