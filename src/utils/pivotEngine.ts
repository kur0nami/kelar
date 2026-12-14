export type PivotDimensionField = 'cabang' | 'kategori' | 'channel' | 'kuartal' | 'status';
export type PivotValueField = 'omzet' | 'unit';
export type PivotAggFn = 'SUM' | 'AVERAGE' | 'COUNT' | 'MAX' | 'MIN';
export type PivotShowAs = 'value' | 'percent_total';

export interface PivotRecord {
  id: string;
  kuartal: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  cabang: string;
  kategori: string;
  channel: string;
  status: 'Lunas' | 'Pending' | 'Retur';
  unit: number;
  omzet: number;
}

export interface PivotConfig {
  filterField: 'none' | PivotDimensionField;
  filterValue: string;
  rowField: PivotDimensionField;
  colField: 'none' | PivotDimensionField;
  valueField: PivotValueField;
  aggFn: PivotAggFn;
  showAs: PivotShowAs;
  sortByTotalDesc?: boolean;
}

export interface PivotTableResult {
  filteredCount: number;
  totalSourceCount: number;
  rowKeys: string[];
  colKeys: string[];
  hasColumnSplit: boolean;
  matrix: number[][];
  rowTotals: number[];
  colTotals: number[];
  grandTotal: number;
}

export const PIVOT_DIMENSION_LABELS: Record<PivotDimensionField, string> = {
  cabang: 'Cabang',
  kategori: 'Kategori Produk',
  channel: 'Channel Penjualan',
  kuartal: 'Kuartal',
  status: 'Status Pembayaran',
};

const DIMENSION_ORDER: Record<PivotDimensionField, readonly string[]> = {
  cabang: ['Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Semarang'],
  kategori: ['Elektronik', 'Perlengkapan Kantor', 'Furnitur', 'Aksesoris IT'],
  channel: ['B2B Korporat', 'Marketplace', 'Toko Cabang'],
  kuartal: ['Q1', 'Q2', 'Q3', 'Q4'],
  status: ['Lunas', 'Pending', 'Retur'],
};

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

export function generatePivotDataset(count = 960): PivotRecord[] {
  const rng = createRng(909);
  const branches = DIMENSION_ORDER.cabang;
  const categories = DIMENSION_ORDER.kategori;
  const channels = DIMENSION_ORDER.channel;
  const quarters = DIMENSION_ORDER.kuartal as readonly ('Q1' | 'Q2' | 'Q3' | 'Q4')[];

  // Realistic base unit prices in multiples of Rp 50.000 per product category
  const priceMultipliers: Record<string, readonly number[]> = {
    Elektronik: [12, 18, 24, 30, 42],
    'Perlengkapan Kantor': [2, 3, 4, 6, 8],
    Furnitur: [14, 20, 26, 34, 48],
    'Aksesoris IT': [3, 5, 7, 9, 12],
  };

  const rows: PivotRecord[] = [];
  for (let i = 0; i < count; i++) {
    const id = `TRX-${String(i + 1).padStart(4, '0')}`;
    const cabang = branches[Math.floor(rng() * branches.length)];
    const kategori = categories[Math.floor(rng() * categories.length)];
    const channel = channels[Math.floor(rng() * channels.length)];
    const kuartal = quarters[Math.floor(rng() * quarters.length)];

    const statusRoll = rng();
    const status: 'Lunas' | 'Pending' | 'Retur' =
      statusRoll < 0.7 ? 'Lunas' : statusRoll < 0.9 ? 'Pending' : 'Retur';

    const unit = Math.floor(rng() * 20) + 1;
    const catMultipliers = priceMultipliers[kategori];
    const unitPrice = catMultipliers[Math.floor(rng() * catMultipliers.length)] * 50000;
    const omzet = unit * unitPrice;

    rows.push({
      id,
      kuartal,
      cabang,
      kategori,
      channel,
      status,
      unit,
      omzet,
    });
  }

  return rows;
}

export function getPivotDimensionValues(
  records: PivotRecord[],
  field: PivotDimensionField,
): string[] {
  const present = new Set(records.map((r) => String(r[field])));
  const ordered = DIMENSION_ORDER[field].filter((val) => present.has(val));
  for (const val of present) {
    if (!ordered.includes(val)) ordered.push(val);
  }
  return ordered;
}

function aggregateRecords(
  subset: PivotRecord[],
  valueField: PivotValueField,
  aggFn: PivotAggFn,
): number {
  if (subset.length === 0) return 0;
  if (aggFn === 'COUNT') return subset.length;

  let sum = 0;
  let min = Infinity;
  let max = -Infinity;

  for (let i = 0; i < subset.length; i++) {
    const v = subset[i][valueField];
    sum += v;
    if (v < min) min = v;
    if (v > max) max = v;
  }

  if (aggFn === 'SUM') return sum;
  if (aggFn === 'AVERAGE') return sum / subset.length;
  if (aggFn === 'MIN') return min;
  return max;
}

export function computePivotTable(
  records: PivotRecord[],
  config: PivotConfig,
): PivotTableResult {
  const filtered =
    config.filterField === 'none' || !config.filterValue || config.filterValue === 'ALL'
      ? records
      : records.filter((r) => String(r[config.filterField as PivotDimensionField]) === config.filterValue);

  const rawRowKeys = getPivotDimensionValues(filtered, config.rowField);
  const hasColumnSplit = config.colField !== 'none' && config.colField !== config.rowField;
  const colKeys = hasColumnSplit
    ? getPivotDimensionValues(filtered, config.colField as PivotDimensionField)
    : ['Total'];

  const rowGroups = new Map<string, PivotRecord[]>();
  const colGroups = new Map<string, PivotRecord[]>();
  const cellGroups = new Map<string, PivotRecord[]>();

  for (const rKey of rawRowKeys) rowGroups.set(rKey, []);
  for (const cKey of colKeys) colGroups.set(cKey, []);

  for (let i = 0; i < filtered.length; i++) {
    const rec = filtered[i];
    const rKey = String(rec[config.rowField]);
    const cKey = hasColumnSplit ? String(rec[config.colField as PivotDimensionField]) : 'Total';

    rowGroups.get(rKey)?.push(rec);
    colGroups.get(cKey)?.push(rec);

    const cellKey = `${rKey}__||__${cKey}`;
    const existing = cellGroups.get(cellKey);
    if (existing) existing.push(rec);
    else cellGroups.set(cellKey, [rec]);
  }

  const combinedRows = rawRowKeys.map((rKey) => {
    const rowSubset = rowGroups.get(rKey) ?? [];
    const cells = colKeys.map((cKey) =>
      aggregateRecords(cellGroups.get(`${rKey}__||__${cKey}`) ?? [], config.valueField, config.aggFn),
    );
    const rowTotal = aggregateRecords(rowSubset, config.valueField, config.aggFn);
    return { rKey, cells, rowTotal };
  });

  if (config.sortByTotalDesc) {
    combinedRows.sort((a, b) => b.rowTotal - a.rowTotal);
  }

  const colTotals = colKeys.map((cKey) =>
    aggregateRecords(colGroups.get(cKey) ?? [], config.valueField, config.aggFn),
  );
  const grandTotal = aggregateRecords(filtered, config.valueField, config.aggFn);

  return {
    filteredCount: filtered.length,
    totalSourceCount: records.length,
    rowKeys: combinedRows.map((x) => x.rKey),
    colKeys,
    hasColumnSplit,
    matrix: combinedRows.map((x) => x.cells),
    rowTotals: combinedRows.map((x) => x.rowTotal),
    colTotals,
    grandTotal,
  };
}

export function formatPivotCell(
  value: number,
  grandTotal: number,
  config: PivotConfig,
): string {
  if (config.showAs === 'percent_total') {
    if (grandTotal === 0) return '0%';
    const pct = (value / grandTotal) * 100;
    return `${pct.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  }

  if (config.aggFn === 'COUNT' || config.valueField === 'unit') {
    return value.toLocaleString('id-ID', {
      maximumFractionDigits: config.aggFn === 'AVERAGE' ? 1 : 0,
    });
  }

  return `Rp ${Math.round(value).toLocaleString('id-ID')}`;
}

export function isPivotMission1Valid(config: PivotConfig): boolean {
  return (
    config.filterField === 'status' &&
    config.filterValue === 'Lunas' &&
    config.rowField === 'cabang' &&
    config.colField === 'kategori' &&
    config.valueField === 'omzet' &&
    config.aggFn === 'SUM' &&
    config.showAs === 'value'
  );
}

export function isPivotMission2Valid(config: PivotConfig): boolean {
  return (
    config.filterField === 'status' &&
    config.filterValue === 'Lunas' &&
    config.rowField === 'channel' &&
    config.colField === 'kuartal' &&
    config.valueField === 'omzet' &&
    config.aggFn === 'AVERAGE' &&
    config.showAs === 'value'
  );
}
