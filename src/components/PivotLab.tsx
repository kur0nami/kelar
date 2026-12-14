import { useMemo, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowUpRight,
  Check,
  CheckCircle,
  SortDescending,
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
  onOpenGuide?: () => void;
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

export function PivotLab({
  module,
  isCompleted,
  onModulePassed,
  onOpenGuide,
}: PivotLabProps) {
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
  const completedMissionsCount = (missionsPassed.m1 ? 1 : 0) + (missionsPassed.m2 ? 1 : 0);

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
        text: 'Misi 1 lulus! Sekarang susun konfigurasi Misi 2 (Filter Status = Lunas, Rows = Channel, Columns = Kuartal, Values = AVERAGE Omzet), lalu klik Verifikasi Pivot.',
      });
    } else if (!nextM1 && nextM2) {
      setStatusMessage({
        tone: 'partial',
        text: 'Misi 2 lulus! Sekarang susun konfigurasi Misi 1 (Filter Status = Lunas, Rows = Cabang, Columns = Kategori, Values = SUM Omzet), lalu klik Verifikasi Pivot.',
      });
    } else {
      setStatusMessage({
        tone: 'fail',
        text: 'Susunan Pivot belum cocok dengan Misi 1 atau Misi 2. Cek Filter Status = Lunas serta pasangan Rows, Columns, dan Values.',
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
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_288px] lg:h-full bg-[var(--bg-surface)]">
      {/* Center Pivot Workbench */}
      <div className="flex flex-col min-w-0 lg:h-full">
        {/* Compact 44px Toolbar */}
        <div className="min-h-[44px] px-3.5 py-1.5 border-b hairline bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="text-[13.5px] font-semibold text-[var(--text-primary)] truncate">
              {orderLabel}. Pivot Table Studio
            </h1>
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--brand-primary)] hover:underline shrink-0"
              >
                <span>Baca Materi</span>
                <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
            <div
              className="inline-flex items-center border hairline rounded-[5px] bg-[var(--tone-3)]/70 p-0.5 font-mono-excel text-[11px]"
              role="tablist"
              aria-label="Tampilan Pivot Studio"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'pivot'}
                onClick={() => setViewMode('pivot')}
                className={`px-2 py-0.5 rounded-[3px] transition-colors ${
                  viewMode === 'pivot'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Matriks Pivot
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'raw'}
                onClick={() => setViewMode('raw')}
                className={`px-2 py-0.5 rounded-[3px] transition-colors ${
                  viewMode === 'raw'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Data Sumber (960)
              </button>
            </div>

            {viewMode === 'pivot' && (
              <button
                type="button"
                onClick={() =>
                  setConfig((prev) => ({ ...prev, sortByTotalDesc: !prev.sortByTotalDesc }))
                }
                className={`h-[30px] inline-flex items-center gap-1 px-2.5 text-xs font-medium rounded-[5px] border hairline ${
                  config.sortByTotalDesc
                    ? 'bg-[var(--bg-cell-target)] text-[var(--brand-primary)] font-semibold'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]'
                }`}
              >
                <SortDescending size={13} weight="bold" aria-hidden="true" />
                <span>{config.sortByTotalDesc ? 'Urut: Total' : 'Urut: Default'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="active:scale-[0.98] transition-transform h-[30px] inline-flex items-center gap-1 px-2.5 text-xs font-medium rounded-[5px] border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
            >
              <ArrowCounterClockwise size={13} weight="bold" aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadXlsx}
              className="active:scale-[0.98] transition-transform h-[30px] inline-flex items-center px-2.5 text-xs font-medium rounded-[5px] border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
            >
              .xlsx
            </button>

            <button
              type="button"
              onClick={handleVerifyMissions}
              className="active:scale-[0.98] transition-transform h-[30px] inline-flex items-center gap-1 px-3 text-xs font-semibold rounded-[5px] bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
            >
              <Check size={13} weight="bold" aria-hidden="true" />
              <span>Verifikasi Pivot</span>
            </button>
          </div>
        </div>

        {/* Inline 2-Row Pivot Control Shelf (Replaces nested 4-card sidebar) */}
        {viewMode === 'pivot' && (
          <div className="px-4 py-2.5 border-b hairline bg-[var(--tone-2)] space-y-2 shrink-0">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="inline-flex items-center gap-1.5">
                <label
                  htmlFor="pivot-filter-field"
                  className="font-mono-excel text-[11px] font-semibold text-[var(--text-muted)]"
                >
                  Filter
                </label>
                <select
                  id="pivot-filter-field"
                  value={config.filterField}
                  onChange={(e) =>
                    handleFilterFieldChange(e.target.value as 'none' | PivotDimensionField)
                  }
                  className={`h-[28px] px-2 text-xs font-medium rounded-[5px] border focus:outline-none ${
                    config.filterField !== 'none'
                      ? 'border-[var(--accent-amber)]/50 bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] font-semibold'
                      : 'hairline bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  <option value="none">Tanpa Filter</option>
                  {ALL_DIM_FIELDS.map((field) => (
                    <option key={field} value={field}>
                      {PIVOT_DIMENSION_LABELS[field]}
                    </option>
                  ))}
                </select>
                {config.filterField !== 'none' && (
                  <select
                    aria-label="Nilai filter Pivot"
                    value={config.filterValue}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, filterValue: e.target.value }))
                    }
                    className="h-[28px] px-2 text-xs font-semibold rounded-[5px] border border-[var(--accent-amber)]/50 bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] focus:outline-none"
                  >
                    <option value="ALL">Semua</option>
                    {filterValues.map((val) => (
                      <option key={val} value={val}>
                        = {val}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="inline-flex items-center gap-1.5">
                <label
                  htmlFor="pivot-row-field"
                  className="font-mono-excel text-[11px] font-semibold text-[var(--text-muted)]"
                >
                  Baris
                </label>
                <select
                  id="pivot-row-field"
                  value={config.rowField}
                  onChange={(e) => handleRowFieldChange(e.target.value as PivotDimensionField)}
                  className="h-[28px] px-2 text-xs font-medium rounded-[5px] border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  {ALL_DIM_FIELDS.map((field) => (
                    <option key={field} value={field}>
                      {PIVOT_DIMENSION_LABELS[field]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="inline-flex items-center gap-1.5">
                <label
                  htmlFor="pivot-col-field"
                  className="font-mono-excel text-[11px] font-semibold text-[var(--text-muted)]"
                >
                  Kolom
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
                  className="h-[28px] px-2 text-xs font-medium rounded-[5px] border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  <option value="none">Tidak Ada</option>
                  {ALL_DIM_FIELDS.filter((f) => f !== config.rowField).map((field) => (
                    <option key={field} value={field}>
                      {PIVOT_DIMENSION_LABELS[field]}
                    </option>
                  ))}
                </select>
              </div>

              <span className="xl:ml-auto font-mono-excel tabular-nums text-[11.5px] text-[var(--text-secondary)]">
                Menyaring <strong className="text-[var(--text-primary)]">{pivotResult.filteredCount.toLocaleString('id-ID')}</strong> dari {pivotResult.totalSourceCount} transaksi
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="inline-flex items-center gap-1.5">
                <label
                  htmlFor="pivot-val-field"
                  className="font-mono-excel text-[11px] font-semibold text-[var(--text-muted)]"
                >
                  Nilai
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
                  className="h-[28px] px-2 text-xs font-medium rounded-[5px] border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  <option value="omzet">Omzet (Rp)</option>
                  <option value="unit">Unit (Qty)</option>
                </select>
              </div>

              <div
                className="inline-flex border hairline rounded-[5px] bg-[var(--tone-3)]/70 p-0.5 font-mono-excel text-[11px]"
                role="group"
                aria-label="Fungsi agregasi Pivot"
              >
                {AGG_FUNCTIONS.map((fn) => (
                  <button
                    key={fn}
                    type="button"
                    aria-pressed={config.aggFn === fn}
                    onClick={() => setConfig((prev) => ({ ...prev, aggFn: fn }))}
                    className={`px-2 py-0.5 rounded-[3px] transition-colors ${
                      config.aggFn === fn
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {fn}
                  </button>
                ))}
              </div>

              <div className="inline-flex border hairline rounded-[5px] bg-[var(--tone-3)]/70 p-0.5 font-mono-excel text-[11px]">
                <button
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, showAs: 'value' }))}
                  className={`px-2 py-0.5 rounded-[3px] transition-colors ${
                    config.showAs === 'value'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Angka Aktual
                </button>
                <button
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, showAs: 'percent_total' }))}
                  className={`px-2 py-0.5 rounded-[3px] transition-colors ${
                    config.showAs === 'percent_total'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  % Grand Total
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Verification Status Strip */}
        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className={`px-4 py-2 border-b hairline text-xs flex items-center gap-2 shrink-0 ${
              statusMessage.tone === 'pass'
                ? 'bg-[var(--bg-cell-target)] text-[var(--brand-primary)]'
                : statusMessage.tone === 'partial'
                  ? 'bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)]'
                  : 'bg-[var(--danger-soft)] text-[var(--danger)]'
            }`}
          >
            {statusMessage.tone === 'pass' ? (
              <CheckCircle size={15} weight="fill" className="shrink-0" aria-hidden="true" />
            ) : (
              <WarningCircle size={15} weight="fill" className="shrink-0" aria-hidden="true" />
            )}
            <p className="font-semibold">{statusMessage.text}</p>
          </div>
        )}

        {/* Main Output Area: Financial Matrix or Windowed 960 Raw Table */}
        <div className="flex-1 p-4 sm:p-5 overflow-auto thin-scroll">
          {viewMode === 'raw' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[var(--text-secondary)]">
                  Baris{' '}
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
                      className={`px-2.5 py-1 text-xs font-mono-excel rounded-[5px] border hairline ${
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
                <table className="w-full min-w-[700px] border-collapse text-xs font-mono-excel tabular-nums">
                  <thead>
                    <tr className="bg-[var(--tone-2)] border-b hairline text-left text-[var(--text-primary)]">
                      <th className="py-2 px-3 border-r hairline">ID Order</th>
                      <th className="py-2 px-3 border-r hairline">Kuartal</th>
                      <th className="py-2 px-3 border-r hairline">Cabang</th>
                      <th className="py-2 px-3 border-r hairline">Kategori</th>
                      <th className="py-2 px-3 border-r hairline">Channel</th>
                      <th className="py-2 px-3 border-r hairline">Status</th>
                      <th className="py-2 px-3 border-r hairline text-right">Unit</th>
                      <th className="py-2 px-3 text-right">Omzet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rawSlice.map((row) => (
                      <tr key={row.id} className="border-b hairline last:border-b-0 hover:bg-[var(--tone-2)]/50">
                        <td className="py-1.5 px-3 border-r hairline text-[var(--text-primary)]">{row.id}</td>
                        <td className="py-1.5 px-3 border-r hairline">{row.kuartal}</td>
                        <td className="py-1.5 px-3 border-r hairline">{row.cabang}</td>
                        <td className="py-1.5 px-3 border-r hairline">{row.kategori}</td>
                        <td className="py-1.5 px-3 border-r hairline">{row.channel}</td>
                        <td className="py-1.5 px-3 border-r hairline">{row.status}</td>
                        <td className="py-1.5 px-3 border-r hairline text-right">{row.unit}</td>
                        <td className="py-1.5 px-3 text-right">Rp {row.omzet.toLocaleString('id-ID')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  Matriks {PIVOT_DIMENSION_LABELS[config.rowField]}
                  {pivotResult.hasColumnSplit
                    ? ` x ${PIVOT_DIMENSION_LABELS[config.colField as PivotDimensionField]}`
                    : ' (Ringkasan Total)'}
                  {config.filterField !== 'none' && config.filterValue !== 'ALL'
                    ? ` (Filter: ${config.filterValue})`
                    : ''}
                </h2>
                <span className="font-mono-excel text-[11.5px] text-[var(--text-muted)]">
                  {config.aggFn} dari {config.valueField === 'omzet' ? 'Omzet (Rp)' : 'Unit (Qty)'}
                </span>
              </div>

              <div className="overflow-x-auto thin-scroll border hairline rounded-lg">
                <table className="w-full border-collapse text-xs font-mono-excel tabular-nums">
                  <thead>
                    <tr className="bg-[var(--tone-2)] border-b hairline text-[var(--text-primary)]">
                      <th className="py-2.5 px-3 text-left border-r hairline font-semibold whitespace-nowrap">
                        {PIVOT_DIMENSION_LABELS[config.rowField]}
                      </th>
                      {pivotResult.colKeys.map((cKey) => (
                        <th key={cKey} className="py-2.5 px-3 text-right border-r hairline font-semibold whitespace-nowrap">
                          {cKey}
                        </th>
                      ))}
                      {pivotResult.hasColumnSplit && (
                        <th className="py-2.5 px-3 text-right font-semibold whitespace-nowrap">
                          Total Baris
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {pivotResult.rowKeys.map((rKey, rIdx) => (
                      <tr key={rKey} className="border-b hairline hover:bg-[var(--tone-2)]/50">
                        <td className="py-2.5 px-3 font-sans font-semibold text-[var(--text-primary)] border-r hairline whitespace-nowrap">
                          {rKey}
                        </td>
                        {pivotResult.matrix[rIdx].map((val, cIdx) => (
                          <td
                            key={pivotResult.colKeys[cIdx]}
                            className="py-2.5 px-3 text-right text-[var(--text-secondary)] border-r hairline whitespace-nowrap"
                          >
                            {formatPivotCell(val, pivotResult.grandTotal, config)}
                          </td>
                        ))}
                        {pivotResult.hasColumnSplit && (
                          <td className="py-2.5 px-3 text-right font-semibold bg-[var(--bg-canvas)] text-[var(--text-primary)] whitespace-nowrap">
                            {formatPivotCell(pivotResult.rowTotals[rIdx], pivotResult.grandTotal, config)}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[var(--bg-cell-target)] text-[var(--brand-primary)] font-semibold border-t hairline">
                      <td className="py-2.5 px-3 font-sans border-r hairline whitespace-nowrap">
                        Grand Total ({config.aggFn})
                      </td>
                      {pivotResult.colTotals.map((val, cIdx) => (
                        <td
                          key={pivotResult.colKeys[cIdx]}
                          className="py-2.5 px-3 text-right border-r hairline whitespace-nowrap"
                        >
                          {formatPivotCell(val, pivotResult.grandTotal, config)}
                        </td>
                      ))}
                      {pivotResult.hasColumnSplit && (
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {formatPivotCell(pivotResult.grandTotal, pivotResult.grandTotal, config)}
                        </td>
                      )}
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* 28px Status Bar */}
        <div className="min-h-[28px] px-3.5 py-1 border-t hairline bg-[var(--tone-2)] font-mono-excel text-[11px] text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span>
            Sumber: Data_Retail_960 · {pivotResult.filteredCount} baris aktif
          </span>
          <span>Ekspor .xlsx menyertakan sheet Hasil_Pivot &amp; Data_Sumber_960</span>
        </div>
      </div>

      {/* Right 288px Mission Inspector */}
      <aside
        aria-label="Checklist Misi Pivot"
        className="bg-[var(--bg-canvas)] border-t lg:border-t-0 lg:border-l hairline p-4 flex flex-col gap-4 lg:h-full lg:overflow-y-auto thin-scroll"
      >
        <div className="pb-3 border-b hairline">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-mono-excel text-[10.5px] font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
              Misi Pivot · {completedMissionsCount}/2 Selesai
            </span>
            {isCompleted && (
              <span className="font-mono-excel text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-[var(--bg-cell-target)] text-[var(--brand-primary)]">
                Lulus
              </span>
            )}
          </div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
            Checklist Laporan Manajemen
          </h2>
          <p className="text-[12.25px] text-[var(--text-secondary)] leading-relaxed">
            Susun ulang 960 transaksi retail lewat kontrol Filter, Baris, Kolom, dan Agregasi tanpa rumus manual.
          </p>
        </div>

        <div className="divide-y hairline">
          <section className="pb-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-excel text-[11px] font-semibold text-[var(--accent-amber)]">
                Misi 01 · Matriks Omzet
              </span>
              <span
                className={`font-mono-excel text-[10.5px] font-semibold px-1.5 py-0.5 rounded ${
                  missionsPassed.m1
                    ? 'bg-[var(--bg-cell-target)] text-[var(--brand-primary)]'
                    : 'bg-[var(--tone-3)] text-[var(--text-muted)]'
                }`}
              >
                {missionsPassed.m1 ? 'Lulus' : 'Belum'}
              </span>
            </div>
            <h3 className="text-[12.75px] font-semibold text-[var(--text-primary)]">
              Cabang x Kategori (Lunas)
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Filter <code className="font-mono-excel text-[11px]">Status = Lunas</code>, Baris{' '}
              <code className="font-mono-excel text-[11px]">Cabang</code>, Kolom{' '}
              <code className="font-mono-excel text-[11px]">Kategori Produk</code>, Nilai{' '}
              <code className="font-mono-excel text-[11px]">SUM(Omzet)</code>.
            </p>
            <button
              type="button"
              onClick={() => setConfig(MISSION_1_CONFIG)}
              className="text-[11.5px] font-semibold text-[var(--brand-primary)] hover:underline"
            >
              Terapkan Contoh Misi 1
            </button>
          </section>

          <section className="pt-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-excel text-[11px] font-semibold text-[var(--accent-amber)]">
                Misi 02 · Rata-Rata Kuartal
              </span>
              <span
                className={`font-mono-excel text-[10.5px] font-semibold px-1.5 py-0.5 rounded ${
                  missionsPassed.m2
                    ? 'bg-[var(--bg-cell-target)] text-[var(--brand-primary)]'
                    : 'bg-[var(--tone-3)] text-[var(--text-muted)]'
                }`}
              >
                {missionsPassed.m2 ? 'Lulus' : 'Belum'}
              </span>
            </div>
            <h3 className="text-[12.75px] font-semibold text-[var(--text-primary)]">
              Channel x Kuartal (AVERAGE)
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Pertahankan Filter <code className="font-mono-excel text-[11px]">Status = Lunas</code>, ubah Baris ke{' '}
              <code className="font-mono-excel text-[11px]">Channel</code>, Kolom ke{' '}
              <code className="font-mono-excel text-[11px]">Kuartal</code>, lalu pilih{' '}
              <code className="font-mono-excel text-[11px]">AVERAGE(Omzet)</code>.
            </p>
            <button
              type="button"
              onClick={() => setConfig(MISSION_2_CONFIG)}
              className="text-[11.5px] font-semibold text-[var(--brand-primary)] hover:underline"
            >
              Terapkan Contoh Misi 2
            </button>
          </section>
        </div>

        <div className="mt-auto pt-3 border-t hairline text-[11.75px] text-[var(--text-secondary)] space-y-1">
          <p className="font-semibold text-[11px] text-[var(--text-primary)]">
            Prinsip Grand Total Pivot
          </p>
          <p className="leading-relaxed">
            Pada mode <code className="font-mono-excel text-[11px]">AVERAGE</code>,{' '}
            <code className="font-mono-excel text-[11px]">MIN</code>, atau{' '}
            <code className="font-mono-excel text-[11px]">MAX</code>, Grand Total menghitung agregasi langsung dari baris sumber yang tersaring, bukan menjumlahkan rata-rata per baris.
          </p>
        </div>
      </aside>
    </div>
  );
}
