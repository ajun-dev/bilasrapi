export const ID_COPY = {
  brand: {
    name: 'BilasRapi',
    tagline: 'Layanan Laundry Modern & Perawatan Kain Presisi',
    locationBadge: 'Jakarta · WIB (Asia/Jakarta)',
  },
  nav: {
    estimator: 'Kalkulator Biaya',
    booking: 'Jadwal Jemput',
    tracker: 'Lacak Cucian',
    careGuide: 'Panduan ISO 3758',
    skipToMain: 'Langsung ke konten utama',
  },
  hero: {
    eyebrow: 'Transparan · Higienis · Terukur',
    title: 'Perawatan cucian harian dengan standar kebersihan dan tarif transparan.',
    subtitle:
      'Hitung estimasi kiloan maupun satuan hingga presisi 0,5 kg, jadwalkan antar-jemput kurir, pantau lima tahap proses cucian, dan pelajari simbol perawatan kain ISO 3758.',
    highlights: [
      '1 mesin khusus untuk 1 pelanggan (tidak dicampur)',
      'Gratis antar-jemput kurir untuk total pesanan ≥ Rp50.000',
      'Estimasi selesai otomatis dalam zona waktu WIB',
    ],
  },
  estimator: {
    sectionTitle: 'Katalog Layanan & Kalkulator Estimasi',
    sectionDescription:
      'Pilih layanan kiloan, item satuan, dan layanan tambahan. Rincian biaya serta estimasi waktu selesai diperbarui langsung.',
    kiloanTabTitle: 'Layanan Kiloan',
    satuanTabTitle: 'Layanan Satuan',
    weightLabel: 'Perkiraan Berat Cucian',
    weightRangeHint: 'Rentang 1,0–30,0 kg (kelipatan 0,5 kg)',
    addOnsTitle: 'Layanan Tambahan & Kurir',
    deliveryToggleLabel: 'Gunakan Layanan Antar-Jemput Kurir',
    deliveryFreeBadge: 'Gratis Ongkir Kurir',
    summaryTitle: 'Ringkasan Estimasi Biaya',
    emptySelectionTitle: 'Belum ada layanan yang dipilih',
    emptySelectionDescription:
      'Aktifkan layanan kiloan atau tambahkan minimal 1 item satuan untuk melihat rincian estimasi dan menjadwalkan penjemputan.',
    proceedToBookingCta: 'Lanjut Jadwalkan Penjemputan',
    resetCta: 'Atur Ulang',
  },
  booking: {
    sectionTitle: 'Jadwal Penjemputan & Nota Digital',
    sectionDescription:
      'Isi data penjemputan kurir untuk menerbitkan kode pelacakan #BR dan nota digital yang siap dicetak.',
    simulationNotice:
      'Catatan transparansi: Pemesanan ini adalah simulasi aplikasi frontend. Seluruh data tersimpan lokal di peramban Anda dan tidak ada penagihan atau pembayaran sungguhan.',
    submitCta: 'Konfirmasi Jadwal & Terbitkan Nota',
    receiptTitle: 'Nota Digital BilasRapi',
    printReceiptCta: 'Cetak Nota',
    trackThisOrderCta: 'Pantau di Pelacak Cucian',
    closeCta: 'Tutup',
  },
  tracker: {
    sectionTitle: 'Pelacak Status Cucian Real-Time',
    sectionDescription:
      'Cari dengan kode nota (#BR-YYYY-XXXX) atau pilih dari daftar cucian aktif untuk memantau setiap tahap proses.',
    searchPlaceholder: 'Contoh: #BR-2026-K4M9',
    searchCta: 'Cari Pesanan',
    activeListTitle: 'Daftar Cucian Aktif',
    simulateNextStageCta: 'Simulasikan Tahap Berikutnya',
    completedStageBadge: 'Pesanan Selesai / Siap Diantar',
    emptySearchTitle: 'Kode pesanan tidak ditemukan',
    emptySearchDescription:
      'Periksa kembali kode pelacakan Anda atau pilih salah satu pesanan aktif di sebelah kiri.',
    stageLogTitle: 'Riwayat Tahap Proses (WIB)',
    viewReceiptCta: 'Lihat Nota Digital',
  },
  careGuide: {
    sectionTitle: 'Panduan Perawatan Kain — Standar ISO 3758',
    sectionDescription:
      'Pahami simbol perawatan tekstil internasional untuk menjaga serat pakaian tetap awet, lalu pilih layanan BilasRapi yang paling sesuai.',
    searchPlaceholder: 'Cari bahan kain atau tips (mis. batik, sutra, lerak)...',
    useRecommendedCta: 'Gunakan Layanan Disarankan',
    emptyFilterTitle: 'Tidak ada panduan kain yang cocok',
    emptyFilterDescription:
      'Ubah kata kunci pencarian atau pilih kategori "Semua Bahan" untuk melihat seluruh panduan ISO 3758.',
  },
  errorBoundary: {
    title: 'Terjadi kendala saat menampilkan halaman',
    description:
      'Aplikasi mengalami kesalahan tak terduga. Data pesanan Anda yang tersimpan di peramban tetap aman.',
    reloadCta: 'Muat Ulang Tampilan',
  },
  footer: {
    note: 'BilasRapi v1.0.0 — Aplikasi frontend layanan laundry modern Indonesia. Data pesanan disimpan secara lokal di peramban (tanpa server pembayaran).',
  },
} as const;
