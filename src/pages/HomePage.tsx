import { ArrowRight, BookOpen, Exam, Table } from '@phosphor-icons/react';
import { HeroSplitShowcase } from '../components/HeroSplitShowcase';
import { HeroThreeMatrix } from '../components/HeroThreeMatrix';
import { LookupVisualMode, ThemeMode } from '../types/excel';

interface HomePageProps {
  theme: ThemeMode;
  visualMode: LookupVisualMode;
  motionPaused: boolean;
  completedCount: number;
  totalModules: number;
  onModeChange: (mode: LookupVisualMode) => void;
  onToggleMotion: () => void;
  onNavigate: (to: string) => void;
}

export function HomePage({
  theme,
  visualMode,
  motionPaused,
  completedCount,
  totalModules,
  onModeChange,
  onToggleMotion,
  onNavigate,
}: HomePageProps) {
  return (
    <>
      {/* Section 1: Hero Hook + Brief Purpose + Subtle Motion Graphic Backdrop */}
      <section
        id="hero-section"
        aria-labelledby="hero-heading"
        className="relative pt-10 pb-14 sm:pt-16 sm:pb-20 overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px]">
          <HeroThreeMatrix theme={theme} mode={visualMode} paused={motionPaused} />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6 animate-editorial-in">
          <h1
            id="hero-heading"
            className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)]"
          >
            Excel kantor,{' '}
            <em className="italic font-normal text-[var(--brand-primary)]">
              tanpa panik
            </em>
            <span className="block text-[var(--text-muted)] font-normal mt-1">
              di hari pertama magang.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-[62ch] mx-auto leading-relaxed">
            <strong className="font-semibold text-[var(--text-primary)]">Offsheet.</strong> memisahkan ruang baca teori dari studio praktik{' '}
            <span className="font-mono-excel tabular-nums text-[var(--text-primary)]">850-1.000</span> baris, biar mahasiswa calon anak magang bisa kuasai dari{' '}
            <span className="font-mono-excel text-[var(--text-primary)]">
              SUM, AVERAGE, VLOOKUP, XLOOKUP
            </span>{' '}
            sampai <span className="font-mono-excel text-[var(--text-primary)]">Pivot Table</span> di lembar kerja sungguhan.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href="#jalur-belajar"
              className="btn-tactile min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
            >
              Pilih Jalur Belajar
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/latihan')}
              className="pressable min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
            >
              Langsung ke Studio
            </button>
          </div>
        </div>
      </section>

      {/* Section 2: 3 Clear Entry Paths to Layer 2 */}
      <section
        id="jalur-belajar"
        aria-labelledby="paths-heading"
        className="section-blend-sage scroll-mt-24 py-14 sm:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)] mb-1.5">
                Mau Mulai dari Mana?
              </p>
              <h2
                id="paths-heading"
                className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]"
              >
                Tiga ruang terpisah,{' '}
                <span className="text-[var(--text-muted)] font-normal">
                  biar gak pusing pas baru buka.
                </span>
              </h2>
            </div>
            <p className="font-mono-excel tabular-nums text-xs text-[var(--text-secondary)]">
              Progress tersimpan: {completedCount}/{totalModules} modul selesai
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Path 1: /belajar */}
            <article className="animate-editorial-in stagger-1 border rounded-xl bg-[var(--band-card)] p-6 flex flex-col justify-between card-surface" style={{ borderColor: 'var(--band-border)' }}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-excel text-xs font-semibold text-[var(--accent-amber)]">
                    01 / MATERI
                  </span>
                  <BookOpen size={20} weight="duotone" className="text-[var(--brand-primary)]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  Ruang Belajar
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Pahamin fondasi SUM, AVERAGE, COUNT, kunci sel $, LEFT/MID/RIGHT, lookup (VLOOKUP/HLOOKUP/XLOOKUP), sampai Pivot Table secara berjenjang.
                </p>
                <p className="font-mono-excel text-[11px] text-[var(--text-muted)] pt-1">
                  Isi: 9 topik berurutan (Basic - Pivot)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/belajar')}
                className="pressable mt-6 min-h-[44px] w-full inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold border hairline rounded-md bg-[var(--tone-2)] text-[var(--text-primary)] hover:bg-[var(--tone-3)]"
              >
                <span>Buka Ruang Belajar</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </button>
            </article>

            {/* Path 2: /latihan */}
            <article className="animate-editorial-in stagger-2 border rounded-xl bg-[var(--band-card)] p-6 flex flex-col justify-between card-surface" style={{ borderColor: 'var(--brand-primary)' }}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-excel text-xs font-semibold text-[var(--brand-primary)]">
                    02 / PRAKTIK STUDIO
                  </span>
                  <Table size={20} weight="duotone" className="text-[var(--brand-primary)]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  Studio Latihan
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Langsung praktek ketik rumus di grid 850-1.000 baris, susun Pivot Table interaktif 960 order, cek otomatis, lalu download .xlsx.
                </p>
                <p className="font-mono-excel text-[11px] text-[var(--text-muted)] pt-1">
                  Isi: 9 modul praktik + Pivot Builder &amp; .xlsx
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/latihan')}
                className="btn-tactile mt-6 min-h-[44px] w-full inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
              >
                <span>Masuk Studio Latihan</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </button>
            </article>

            {/* Path 3: /tes */}
            <article className="animate-editorial-in stagger-3 border rounded-xl bg-[var(--band-card)] p-6 flex flex-col justify-between card-surface" style={{ borderColor: 'var(--band-border)' }}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-excel text-xs font-semibold text-[var(--accent-amber)]">
                    03 / UJIAN AKHIR
                  </span>
                  <Exam size={20} weight="duotone" className="text-[var(--brand-primary)]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  Simulasi Tes Magang
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Uji kesiapan lo dengan 1.000 order distribusi FMCG: gabungin lookup master outlet, SUMIFS, dan COUNTIF dalam satu tes.
                </p>
                <p className="font-mono-excel text-[11px] text-[var(--text-muted)] pt-1">
                  Isi: Modul 10 (Tes_Magang_1000.xlsx)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/tes')}
                className="pressable mt-6 min-h-[44px] w-full inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold border hairline rounded-md bg-[var(--tone-2)] text-[var(--text-primary)] hover:bg-[var(--tone-3)]"
              >
                <span>Mulai Simulasi Tes</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* Section 3: Lightweight Interactive Preview Demo (Zero 1,000-row clutter) */}
      <section
        aria-labelledby="preview-demo-heading"
        className="py-14 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-4">
            <p className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)] mb-1.5">
              Intip Cara Kerjanya
            </p>
            <h2
              id="preview-demo-heading"
              className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Geser pembagi buat lihat bedanya data mentah vs hasil rumus.
            </h2>
          </div>

          <HeroSplitShowcase
            mode={visualMode}
            onModeChange={onModeChange}
            motionPaused={motionPaused}
            onToggleMotion={onToggleMotion}
          />
        </div>
      </section>
    </>
  );
}
