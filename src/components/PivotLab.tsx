import { useMemo, useState } from 'react';
import {
  ArrowCounterClockwise,
  Check,
  CheckCircle,
  DownloadSimple,
  Funnel,
  Rows,
  SortDescending,
  Table,
  WarningCircle,
} from '@phosphor-icons/react';
import * as XLSX from 'xlsx';
import { LessonModule } from '../types/excel';
import {
  computePivotTable,
  formatPivotCell,
  generatePivotDataset,
  getPivotDimensionValues,
  isPivotMission1Valid,
  isPivotMission2Valid,
  PIVOT_DIMENSION_LABELS,
  PivotAggFn,
  PivotConfig,
  PivotDimensionField,
  PivotValueField,
} from '../utils/pivotEngine';

interface PivotLabProps {
  module: LessonModule;
  isCompleted: boolean;
  onModulePassed: (moduleId: string) => void;
}

const DEFAULT_CONFIG: PivotConfig = {
  filterField: 'none',
  filterValue: 'ALL',
  rowField: 'cabang',
  colField: 'none',
  valueField: 'omzet',
  aggFn: 'SUM',
  showAs: 'value',
  sortByTotalDesc: false,
};

const MISSION_1_CONFIG: PivotConfig = {
  filterField: 'status',
  filterValue: 'Lunas',
  rowField: 'cabang',
  colField: 'kategori',
  valueField: 'omzet',
  aggFn: 'SUM',
  showAs: 'value',
  sortByTotalDesc: false,
};

const MISSION_2_CONFIG: PivotConfig = {
  filterField: 'status',
  filterValue: 'Lunas',
  rowField: 'channel',
  colField: 'kuartal',
  valueField: 'omzet',
  aggFn: 'AVERAGE',
  showAs: 'value',
  sortByTotalDesc: false,
};

const ALL_DIM_FIELDS: PivotDimensionField[] = [
  'cabang',
  'kategori',
  'channel',
  'kuartal',
  'status',
];

const AGG_FUNCTIONS: PivotAggFn[] = ['SUM', 'AVERAGE', 'COUNT', 'MAX', 'MIN'];
const RAW_PAGE_SIZE = 35;

export function PivotLab({ module, isCompleted, onModulePassed }: PivotLabProps) {
  const records = useMemo(() => generatePivotDataset(960), []);
  const [config, setConfig] = useState<PivotConfig>(DEFAULT_CONFIG);
  const [viewMode, setViewMode] = useState<'pivot' | 'raw'>('pivot');
  const [rawOffset, setRawOffset] = useState(0);
  const [missionsPassed, setMissionsPassed] = useState<{ m1: boolean; m2: boolean }>(() => ({
    m1: isCompleted,
    m2: isCompleted,
  }));
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'pass' | 'partial' | 'fail';
    text: string;
  } | null>(null);

  const pivotResult = useMemo(() => computePivotTable(records, config), [records, config]);

  const filterValues = useMemo(() => {
    if (config.filterField === 'none') return [];
    return getPivotDimensionValues(records, config.filterField);
  }, [records, config.filterField]);

  const orderLabel = String(module.order).padStart(2, '0');

  const handleFilterFieldChange = (nextField: 'none' | PivotDimensionField) => {
    if (nextField === 'none') {
      setConfig((prev) => ({ ...prev, filterField: 'none', filterValue: 'ALL' }));
      return;
    }
    const vals = getPivotDimensionValues(records, nextField);
    setConfig((prev) => ({
      ...prev,
      filterField: nextField,
      filterValue: vals.includes('Lunas') ? 'Lunas' : (vals[0] ?? 'ALL'),
    }));
  };

  const handleRowFieldChange = (nextRow: PivotDimensionField) => {
    setConfig((prev) => ({
      ...prev,
      rowField: nextRow,
      colField: prev.colField === nextRow ? 'none' : prev.colField,
    }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setViewMode('pivot');
    setRawOffset(0);
    setStatusMessage(null);
  };

  const handleVerifyMissions = () => {
    const m1Now = isPivotMission1Valid(config);
    const m2Now = isPivotMission2Valid(config);

    const nextM1 = missionsPassed.m1 || m1Now;
    const nextM2 = missionsPassed.m2 || m2Now;
    setMissionsPassed({ m1: nextM1, m2: nextM2 });

    if (nextM1 && nextM2) {
      setStatusMessage({
        tone: 'pass',
        text: `Mantap! Kedua misi Pivot Table pada Modul ${orderLabel} lulus verifikasi (960 transaksi teragregasi rapi).`,
      });
      onModulePassed(module.id);
    } else if (nextM1 && !nextM2) {
      setStatusMessage({
        tone: 'partial',
        text: 'Misi 1 lulus! Sekarang susun konfigurasi Misi 2 (Filter Status = Lunas, Rows = Channel, Columns = Kuartal, Values = AVERAGE Omzet), lalu klik Verifikasi Misi Pivot.',
      });
    } else if (!nextM1 && nextM2) {
      setStatusMessage({
        tone: 'partial',
        text: 'Misi 2 lulus! Sekarang susun konfigurasi Misi 1 (Filter Status = Lunas, Rows = Cabang, Columns = Kategori, Values = SUM Omzet), lalu klik Verifikasi Misi Pivot.',
      });
    } else {
      setStatusMessage({
        tone: 'fail',
        text: 'Konfigurasi saat ini belum cocok dengan Misi 1 atau Misi 2. Pastikan Filter Status = Lunas serta pasangan Rows, Columns, dan Values sesuai instruksi.',
      });
    }
  };

  const handleDownloadXlsx = () => {
    const rowHeader = `${PIVOT_DIMENSION_LABELS[config.rowField]} \\ ${
      pivotResult.hasColumnSplit
        ? PIVOT_DIMENSION_LABELS[config.colField as PivotDimensionField]
        : config.aggFn
    }`;

    const pivotAoa: (string | number)[][] = [
      [rowHeader, ...pivotResult.colKeys, 'Total Baris'],
    ];
    pivotResult.rowKeys.forEach((rKey, rIdx) => {
      pivotAoa.push([
        rKey,
        ...pivotResult.matrix[rIdx].map((v) => Math.round(v * 100) / 100),
        Math.round(pivotResult.rowTotals[rIdx] * 100) / 100,
      ]);
    });
    pivotAoa.push([
      'Grand Total',
      ...pivotResult.colTotals.map((v) => Math.round(v * 100) / 100),
      Math.round(pivotResult.grandTotal * 100) / 100,
    ]);

    const rawAoa: (string | number)[][] = [
      ['ID Order', 'Kuartal', 'Cabang', 'Kategori', 'Channel', 'Status', 'Unit', 'Omzet'],
      ...records.map((r) => [
        r.id,
        r.kuartal,
        r.cabang,
        r.kategori,
        r.channel,
        r.status,
        r.unit,
        r.omzet,
      ]),
    ];

    const wb = XLSX.utils.book_new();
    const wsPivot = XLSX.utils.aoa_to_sheet(pivotAoa);
    const wsRaw = XLSX.utils.aoa_to_sheet(rawAoa);
    XLSX.utils.book_append_sheet(wb, wsPivot, 'Hasil_Pivot');
    XLSX.utils.book_append_sheet(wb, wsRaw, 'Data_Sumber_960');
    XLSX.writeFile(wb, `Offsheet_${module.sheetName}.xlsx`);
  };

  const rawSlice = records.slice(rawOffset, rawOffset + RAW_PAGE_SIZE);
  const rawJumpOffsets = [0, 320, 640, Math.max(0, records.length - RAW_PAGE_SIZE)];

  return (
    <div className="space-y-8">
      {/* Top Studio Header Matching SpreadsheetLab */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono-excel text-xs font-semibold text-[var(--accent-amber)] uppercase tracking-wider">
              MODUL {orderLabel} / {module.category}
            </span>
            <span className="font-mono-excel text-xs px-2 py-0.5 rounded bg-[var(--tone-2)] text-[var(--text-secondary)]">
              {module.rowCount.toLocaleString('id-ID')} baris
            </span>
            {module.formulasCovered.map((fn) => (
              <span
                key={fn}
                className="font-mono-excel text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--bg-cell-target)] text-[var(--brand-primary)]"
              >
                {fn}
              </span>
            ))}
            {isCompleted && (
              <span className="inline-flex items-center gap-1 font-mono-excel text-xs font-semibold text-[var(--brand-primary)]">
                <CheckCircle size={14} weight="fill" aria-hidden="true" />
                <span>Lulus</span>
              </span>
            )}
          </div>
          <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            <span className="text-[var(--text-muted)] font-normal mr-2">{orderLabel}.</span>
            {module.title}
          </h3>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {module.corporateContext}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)] transition-colors"
          >
            <ArrowCounterClockwise size={15} weight="bold" aria-hidden="true" />
            <span>Reset Pivot</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadXlsx}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)] transition-colors"
          >
            <DownloadSimple size={15} weight="bold" aria-hidden="true" />
            <span>Download .xlsx</span>
          </button>
          <button
            type="button"
            onClick={handleVerifyMissions}
            className="btn-tactile min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
          >
            <Check size={15} weight="bold" aria-hidden="true" />
            <span>Verifikasi Misi Pivot</span>
          </button>
        </div>
      </div>

      {/* Main Pivot Workbench Shell */}
      <div className="border hairline rounded-xl bg-[var(--tone-1)] overflow-hidden studio-shell">
        {/* Mode Switcher Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b hairline bg-[var(--tone-2)]">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Tampilan Pivot Studio">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'pivot'}
              onClick={() => setViewMode('pivot')}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'pivot'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'bg-[var(--tone-1)] text-[var(--text-secondary)] border hairline hover:text-[var(--text-primary)]'
              }`}
            >
              <Rows size={14} weight="bold" aria-hidden="true" />
              <span>Tabel Hasil Pivot (Live)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'raw'}
              onClick={() => setViewMode('raw')}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'raw'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'bg-[var(--tone-1)] text-[var(--text-secondary)] border hairline hover:text-[var(--text-primary)]'
              }`}
            >
              <Table size={14} weight="bold" aria-hidden="true" />
              <span>Data Sumber Mentah (960 Baris)</span>
            </button>
          </div>

          <p className="font-mono-excel text-xs text-[var(--text-secondary)]">
            Menyaring{' '}
            <span className="font-semibold text-[var(--text-primary)]">
              {pivotResult.filteredCount.toLocaleString('id-ID')}
            </span>{' '}
            dari {pivotResult.totalSourceCount.toLocaleString('id-ID')} baris transaksi
          </p>
        </div>

        {viewMode === 'raw' ? (
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[var(--text-secondary)]">
                Menampilkan baris{' '}
                <span className="font-mono-excel font-semibold text-[var(--text-primary)]">
                  {rawOffset + 1} - {Math.min(rawOffset + RAW_PAGE_SIZE, records.length)}
                </span>{' '}
                dari {records.length} transaksi sumber.
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {rawJumpOffsets.map((offset) => (
                  <button
                    key={offset}
                    type="button"
                    onClick={() => setRawOffset(offset)}
                    className={`min-h-[40px] px-3 py-1.5 text-xs font-mono-excel rounded-md border hairline ${
                      rawOffset === offset
                        ? 'bg-[var(--brand-primary)] text-[var(--on-brand-primary)] font-semibold'
                        : 'bg-[var(--tone-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Baris {offset + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto thin-scroll border hairline rounded-lg">
              <table className="w-full min-w-[740px] border-collapse text-xs font-mono-excel">
                <thead>
                  <tr className="bg-[var(--bg-grid-header)] border-b hairline text-left text-[var(--text-primary)]">
                    <th className="py-2.5 px-3 border-r hairline">ID Order</th>
                    <th className="py-2.5 px-3 border-r hairline">Kuartal</th>
                    <th className="py-2.5 px-3 border-r hairline">Cabang</th>
                    <th className="py-2.5 px-3 border-r hairline">Kategori</th>
                    <th className="py-2.5 px-3 border-r hairline">Channel</th>
                    <th className="py-2.5 px-3 border-r hairline">Status</th>
                    <th className="py-2.5 px-3 border-r hairline text-right">Unit</th>
                    <th className="py-2.5 px-3 text-right">Omzet</th>
                  </tr>
                </thead>
                <tbody>
                  {rawSlice.map((row) => (
                    <tr key={row.id} className="border-b hairline last:border-b-0 hover:bg-[var(--tone-2)]/50">
                      <td className="py-2 px-3 border-r hairline text-[var(--text-primary)]">{row.id}</td>
                      <td className="py-2 px-3 border-r hairline">{row.kuartal}</td>
                      <td className="py-2 px-3 border-r hairline">{row.cabang}</td>
                      <td className="py-2 px-3 border-r hairline">{row.kategori}</td>
                      <td className="py-2 px-3 border-r hairline">{row.channel}</td>
                      <td className="py-2 px-3 border-r hairline">{row.status}</td>
                      <td className="py-2 px-3 border-r hairline text-right">{row.unit}</td>
                      <td className="py-2 px-3 text-right">Rp {row.omzet.toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x hairline">
            {/* Left 4 cols: Authentic 4 PivotTable Field Zones */}
            <div className="lg:col-span-4 p-4 sm:p-5 space-y-5 bg-[var(--tone-2)]/40">
              <div className="flex items-center justify-between">
                <h4 className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  PivotTable Fields (4 Area)
                </h4>
                <span className="font-mono-excel text-[11px] text-[var(--text-muted)]">
                  960 baris siap olah
                </span>
              </div>

              {/* Zone 1: Filters */}
              <div className="space-y-2 p-3.5 rounded-lg border hairline bg-[var(--tone-1)]">
                <label
                  htmlFor="pivot-filter-field"
                  className="flex items-center gap-1.5 font-mono-excel text-xs font-semibold text-[var(--accent-amber)]"
                >
                  <Funnel size={14} weight="bold" aria-hidden="true" />
                  <span>1. Filter Laporan (Filters)</span>
                </label>
                <select
                  id="pivot-filter-field"
                  value={config.filterField}
                  onChange={(e) =>
                    handleFilterFieldChange(e.target.value as 'none' | PivotDimensionField)
                  }
                  className="w-full min-h-[42px] px-3 py-2 text-xs font-medium rounded-md border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  <option value="none">Tidak Ada Filter (Semua 960 Baris)</option>
                  {ALL_DIM_FIELDS.map((field) => (
                    <option key={field} value={field}>
                      Filter: {PIVOT_DIMENSION_LABELS[field]}
                    </option>
                  ))}
                </select>

                {config.filterField !== 'none' && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['ALL', ...filterValues].map((val) => {
                      const active = config.filterValue === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, filterValue: val }))}
                          className={`min-h-[36px] px-2.5 py-1 text-[11px] font-mono-excel rounded-md border hairline ${
                            active
                              ? 'bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] font-semibold border-[var(--accent-amber)]'
                              : 'bg-[var(--tone-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {val === 'ALL' ? 'Semua' : val}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Zone 2: Rows & Zone 3: Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <div className="space-y-1.5 p-3.5 rounded-lg border hairline bg-[var(--tone-1)]">
                  <label
                    htmlFor="pivot-row-field"
                    className="block font-mono-excel text-xs font-semibold text-[var(--text-primary)]"
                  >
                    2. Baris (Rows)
                  </label>
                  <select
                    id="pivot-row-field"
                    value={config.rowField}
                    onChange={(e) => handleRowFieldChange(e.target.value as PivotDimensionField)}
                    className="w-full min-h-[42px] px-3 py-2 text-xs font-medium rounded-md border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                  >
                    {ALL_DIM_FIELDS.map((field) => (
                      <option key={field} value={field}>
                        {PIVOT_DIMENSION_LABELS[field]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 p-3.5 rounded-lg border hairline bg-[var(--tone-1)]">
                  <label
                    htmlFor="pivot-col-field"
                    className="block font-mono-excel text-xs font-semibold text-[var(--text-primary)]"
                  >
                    3. Kolom (Columns)
                  </label>
                  <select
                    id="pivot-col-field"
                    value={config.colField}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        colField: e.target.value as 'none' | PivotDimensionField,
                      }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-xs font-medium rounded-md border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                  >
                    <option value="none">Tidak Ada (1 Kolom Total)</option>
                    {ALL_DIM_FIELDS.filter((f) => f !== config.rowField).map((field) => (
                      <option key={field} value={field}>
                        {PIVOT_DIMENSION_LABELS[field]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Zone 4: Values & Aggregator */}
              <div className="space-y-3 p-3.5 rounded-lg border hairline bg-[var(--tone-1)]">
                <label
                  htmlFor="pivot-val-field"
                  className="block font-mono-excel text-xs font-semibold text-[var(--brand-primary)]"
                >
                  4. Nilai &amp; Agregasi (Values)
                </label>
                <select
                  id="pivot-val-field"
                  value={config.valueField}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      valueField: e.target.value as PivotValueField,
                    }))
                  }
                  className="w-full min-h-[42px] px-3 py-2 text-xs font-medium rounded-md border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  <option value="omzet">Omzet Transaksi (Rp)</option>
                  <option value="unit">Unit Terjual (Qty)</option>
                </select>

                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih fungsi agregasi Pivot">
                  {AGG_FUNCTIONS.map((fn) => {
                    const active = config.aggFn === fn;
                    return (
                      <button
                        key={fn}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setConfig((prev) => ({ ...prev, aggFn: fn }))}
                        className={`min-h-[38px] px-2.5 py-1 text-[11px] font-mono-excel rounded-md border hairline transition-colors ${
                          active
                            ? 'bg-[var(--brand-primary)] text-[var(--on-brand-primary)] font-semibold'
                            : 'bg-[var(--tone-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {fn}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, showAs: 'value' }))}
                    className={`flex-1 min-h-[38px] px-2.5 py-1 text-[11px] font-medium rounded-md border hairline ${
                      config.showAs === 'value'
                        ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                        : 'bg-[var(--tone-2)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Angka Aktual
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, showAs: 'percent_total' }))}
                    className={`flex-1 min-h-[38px] px-2.5 py-1 text-[11px] font-medium rounded-md border hairline ${
                      config.showAs === 'percent_total'
                        ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                        : 'bg-[var(--tone-2)] text-[var(--text-secondary)]'
                    }`}
                  >
                    % Grand Total
                  </button>
                </div>
              </div>
            </div>

            {/* Right 8 cols: Live Pivot Table Matrix */}
            <div className="lg:col-span-8 p-4 sm:p-5 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono-excel text-[11px] uppercase tracking-wider text-[var(--text-muted)] block">
                    Output Matriks Pivot ({config.aggFn} dari {config.valueField === 'omzet' ? 'Omzet' : 'Unit'})
                  </span>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {PIVOT_DIMENSION_LABELS[config.rowField]}
                    {pivotResult.hasColumnSplit
                      ? ` x ${PIVOT_DIMENSION_LABELS[config.colField as PivotDimensionField]}`
                      : ' (Total Ringkas)'}
                    {config.filterField !== 'none' && config.filterValue !== 'ALL'
                      ? ` [Filter: ${config.filterValue}]`
                      : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({ ...prev, sortByTotalDesc: !prev.sortByTotalDesc }))
                  }
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border hairline ${
                    config.sortByTotalDesc
                      ? 'bg-[var(--bg-cell-target)] text-[var(--brand-primary)] font-semibold'
                      : 'bg-[var(--tone-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <SortDescending size={14} weight="bold" aria-hidden="true" />
                  <span>{config.sortByTotalDesc ? 'Urut: Total Tertinggi' : 'Urut: Default'}</span>
                </button>
              </div>

              <div className="overflow-x-auto thin-scroll border hairline rounded-lg">
                <table className="w-full border-collapse text-xs font-mono-excel">
                  <thead>
                    <tr className="bg-[var(--bg-grid-header)] border-b hairline text-[var(--text-primary)]">
                      <th className="py-2.5 px-3 text-left border-r hairline font-semibold whitespace-nowrap">
                        {PIVOT_DIMENSION_LABELS[config.rowField]}
                      </th>
                      {pivotResult.colKeys.map((cKey) => (
                        <th key={cKey} className="py-2.5 px-3 text-right border-r hairline font-semibold whitespace-nowrap">
                          {cKey}
                        </th>
                      ))}
                      {pivotResult.hasColumnSplit && (
                        <th className="py-2.5 px-3 text-right font-semibold bg-[var(--tone-2)] whitespace-nowrap">
                          Total Baris
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {pivotResult.rowKeys.map((rKey, rIdx) => (
                      <tr key={rKey} className="border-b hairline hover:bg-[var(--tone-2)]/50">
                        <td className="py-2.5 px-3 font-medium text-[var(--text-primary)] border-r hairline whitespace-nowrap">
                          {rKey}
                        </td>
                        {pivotResult.matrix[rIdx].map((val, cIdx) => (
                          <td
                            key={pivotResult.colKeys[cIdx]}
                            className="py-2.5 px-3 text-right border-r hairline whitespace-nowrap tabular-nums"
                          >
                            {formatPivotCell(val, pivotResult.grandTotal, config)}
                          </td>
                        ))}
                        {pivotResult.hasColumnSplit && (
                          <td className="py-2.5 px-3 text-right font-semibold bg-[var(--tone-2)]/60 text-[var(--text-primary)] whitespace-nowrap tabular-nums">
                            {formatPivotCell(pivotResult.rowTotals[rIdx], pivotResult.grandTotal, config)}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[var(--bg-cell-target)] text-[var(--brand-primary)] font-semibold border-t hairline">
                      <td className="py-2.5 px-3 border-r hairline whitespace-nowrap">
                        Grand Total ({config.aggFn})
                      </td>
                      {pivotResult.colTotals.map((val, cIdx) => (
                        <td
                          key={pivotResult.colKeys[cIdx]}
                          className="py-2.5 px-3 text-right border-r hairline whitespace-nowrap tabular-nums"
                        >
                          {formatPivotCell(val, pivotResult.grandTotal, config)}
                        </td>
                      ))}
                      {pivotResult.hasColumnSplit && (
                        <td className="py-2.5 px-3 text-right whitespace-nowrap tabular-nums">
                          {formatPivotCell(pivotResult.grandTotal, pivotResult.grandTotal, config)}
                        </td>
                      )}
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Verification Status Banner */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border p-4 text-sm flex items-start gap-3 ${
            statusMessage.tone === 'pass'
              ? 'border-[var(--brand-primary)] bg-[var(--bg-cell-target)] text-[var(--brand-primary)]'
              : statusMessage.tone === 'partial'
                ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)]'
                : 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
          }`}
        >
          {statusMessage.tone === 'pass' ? (
            <CheckCircle size={20} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <WarningCircle size={20} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <p className="font-semibold">{statusMessage.text}</p>
        </div>
      )}

      {/* Guided Mission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div
          className={`rounded-xl border p-5 space-y-3 bg-[var(--tone-1)] studio-shell ${
            missionsPassed.m1 ? 'border-[var(--brand-primary)]' : 'hairline'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
              Misi 01 · Matriks Omzet
            </span>
            {missionsPassed.m1 && (
              <span className="inline-flex items-center gap-1 font-mono-excel text-xs font-semibold text-[var(--brand-primary)]">
                <CheckCircle size={14} weight="fill" aria-hidden="true" />
                <span>Selesai</span>
              </span>
            )}
          </div>
          <h4 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Matriks Omzet Lunas: Cabang x Kategori
          </h4>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            Atur <strong className="text-[var(--text-primary)]">Filter = Status: Lunas</strong>,{' '}
            <strong className="text-[var(--text-primary)]">Rows = Cabang</strong>,{' '}
            <strong className="text-[var(--text-primary)]">Columns = Kategori Produk</strong>, dan{' '}
            <strong className="text-[var(--text-primary)]">Values = SUM (Omzet, Angka Aktual)</strong>, lalu klik Verifikasi Misi Pivot.
          </p>
          <button
            type="button"
            onClick={() => setConfig(MISSION_1_CONFIG)}
            className="min-h-[42px] inline-flex items-center px-3.5 py-2 text-xs font-semibold rounded-md border hairline bg-[var(--tone-2)] text-[var(--text-primary)] hover:bg-[var(--tone-3)] transition-colors"
          >
            Terapkan Contoh Misi 1
          </button>
        </div>

        <div
          className={`rounded-xl border p-5 space-y-3 bg-[var(--tone-1)] studio-shell ${
            missionsPassed.m2 ? 'border-[var(--brand-primary)]' : 'hairline'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
              Misi 02 · Rata-Rata Order Kuartalan
            </span>
            {missionsPassed.m2 && (
              <span className="inline-flex items-center gap-1 font-mono-excel text-xs font-semibold text-[var(--brand-primary)]">
                <CheckCircle size={14} weight="fill" aria-hidden="true" />
                <span>Selesai</span>
              </span>
            )}
          </div>
          <h4 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Rata-Rata Order per Kuartal: Channel x Kuartal
          </h4>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            Atur <strong className="text-[var(--text-primary)]">Filter = Status: Lunas</strong>,{' '}
            <strong className="text-[var(--text-primary)]">Rows = Channel Penjualan</strong>,{' '}
            <strong className="text-[var(--text-primary)]">Columns = Kuartal</strong>, dan{' '}
            <strong className="text-[var(--text-primary)]">Values = AVERAGE (Omzet, Angka Aktual)</strong>, lalu klik Verifikasi Misi Pivot.
          </p>
          <button
            type="button"
            onClick={() => setConfig(MISSION_2_CONFIG)}
            className="min-h-[42px] inline-flex items-center px-3.5 py-2 text-xs font-semibold rounded-md border hairline bg-[var(--tone-2)] text-[var(--text-primary)] hover:bg-[var(--tone-3)] transition-colors"
          >
            Terapkan Contoh Misi 2
          </button>
        </div>
      </div>
    </div>
  );
}
