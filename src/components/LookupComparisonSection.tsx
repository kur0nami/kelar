import { ArrowRight } from '@phosphor-icons/react';
import { LookupVisualMode } from '../types/excel';

interface LookupComparisonSectionProps {
  activeVisualMode: LookupVisualMode;
  onPreview3D: (mode: LookupVisualMode) => void;
  onOpenModuleBySlug: (slug: string) => void;
}

interface AnatomySpec {
  index: string;
  formula: LookupVisualMode;
  slug: string;
  datasetTag: string;
  headline: string;
  directionSummary: string;
  resilienceNote: string;
  stepOne: string;
  stepTwo: string;
  tokens: { text: string; role: 'fn' | 'key' | 'range' | 'return' | 'plain' }[];
  gridCells: {
    label: string;
    role: 'header' | 'key' | 'search' | 'return' | 'normal';
  }[][];
}

const ANATOMIES: AnatomySpec[] = [
  {
    index: '01',
    formula: 'VLOOKUP',
    slug: 'vlookup',
    datasetTag: '900 baris',
    headline: 'Cari vertikal ke bawah, lalu geser ke kanan.',
    directionSummary: 'Kunci wajib berada di kolom paling kiri tabel referensi.',
    resilienceNote: 'Rentan bergeser saat kolom disisip; wajib kunci $ dan bungkus IFERROR.',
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
  },
  {
    index: '02',
    formula: 'HLOOKUP',
    slug: 'hlookup',
    datasetTag: '850 baris',
    headline: 'Baca mendatar di baris atas, lalu turun ke baris tarif.',
    directionSummary: 'Cocok untuk matriks tarif ongkir atau skema diskon horizontal.',
    resilienceNote: 'Gunakan row_index_num (hitung baris ke bawah) dan kunci $F$1:$J$3.',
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
        { label: 'Baris 4', role: 'normal' },
        { label: '-', role: 'normal' },
        { label: '-', role: 'normal' },
      ],
    ],
  },
  {
    index: '03',
    formula: 'XLOOKUP',
    slug: 'xlookup',
    datasetTag: '920 baris',
    headline: 'Cari dua arah bebas, bahkan melompat ke kiri.',
    directionSummary: 'Kolom cari dan kolom hasil dipisah, kebal terhadap sisipan kolom.',
    resilienceNote: 'Argumen ke-4 langsung menangani data tidak ketemu tanpa IFERROR.',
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
  },
];

export function LookupComparisonSection({
  activeVisualMode,
  onPreview3D,
  onOpenModuleBySlug,
}: LookupComparisonSectionProps) {
  const activeSpec =
    ANATOMIES.find((a) => a.formula === activeVisualMode) ?? ANATOMIES[2];

  return (
    <section
      aria-labelledby="lookup-matrix-heading"
      className="section-blend-sage py-20 sm:py-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12">
          <div className="lg:col-span-7">
            <p className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)] mb-2">
              Anatomi Rumus Lookup
            </p>
            <h2
              id="lookup-matrix-heading"
              className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[var(--text-primary)]"
            >
              Pahami arah baca{' '}
              <em className="italic font-normal text-[var(--brand-primary)]">
                tiap rumus
              </em>
              <span className="block text-[var(--text-muted)] font-normal mt-0.5">
                sebelum menyentuh data kantor.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              Klik fungsi di kiri untuk melihat alur pembacaan sel, lalu uji langsung pada dataset ratusan baris tanpa khawatir salah sintaks.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left: Soft Tonal Selector List */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            {ANATOMIES.map((item) => {
              const selected = item.formula === activeSpec.formula;
              return (
                <button
                  key={item.formula}
                  type="button"
                  onClick={() => onPreview3D(item.formula)}
                  aria-pressed={selected}
                  style={{ borderColor: selected ? 'var(--brand-primary)' : 'var(--band-border)' }}
                  className={`w-full text-left p-5 rounded-xl border transition-all flex flex-col gap-2 ${
                    selected
                      ? 'bg-[var(--band-card)] studio-shell'
                      : 'bg-[var(--band-card)]/55 hover:bg-[var(--band-card)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono-excel text-xs text-[var(--text-muted)]">
                        {item.index}
                      </span>
                      <span
                        className={`font-mono-excel text-xl sm:text-2xl font-semibold tracking-tight ${
                          selected
                            ? 'text-[var(--brand-primary)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        ={item.formula}()
                      </span>
                    </div>
                    <span className="font-mono-excel text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)]">
                      {item.datasetTag}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] pl-7">
                    {item.headline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Clean Light/Dark Adaptive Blueprint (Zero Overlapping SVG Lines) */}
          <div
            className="lg:col-span-7 border rounded-xl bg-[var(--band-card)] p-6 sm:p-8 flex flex-col justify-between gap-6 studio-shell"
            style={{ borderColor: 'var(--band-border)' }}
          >
            <div>
              {/* Color-coded Formula Syntax Bar */}
              <div className="pb-4 border-b hairline">
                <div className="font-mono-excel text-sm sm:text-base font-medium overflow-x-auto">
                  {activeSpec.tokens.map((tok, i) => {
                    const cls =
                      tok.role === 'key'
                        ? 'text-[var(--accent-amber)] font-semibold'
                        : tok.role === 'range'
                          ? 'text-[var(--text-primary)] underline decoration-[var(--border-strong)]/40 underline-offset-4'
                          : tok.role === 'return'
                            ? 'text-[var(--brand-primary)] font-semibold'
                            : tok.role === 'fn'
                              ? 'text-[var(--text-primary)] font-semibold'
                              : 'text-[var(--text-muted)]';
                    return (
                      <span key={i} className={cls}>
                        {tok.text}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Clean Flow Pill Strip Above Grid (replaces overlapping SVG) */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-mono-excel">
                <span className="px-2.5 py-1 rounded-md bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] font-medium">
                  {activeSpec.stepOne}
                </span>
                <ArrowRight size={14} weight="bold" className="text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                <span className="px-2.5 py-1 rounded-md bg-[var(--bg-cell-target)] text-[var(--brand-primary)] font-semibold">
                  {activeSpec.stepTwo}
                </span>
              </div>

              {/* Crisp Table-Fixed Mini Grid */}
              <div className="mt-4 border hairline rounded-lg overflow-hidden bg-[var(--tone-1)]">
                <table className="w-full table-fixed border-collapse text-xs sm:text-sm font-mono-excel">
                  <tbody>
                    {activeSpec.gridCells.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b hairline last:border-b-0">
                        {row.map((cell, cIdx) => {
                          let cellClasses = 'bg-[var(--tone-1)] text-[var(--text-secondary)]';
                          if (cell.role === 'header') {
                            cellClasses = 'bg-[var(--tone-2)] text-[var(--text-primary)] font-semibold text-xs';
                          } else if (cell.role === 'search') {
                            cellClasses = 'bg-[var(--tone-2)]/60 text-[var(--text-primary)]';
                          } else if (cell.role === 'key') {
                            cellClasses =
                              'bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] font-semibold ring-2 ring-inset ring-[var(--accent-amber)]';
                          } else if (cell.role === 'return') {
                            cellClasses =
                              'bg-[var(--bg-cell-active)] text-[var(--brand-primary)] font-semibold ring-2 ring-inset ring-[var(--brand-primary)]';
                          }
                          return (
                            <td
                              key={cIdx}
                              className={`h-11 px-3 text-center border-r hairline last:border-r-0 truncate ${cellClasses}`}
                            >
                              {cell.label}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-4 border-t hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md">
                <div className="font-medium text-[var(--text-primary)]">
                  {activeSpec.directionSummary}
                </div>
                <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {activeSpec.resilienceNote}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onPreview3D(activeSpec.formula);
                    document.getElementById('hero-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[44px] px-4 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)] transition-colors"
                >
                  Lihat di Hero
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModuleBySlug(activeSpec.slug)}
                  className="btn-tactile min-h-[44px] px-4 py-2 text-xs font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
                >
                  Praktek ({activeSpec.datasetTag})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
