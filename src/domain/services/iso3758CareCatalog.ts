import type { FabricCareGuideItem, FabricCategory } from '../entities/laundryTypes';

/**
 * Textile care reference catalog grounded in ISO 3758:2023 international care labelling symbols.
 */
export const ISO_3758_FABRIC_GUIDE: readonly FabricCareGuideItem[] = [
  {
    id: 'katun',
    fabricName: 'Katun',
    category: 'harian',
    categoryLabel: 'Pakaian Harian',
    summary:
      'Serat alami bernapas yang kuat, namun dapat menyusut bila dikeringkan pada suhu terlalu tinggi.',
    symbols: [
      {
        code: 'wash_40',
        categoryLabel: 'Cuci',
        label: 'Cuci 40°C Normal',
        meaning: 'Aman dicuci mesin pada suhu air maksimal 40°C.',
      },
      {
        code: 'bleach_non_chlorine',
        categoryLabel: 'Pemutih',
        label: 'Pemutih Non-Klorin',
        meaning: 'Gunakan hanya pemutih berbasis oksigen bila diperlukan.',
      },
      {
        code: 'iron_high',
        categoryLabel: 'Setrika',
        label: 'Setrika Suhu Tinggi (200°C)',
        meaning: 'Aman disetrika uap bersuhu tinggi untuk hasil licin maksimal.',
      },
      {
        code: 'pro_wet_clean',
        categoryLabel: 'Profesional',
        label: 'Wet-Clean Profesional',
        meaning: 'Cocok untuk layanan cuci komplit dengan kontrol kelembapan.',
      },
    ],
    careTips: [
      'Pisahkan katun putih dan berwarna sebelum dicuci agar warna tetap cerah.',
      'Hindari pengeringan panas berlebihan agar ukuran baju tidak menyusut.',
      'Setrika saat sedikit lembap atau gunakan setrika uap agar kerutan cepat hilang.',
    ],
    recommendedServiceId: 'kiloan-reguler-48h',
    recommendedServiceLabel: 'Cuci Komplit Reguler 48 Jam',
  },
  {
    id: 'batik-tulis',
    fabricName: 'Batik Tulis',
    category: 'halus',
    categoryLabel: 'Serat Halus',
    summary:
      'Pewarna alami dan malam tradisional sangat sensitif terhadap detergen keras serta paparan sinar matahari langsung.',
    symbols: [
      {
        code: 'wash_hand',
        categoryLabel: 'Cuci',
        label: 'Cuci Tangan Lembut',
        meaning: 'Cuci manual lembut dengan air dingin dan sabun lerak atau detergen lembut.',
      },
      {
        code: 'bleach_no',
        categoryLabel: 'Pemutih',
        label: 'Jangan Gunakan Pemutih',
        meaning: 'Pemutih akan melunturkan motif dan merusak pewarna alami.',
      },
      {
        code: 'iron_medium',
        categoryLabel: 'Setrika',
        label: 'Setrika Suhu Sedang (150°C)',
        meaning: 'Setrika dari bagian dalam kain atau lapisi dengan kain tipis.',
      },
      {
        code: 'pro_wet_clean',
        categoryLabel: 'Profesional',
        label: 'Perawatan Wet-Clean Halus',
        meaning: 'Direkomendasikan perawatan khusus satuan tanpa putaran keras.',
      },
    ],
    careTips: [
      'Gunakan sabun lerak atau detergen ber-pH netral dan jangan direndam terlalu lama.',
      'Jemur di tempat teduh berangin agar motif tidak memudar.',
      'Lapisi kain tipis saat menyetrika bagian bermotif halus.',
    ],
    recommendedServiceId: 'satuan-jas-blazer',
    recommendedServiceLabel: 'Perawatan Halus Satuan (Jas / Blazer)',
  },
  {
    id: 'wol-rajut',
    fabricName: 'Wol / Rajut',
    category: 'halus',
    categoryLabel: 'Serat Halus',
    summary:
      'Serat protein elastis yang mudah melar jika digantung basah atau menggumpal (felting) bila dicuci air panas.',
    symbols: [
      {
        code: 'wash_30_gentle',
        categoryLabel: 'Cuci',
        label: 'Cuci 30°C Putaran Halus',
        meaning: 'Gunakan air dingin maks 30°C dengan siklus lembut khusus wol.',
      },
      {
        code: 'bleach_no',
        categoryLabel: 'Pemutih',
        label: 'Jangan Gunakan Pemutih',
        meaning: 'Klorin merusak struktur serat protein wol secara permanen.',
      },
      {
        code: 'iron_low',
        categoryLabel: 'Setrika',
        label: 'Setrika Suhu Rendah (110°C)',
        meaning: 'Gunakan uap ringan tanpa menekan terlalu kuat pada rajutan.',
      },
      {
        code: 'pro_dry_clean_p',
        categoryLabel: 'Profesional',
        label: 'Perawatan Profesional (P)',
        meaning: 'Aman untuk perawatan profesional khusus wol dan rajutan.',
      },
    ],
    careTips: [
      'Keringkan dengan posisi datar (flat dry) di atas handuk agar tidak melar.',
      'Jangan memeras dengan dipelintir; cukup tekan lembut untuk mengurangi air.',
      'Simpan dalam keadaan terlipat, bukan digantung dengan hanger tipis.',
    ],
    recommendedServiceId: 'satuan-jas-blazer',
    recommendedServiceLabel: 'Perawatan Halus Satuan (Jas / Blazer)',
  },
  {
    id: 'sutra',
    fabricName: 'Sutra',
    category: 'halus',
    categoryLabel: 'Serat Halus',
    summary:
      'Kilau alami sutra rentan terhadap gesekan mekanis, keringat yang didiamkan lama, dan panas setrika langsung.',
    symbols: [
      {
        code: 'wash_hand',
        categoryLabel: 'Cuci',
        label: 'Cuci Tangan Air Dingin',
        meaning: 'Basuh singkat dengan air dingin tanpa dikucek atau diperas keras.',
      },
      {
        code: 'bleach_no',
        categoryLabel: 'Pemutih',
        label: 'Jangan Gunakan Pemutih',
        meaning: 'Pemutih membuat serat sutra menguning dan rapuh.',
      },
      {
        code: 'iron_low',
        categoryLabel: 'Setrika',
        label: 'Setrika Suhu Rendah (110°C)',
        meaning: 'Setrika sisi dalam tanpa semprotan air agar tidak meninggalkan bekas noda air.',
      },
      {
        code: 'pro_dry_clean_p',
        categoryLabel: 'Profesional',
        label: 'Perawatan Profesional (P)',
        meaning: 'Pilihan paling aman untuk menjaga kilau dan bentuk potongan sutra.',
      },
    ],
    careTips: [
      'Hindari menyemprotkan parfum langsung pada permukaan kain sutra.',
      'Jangan jemur di bawah terik matahari agar kilau alami tidak kusam.',
      'Gunakan layanan perawatan halus profesional untuk noda minyak atau kosmetik.',
    ],
    recommendedServiceId: 'satuan-jas-blazer',
    recommendedServiceLabel: 'Perawatan Halus Satuan (Jas / Blazer)',
  },
  {
    id: 'denim',
    fabricName: 'Denim',
    category: 'harian',
    categoryLabel: 'Pakaian Harian',
    summary:
      'Tenunan katun twill tebal berwarna indigo yang perlu dibalik sebelum dicuci agar warna tidak cepat pudar.',
    symbols: [
      {
        code: 'wash_30_gentle',
        categoryLabel: 'Cuci',
        label: 'Cuci 30°C Putaran Sedang',
        meaning: 'Cuci air dingin dalam kondisi terbalik dengan ritsleting tertutup.',
      },
      {
        code: 'bleach_no',
        categoryLabel: 'Pemutih',
        label: 'Jangan Gunakan Pemutih',
        meaning: 'Menjaga kedalaman warna indigo dan serat elastane.',
      },
      {
        code: 'iron_medium',
        categoryLabel: 'Setrika',
        label: 'Setrika Suhu Sedang (150°C)',
        meaning: 'Setrika dari bagian dalam bila diperlukan.',
      },
      {
        code: 'pro_wet_clean',
        categoryLabel: 'Profesional',
        label: 'Wet-Clean Profesional',
        meaning: 'Cocok untuk cuci komplit dengan pemisahan warna gelap.',
      },
    ],
    careTips: [
      'Balik bagian dalam denim ke luar dan tutup semua kancing serta ritsleting.',
      'Cuci bersama warna gelap lainnya untuk mencegah perpindahan warna indigo.',
      'Hindari pengeringan suhu tinggi agar serat stretch tetap awet.',
    ],
    recommendedServiceId: 'kiloan-reguler-48h',
    recommendedServiceLabel: 'Cuci Komplit Reguler 48 Jam',
  },
  {
    id: 'sepatu-kanvas',
    fabricName: 'Sepatu Kanvas',
    category: 'khusus',
    categoryLabel: 'Item Khusus',
    summary:
      'Struktur lem sol dan kanvas dapat rusak apabila direndam mesin cuci atau dikeringkan dengan mesin pemanas.',
    symbols: [
      {
        code: 'wash_do_not',
        categoryLabel: 'Cuci',
        label: 'Jangan Cuci Mesin',
        meaning: 'Bersihkan manual memakai sikat bulu halus dan pembersih khusus sepatu.',
      },
      {
        code: 'bleach_no',
        categoryLabel: 'Pemutih',
        label: 'Jangan Gunakan Pemutih',
        meaning: 'Pemutih dapat menyebabkan noda kekuningan permanen pada kanvas dan lem.',
      },
      {
        code: 'iron_do_not',
        categoryLabel: 'Setrika',
        label: 'Jangan Disetrika',
        meaning: 'Panas langsung melelehkan perekat sol dan mengubah bentuk upper.',
      },
      {
        code: 'pro_no_dry_clean',
        categoryLabel: 'Profesional',
        label: 'Jangan Dry-Clean Pelarut',
        meaning: 'Gunakan pembersihan manual khusus sepatu dengan pengeringan angin alami.',
      },
    ],
    careTips: [
      'Lepaskan tali dan insole untuk dibersihkan secara terpisah.',
      'Keringkan di ruangan berventilasi baik dengan pengganjal kertas putih tanpa tinta.',
      'Gunakan layanan khusus sneakers untuk menjaga lem midsole tetap kuat.',
    ],
    recommendedServiceId: 'satuan-sepatu-sneakers',
    recommendedServiceLabel: 'Sepatu Sneakers',
  },
];

export function filterFabricCareGuide(params: {
  category: FabricCategory | 'all';
  query: string;
}): readonly FabricCareGuideItem[] {
  const normalizedQuery = params.query.trim().toLowerCase();

  return ISO_3758_FABRIC_GUIDE.filter((item) => {
    const matchesCategory = params.category === 'all' || item.category === params.category;
    if (!matchesCategory) {
      return false;
    }
    if (normalizedQuery.length === 0) {
      return true;
    }
    const searchable = [
      item.fabricName,
      item.summary,
      item.recommendedServiceLabel,
      ...item.careTips,
      ...item.symbols.map((symbol) => `${symbol.label} ${symbol.meaning}`),
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}
