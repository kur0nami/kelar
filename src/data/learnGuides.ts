export interface LearnGridCell {
  label: string;
  role: 'header' | 'key' | 'search' | 'return' | 'normal';
}

export interface LearnGuide {
  id: string;
  order: number;
  slug: string;
  moduleId: string;
  title: string;
  datasetTag: string;
  summary: string;
  whenToUse: string;
  stepOne: string;
  stepTwo: string;
  tokens: { text: string; role: 'fn' | 'key' | 'range' | 'return' | 'plain' }[];
  arguments: { name: string; desc: string }[];
  gridCells: LearnGridCell[][];
  beforeSample: string;
  afterSample: string;
  officeTrap: string;
}

export const LEARN_GUIDES: LearnGuide[] = [
  {
    id: 'guide-cleaning',
    order: 1,
    slug: 'data-cleaning',
    moduleId: 'mod-cleaning',
    title: 'Data Cleaning & Anti Error',
    datasetTag: 'Latihan 900 baris',
    summary: 'Rapihin nama vendor berantakan hasil copy-paste dan cegah #DIV/0! saat ada pembagi nol.',
    whenToUse:
      'Dipakai tiap kali dapet data mentah dari form, PDF, atau export sistem lama yang spasinya berlebih, huruf besar-kecilnya acak, atau ada kolom pembagi yang masih 0.',
    stepOne: '1. Hapus spasi ganda pakai TRIM(A2)',
    stepTwo: '2. Rapihin kapital pakai PROPER(...)',
    tokens: [
      { text: '=PROPER(', role: 'fn' },
      { text: 'TRIM(', role: 'range' },
      { text: 'A2', role: 'key' },
      { text: '))', role: 'plain' },
      { text: '  |  ', role: 'plain' },
      { text: '=IFERROR(', role: 'fn' },
      { text: 'B2/C2', role: 'key' },
      { text: ', ', role: 'plain' },
      { text: '0', role: 'return' },
      { text: ')', role: 'plain' },
    ],
    arguments: [
      { name: 'TRIM(teks)', desc: 'Membuang spasi di awal/akhir serta spasi ganda di tengah kata.' },
      { name: 'PROPER(teks)', desc: 'Mengubah huruf pertama setiap kata menjadi kapital (Title Case).' },
      { name: 'IFERROR(rumus, fallback)', desc: 'Jika pembagian error (#DIV/0! atau #N/A), otomatis tampilkan angka 0 atau pesan rapi.' },
    ],
    gridCells: [
      [
        { label: 'Nama Mentah (A)', role: 'header' },
        { label: 'Unit (C)', role: 'header' },
        { label: 'Nama Rapi (D)', role: 'header' },
      ],
      [
        { label: '  pt   maju jaya ', role: 'key' },
        { label: '4', role: 'normal' },
        { label: 'Pt Maju Jaya', role: 'return' },
      ],
      [
        { label: 'CV KARYA   MANDIRI', role: 'search' },
        { label: '0 (#DIV/0!)', role: 'key' },
        { label: 'Cv Karya Mandiri', role: 'return' },
      ],
      [
        { label: '  sinar abadi ', role: 'search' },
        { label: '5', role: 'normal' },
        { label: 'Sinar Abadi', role: 'return' },
      ],
    ],
    beforeSample: '"  pt   maju jaya  "  |  Anggaran / 0 -> #DIV/0!',
    afterSample: '"Pt Maju Jaya"  |  IFERROR(..., 0) -> Rp 0',
    officeTrap:
      'Jangan pernah ngedit 500–900 baris satu per satu secara manual. Tulis rumus di baris ke-2 lalu tarik Fill Down ke bawah.',
  },
  {
    id: 'guide-logic',
    order: 2,
    slug: 'logika-rekap',
    moduleId: 'mod-logic',
    title: 'Rekap & Logika Laporan',
    datasetTag: 'Latihan 1.000 baris',
    summary: 'Hitung total omzet atau jumlah transaksi dengan banyak syarat sekaligus, lalu cek target KPI.',
    whenToUse:
      'Wajib dikuasai untuk laporan mingguan Sales, Finance, dan Ops: misalnya menjumlahkan omzet khusus cabang Jakarta yang status pembayarannya sudah Lunas.',
    stepOne: '1. Pilih kolom angka dulu (D2:D1001)',
    stepTwo: '2. Pasangkan kolom syarat & nilainya',
    tokens: [
      { text: '=SUMIFS(', role: 'fn' },
      { text: 'D2:D1001', role: 'return' },
      { text: ', ', role: 'plain' },
      { text: 'A2:A1001', role: 'range' },
      { text: ', ', role: 'plain' },
      { text: '"Jakarta"', role: 'key' },
      { text: ', ', role: 'plain' },
      { text: 'C2:C1001', role: 'range' },
      { text: ', ', role: 'plain' },
      { text: '"Lunas"', role: 'key' },
      { text: ')', role: 'plain' },
    ],
    arguments: [
      { name: 'sum_range (D2:D1001)', desc: 'Di SUMIFS, kolom angka yang mau dijumlahkan WAJIB ditaruh paling depan.' },
      { name: 'criteria_range & criteria', desc: 'Pasangan kolom syarat dan teks/angka pencocokannya, boleh lebih dari 1 pasang.' },
      { name: 'COUNTIFS(...)', desc: 'Menghitung berapa baris yang memenuhi semua syarat (tidak punya sum_range di depan).' },
    ],
    gridCells: [
      [
        { label: 'Cabang (A)', role: 'header' },
        { label: 'Status (C)', role: 'header' },
        { label: 'Omzet (D)', role: 'header' },
      ],
      [
        { label: 'Jakarta', role: 'key' },
        { label: 'Lunas', role: 'key' },
        { label: 'Rp 6.500.000', role: 'return' },
      ],
      [
        { label: 'Bandung', role: 'normal' },
        { label: 'Lunas', role: 'normal' },
        { label: 'Rp 4.200.000', role: 'normal' },
      ],
      [
        { label: 'Jakarta', role: 'search' },
        { label: 'Pending', role: 'normal' },
        { label: 'Rp 3.800.000', role: 'normal' },
      ],
    ],
    beforeSample: 'Filter manual satu-satu tiap cabang lalu jumlahkan pakai kalkulator',
    afterSample: '=SUMIFS(...) + =IF(G2>=500000000, "Capai", "Belum")',
    officeTrap:
      'Banyak yang ketukar antara SUMIF dan SUMIFS: di SUMIFS, kolom angka yang dijumlahkan selalu di argumen pertama, bukan terakhir.',
  },
  {
    id: 'guide-vlookup',
    order: 3,
    slug: 'vlookup',
    moduleId: 'mod-vlookup',
    title: 'VLOOKUP Master Data',
    datasetTag: 'Latihan 900 baris',
    summary: 'Cari kode kunci secara vertikal ke bawah di kolom kiri, lalu tarik data dari kolom kanannya.',
    whenToUse:
      'Dipakai saat punya daftar order/SKU di satu tabel dan ingin mengambil Nama Barang atau Harga Satuan dari Master Tabel yang tersusun ke bawah.',
    stepOne: '1. Scan ke bawah kolom SKU (SKU-102)',
    stepTwo: '2. Geser ke kolom 2 (Tinta Hitam)',
    tokens: [
      { text: '=VLOOKUP(', role: 'fn' },
      { text: 'A2', role: 'key' },
      { text: ', ', role: 'plain' },
      { text: '$F$2:$H$13', role: 'range' },
      { text: ', ', role: 'plain' },
      { text: '2', role: 'return' },
      { text: ', FALSE)', role: 'plain' },
    ],
    arguments: [
      { name: 'lookup_value (A2)', desc: 'Kode yang ingin dicari pada kolom paling kiri tabel master.' },
      { name: '$F$2:$H$13', desc: 'Area tabel master. Wajib dikunci dengan tanda $ agar tidak melorot saat Fill Down.' },
      { name: 'col_index_num (2)', desc: 'Urutan kolom hasil di dalam tabel master (1 = SKU, 2 = Nama, 3 = Harga).' },
      { name: 'FALSE (atau 0)', desc: 'Exact match. Pastikan selalu menulis FALSE agar tidak salah ambil barang mirip.' },
    ],
    gridCells: [
      [
        { label: 'SKU (Kol 1)', role: 'header' },
        { label: 'Nama (Kol 2)', role: 'header' },
        { label: 'Harga (Kol 3)', role: 'header' },
      ],
      [
        { label: 'SKU-101', role: 'search' },
        { label: 'Kertas A4', role: 'normal' },
        { label: '52.000', role: 'normal' },
      ],
      [
        { label: 'SKU-102', role: 'key' },
        { label: 'Tinta Hitam', role: 'return' },
        { label: '115.000', role: 'normal' },
      ],
      [
        { label: 'SKU-103', role: 'search' },
        { label: 'Map Bisnis', role: 'normal' },
        { label: '24.000', role: 'normal' },
      ],
    ],
    beforeSample: 'SKU-999 -> #N/A | Lupa $F$2:$H$13 bikin baris 50 ke bawah meleset',
    afterSample: '=IFERROR(VLOOKUP(A2, $F$2:$H$13, 2, FALSE), "Tidak Ada")',
    officeTrap:
      'Lupa tanda $ pada tabel master membuat baris ke-2 benar tapi baris ke-20 ke bawah error #N/A. Bungkus dengan IFERROR untuk kode yang belum terdaftar.',
  },
  {
    id: 'guide-hlookup',
    order: 4,
    slug: 'hlookup',
    moduleId: 'mod-hlookup',
    title: 'HLOOKUP Tabel Horizontal',
    datasetTag: 'Latihan 850 baris',
    summary: 'Cari nilai kunci secara mendatar di baris paling atas, lalu turun mengambil baris hasilnya.',
    whenToUse:
      'Muncul di template HR, pajak, matriks biaya admin, atau tabel tarif ongkir yang judul golongannya disusun mendatar ke samping kanan.',
    stepOne: '1. Scan mendatar baris 1 (Gold)',
    stepTwo: '2. Turun ke baris 3 (Diskon 15%)',
    tokens: [
      { text: '=HLOOKUP(', role: 'fn' },
      { text: 'A2', role: 'key' },
      { text: ', ', role: 'plain' },
      { text: '$F$1:$J$3', role: 'range' },
      { text: ', ', role: 'plain' },
      { text: '3', role: 'return' },
      { text: ', FALSE)', role: 'plain' },
    ],
    arguments: [
      { name: 'lookup_value (A2)', desc: 'Label golongan/paket yang dicari pada baris teratas tabel referensi.' },
      { name: '$F$1:$J$3', desc: 'Area tabel horizontal terkunci dengan $. Jangan ikutkan kolom judul di luar tabel.' },
      { name: 'row_index_num (2 atau 3)', desc: 'Nomor urut BARIS ke bawah (baris 1 = nama paket, 2 = biaya admin, 3 = diskon).' },
    ],
    gridCells: [
      [
        { label: 'Bronze', role: 'search' },
        { label: 'Silver', role: 'search' },
        { label: 'Gold', role: 'key' },
      ],
      [
        { label: 'Rp 25.000', role: 'normal' },
        { label: 'Rp 15.000', role: 'normal' },
        { label: 'Rp 10.000', role: 'search' },
      ],
      [
        { label: '5%', role: 'normal' },
        { label: '10%', role: 'normal' },
        { label: '15%', role: 'return' },
      ],
      [
        { label: 'Starter', role: 'normal' },
        { label: 'Platinum', role: 'normal' },
        { label: '-', role: 'normal' },
      ],
    ],
    beforeSample: 'Tertukar menghitung kolom bukan baris -> error #REF!',
    afterSample: '=HLOOKUP(A2, $F$1:$J$3, 3, FALSE) -> 15%',
    officeTrap:
      'Kesalahan paling sering: menyertakan kolom label judul ("Tabel Tarif" di kolom E) ke dalam area tabel sehingga index bergeser.',
  },
  {
    id: 'guide-xlookup',
    order: 5,
    slug: 'xlookup',
    moduleId: 'mod-xlookup',
    title: 'XLOOKUP & INDEX-MATCH',
    datasetTag: 'Latihan 920 baris',
    summary: 'Lookup modern dua arah: bisa mencari ke kiri, kebal sisipan kolom, dan punya fallback bawaan.',
    whenToUse:
      'Dipakai saat kolom yang mau diambil berada di sebelah KIRI kolom kunci (misal mencari NIP dari Nama Karyawan), atau saat struktur tabel sering ditambah kolom baru.',
    stepOne: '1. Cari Nama di kol F (Tari L.)',
    stepTwo: '2. Lompat kiri ke kol E (EMP-02)',
    tokens: [
      { text: '=XLOOKUP(', role: 'fn' },
      { text: 'A2', role: 'key' },
      { text: ', ', role: 'plain' },
      { text: '$F$2:$F$16', role: 'range' },
      { text: ', ', role: 'plain' },
      { text: '$E$2:$E$16', role: 'return' },
      { text: ', "Belum")', role: 'plain' },
    ],
    arguments: [
      { name: 'lookup_value (A2)', desc: 'Nama atau kode yang dicari.' },
      { name: 'lookup_array ($F$2:$F$16)', desc: 'Hanya 1 kolom tempat mencari nilai kunci.' },
      { name: 'return_array ($E$2:$E$16)', desc: 'Hanya 1 kolom hasil yang mau diambil, bebas di kanan atau kiri.' },
      { name: 'if_not_found ("Belum")', desc: 'Teks/nilai pengganti #N/A bawaan tanpa perlu membungkus IFERROR.' },
    ],
    gridCells: [
      [
        { label: 'NIP (Kol E)', role: 'header' },
        { label: 'Nama (Kol F)', role: 'header' },
        { label: 'Divisi (Kol G)', role: 'header' },
      ],
      [
        { label: 'EMP-01', role: 'normal' },
        { label: 'Bagus P.', role: 'search' },
        { label: 'Finance', role: 'normal' },
      ],
      [
        { label: 'EMP-02', role: 'return' },
        { label: 'Tari L.', role: 'key' },
        { label: 'Operations', role: 'normal' },
      ],
      [
        { label: 'EMP-03', role: 'normal' },
        { label: 'Maya P.', role: 'search' },
        { label: 'People', role: 'normal' },
      ],
    ],
    beforeSample: 'VLOOKUP gagal baca ke kiri (#REF!) dan butuh IFERROR terpisah',
    afterSample: '=XLOOKUP(A2, $F$2:$F$16, $E$2:$E$16, "Belum Terdaftar")',
    officeTrap:
      'XLOOKUP tersedia di Excel 365 & 2021+. Jika laptop kantor masih pakai Excel 2016/2019, gunakan =IFERROR(INDEX($E$2:$E$16, MATCH(A2, $F$2:$F$16, 0)), "Belum Terdaftar").',
  },
];
