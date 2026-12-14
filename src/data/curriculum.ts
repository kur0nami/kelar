import { LessonModule } from '../types/excel';
import {
  generateBasicMathDataset,
  generateBasicStatsDataset,
  generateCleaningDataset,
  generateExamDataset,
  generateHlookupDataset,
  generateLogicDataset,
  generateTextCodeDataset,
  generateVlookupDataset,
  generateXlookupDataset,
} from './datasetGenerator';

const basicStats = generateBasicStatsDataset(950);
const basicMath = generateBasicMathDataset(900);
const textCode = generateTextCodeDataset(880);
const cleaning = generateCleaningDataset(900);
const logic = generateLogicDataset(1000);
const vlookup = generateVlookupDataset(900);
const hlookup = generateHlookupDataset(850);
const xlookup = generateXlookupDataset(920);
const exam = generateExamDataset(1000);

export const CURRICULUM_MODULES: LessonModule[] = [
  {
    id: 'mod-basic-stats',
    order: 1,
    slug: 'statistik-dasar',
    category: 'Rumus Dasar',
    title: 'Statistik Dasar: SUM, AVERAGE, COUNT, MIN, MAX',
    subtitle: 'Rekap cepat 950 klaim pengeluaran karyawan sekaligus bedakan COUNT angka vs COUNTA teks.',
    formulasCovered: ['SUM', 'AVERAGE', 'COUNT', 'COUNTA', 'MIN', 'MAX'],
    estimatedMinutes: 6,
    rowCount: 950,
    corporateContext:
      'Setiap minggu anak magang Finance/Ops diminta merangkum ratusan baris klaim reimburse. Sebanyak 38 baris masih berstatus teks "Menunggu Nota" di kolom D sehingga COUNT dan COUNTA memberi hasil berbeda.',
    syntaxGuide: {
      signature: '=SUM(D2:D951)  |  =AVERAGE(D2:D951)  |  =COUNT(D2:D951)',
      arguments: [
        { name: 'SUM(range)', desc: 'Menjumlahkan semua sel berisi angka di rentang D2:D951 (teks diabaikan).' },
        { name: 'AVERAGE(range)', desc: 'Rata-rata klaim bernominal. Ingat: Excel tidak memakai =AVE() atau =AVG().' },
        { name: 'COUNT vs COUNTA', desc: 'COUNT hanya menghitung sel angka (912), sedangkan COUNTA menghitung semua sel tidak kosong (950).' },
        { name: 'MAX & MIN', desc: 'Mencari nilai klaim paling besar dan paling kecil dalam satu klik.' },
      ],
      officeTrap:
        'Jangan mengetik =AVE(D2:D951) karena akan langsung error #NAME?. Gunakan =AVERAGE(...) secara utuh, dan cek beda COUNT vs COUNTA bila ada status teks di kolom angka.',
    },
    sheetName: 'Statistik_Klaim_950',
    initialData: basicStats.initialData,
    editableRanges: [],
    summaryEditableCells: ['G2', 'G3', 'G4', 'G5', 'G6', 'G7'],
    columnWidths: [115, 125, 140, 140, 28, 240, 160],
    columnFormats: {
      3: { format: 'currency', align: 'right' },
    },
    cellFormats: {
      G2: { format: 'currency', align: 'right' },
      G3: { format: 'currency', align: 'right' },
      G4: { format: 'number', align: 'right' },
      G5: { format: 'number', align: 'right' },
      G6: { format: 'currency', align: 'right' },
      G7: { format: 'currency', align: 'right' },
    },
    tasks: [
      {
        id: 't01-sum-avg',
        title: 'Hitung Total (G2) & Rata-rata Klaim (G3)',
        instruction:
          'Isi G2 dengan =SUM(D2:D951) untuk total pengeluaran dan G3 dengan =AVERAGE(D2:D951) untuk rata-rata klaim bernominal.',
        cellChecks: [
          {
            address: 'G2',
            row: 1,
            col: 6,
            expectedValue: basicStats.expectedSum,
            numericTolerance: 1,
            requiredFormulaTokens: ['SUM'],
            hintFormula: '=SUM(D2:D951)',
          },
          {
            address: 'G3',
            row: 2,
            col: 6,
            expectedValue: basicStats.expectedAvg,
            numericTolerance: 1,
            requiredFormulaTokens: ['AVERAGE'],
            hintFormula: '=AVERAGE(D2:D951)',
          },
        ],
        hints: [
          'G2 pakai =SUM(D2:D951) dan G3 pakai =AVERAGE(D2:D951).',
          'Pastikan rentang berakhir di baris 951 karena baris 1 adalah header.',
        ],
      },
      {
        id: 't01-count-minmax',
        title: 'Bandingkan COUNT, COUNTA, MAX & MIN (G4:G7)',
        instruction:
          'Isi G4 dengan COUNT(D2:D951), G5 dengan COUNTA(D2:D951), G6 dengan MAX(D2:D951), dan G7 dengan MIN(D2:D951).',
        cellChecks: [
          {
            address: 'G4',
            row: 3,
            col: 6,
            expectedValue: basicStats.expectedCount,
            requiredFormulaTokens: ['COUNT'],
            hintFormula: '=COUNT(D2:D951)',
          },
          {
            address: 'G5',
            row: 4,
            col: 6,
            expectedValue: basicStats.expectedCountA,
            requiredFormulaTokens: ['COUNTA'],
            hintFormula: '=COUNTA(D2:D951)',
          },
          {
            address: 'G6',
            row: 5,
            col: 6,
            expectedValue: basicStats.expectedMax,
            requiredFormulaTokens: ['MAX'],
            hintFormula: '=MAX(D2:D951)',
          },
          {
            address: 'G7',
            row: 6,
            col: 6,
            expectedValue: basicStats.expectedMin,
            requiredFormulaTokens: ['MIN'],
            hintFormula: '=MIN(D2:D951)',
          },
        ],
        hints: [
          'G4 COUNT = 912 (hanya angka), sedangkan G5 COUNTA = 950 (ikut menghitung teks "Menunggu Nota").',
          'G6 =MAX(D2:D951) dan G7 =MIN(D2:D951).',
        ],
      },
    ],
  },
  {
    id: 'mod-basic-math',
    order: 2,
    slug: 'aritmatika-kunci-sel',
    category: 'Rumus Dasar',
    title: 'Aritmatika, Persentase & Kunci Sel $',
    subtitle: 'Hitung subtotal 900 order dan kalikan tarif PPN 11% terkunci ($G$2) tanpa meleset saat Fill Down.',
    formulasCovered: ['*', 'ROUND', '$G$2'],
    estimatedMinutes: 6,
    rowCount: 900,
    corporateContext:
      'Saat menghitung harga plus PPN untuk 900 baris item, tarif 11% diletakkan terpusat di satu sel parameter (G2). Jika lupa mengunci baris dengan $G$2, baris ke-3 ke bawah mengalikan sel kosong dan hasilnya salah semua.',
    syntaxGuide: {
      signature: '=B2*C2  |  =ROUND(D2*(1+$G$2), 0)',
      arguments: [
        { name: 'B2*C2', desc: 'Referensi relatif: saat Fill Down, baris otomatis turun menjadi B3*C3, B4*C4, dst.' },
        { name: '$G$2', desc: 'Referensi absolut: tanda $ mengunci kolom G dan baris 2 agar selalu mengacu ke tarif 11%.' },
        { name: 'ROUND(..., 0)', desc: 'Membulatkan rupiah ke bilangan bulat terdekat agar laporan pajak bebas selisih koma.' },
      ],
      officeTrap:
        'Di Excel desktop, tekan tombol F4 (atau Fn+F4) setelah memilih sel G2 untuk memunculkan $G$2 secara otomatis tanpa mengetik simbol dolar satu per satu.',
    },
    sheetName: 'Aritmatika_PPN_900',
    initialData: basicMath.initialData,
    editableRanges: [
      { col: 3, startRow: 1, endRow: 900 },
      { col: 4, startRow: 1, endRow: 900 },
    ],
    columnWidths: [155, 70, 130, 155, 165, 150, 95],
    columnFormats: {
      1: { format: 'number', align: 'right' },
      2: { format: 'currency', align: 'right' },
      3: { format: 'currency', align: 'right' },
      4: { format: 'currency', align: 'right' },
    },
    cellFormats: {
      G2: { format: 'percent', align: 'right', bold: true },
    },
    tasks: [
      {
        id: 't02-subtotal',
        title: 'Hitung Subtotal 900 Order (D2:D901)',
        instruction:
          'Isi D2 dengan perkalian Qty kali Harga Satuan (=B2*C2), lalu jalankan Fill Down ke D901.',
        rangeCheck: {
          col: 3,
          startRow: 1,
          endRow: 900,
          expectedValues: basicMath.expectedSubtotals,
          numericTolerance: 0.5,
          requiredFormulaTokens: ['*'],
          hintFormulaRow2: '=B2*C2',
          labelRange: 'D2:D901',
        },
        hints: [
          'Ketik =B2*C2 di D2 karena Qty ada di kolom B dan Harga Satuan di kolom C.',
          'Klik tombol Fill Down (D2 -> D901) untuk menyalin ke seluruh 900 baris.',
        ],
      },
      {
        id: 't02-ppn-locked',
        title: 'Hitung Total + PPN 11% Terkunci $G$2 (E2:E901)',
        instruction:
          'Isi E2 dengan =ROUND(D2*(1+$G$2), 0) agar tarif PPN G2 tetap terkunci, lalu Fill Down ke E901.',
        rangeCheck: {
          col: 4,
          startRow: 1,
          endRow: 900,
          expectedValues: basicMath.expectedTotalsWithTax,
          numericTolerance: 0.5,
          requiredFormulaTokens: ['$2'],
          hintFormulaRow2: '=ROUND(D2*(1+$G$2), 0)',
          labelRange: 'E2:E901',
        },
        hints: [
          'Pastikan menulis $G$2 (bukan G2 polos) supaya saat ditarik ke baris 3 tidak membaca sel teks di G3.',
          'Rumus lengkap di E2: =ROUND(D2*(1+$G$2), 0)',
        ],
      },
    ],
  },
  {
    id: 'mod-text-code',
    order: 3,
    slug: 'olah-teks-kode',
    category: 'Teks & Cleaning',
    title: 'Ekstraksi Kode: LEFT, MID, RIGHT',
    subtitle: 'Pecah 880 kode dokumen ERP (JKT-FIN-2026) menjadi kolom Cabang, Divisi, dan Tahun.',
    formulasCovered: ['LEFT', 'MID', 'RIGHT'],
    estimatedMinutes: 6,
    rowCount: 880,
    corporateContext:
      'Data export ERP sering menggabungkan kode lokasi, departemen, dan tahun menjadi satu string seperti JKT-FIN-2026. Untuk membuat Pivot per cabang atau tahun, kode ini harus dipecah terlebih dulu.',
    syntaxGuide: {
      signature: '=LEFT(A2, 3)  |  =MID(A2, 5, 3)  |  =RIGHT(A2, 4)',
      arguments: [
        { name: 'LEFT(teks, jumlah)', desc: 'Mengambil N karakter pertama dari sisi kiri (3 huruf kode cabang).' },
        { name: 'MID(teks, mulai, panjang)', desc: 'Mengambil huruf di tengah: karakter ke-5 sepanjang 3 huruf (melewati tanda strip "-").' },
        { name: 'RIGHT(teks, jumlah)', desc: 'Mengambil 4 digit terakhir dari sisi kanan (tahun dokumen).' },
      ],
      officeTrap:
        'Hitungan posisi MID di Excel dimulai dari 1, bukan 0, dan tanda hubung "-" ikut dihitung sebagai 1 karakter. Pada JKT-FIN-2026, huruf F berada di posisi ke-5.',
    },
    sheetName: 'Ekstraksi_Kode_880',
    initialData: textCode.initialData,
    editableRanges: [
      { col: 2, startRow: 1, endRow: 880 },
      { col: 3, startRow: 1, endRow: 880 },
      { col: 4, startRow: 1, endRow: 880 },
    ],
    columnWidths: [175, 145, 175, 175, 165],
    columnFormats: {
      1: { format: 'currency', align: 'right' },
      2: { align: 'center' },
      3: { align: 'center' },
      4: { align: 'center' },
    },
    tasks: [
      {
        id: 't03-left',
        title: 'Ambil 3 Huruf Cabang di Kolom C (C2:C881)',
        instruction: 'Isi C2 dengan =LEFT(A2, 3), lalu Fill Down ke C881.',
        rangeCheck: {
          col: 2,
          startRow: 1,
          endRow: 880,
          expectedValues: textCode.expectedBranches,
          requiredFormulaTokens: ['LEFT'],
          hintFormulaRow2: '=LEFT(A2, 3)',
          labelRange: 'C2:C881',
        },
        hints: ['Ambil 3 karakter dari kiri sel A2: =LEFT(A2, 3)'],
      },
      {
        id: 't03-mid',
        title: 'Ambil 3 Huruf Divisi di Kolom D (D2:D881)',
        instruction: 'Isi D2 dengan =MID(A2, 5, 3), lalu Fill Down ke D881.',
        rangeCheck: {
          col: 3,
          startRow: 1,
          endRow: 880,
          expectedValues: textCode.expectedDivisions,
          requiredFormulaTokens: ['MID'],
          hintFormulaRow2: '=MID(A2, 5, 3)',
          labelRange: 'D2:D881',
        },
        hints: ['Kode divisi dimulai pada karakter ke-5 sepanjang 3 karakter: =MID(A2, 5, 3)'],
      },
      {
        id: 't03-right',
        title: 'Ambil 4 Digit Tahun di Kolom E (E2:E881)',
        instruction: 'Isi E2 dengan =RIGHT(A2, 4), lalu Fill Down ke E881.',
        rangeCheck: {
          col: 4,
          startRow: 1,
          endRow: 880,
          expectedValues: textCode.expectedYears,
          requiredFormulaTokens: ['RIGHT'],
          hintFormulaRow2: '=RIGHT(A2, 4)',
          labelRange: 'E2:E881',
        },
        hints: ['Ambil 4 karakter dari kanan sel A2: =RIGHT(A2, 4)'],
      },
    ],
  },
  {
    id: 'mod-cleaning',
    order: 4,
    slug: 'data-cleaning',
    category: 'Teks & Cleaning',
    title: 'Data Cleaning & Anti Error',
    subtitle: 'Rapihin 900 nama vendor berantakan dan amankan pembagian dari error #DIV/0!.',
    formulasCovered: ['TRIM', 'PROPER', 'IFERROR'],
    estimatedMinutes: 6,
    rowCount: 900,
    corporateContext:
      'File CSV atau rekap form di perusahaan jarang datang bersih. Di sini ada 900 baris nama vendor dengan spasi berantakan dan unit nol yang memicu #DIV/0! jika tidak dibungkus IFERROR.',
    syntaxGuide: {
      signature: '=PROPER(TRIM(teks))  |  =IFERROR(rumus_utama, nilai_jika_error)',
      arguments: [
        { name: 'TRIM(teks)', desc: 'Hapus spasi berlebih di awal, akhir, dan spasi ganda di tengah teks.' },
        { name: 'PROPER(teks)', desc: 'Ubah huruf pertama tiap kata jadi kapital rapi (Title Case).' },
        { name: 'IFERROR(nilai, fallback)', desc: 'Tangkap #DIV/0! atau #N/A dan ganti dengan angka 0 atau teks rapi.' },
      ],
      officeTrap:
        'Ketik rumus cukup di baris 2 (D2 dan E2), lalu gunakan tombol Fill Down atau klik gagang sel kanan-bawah untuk menyalin ke seluruh 900 baris sekaligus.',
    },
    sheetName: 'Vendor_Cleaning_900',
    initialData: cleaning.initialData,
    editableRanges: [
      { col: 3, startRow: 1, endRow: 900 },
      { col: 4, startRow: 1, endRow: 900 },
    ],
    columnWidths: [215, 130, 80, 215, 175],
    columnFormats: {
      1: { format: 'currency', align: 'right' },
      2: { format: 'number', align: 'right' },
      4: { format: 'currency', align: 'right' },
    },
    tasks: [
      {
        id: 't1-clean-name',
        title: 'Rapihin 900 Nama Vendor (D2:D901)',
        instruction:
          'Isi cell D2 dengan =PROPER(TRIM(A2)), lalu jalankan Fill Down agar seluruh 900 nama vendor di kolom D bersih otomatis.',
        rangeCheck: {
          col: 3,
          startRow: 1,
          endRow: 900,
          expectedValues: cleaning.expectedNames,
          requiredFormulaTokens: ['TRIM', 'PROPER'],
          hintFormulaRow2: '=PROPER(TRIM(A2))',
          labelRange: 'D2:D901',
        },
        hints: [
          'Bungkus TRIM(A2) di dalam PROPER(...) pada cell D2.',
          'Isi D2 dengan =PROPER(TRIM(A2)), lalu klik "Fill Down (D2 -> D901)".',
        ],
      },
      {
        id: 't1-iferror',
        title: 'Hitung Biaya per Unit Aman (E2:E901)',
        instruction:
          'Isi cell E2 dengan pembagian Anggaran/Unit (B2/C2) yang dibungkus IFERROR(..., 0), lalu Fill Down ke E901.',
        rangeCheck: {
          col: 4,
          startRow: 1,
          endRow: 900,
          expectedValues: cleaning.expectedUnitCosts,
          numericTolerance: 0.01,
          requiredFormulaTokens: ['IFERROR'],
          hintFormulaRow2: '=IFERROR(B2/C2, 0)',
          labelRange: 'E2:E901',
        },
        hints: [
          'Baris 3 punya Unit = 0 sehingga B3/C3 akan error #DIV/0! jika tanpa IFERROR.',
          'Isi E2 dengan =IFERROR(B2/C2, 0), lalu jalankan Fill Down.',
        ],
      },
    ],
  },
  {
    id: 'mod-logic',
    order: 5,
    slug: 'logika-rekap',
    category: 'Logika & Rekap',
    title: 'Rekap & Logika 1.000 Transaksi',
    subtitle: 'Agregasi omzet multi-kriteria dari 1.000 baris transaksi dan evaluasi status target KPI.',
    formulasCovered: ['SUMIFS', 'COUNTIFS', 'IF'],
    estimatedMinutes: 8,
    rowCount: 1000,
    corporateContext:
      'Tim Sales Operations dan Finance butuh ringkasan eksekutif dari 1.000 baris transaksi: total omzet Jakarta yang Lunas, jumlah transaksi Lunas di Bandung, dan status pencapaian target.',
    syntaxGuide: {
      signature: '=SUMIFS(sum_range, criteria_range1, criteria1, ...)',
      arguments: [
        { name: 'sum_range', desc: 'Kolom angka yang dijumlahkan (D2:D1001). Wajib ditaruh paling depan di SUMIFS.' },
        { name: 'criteria_range & criteria', desc: 'Pasangan kolom syarat dan nilainya, misal A2:A1001, "Jakarta".' },
        { name: 'IF(tes, benar, salah)', desc: 'Evaluasi apakah total omzet Jakarta >= 500.000.000.' },
      ],
      officeTrap:
        'Jangan lupa jangkauan barisnya sampai 1001 (D2:D1001), bukan berhenti di baris awal. Jika cuma tarik sampai baris 10, hasil rekap bakal meleset jauh.',
    },
    sheetName: 'Rekap_Sales_1000',
    initialData: logic.initialData,
    editableRanges: [],
    summaryEditableCells: ['G2', 'G3', 'G4'],
    columnWidths: [110, 100, 95, 130, 32, 235, 165],
    columnFormats: {
      3: { format: 'currency', align: 'right' },
    },
    cellFormats: {
      G2: { format: 'currency', align: 'right' },
      G3: { format: 'number', align: 'right' },
      G4: { align: 'center', bold: true },
    },
    tasks: [
      {
        id: 't2-sumifs',
        title: 'Total Omzet Lunas Jakarta (G2)',
        instruction:
          'Isi G2 menggunakan SUMIFS untuk menjumlahkan Omzet (D2:D1001) dengan syarat Cabang (A2:A1001) = "Jakarta" dan Status (C2:C1001) = "Lunas".',
        cellChecks: [
          {
            address: 'G2',
            row: 1,
            col: 6,
            expectedValue: logic.expectedJktLunasSum,
            requiredFormulaTokens: ['SUMIFS'],
            hintFormula: '=SUMIFS(D2:D1001, A2:A1001, "Jakarta", C2:C1001, "Lunas")',
          },
        ],
        hints: [
          'Urutan SUMIFS: range jumlah dulu (D2:D1001), lalu syarat 1 (A2:A1001, "Jakarta"), lalu syarat 2 (C2:C1001, "Lunas").',
          'Contoh lengkap: =SUMIFS(D2:D1001, A2:A1001, "Jakarta", C2:C1001, "Lunas")',
        ],
      },
      {
        id: 't2-countifs',
        title: 'Jumlah Lunas Bandung (G3) & Status Target (G4)',
        instruction:
          'Isi G3 dengan COUNTIFS (Cabang "Bandung" & Status "Lunas" dari baris 2 sampai 1001), lalu isi G4 dengan IF(G2>=500000000, "Capai", "Belum").',
        cellChecks: [
          {
            address: 'G3',
            row: 2,
            col: 6,
            expectedValue: logic.expectedBdgLunasCount,
            requiredFormulaTokens: ['COUNTIFS'],
            hintFormula: '=COUNTIFS(A2:A1001, "Bandung", C2:C1001, "Lunas")',
          },
          {
            address: 'G4',
            row: 3,
            col: 6,
            expectedValue: logic.expectedTargetStatus,
            requiredFormulaTokens: ['IF'],
            hintFormula: '=IF(G2>=500000000, "Capai", "Belum")',
          },
        ],
        hints: [
          'G3 memakai =COUNTIFS(A2:A1001, "Bandung", C2:C1001, "Lunas").',
          'G4 memakai =IF(G2>=500000000, "Capai", "Belum").',
        ],
      },
    ],
  },
  {
    id: 'mod-vlookup',
    order: 6,
    slug: 'vlookup',
    category: 'Lookup',
    title: 'VLOOKUP 900 Pesanan Gudang',
    subtitle: 'Tarik nama barang dan harga dari 12 master SKU ke 900 baris order sekaligus amankan SKU-999.',
    formulasCovered: ['VLOOKUP', 'IFERROR'],
    estimatedMinutes: 8,
    rowCount: 900,
    corporateContext:
      'Procurement menerima 900 baris permintaan barang dari seluruh divisi. Sebagian berisi kode SKU-999 yang belum ada di Master Tabel F2:H13. Tanpa tanda $ dan IFERROR, ratusan baris di bawah akan berantakan.',
    syntaxGuide: {
      signature: '=IFERROR(VLOOKUP(lookup_value, $F$2:$H$13, col_index, FALSE), "Tidak Ada")',
      arguments: [
        { name: 'lookup_value', desc: 'Kode SKU pesanan di kiri (contoh: A2).' },
        { name: '$F$2:$H$13', desc: 'Area Master SKU. WAJIB dikunci dengan tanda $ agar tidak bergeser saat Fill Down ke baris 901.' },
        { name: 'col_index', desc: 'Nomor kolom hasil di dalam master: 2 untuk Nama Barang, 3 untuk Harga.' },
        { name: 'FALSE', desc: 'Kecocokan persis (exact match).' },
      ],
      officeTrap:
        'Kesalahan nomor satu anak magang: lupa mengetik $ pada $F$2:$H$13. Baris pertama kelihatan benar, tapi saat ditarik ke baris 20–900 tabel referensinya melorot dan jadi #N/A.',
    },
    sheetName: 'Gudang_VLOOKUP_900',
    initialData: vlookup.initialData,
    editableRanges: [
      { col: 2, startRow: 1, endRow: 900 },
      { col: 3, startRow: 1, endRow: 900 },
    ],
    columnWidths: [110, 60, 195, 175, 28, 105, 185, 115],
    columnFormats: {
      1: { format: 'number', align: 'right' },
      3: { format: 'currency', align: 'right' },
      7: { format: 'currency', align: 'right' },
    },
    tasks: [
      {
        id: 't3-vlookup-name',
        title: 'Tarik Nama Barang ke C2:C901',
        instruction:
          'Isi C2 dengan VLOOKUP dari $F$2:$H$13 (kolom 2) yang dibungkus IFERROR(..., "Tidak Ada"), lalu Fill Down hingga C901.',
        rangeCheck: {
          col: 2,
          startRow: 1,
          endRow: 900,
          expectedValues: vlookup.expectedNames,
          requiredFormulaTokens: ['VLOOKUP', 'IFERROR'],
          hintFormulaRow2: '=IFERROR(VLOOKUP(A2, $F$2:$H$13, 2, FALSE), "Tidak Ada")',
          labelRange: 'C2:C901',
        },
        hints: [
          'Kunci tabel master pakai tanda dolar: $F$2:$H$13 supaya aman saat di-Fill Down ke 900 baris.',
          'Rumus di C2: =IFERROR(VLOOKUP(A2, $F$2:$H$13, 2, FALSE), "Tidak Ada")',
        ],
      },
      {
        id: 't3-vlookup-price',
        title: 'Tarik Harga Satuan ke D2:D901',
        instruction:
          'Isi D2 dengan VLOOKUP kolom ke-3 dari $F$2:$H$13 dan bungkus IFERROR(..., 0), lalu Fill Down hingga D901.',
        rangeCheck: {
          col: 3,
          startRow: 1,
          endRow: 900,
          expectedValues: vlookup.expectedPrices,
          numericTolerance: 0.01,
          requiredFormulaTokens: ['VLOOKUP', 'IFERROR'],
          hintFormulaRow2: '=IFERROR(VLOOKUP(A2, $F$2:$H$13, 3, FALSE), 0)',
          labelRange: 'D2:D901',
        },
        hints: [
          'Ubah indeks kolom dari 2 menjadi 3 dan fallback menjadi 0.',
          'Rumus di D2: =IFERROR(VLOOKUP(A2, $F$2:$H$13, 3, FALSE), 0)',
        ],
      },
    ],
  },
  {
    id: 'mod-hlookup',
    order: 7,
    slug: 'hlookup',
    category: 'Lookup',
    title: 'HLOOKUP 850 Invoice Tarif',
    subtitle: 'Baca matriks tarif horizontal (Starter hingga Platinum) untuk 850 tagihan klien.',
    formulasCovered: ['HLOOKUP'],
    estimatedMinutes: 6,
    rowCount: 850,
    corporateContext:
      'Tim Billing memakai tabel tarif horizontal (F1:J3) di mana nama paket berjajar mendatar ke kanan. Kamu harus mengisi Biaya Admin dan Diskon untuk 850 invoice klien.',
    syntaxGuide: {
      signature: '=HLOOKUP(lookup_value, $F$1:$J$3, row_index_num, FALSE)',
      arguments: [
        { name: 'lookup_value', desc: 'Nama paket di kolom A (contoh: A2).' },
        { name: '$F$1:$J$3', desc: 'Area tabel horizontal terkunci dengan $ (baris 1 wajib berisi nama paket).' },
        { name: 'row_index_num', desc: 'Baris ke-2 untuk Biaya Admin, baris ke-3 untuk Diskon (%).' },
      ],
      officeTrap:
        'Perhatikan kolom E ("Tabel Tarif") hanya label judul di luar tabel lookup; jangkauan HLOOKUP harus dimulai tepat dari $F$1:$J$3.',
    },
    sheetName: 'Tarif_HLOOKUP_850',
    initialData: hlookup.initialData,
    editableRanges: [
      { col: 1, startRow: 1, endRow: 850 },
      { col: 2, startRow: 1, endRow: 850 },
    ],
    columnWidths: [110, 165, 135, 28, 110, 85, 85, 85, 85, 85],
    columnFormats: {
      1: { format: 'currency', align: 'right' },
      2: { format: 'percent', align: 'right' },
    },
    cellFormats: {
      F2: { format: 'currency', align: 'right' },
      G2: { format: 'currency', align: 'right' },
      H2: { format: 'currency', align: 'right' },
      I2: { format: 'currency', align: 'right' },
      J2: { format: 'currency', align: 'right' },
      F3: { format: 'percent', align: 'right' },
      G3: { format: 'percent', align: 'right' },
      H3: { format: 'percent', align: 'right' },
      I3: { format: 'percent', align: 'right' },
      J3: { format: 'percent', align: 'right' },
    },
    tasks: [
      {
        id: 't4-hlookup-admin',
        title: 'Ambil Biaya Admin ke B2:B851',
        instruction:
          'Isi B2 menggunakan HLOOKUP dari $F$1:$J$3 baris ke-2 (exact match FALSE), lalu Fill Down sampai B851.',
        rangeCheck: {
          col: 1,
          startRow: 1,
          endRow: 850,
          expectedValues: hlookup.expectedAdmins,
          numericTolerance: 0.01,
          requiredFormulaTokens: ['HLOOKUP'],
          hintFormulaRow2: '=HLOOKUP(A2, $F$1:$J$3, 2, FALSE)',
          labelRange: 'B2:B851',
        },
        hints: [
          'Kunci area $F$1:$J$3 dengan tanda dolar agar tetap mengacu ke baris 1 sampai 3.',
          'Rumus di B2: =HLOOKUP(A2, $F$1:$J$3, 2, FALSE)',
        ],
      },
      {
        id: 't4-hlookup-disc',
        title: 'Ambil Persentase Diskon ke C2:C851',
        instruction:
          'Isi C2 menggunakan HLOOKUP baris ke-3 dari $F$1:$J$3, lalu Fill Down sampai C851.',
        rangeCheck: {
          col: 2,
          startRow: 1,
          endRow: 850,
          expectedValues: hlookup.expectedDiscounts,
          numericTolerance: 0.0001,
          requiredFormulaTokens: ['HLOOKUP'],
          hintFormulaRow2: '=HLOOKUP(A2, $F$1:$J$3, 3, FALSE)',
          labelRange: 'C2:C851',
        },
        hints: [
          'Ubah argumen ke-3 dari 2 menjadi 3.',
          'Rumus di C2: =HLOOKUP(A2, $F$1:$J$3, 3, FALSE)',
        ],
      },
    ],
  },
  {
    id: 'mod-xlookup',
    order: 8,
    slug: 'xlookup',
    category: 'Lookup',
    title: 'XLOOKUP & INDEX-MATCH (920 Baris)',
    subtitle: 'Tarik NIP ke arah kiri dan Divisi ke kanan untuk 920 entri karyawan tanpa VLOOKUP.',
    formulasCovered: ['XLOOKUP', 'INDEX', 'MATCH'],
    estimatedMinutes: 9,
    rowCount: 920,
    corporateContext:
      'Master HR di kolom E:G menaruh Nama Karyawan di kolom F dan NIP di sebelah KIRINYA (kolom E). Ada 920 log aktivitas plus kandidat baru "Raka Putra" yang belum punya NIP.',
    syntaxGuide: {
      signature: '=XLOOKUP(nilai_cari, $F$2:$F$16, $E$2:$E$16, "Belum Terdaftar")',
      arguments: [
        { name: 'nilai_cari', desc: 'Nama karyawan yang dicari (contoh: A2).' },
        { name: 'kolom_cari', desc: 'Kolom tempat mencari ($F$2:$F$16), dikunci dengan $.' },
        { name: 'kolom_hasil', desc: 'Kolom hasil yang diambil ($E$2:$E$16 ke kiri atau $G$2:$G$16 ke kanan).' },
        { name: 'if_not_found', desc: 'Nilai fallback bawaan tanpa perlu IFERROR, misal "Belum Terdaftar".' },
      ],
      officeTrap:
        'Jika perusahaan masih memakai Excel 2016/2019 (belum ada XLOOKUP), gunakan =IFERROR(INDEX($E$2:$E$16, MATCH(A2, $F$2:$F$16, 0)), "Belum Terdaftar").',
    },
    sheetName: 'HR_XLOOKUP_920',
    initialData: xlookup.initialData,
    editableRanges: [
      { col: 1, startRow: 1, endRow: 920 },
      { col: 2, startRow: 1, endRow: 920 },
    ],
    columnWidths: [150, 175, 145, 28, 95, 155, 125],
    columnFormats: {
      1: { align: 'center' },
    },
    tasks: [
      {
        id: 't5-xlookup-left',
        title: 'Cari NIP ke Kiri dengan XLOOKUP (B2:B921)',
        instruction:
          'Isi B2 untuk mencari Nama (A2) pada $F$2:$F$16 dan mengembalikan NIP dari $E$2:$E$16 dengan fallback "Belum Terdaftar", lalu Fill Down ke B921.',
        rangeCheck: {
          col: 1,
          startRow: 1,
          endRow: 920,
          expectedValues: xlookup.expectedNips,
          requiredFormulaTokens: ['XLOOKUP'],
          hintFormulaRow2: '=XLOOKUP(A2, $F$2:$F$16, $E$2:$E$16, "Belum Terdaftar")',
          labelRange: 'B2:B921',
        },
        hints: [
          'Urutan argumen: nilai cari (A2), kolom cari ($F$2:$F$16), kolom hasil ($E$2:$E$16), teks jika tidak ada ("Belum Terdaftar").',
          'Rumus B2: =XLOOKUP(A2, $F$2:$F$16, $E$2:$E$16, "Belum Terdaftar")',
        ],
      },
      {
        id: 't5-index-match-div',
        title: 'Tarik Divisi ke C2:C921 (XLOOKUP / INDEX-MATCH)',
        instruction:
          'Isi C2 untuk mengambil Divisi ($G$2:$G$16) dengan fallback "-", lalu Fill Down ke C921. Boleh memakai XLOOKUP atau IFERROR(INDEX-MATCH).',
        rangeCheck: {
          col: 2,
          startRow: 1,
          endRow: 920,
          expectedValues: xlookup.expectedDivs,
          requiredFormulaTokens: ['XLOOKUP|INDEX'],
          hintFormulaRow2: '=XLOOKUP(A2, $F$2:$F$16, $G$2:$G$16, "-")',
          labelRange: 'C2:C921',
        },
        hints: [
          'Cara cepat pakai XLOOKUP di C2: =XLOOKUP(A2, $F$2:$F$16, $G$2:$G$16, "-")',
          'Alternatif Excel versi lama: =IFERROR(INDEX($G$2:$G$16, MATCH(A2, $F$2:$F$16, 0)), "-")',
        ],
      },
    ],
  },
  {
    id: 'mod-pivot',
    order: 9,
    slug: 'pivot-table',
    category: 'Pivot Table',
    labKind: 'pivot',
    title: 'Pivot Table: Rekap Silang 960 Transaksi',
    subtitle: 'Susun laporan manajemen 2 dimensi dari 960 order retail lewat Filter, Rows, Columns, dan Values.',
    formulasCovered: ['PIVOT TABLE', 'SUM', 'AVERAGE', 'FILTERS'],
    estimatedMinutes: 8,
    rowCount: 960,
    corporateContext:
      'Manajer tidak butuh 960 baris data mentah, melainkan matriks perbandingan omzet antar Cabang dan Kategori atau rata-rata order per Kuartal. Di sini kamu berlatih menyusun Pivot Table tanpa rumus manual panjang.',
    syntaxGuide: {
      signature: 'Filters (Saring) -> Rows (Baris) -> Columns (Kolom) -> Values (Hitung)',
      arguments: [
        { name: 'Filters', desc: 'Menyaring transaksi sebelum dihitung, misalnya hanya menghitung status "Lunas".' },
        { name: 'Rows & Columns', desc: 'Menempatkan kategori pengelompokan vertikal (ke bawah) dan horizontal (ke kanan).' },
        { name: 'Values (SUM / AVG / COUNT)', desc: 'Mengagregasi angka Omzet atau Unit, atau mengubahnya jadi % Grand Total.' },
      ],
      officeTrap:
        'Pastikan data mentah punya judul kolom di baris pertama, tidak ada sel tergabung (Merged Cells), dan ingat klik PivotTable Analyze -> Refresh jika data sumber berubah.',
    },
    sheetName: 'Pivot_Retail_960',
    initialData: [['Pivot']],
    editableRanges: [],
    tasks: [],
  },
  {
    id: 'mod-exam',
    order: 10,
    slug: 'simulasi-tes',
    category: 'Simulasi Magang',
    title: 'Simulasi Tes Perusahaan (1.000 Order)',
    subtitle: 'Lengkapi Region untuk 1.000 order lalu hitung 3 metrik eksekutif di lembar evaluasi kandidat.',
    formulasCovered: ['VLOOKUP', 'XLOOKUP', 'SUMIFS', 'COUNTIF'],
    estimatedMinutes: 12,
    rowCount: 1000,
    corporateContext:
      'Tes praktik Business Ops / Finance Intern: ada 1.000 baris transaksi distribusi FMCG (A2:E1001) dan tabel Master Outlet (G2:I9). Lengkapi kolom Region dulu, baru isi Ringkasan Tes di I12:I14.',
    syntaxGuide: {
      signature: 'Lookup 1.000 Baris + Agregasi Multi-Kriteria',
      arguments: [
        { name: 'Langkah 1 (C2:C1001)', desc: 'Tarik Region dari Master Outlet ($G$2:$I$9) menggunakan VLOOKUP atau XLOOKUP, lalu Fill Down.' },
        { name: 'Langkah 2 (I12:I14)', desc: 'Hitung Total Nominal Valid Jabodetabek (SUMIFS), Jumlah Order Valid (COUNTIF), dan Nama Outlet OUT-C.' },
      ],
      officeTrap:
        'Kolom C harus terisi penuh sampai baris 1001 dulu sebelum nilai SUMIFS di I12 berubah menjadi akurat.',
    },
    sheetName: 'Tes_Magang_1000',
    initialData: exam.initialData,
    editableRanges: [{ col: 2, startRow: 1, endRow: 1000 }],
    summaryEditableCells: ['I12', 'I13', 'I14'],
    columnWidths: [105, 110, 150, 80, 125, 24, 115, 225, 145],
    columnFormats: {
      4: { format: 'currency', align: 'right' },
    },
    cellFormats: {
      I12: { format: 'currency', align: 'right' },
      I13: { format: 'number', align: 'right' },
      I14: { align: 'left', bold: true },
    },
    tasks: [
      {
        id: 't6-region-lookup',
        title: 'Lengkapi Region 1.000 Order (C2:C1001)',
        instruction:
          'Isi C2 dengan VLOOKUP atau XLOOKUP dari Master Outlet ($G$2:$I$9), lalu jalankan Fill Down ke seluruh 1.000 baris (C2:C1001).',
        rangeCheck: {
          col: 2,
          startRow: 1,
          endRow: 1000,
          expectedValues: exam.expectedRegions,
          requiredFormulaTokens: ['VLOOKUP|XLOOKUP'],
          hintFormulaRow2: '=VLOOKUP(B2, $G$2:$I$9, 3, FALSE)',
          labelRange: 'C2:C1001',
        },
        hints: [
          'Isi C2 dengan =VLOOKUP(B2, $G$2:$I$9, 3, FALSE) atau =XLOOKUP(B2, $G$2:$G$9, $I$2:$I$9).',
          'Setelah C2 benar, klik Fill Down (C2 -> C1001).',
        ],
      },
      {
        id: 't6-executive-summary',
        title: 'Isi 3 Metrik Ringkasan Eksekutif (I12:I14)',
        instruction:
          'I12: SUMIFS Nominal (E2:E1001) untuk Region "Jabodetabek" & Status "Valid". I13: COUNTIF Status "Valid". I14: Nama Outlet kode "OUT-C" (VLOOKUP/XLOOKUP).',
        cellChecks: [
          {
            address: 'I12',
            row: 11,
            col: 8,
            expectedValue: exam.expectedJaboValidSum,
            requiredFormulaTokens: ['SUMIFS'],
            hintFormula: '=SUMIFS(E2:E1001, C2:C1001, "Jabodetabek", D2:D1001, "Valid")',
          },
          {
            address: 'I13',
            row: 12,
            col: 8,
            expectedValue: exam.expectedValidCount,
            requiredFormulaTokens: ['COUNTIF|COUNTIFS'],
            hintFormula: '=COUNTIF(D2:D1001, "Valid")',
          },
          {
            address: 'I14',
            row: 13,
            col: 8,
            expectedValue: exam.expectedOutCName,
            requiredFormulaTokens: ['VLOOKUP|XLOOKUP|INDEX'],
            hintFormula: '=XLOOKUP("OUT-C", G2:G9, H2:H9)',
          },
        ],
        hints: [
          'I12: =SUMIFS(E2:E1001, C2:C1001, "Jabodetabek", D2:D1001, "Valid")',
          'I13: =COUNTIF(D2:D1001, "Valid") dan I14: =XLOOKUP("OUT-C", G2:G9, H2:H9)',
        ],
      },
    ],
  },
];
