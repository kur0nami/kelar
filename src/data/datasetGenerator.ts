import { CellRawValue } from '../types/excel';

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Matches Excel / HyperFormula PROPER(TRIM(text)) behavior exactly.
 */
export function excelProperTrim(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  let out = '';
  let prevWasLetter = false;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    const isLetter = /[a-zA-Z]/.test(ch);
    if (isLetter) {
      out += prevWasLetter ? ch.toLowerCase() : ch.toUpperCase();
      prevWasLetter = true;
    } else {
      out += ch;
      prevWasLetter = false;
    }
  }
  return trimmed ? out : '';
}

export function generateBasicStatsDataset(count = 950): {
  initialData: CellRawValue[][];
  expectedSum: number;
  expectedAvg: number;
  expectedCount: number;
  expectedCountA: number;
  expectedMax: number;
  expectedMin: number;
} {
  const rng = createRng(55);
  const divisions = ['Marketing', 'Operations', 'People', 'Finance', 'Tech'] as const;
  const categories = ['Transport Lapangan', 'Konsumsi Rapat', 'ATK & Cetak', 'Akomodasi', 'Pengiriman'] as const;

  const initialData: CellRawValue[][] = [
    ['ID Klaim', 'Divisi', 'Kategori Biaya', 'Nominal Klaim', '', 'Ringkasan Statistik (950 Baris)', 'Nilai (Target)'],
  ];

  let expectedSum = 0;
  let expectedCount = 0;
  let expectedMax = -Infinity;
  let expectedMin = Infinity;

  const summaryLabels = [
    'Total Pengeluaran (SUM)',
    'Rata-rata Klaim (AVERAGE)',
    'Klaim Bernominal (COUNT)',
    'Total Baris Terisi (COUNTA)',
    'Klaim Tertinggi (MAX)',
    'Klaim Terendah (MIN)',
  ];

  for (let i = 0; i < count; i++) {
    const id = `EXP-${String(i + 1).padStart(4, '0')}`;
    const divisi = pick(rng, divisions);
    const kat = pick(rng, categories);
    const isTextPending = i % 25 === 4;
    let claim: CellRawValue;

    if (isTextPending) {
      claim = 'Menunggu Nota';
    } else {
      const amount = (Math.floor(rng() * 36) + 3) * 50000;
      claim = amount;
      expectedSum += amount;
      expectedCount += 1;
      if (amount > expectedMax) expectedMax = amount;
      if (amount < expectedMin) expectedMin = amount;
    }

    const colF: CellRawValue = i < summaryLabels.length ? summaryLabels[i] : '';
    initialData.push([id, divisi, kat, claim, '', colF, '']);
  }

  return {
    initialData,
    expectedSum,
    expectedAvg: expectedCount > 0 ? expectedSum / expectedCount : 0,
    expectedCount,
    expectedCountA: count,
    expectedMax,
    expectedMin,
  };
}

export function generateBasicMathDataset(count = 900): {
  initialData: CellRawValue[][];
  expectedSubtotals: number[];
  expectedTotalsWithTax: number[];
} {
  const rng = createRng(77);
  const items = [
    'Paket Kertas A4', 'Tinta Warna Kantor', 'Materai Elektronik', 'Karung Kemasan',
    'Kabel HDMI Proyektor', 'Lakban Industri', 'Stiker Barcode', 'Amplop Coklat A4',
  ] as const;

  const initialData: CellRawValue[][] = [
    ['Item Pesanan', 'Qty', 'Harga Satuan', 'Subtotal (Target)', 'Total + PPN (Target)', 'Parameter Pajak', 'Nilai'],
  ];
  const expectedSubtotals: number[] = [];
  const expectedTotalsWithTax: number[] = [];

  for (let i = 0; i < count; i++) {
    const item = `${pick(rng, items)} #${(i % 9) + 1}`;
    const qty = Math.floor(rng() * 19) + 2;
    const price = (Math.floor(rng() * 24) + 2) * 25000;
    const subtotal = qty * price;
    const totalTax = Math.round(subtotal * 1.11);

    let colF: CellRawValue = '';
    let colG: CellRawValue = '';
    if (i === 0) {
      colF = 'Tarif PPN Global';
      colG = 0.11;
    } else if (i === 1) {
      colF = 'Kunci Sel di Rumus';
      colG = '$G$2';
    }

    initialData.push([item, qty, price, '', '', colF, colG]);
    expectedSubtotals.push(subtotal);
    expectedTotalsWithTax.push(totalTax);
  }

  return { initialData, expectedSubtotals, expectedTotalsWithTax };
}

export function generateTextCodeDataset(count = 880): {
  initialData: CellRawValue[][];
  expectedBranches: string[];
  expectedDivisions: string[];
  expectedYears: string[];
} {
  const rng = createRng(88);
  const branches = ['JKT', 'BDG', 'SBY', 'MDN', 'SMG'] as const;
  const divisions = ['FIN', 'OPS', 'MKT', 'HRD', 'LOG'] as const;
  const years = ['2024', '2025', '2026'] as const;

  const initialData: CellRawValue[][] = [
    ['Kode Dokumen', 'Nominal', 'Kode Cabang (Target)', 'Kode Divisi (Target)', 'Tahun (Target)'],
  ];
  const expectedBranches: string[] = [];
  const expectedDivisions: string[] = [];
  const expectedYears: string[] = [];

  for (let i = 0; i < count; i++) {
    const branch = pick(rng, branches);
    const div = pick(rng, divisions);
    const yr = pick(rng, years);
    const code = `${branch}-${div}-${yr}`;
    const nominal = (Math.floor(rng() * 20) + 4) * 100000;

    initialData.push([code, nominal, '', '', '']);
    expectedBranches.push(branch);
    expectedDivisions.push(div);
    expectedYears.push(yr);
  }

  return { initialData, expectedBranches, expectedDivisions, expectedYears };
}

export function generateCleaningDataset(count = 900): {
  initialData: CellRawValue[][];
  expectedNames: string[];
  expectedUnitCosts: number[];
} {
  const rng = createRng(101);
  const prefixes = ['PT', 'CV', 'UD'];
  const firstWords = [
    'Maju', 'Karya', 'Sinar', 'Bintang', 'Nusantara', 'Cipta', 'Mitra', 'Putra',
    'Graha', 'Delta', 'Artha', 'Surya', 'Prima', 'Sentosa', 'Lestari', 'Global',
  ];
  const secondWords = [
    'Jaya', 'Mandiri', 'Abadi', 'Timur', 'Sejahtera', 'Solusi', 'Perkasa',
    'Utama', 'Teknik', 'Logistik', 'Makmur', 'Pratama', 'Persada', 'Niaga',
  ];

  const initialData: CellRawValue[][] = [
    ['Nama Mentah', 'Anggaran', 'Unit', 'Nama Rapi (Target)', 'Biaya / Unit (Target)'],
  ];
  const expectedNames: string[] = [];
  const expectedUnitCosts: number[] = [];

  for (let i = 0; i < count; i++) {
    const p = pick(rng, prefixes);
    const w1 = pick(rng, firstWords);
    const w2 = pick(rng, secondWords);
    const messyMode = i % 4;
    let rawName = '';
    if (messyMode === 0) {
      rawName = `  ${p.toLowerCase()}   ${w1.toLowerCase()} ${w2.toLowerCase()}  `;
    } else if (messyMode === 1) {
      rawName = `${p} ${w1.toUpperCase()}   ${w2.toUpperCase()}`;
    } else if (messyMode === 2) {
      rawName = `  ${p.toLowerCase()}  ${w1}   ${w2.toLowerCase()} `;
    } else {
      rawName = `${p.toUpperCase()}   ${w1.toLowerCase()} ${w2}`;
    }

    const unit = i % 13 === 1 ? 0 : (Math.floor(rng() * 14) + 2);
    const costPerUnit = (Math.floor(rng() * 18) + 3) * 250000;
    const budget = unit === 0 ? costPerUnit * 4 : costPerUnit * unit;

    initialData.push([rawName, budget, unit, '', '']);
    expectedNames.push(excelProperTrim(rawName));
    expectedUnitCosts.push(unit === 0 ? 0 : budget / unit);
  }

  return { initialData, expectedNames, expectedUnitCosts };
}

export function generateLogicDataset(count = 1000): {
  initialData: CellRawValue[][];
  expectedJktLunasSum: number;
  expectedBdgLunasCount: number;
  expectedTargetStatus: 'Capai' | 'Belum';
} {
  const rng = createRng(202);
  const branches = ['Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Semarang'] as const;
  const salesNames = [
    'Nadia', 'Rizky', 'Dimas', 'Salsa', 'Bima', 'Putri', 'Bagas', 'Tari',
    'Fajar', 'Maya', 'Kevin', 'Dina', 'Arief', 'Citra', 'Hendra',
  ];
  const statuses = ['Lunas', 'Lunas', 'Lunas', 'Pending', 'Batal'] as const;

  const initialData: CellRawValue[][] = [
    ['Cabang', 'Sales', 'Status', 'Omzet', '', 'Ringkasan KPI (1.000 Baris)', 'Nilai (Target)'],
  ];

  let jktLunasSum = 0;
  let bdgLunasCount = 0;

  for (let i = 0; i < count; i++) {
    const branch = pick(rng, branches);
    const sales = pick(rng, salesNames);
    const status = pick(rng, statuses);
    const omzet = (Math.floor(rng() * 24) + 3) * 500000;

    if (branch === 'Jakarta' && status === 'Lunas') {
      jktLunasSum += omzet;
    }
    if (branch === 'Bandung' && status === 'Lunas') {
      bdgLunasCount += 1;
    }

    if (i === 0) {
      initialData.push([branch, sales, status, omzet, '', 'Total Omzet Lunas Jakarta', '']);
    } else if (i === 1) {
      initialData.push([branch, sales, status, omzet, '', 'Jml Transaksi Lunas Bandung', '']);
    } else if (i === 2) {
      initialData.push([branch, sales, status, omzet, '', 'Status Target JKT (>=500jt)', '']);
    } else {
      initialData.push([branch, sales, status, omzet, '', '', '']);
    }
  }

  return {
    initialData,
    expectedJktLunasSum: jktLunasSum,
    expectedBdgLunasCount: bdgLunasCount,
    expectedTargetStatus: jktLunasSum >= 500000000 ? 'Capai' : 'Belum',
  };
}

export function generateVlookupDataset(count = 900): {
  initialData: CellRawValue[][];
  expectedNames: string[];
  expectedPrices: number[];
} {
  const rng = createRng(303);
  const master: [string, string, number][] = [
    ['SKU-101', 'Kertas A4 80gr', 52000],
    ['SKU-102', 'Tinta Printer Hitam', 115000],
    ['SKU-103', 'Map Folder Bisnis', 24000],
    ['SKU-104', 'Kabel LAN Cat6', 68000],
    ['SKU-105', 'Mouse Wireless', 145000],
    ['SKU-106', 'Keyboard Kantor USB', 185000],
    ['SKU-107', 'Stapler Heavy Duty', 79000],
    ['SKU-108', 'Binder Clip Box', 18000],
    ['SKU-109', 'Sticky Notes Pack', 29000],
    ['SKU-110', 'Flashdisk 64GB', 95000],
    ['SKU-111', 'Stand Laptop Aluminium', 210000],
    ['SKU-112', 'Toner Cartridge Black', 485000],
  ];

  const initialData: CellRawValue[][] = [
    ['SKU Pesanan', 'Qty', 'Nama Barang (Target)', 'Harga Satuan (Target)', '', 'Master SKU', 'Nama Barang', 'Harga'],
  ];
  const expectedNames: string[] = [];
  const expectedPrices: number[] = [];

  for (let i = 0; i < count; i++) {
    const isMissing = i % 27 === 3;
    const picked = pick(rng, master);
    const sku = isMissing ? 'SKU-999' : picked[0];
    const qty = Math.floor(rng() * 20) + 1;
    const m = i < master.length ? master[i] : ['', '', ''];

    initialData.push([sku, qty, '', '', '', m[0], m[1], m[2]]);
    expectedNames.push(isMissing ? 'Tidak Ada' : picked[1]);
    expectedPrices.push(isMissing ? 0 : picked[2]);
  }

  return { initialData, expectedNames, expectedPrices };
}

export function generateHlookupDataset(count = 850): {
  initialData: CellRawValue[][];
  expectedAdmins: number[];
  expectedDiscounts: number[];
} {
  const rng = createRng(404);
  const tiers = ['Starter', 'Bronze', 'Silver', 'Gold', 'Platinum'] as const;
  const adminMap: Record<(typeof tiers)[number], number> = {
    Starter: 35000,
    Bronze: 25000,
    Silver: 15000,
    Gold: 10000,
    Platinum: 0,
  };
  const discMap: Record<(typeof tiers)[number], number> = {
    Starter: 0.02,
    Bronze: 0.05,
    Silver: 0.1,
    Gold: 0.15,
    Platinum: 0.2,
  };

  const initialData: CellRawValue[][] = [
    ['Paket Klien', 'Biaya Admin (Target)', 'Diskon (Target)', '', 'Tabel Tarif', 'Starter', 'Bronze', 'Silver', 'Gold', 'Platinum'],
  ];
  const expectedAdmins: number[] = [];
  const expectedDiscounts: number[] = [];

  for (let i = 0; i < count; i++) {
    const tier = pick(rng, tiers);
    if (i === 0) {
      initialData.push([tier, '', '', '', 'Biaya Admin', 35000, 25000, 15000, 10000, 0]);
    } else if (i === 1) {
      initialData.push([tier, '', '', '', 'Diskon (%)', 0.02, 0.05, 0.1, 0.15, 0.2]);
    } else {
      initialData.push([tier, '', '', '', '', '', '', '', '', '']);
    }
    expectedAdmins.push(adminMap[tier]);
    expectedDiscounts.push(discMap[tier]);
  }

  return { initialData, expectedAdmins, expectedDiscounts };
}

export function generateXlookupDataset(count = 920): {
  initialData: CellRawValue[][];
  expectedNips: string[];
  expectedDivs: string[];
} {
  const rng = createRng(505);
  const employees: [string, string, string][] = [
    ['EMP-01', 'Bagus Pratama', 'Finance'],
    ['EMP-02', 'Tari Lestari', 'Operations'],
    ['EMP-03', 'Maya Putri', 'People'],
    ['EMP-04', 'Kevin Wijaya', 'Marketing'],
    ['EMP-05', 'Dina Permata', 'Procurement'],
    ['EMP-06', 'Nadia Kusuma', 'Finance'],
    ['EMP-07', 'Rizky Fauzan', 'Sales'],
    ['EMP-08', 'Salsa Amelia', 'Operations'],
    ['EMP-09', 'Dimas Prasetyo', 'IT Support'],
    ['EMP-10', 'Bima Santoso', 'Logistics'],
    ['EMP-11', 'Citra Kirana', 'People'],
    ['EMP-12', 'Hendra Gunawan', 'Legal'],
    ['EMP-13', 'Arief Rahman', 'Sales'],
    ['EMP-14', 'Putri Maharani', 'Marketing'],
    ['EMP-15', 'Fajar Nugroho', 'Procurement'],
  ];

  const initialData: CellRawValue[][] = [
    ['Nama Dicari', 'NIP (Cari ke Kiri)', 'Divisi (Target)', '', 'NIP', 'Nama Karyawan', 'Divisi'],
  ];
  const expectedNips: string[] = [];
  const expectedDivs: string[] = [];

  for (let i = 0; i < count; i++) {
    const isUnregistered = i % 29 === 3;
    const emp = pick(rng, employees);
    const searchName = isUnregistered ? 'Raka Putra' : emp[1];
    const m = i < employees.length ? employees[i] : ['', '', ''];

    initialData.push([searchName, '', '', '', m[0], m[1], m[2]]);
    expectedNips.push(isUnregistered ? 'Belum Terdaftar' : emp[0]);
    expectedDivs.push(isUnregistered ? '-' : emp[2]);
  }

  return { initialData, expectedNips, expectedDivs };
}

export function generateExamDataset(count = 1000): {
  initialData: CellRawValue[][];
  expectedRegions: string[];
  expectedJaboValidSum: number;
  expectedValidCount: number;
  expectedOutCName: string;
} {
  const rng = createRng(606);
  const outlets: [string, string, string][] = [
    ['OUT-A', 'Toko Sejahtera', 'Jabodetabek'],
    ['OUT-B', 'Gudang Sentosa', 'Jawa Barat'],
    ['OUT-C', 'Mitra Prima', 'Jabodetabek'],
    ['OUT-D', 'Surya Makmur', 'Jawa Timur'],
    ['OUT-E', 'Bintang Jaya', 'Jabodetabek'],
    ['OUT-F', 'Artha Niaga', 'Jawa Tengah'],
    ['OUT-G', 'Karya Abadi', 'Bali'],
    ['OUT-H', 'Delta Logistik', 'Sumatera'],
  ];

  const initialData: CellRawValue[][] = [
    ['No Order', 'Kode Outlet', 'Region (Target)', 'Status', 'Nominal', '', 'Kode', 'Nama Outlet', 'Region'],
  ];

  const expectedRegions: string[] = [];
  let jaboValidSum = 0;
  let validCount = 0;

  for (let i = 0; i < count; i++) {
    const orderNo = `ORD-${String(i + 1).padStart(4, '0')}`;
    const out = pick(rng, outlets);
    const status = i % 5 === 2 ? 'Batal' : 'Valid';
    const nominal = (Math.floor(rng() * 18) + 2) * 500000;

    if (status === 'Valid') {
      validCount += 1;
      if (out[2] === 'Jabodetabek') {
        jaboValidSum += nominal;
      }
    }

    let colG: CellRawValue = '';
    let colH: CellRawValue = '';
    let colI: CellRawValue = '';

    if (i < outlets.length) {
      colG = outlets[i][0];
      colH = outlets[i][1];
      colI = outlets[i][2];
    } else if (i === 9) {
      colG = 'RINGKASAN TES';
      colH = 'Metrik Evaluasi (1.000 Baris)';
      colI = 'Hasil (Target)';
    } else if (i === 10) {
      colG = 'Q1';
      colH = 'Total Nominal Valid Jabodetabek';
      colI = '';
    } else if (i === 11) {
      colG = 'Q2';
      colH = 'Jumlah Order Valid (Semua Region)';
      colI = '';
    } else if (i === 12) {
      colG = 'Q3';
      colH = 'Nama Outlet untuk Kode OUT-C';
      colI = '';
    }

    initialData.push([orderNo, out[0], '', status, nominal, '', colG, colH, colI]);
    expectedRegions.push(out[2]);
  }

  return {
    initialData,
    expectedRegions,
    expectedJaboValidSum: jaboValidSum,
    expectedValidCount: validCount,
    expectedOutCName: 'Mitra Prima',
  };
}
