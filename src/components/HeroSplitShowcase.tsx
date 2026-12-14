import { useRef, useState } from 'react';
import { ArrowsHorizontal, CheckCircle, Pause, Play } from '@phosphor-icons/react';
import { LookupVisualMode } from '../types/excel';

interface HeroSplitShowcaseProps {
  mode: LookupVisualMode;
  onModeChange: (mode: LookupVisualMode) => void;
  motionPaused: boolean;
  onToggleMotion: () => void;
}

interface PreviewRow {
  rowNum: number;
  colA: string;
  rawB: string;
  rawC: string;
  cleanB: string;
  cleanC: string;
  isErrorRow?: boolean;
}

const MODE_META: Record<
  LookupVisualMode,
  {
    fileName: string;
    rowCountText: string;
    formula: string;
    headers: [string, string, string];
    rows: PreviewRow[];
  }
> = {
  VLOOKUP: {
    fileName: 'Gudang_VLOOKUP_900.xlsx',
    rowCountText: '900 baris · Fill Down 19ms',
    formula: '=IFERROR(VLOOKUP(A2, $F$2:$H$13, 2, FALSE), "Tidak Ada")',
    headers: ['SKU Order', 'Nama Barang (Target)', 'Harga Satuan'],
    rows: [
      { rowNum: 2, colA: 'SKU-102', rawB: '#N/A', rawC: 'Rp 0', cleanB: 'Tinta Printer Hitam', cleanC: 'Rp 115.000' },
      { rowNum: 3, colA: 'SKU-104', rawB: '#N/A', rawC: 'Rp 0', cleanB: 'Kabel LAN Cat6', cleanC: 'Rp 68.000' },
      { rowNum: 4, colA: 'SKU-999', rawB: '#N/A (Error!)', rawC: '#N/A', cleanB: 'Tidak Ada', cleanC: 'Rp 0', isErrorRow: true },
      { rowNum: 5, colA: 'SKU-111', rawB: '#N/A', rawC: 'Rp 0', cleanB: 'Stand Laptop Aluminium', cleanC: 'Rp 210.000' },
      { rowNum: 6, colA: 'SKU-108', rawB: '#N/A', rawC: 'Rp 0', cleanB: 'Binder Clip Box', cleanC: 'Rp 18.000' },
    ],
  },
  HLOOKUP: {
    fileName: 'Tarif_HLOOKUP_850.xlsx',
    rowCountText: '850 baris · Fill Down 18ms',
    formula: '=HLOOKUP(A2, $F$1:$J$3, 3, FALSE)',
    headers: ['Paket Klien', 'Biaya Admin', 'Diskon (%)'],
    rows: [
      { rowNum: 2, colA: 'Gold', rawB: 'Kosong', rawC: '#VALUE!', cleanB: 'Rp 10.000', cleanC: '15%' },
      { rowNum: 3, colA: 'Bronze', rawB: 'Kosong', rawC: '#VALUE!', cleanB: 'Rp 25.000', cleanC: '5%' },
      { rowNum: 4, colA: 'Platinum', rawB: 'Kosong', rawC: '#VALUE!', cleanB: 'Rp 0', cleanC: '20%' },
      { rowNum: 5, colA: 'Silver', rawB: 'Kosong', rawC: '#VALUE!', cleanB: 'Rp 15.000', cleanC: '10%' },
      { rowNum: 6, colA: 'Starter', rawB: 'Kosong', rawC: '#VALUE!', cleanB: 'Rp 35.000', cleanC: '2%' },
    ],
  },
  XLOOKUP: {
    fileName: 'HR_XLOOKUP_920.xlsx',
    rowCountText: '920 baris · Fill Down 20ms',
    formula: '=XLOOKUP(A2, $F$2:$F$16, $E$2:$E$16, "Belum Terdaftar")',
    headers: ['Nama Dicari', 'NIP (Cari ke Kiri)', 'Divisi'],
    rows: [
      { rowNum: 2, colA: 'Tari Lestari', rawB: '#REF! (VLOOKUP gagal)', rawC: 'Kosong', cleanB: 'EMP-02', cleanC: 'Operations' },
      { rowNum: 3, colA: 'Bagus Pratama', rawB: '#REF! (VLOOKUP gagal)', rawC: 'Kosong', cleanB: 'EMP-01', cleanC: 'Finance' },
      { rowNum: 4, colA: 'Raka Putra', rawB: '#N/A', rawC: '#N/A', cleanB: 'Belum Terdaftar', cleanC: '-', isErrorRow: true },
      { rowNum: 5, colA: 'Maya Putri', rawB: '#REF! (VLOOKUP gagal)', rawC: 'Kosong', cleanB: 'EMP-03', cleanC: 'People' },
      { rowNum: 6, colA: 'Kevin Wijaya', rawB: '#REF! (VLOOKUP gagal)', rawC: 'Kosong', cleanB: 'EMP-04', cleanC: 'Marketing' },
    ],
  },
};

export function HeroSplitShowcase({
  mode,
  onModeChange,
  motionPaused,
  onToggleMotion,
}: HeroSplitShowcaseProps) {
  const [splitPct, setSplitPct] = useState(50);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const meta = MODE_META[mode];

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.round(Math.max(12, Math.min(88, pct))));
  };

  return (
    <div className="relative max-w-5xl mx-auto mt-8 sm:mt-10">
      {/* Main Layered Sheet Container */}
      <div className="border hairline rounded-xl bg-[var(--tone-1)] studio-shell overflow-hidden">
        {/* Top Window Chrome + Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b hairline bg-[var(--tone-2)]">
          <div className="flex items-center gap-3">
            <span className="font-mono-excel text-xs font-semibold text-[var(--text-primary)]">
              {meta.fileName}
            </span>
            <span className="hidden sm:inline font-mono-excel text-[11px] text-[var(--text-muted)]">
              Geser pembagi &lt;|&gt; untuk bandingkan mentah vs hasil
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div
              className="inline-flex items-center p-0.5 border hairline rounded-md bg-[var(--tone-1)]"
              role="tablist"
              aria-label="Mode Visualisasi Lookup 3D"
            >
              {(['VLOOKUP', 'HLOOKUP', 'XLOOKUP'] as LookupVisualMode[]).map((item) => {
                const active = mode === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onModeChange(item)}
                    className={`min-h-[36px] px-2.5 py-1 text-[11px] font-mono-excel font-semibold rounded-sm transition-colors ${
                      active
                        ? 'bg-[var(--brand-primary)] text-[var(--on-brand-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleMotion}
              aria-pressed={motionPaused}
              aria-label={motionPaused ? 'Putar animasi latar 3D' : 'Jeda animasi latar 3D'}
              className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {motionPaused ? (
                <Play size={13} weight="bold" aria-hidden="true" />
              ) : (
                <Pause size={13} weight="bold" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{motionPaused ? 'Putar Shader' : 'Jeda Shader'}</span>
            </button>
          </div>
        </div>

        {/* Formula Bar Strip */}
        <div className="flex items-center justify-between gap-3 px-4 py-2 border-b hairline bg-[var(--tone-1)] text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-mono-excel text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--tone-2)] border hairline text-[var(--text-primary)]">
              B2
            </span>
            <span className="font-mono-excel italic font-semibold text-[var(--accent-amber)] select-none">
              fx
            </span>
            <code className="font-mono-excel text-xs text-[var(--brand-primary)] truncate">
              {meta.formula}
            </code>
          </div>

          <div className="hidden sm:flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSplitPct(85)}
              className="px-2 py-1 text-[11px] font-mono-excel rounded text-[var(--text-secondary)] hover:bg-[var(--tone-2)]"
            >
              Mentah
            </button>
            <button
              type="button"
              onClick={() => setSplitPct(15)}
              className="px-2 py-1 text-[11px] font-mono-excel rounded text-[var(--brand-primary)] font-semibold hover:bg-[var(--bg-cell-target)]"
            >
              Hasil
            </button>
          </div>
        </div>

        {/* Interactive Split Comparison Area with Linear Bottom Alpha Fade */}
        <div
          ref={containerRef}
          onPointerMove={(e) => {
            if (dragging) updateFromClientX(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className="relative select-none touch-pan-y overflow-hidden hero-sheet-fade"
        >
          {/* Base Layer (Right Side): Clean Evaluated Results */}
          <div className="w-full overflow-x-hidden">
            <table className="w-full table-fixed border-collapse text-xs sm:text-sm font-mono-excel">
              <colgroup>
                <col className="w-10" />
                <col className="w-[24%]" />
                <col className="w-[44%]" />
                <col className="w-[32%]" />
              </colgroup>
              <thead>
                <tr className="bg-[var(--tone-2)] border-b hairline text-[11px] text-[var(--text-muted)]">
                  <th className="py-2 px-2 text-center border-r hairline">#</th>
                  <th className="py-2 px-3 text-left border-r hairline truncate">{meta.headers[0]}</th>
                  <th className="py-2 px-3 text-left border-r hairline truncate">{meta.headers[1]}</th>
                  <th className="py-2 px-3 text-left truncate">{meta.headers[2]}</th>
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {meta.rows.map((r) => (
                  <tr key={r.rowNum} className="bg-[var(--tone-1)]">
                    <td className="py-2.5 px-2 text-center text-[11px] text-[var(--text-muted)] bg-[var(--tone-2)] border-r hairline">
                      {r.rowNum}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-primary)] border-r hairline truncate">
                      {r.colA}
                    </td>
                    <td className="py-2.5 px-3 bg-[var(--bg-cell-target)] text-[var(--brand-primary)] font-semibold border-r hairline truncate">
                      {r.cleanB}
                    </td>
                    <td className="py-2.5 px-3 bg-[var(--bg-cell-target)] text-[var(--text-primary)] truncate">
                      {r.cleanC}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Clipped Overlay Layer (Left Side): Raw Messy / Broken Formula Data */}
          <div
            aria-hidden="true"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            className="absolute inset-0 pointer-events-none bg-[var(--tone-1)]"
          >
            <table className="w-full table-fixed border-collapse text-xs sm:text-sm font-mono-excel">
              <colgroup>
                <col className="w-10" />
                <col className="w-[24%]" />
                <col className="w-[44%]" />
                <col className="w-[32%]" />
              </colgroup>
              <thead>
                <tr className="bg-[var(--tone-3)] border-b hairline text-[11px] text-[var(--text-muted)]">
                  <th className="py-2 px-2 text-center border-r hairline">#</th>
                  <th className="py-2 px-3 text-left border-r hairline truncate">{meta.headers[0]}</th>
                  <th className="py-2 px-3 text-left border-r hairline truncate">{meta.headers[1]} (Mentah)</th>
                  <th className="py-2 px-3 text-left truncate">{meta.headers[2]} (Mentah)</th>
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {meta.rows.map((r) => (
                  <tr key={r.rowNum} className="bg-[var(--tone-2)]">
                    <td className="py-2.5 px-2 text-center text-[11px] text-[var(--text-muted)] bg-[var(--tone-3)] border-r hairline">
                      {r.rowNum}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-secondary)] border-r hairline truncate">
                      {r.colA}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--danger)] font-medium border-r hairline truncate">
                      {r.rawB}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-muted)] truncate">
                      {r.rawC}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Interactive Draggable Divider Line & Handle (<|>) */}
          <div
            style={{ left: `${splitPct}%` }}
            className="absolute inset-y-0 z-20 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          >
            <div className="w-0.5 flex-1 bg-[var(--accent-amber)]" />
            <button
              type="button"
              role="slider"
              aria-label="Geser perbandingan data mentah dan hasil rumus"
              aria-valuemin={12}
              aria-valuemax={88}
              aria-valuenow={splitPct}
              onPointerDown={(e) => {
                if (dragging) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  setSplitPct((p) => Math.max(12, p - 6));
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  setSplitPct((p) => Math.min(88, p + 6));
                }
              }}
              className="pointer-events-auto touch-none my-1 w-9 h-9 rounded-full bg-[var(--accent-amber)] text-white shadow-md flex items-center justify-center transition-transform duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:scale-105 active:scale-95"
            >
              <ArrowsHorizontal size={18} weight="bold" aria-hidden="true" />
            </button>
            <div className="w-0.5 flex-1 bg-[var(--accent-amber)]" />
          </div>
        </div>
      </div>

      {/* Floating Layered Inspector Card (Rows + Linear overlapping craft) */}
      <div className="hidden md:flex items-center gap-3 absolute -bottom-3 right-6 z-30 px-4 py-2.5 rounded-lg border hairline bg-[var(--tone-1)] studio-shell text-xs">
        <CheckCircle size={18} weight="fill" className="text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
        <div>
          <div className="font-semibold text-[var(--text-primary)]">{meta.rowCountText}</div>
          <div className="font-mono-excel text-[11px] text-[var(--text-muted)]">
            Support pemisah koma (,) &amp; titik-koma (;)
          </div>
        </div>
      </div>
    </div>
  );
}
