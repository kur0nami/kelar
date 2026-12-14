export interface LearnGridCell {
  label: string;
  role: 'header' | 'key' | 'search' | 'return' | 'normal';
}

export interface LearnGuide {
  id: string;
  order: number;
  levelGroup:
    | 'Level 1 · Fondasi Basic'
    | 'Level 2 · Teks & Cleaning'
    | 'Level 3 · Logika & Lookup'
    | 'Level 4 · Analisis Pivot';
  shortGroup: 'Fondasi Basic' | 'Teks & Cleaning' | 'Logika & Lookup' | 'Analisis Pivot';
  shortTitle: string;
  fileName: string;
  activeCellRef: string;
  specimenCols: string[];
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
    id: 'guide-basic-stats',
    order: 1,
    levelGroup: 'Level 1 · Fondasi Basic',
    shortGroup: 'Fondasi Basic',
    shortTitle: 'Statistik Dasar',
    fileName: 'Statistik_Klaim_950.xlsx',
    activeCellRef: 'G3',
    specimenCols: ['A', 'B', 'D', 'F', 'G'],
    slug: 'statistik-dasar',
    moduleId: 'mod-basic-stats',
    title: 'Statistik Dasar: SUM, AVERAGE, COUNT, MIN, MAX',
    datasetTag: 'Latihan 950 baris',
    summary: 'Ringkas total pengeluaran, rata-rata, nilai ekstrem, serta pahami beda COUNT angka vs COUNTA teks.',
    whenToUse:
      'Setiap kali dapat data transaksi mentah di hari pertama kerja dan manajer minta angka KPI cepat: total biaya, rata-rata per klaim, transaksi tertinggi, sampai berapa banyak baris yang sudah ada nominalnya.',
    stepOne: '1. Pakai =AVERAGE() bukan =AVE()',
    stepTwo: '2. Cek beda COUNT vs COUNTA',
    tokens: [
      { text: '=SUM(', role: 'fn' },
      { text: 'D2:D951', role: 'return' },
      { text: ')  |  ', role: 'plain' },
      { text: '=AVERAGE(', role: 'fn' },
      { text: 'D2:D951', role: 'range' },
      { text: ')  |  ', role: 'plain' },
      { text: '=COUNT(', role: 'fn' },
      { text: 'D2:D951', role: 'key' },
      { text: ')', role: 'plain' },
    ],
    arguments: [
      { name: 'SUM(range)', desc: 'Menjumlahkan semua angka dalam rentang. Sel berisi teks otomatis dilewati.' },
      { name: 'AVERAGE(range)', desc: 'Menghitung rata-rata aritmetika sel bernilai angka (teks tidak ikut dibagi).' },
      { name: 'COUNT vs COUNTA', desc: 'COUNT hanya menghitung sel angka; COUNTA menghitung semua sel tidak kosong termasuk teks "Menunggu Nota".' },
      { name: 'MAX & MIN', desc: 'Mencari nominal terbesar (MAX) dan nominal terkecil (MIN) di seluruh kolom.' },
    ],
    gridCells: [
      [
        { label: 'ID Klaim', role: 'header' },
        { label: 'Divisi', role: 'header' },
        { label: 'Nominal Klaim', role: 'header' },
        { label: 'Metrik Rekap', role: 'header' },
        { label: 'Hasil Rumus', role: 'header' },
      ],
      [
        { label: 'EXP-0001', role: 'normal' },
        { label: 'Marketing', role: 'normal' },
        { label: 'Rp 450.000', role: 'search' },
        { label: 'Total Pengeluaran (SUM)', role: 'normal' },
        { label: 'Rp 961.200.000', role: 'normal' },
      ],
      [
        { label: 'EXP-0002', role: 'normal' },
        { label: 'Operations', role: 'normal' },
        { label: 'Rp 1.250.000', role: 'search' },
        { label: 'Rata-rata Klaim (AVERAGE)', role: 'normal' },
        { label: 'Rp 1.053.947', role: 'return' },
      ],
      [
        { label: 'EXP-0003', role: 'normal' },
        { label: 'Finance', role: 'normal' },
        { label: 'Rp 850.000', role: 'search' },
        { label: 'Klaim Bernominal (COUNT)', role: 'normal' },
        { label: '912', role: 'normal' },
      ],
      [
        { label: 'EXP-0005', role: 'normal' },
        { label: 'People', role: 'normal' },
        { label: 'Menunggu Nota', role: 'key' },
        { label: 'Baris Terisi (COUNTA)', role: 'normal' },
        { label: '950', role: 'normal' },
      ],
    ],
    beforeSample: 'Ketik =AVE(D2:D951) -> #NAME?  |  Hitung jumlah baris manual scroll ke bawah',
    afterSample: '=AVERAGE(D2:D951) -> Akurat  |  COUNT = 912 vs COUNTA = 950',
    officeTrap:
      'Kesalahan klasik pemula: mengetik =AVE(...) atau =AVG(...). Di Excel namanya harus lengkap =AVERAGE(...). Waspadai juga angka yang tersimpan sebagai teks karena tidak ikut dihitung SUM maupun COUNT.',
  },
  {
    id: 'guide-basic-math',
    order: 2,
    levelGroup: 'Level 1 · Fondasi Basic',
    shortGroup: 'Fondasi Basic',
    shortTitle: 'Aritmatika & Kunci Sel $',
    fileName: 'Aritmatika_PPN_900.xlsx',
    activeCellRef: 'E2',
    specimenCols: ['A', 'D', 'E'],
    slug: 'aritmatika-kunci-sel',
    moduleId: 'mod-basic-math',
    title: 'Aritmatika, Persentase & Kunci Sel $',
    datasetTag: 'Latihan 900 baris',
    summary: 'Bedakan referensi relatif (B2*C2) vs referensi absolut ($G$2) saat menghitung pajak PPN ratusan baris.',
    whenToUse:
      'Saat menghitung subtotal order, margin profit, diskon, atau tarif PPN 11% yang persentasenya disimpan di satu sel acuan khusus di pojok sheet agar mudah diubah kapan saja.',
    stepOne: '1. Pakai referensi relatif B2*C2',
    stepTwo: '2. Kunci tarif PPN pakai $G$2 (F4)',
    tokens: [
      { text: '=ROUND(', role: 'fn' },
      { text: 'D2', role: 'range' },
      { text: ' * (1 + ', role: 'plain' },
      { text: '$G$2', role: 'key' },
      { text: '), ', role: 'plain' },
      { text: '0', role: 'return' },
      { text: ')', role: 'plain' },
    ],
    arguments: [
      { name: 'Operator (*, +, -, /)', desc: 'Kali memakai tanda bintang (*), bagi memakai garis miring (/), dan kurung () menentukan prioritas hitung.' },
      { name: 'Referensi Relatif (D2)', desc: 'Otomatis bergeser menjadi D3, D4, D5 saat rumus disalin turun ke baris berikutnya.' },
      { name: 'Referensi Absolut ($G$2)', desc: 'Tanda dolar ($) mengunci baris dan kolom sel G2 supaya tetap membaca 11% dari baris 2 hingga 901.' },
    ],
    gridCells: [
      [
        { label: 'Baris', role: 'header' },
        { label: 'Rumus Tanpa $ (SALAH)', role: 'header' },
        { label: 'Rumus Pakai $G$2 (BENAR)', role: 'header' },
      ],
      [
        { label: 'Baris 2', role: 'normal' },
        { label: '=D2*(1+G2) -> Oke', role: 'search' },
        { label: '=D2*(1+$G$2) -> 11% tepat', role: 'return' },
      ],
      [
        { label: 'Baris 3', role: 'normal' },
        { label: '=D3*(1+G3) -> #VALUE!', role: 'key' },
        { label: '=D3*(1+$G$2) -> Tetap 11%', role: 'return' },
      ],
      [
        { label: 'Baris 901', role: 'normal' },
        { label: '=D901*(1+G901) -> Kosong', role: 'key' },
        { label: '=D901*(1+$G$2) -> Akurat', role: 'return' },
      ],
    ],
    beforeSample: '=D2*(1+G2) di Fill Down -> Baris 3 baca G3 teks "$G$2" -> #VALUE!',
    afterSample: '=ROUND(D2*(1+$G$2), 0) -> 900 baris konsisten pakai PPN 11%',
    officeTrap:
      'Banyak anak magang merasa rumusnya sudah benar karena baris ke-2 berhasil. Begitu ditarik Fill Down ke ratusan baris, hasilnya hancur karena G2 ikut turun jadi G3, G4, dst. Selalu kunci sel parameter pakai F4 ($G$2).',
  },
  {
    id: 'guide-text-code',
    order: 3,
    levelGroup: 'Level 2 · Teks & Cleaning',
    shortGroup: 'Teks & Cleaning',
    shortTitle: 'LEFT, MID & RIGHT',
    fileName: 'Ekstraksi_Kode_880.xlsx',
    activeCellRef: 'D2',
    specimenCols: ['A', 'C', 'D'],
    slug: 'olah-teks-kode',
    moduleId: 'mod-text-code',
    title: 'Ekstraksi Kode: LEFT, MID, RIGHT',
    datasetTag: 'Latihan 880 baris',
    summary: 'Pecah kode invoice atau dokumen ERP gabungan menjadi kolom Cabang, Divisi, dan Tahun siap olah.',
    whenToUse:
      'Sistem ERP, Gudang, atau Akuntansi sering mengekspor kode unik dalam satu kolom seperti JKT-FIN-2026. Untuk membuat laporan rekap atau Pivot Table per divisi/tahun, kode itu harus diekstrak terpisah.',
    stepOne: '1. Hitung posisi huruf mulai dari 1',
    stepTwo: '2. Tarik LEFT / MID / RIGHT',
    tokens: [
      { text: '=LEFT(', role: 'fn' },
      { text: 'A2', role: 'key' },
      { text: ', 3)  |  ', role: 'plain' },
      { text: '=MID(', role: 'fn' },
      { text: 'A2', role: 'key' },
      { text: ', ', role: 'plain' },
      { text: '5, 3', role: 'return' },
      { text: ')  |  ', role: 'plain' },
      { text: '=RIGHT(', role: 'fn' },
      { text: 'A2', role: 'key' },
      { text: ', 4)', role: 'plain' },
    ],
    arguments: [
      { name: 'LEFT(teks, jumlah)', desc: 'Mengambil sejumlah karakter pertama dari sisi kiri (contoh: 3 huruf JKT).' },
      { name: 'MID(teks, posisi_awal, panjang)', desc: 'Memotong teks dari tengah. Tanda "-" dihitung 1 karakter, jadi FIN dimulai dari posisi ke-5.' },
      { name: 'RIGHT(teks, jumlah)', desc: 'Mengambil karakter paling kanan (contoh: 4 digit tahun 2026).' },
    ],
    gridCells: [
      [
        { label: 'Kode ERP (A)', role: 'header' },
        { label: 'LEFT(A2,3)', role: 'header' },
        { label: 'MID(A2,5,3) | RIGHT', role: 'header' },
      ],
      [
        { label: 'JKT-FIN-2026', role: 'key' },
        { label: 'JKT', role: 'return' },
        { label: 'FIN  |  2026', role: 'return' },
      ],
      [
        { label: 'BDG-OPS-2025', role: 'search' },
        { label: 'BDG', role: 'normal' },
        { label: 'OPS  |  2025', role: 'normal' },
      ],
      [
        { label: 'SBY-MKT-2024', role: 'search' },
        { label: 'SBY', role: 'normal' },
        { label: 'MKT  |  2024', role: 'normal' },
      ],
    ],
    beforeSample: 'Pisah kode cabang & tahun manual atau salah hitung posisi MID(A2, 4, 3) -> "-FI"',
    afterSample: '=LEFT(A2,3) -> "JKT"  |  =MID(A2,5,3) -> "FIN"  |  =RIGHT(A2,4) -> "2026"',
    officeTrap:
      'Pada MID(teks, mulai, panjang), tanda strip "-" atau spasi ikut dihitung sebagai 1 posisi karakter. Hasil RIGHT pada angka tahun juga berbentuk teks; jika butuh angka matematika, bungkus dengan =VALUE(RIGHT(...)).',
  },
  {
    id: 'guide-cleaning',
    order: 4,
    levelGroup: 'Level 2 · Teks & Cleaning',
    shortGroup: 'Teks & Cleaning',
    shortTitle: 'TRIM, PROPER & IFERROR',
    fileName: 'Vendor_Cleaning_900.xlsx',
    activeCellRef: 'D2',
    specimenCols: ['A', 'C', 'D'],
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
      'Jangan pernah ngedit 500-900 baris satu per satu secara manual. Tulis rumus di baris ke-2 lalu tarik Fill Down ke bawah.',
  },
  {
    id: 'guide-logic',
    order: 5,
    levelGroup: 'Level 3 · Logika & Lookup',
    shortGroup: 'Logika & Lookup',
    shortTitle: 'SUMIFS, COUNTIFS & IF',
    fileName: 'Rekap_Sales_1000.xlsx',
    activeCellRef: 'G2',
    specimenCols: ['A', 'C', 'D'],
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
    order: 6,
    levelGroup: 'Level 3 · Logika & Lookup',
    shortGroup: 'Logika & Lookup',
    shortTitle: 'VLOOKUP Master Data',
    fileName: 'Gudang_VLOOKUP_900.xlsx',
    activeCellRef: 'C2',
    specimenCols: ['F', 'G', 'H'],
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
    order: 7,
    levelGroup: 'Level 3 · Logika & Lookup',
    shortGroup: 'Logika & Lookup',
    shortTitle: 'HLOOKUP Tabel Horizontal',
    fileName: 'Tarif_HLOOKUP_850.xlsx',
    activeCellRef: 'C2',
    specimenCols: ['G', 'H', 'I'],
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
    order: 8,
    levelGroup: 'Level 3 · Logika & Lookup',
    shortGroup: 'Logika & Lookup',
    shortTitle: 'XLOOKUP & INDEX-MATCH',
    fileName: 'HR_XLOOKUP_920.xlsx',
    activeCellRef: 'B2',
    specimenCols: ['E', 'F', 'G'],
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
  {
    id: 'guide-pivot',
    order: 9,
    levelGroup: 'Level 4 · Analisis Pivot',
    shortGroup: 'Analisis Pivot',
    shortTitle: 'Pivot Table Multi-Dimensi',
    fileName: 'Pivot_Retail_960.xlsx',
    activeCellRef: 'Pivot',
    specimenCols: ['A', 'B', 'C'],
    slug: 'pivot-table',
    moduleId: 'mod-pivot',
    title: 'Pivot Table: Analisis Multi-Dimensi',
    datasetTag: 'Latihan 960 baris',
    summary: 'Ringkas ratusan hingga ribuan baris transaksi jadi laporan silang instan lewat 4 area PivotTable Fields.',
    whenToUse:
      'Setiap kali atasan bertanya "total omzet per cabang per kategori berapa?", "channel mana yang rata-rata order-nya paling tinggi per kuartal?", atau butuh rekap cepat tanpa menulis puluhan SUMIFS.',
    stepOne: '1. Taruh Kategori di Rows / Columns',
    stepTwo: '2. Taruh Angka di Values (SUM / AVERAGE)',
    tokens: [
      { text: 'Filters: ', role: 'fn' },
      { text: 'Status="Lunas"', role: 'key' },
      { text: '  ->  Rows: ', role: 'plain' },
      { text: 'Cabang', role: 'range' },
      { text: '  x  Cols: ', role: 'plain' },
      { text: 'Kategori', role: 'range' },
      { text: '  ->  Values: ', role: 'plain' },
      { text: 'SUM(Omzet)', role: 'return' },
    ],
    arguments: [
      { name: 'Filters (Area Saring)', desc: 'Menyaring data di level laporan global, misal hanya menghitung order berstatus "Lunas".' },
      { name: 'Rows & Columns', desc: 'Rows menyusun kategori ke bawah, Columns membelah perbandingan kategori ke kanan membentuk matriks.' },
      { name: 'Values (SUM / AVG / COUNT)', desc: 'Menentukan angka apa yang dihitung dan fungsi statistiknya (bisa diubah ke % of Grand Total).' },
    ],
    gridCells: [
      [
        { label: 'Cabang \\ Kategori', role: 'header' },
        { label: 'Elektronik', role: 'header' },
        { label: 'Furnitur | Grand Total', role: 'header' },
      ],
      [
        { label: 'Jakarta', role: 'search' },
        { label: 'Rp 342.500.000', role: 'return' },
        { label: 'Rp 289.000.000', role: 'return' },
      ],
      [
        { label: 'Bandung', role: 'search' },
        { label: 'Rp 218.000.000', role: 'normal' },
        { label: 'Rp 195.500.000', role: 'normal' },
      ],
      [
        { label: 'Surabaya', role: 'search' },
        { label: 'Rp 264.000.000', role: 'normal' },
        { label: 'Filter: Lunas', role: 'key' },
      ],
    ],
    beforeSample: 'Bikin 20 rumus SUMIFS satu-satu untuk tiap sel matriks Cabang x Kategori',
    afterSample: 'Susun 4 area PivotTable Fields -> Matriks 960 baris beres dalam 10 detik',
    officeTrap:
      'Syarat wajib sebelum Insert PivotTable: tiap kolom harus punya judul header, tidak boleh ada baris/kolom kosong total, dan hindari Merged Cells. Jika data mentah berubah, jangan lupa klik Refresh.',
  },
];
