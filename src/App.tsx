import { useEffect, useRef, useState } from 'react';
import { List, Moon, Sun, Trash, X } from '@phosphor-icons/react';
import { BrandMark } from './components/BrandMark';
import { CurriculumIndex } from './components/CurriculumIndex';
import { HeroSplitShowcase } from './components/HeroSplitShowcase';
import { HeroThreeMatrix } from './components/HeroThreeMatrix';
import { LookupComparisonSection } from './components/LookupComparisonSection';
import { SpreadsheetLab } from './components/SpreadsheetLab';
import { CURRICULUM_MODULES } from './data/curriculum';
import { LookupVisualMode, ThemeMode, UserProgress } from './types/excel';
import {
  loadProgress,
  loadTheme,
  resetAllProgress,
  saveProgress,
  saveTheme,
} from './utils/storage';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [visualMode, setVisualMode] = useState<LookupVisualMode>('XLOOKUP');
  const [motionPaused, setMotionPaused] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState<string>(CURRICULUM_MODULES[0].id);
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const activeModule =
    CURRICULUM_MODULES.find((m) => m.id === activeModuleId) ?? CURRICULUM_MODULES[0];

  const handleSelectModule = (id: string) => {
    setActiveModuleId(id);
    if (id === 'mod-vlookup') setVisualMode('VLOOKUP');
    if (id === 'mod-hlookup') setVisualMode('HLOOKUP');
    if (id === 'mod-xlookup') setVisualMode('XLOOKUP');
  };

  const handleOpenModuleBySlug = (slug: string) => {
    const found = CURRICULUM_MODULES.find((m) => m.slug === slug);
    if (found) {
      handleSelectModule(found.id);
      setCategoryFilter('Semua');
      setSearchQuery('');
      document.getElementById('kurikulum')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleModulePassed = (moduleId: string) => {
    setProgress((prev) => {
      if (prev.completedModuleIds.includes(moduleId)) return prev;
      const next: UserProgress = {
        ...prev,
        completedModuleIds: [...prev.completedModuleIds, moduleId],
        examBestScore: moduleId === 'mod-exam' ? 100 : prev.examBestScore,
        examCompletedAt:
          moduleId === 'mod-exam' ? new Date().toISOString() : prev.examCompletedAt,
      };
      saveProgress(next);
      return next;
    });
  };

  const handleResetProgress = () => {
    const fresh = resetAllProgress();
    setProgress(fresh);
  };

  const completedCount = progress.completedModuleIds.length;
  const totalModules = CURRICULUM_MODULES.length;
  const progressPct = Math.round((completedCount / totalModules) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Langsung ke materi utama
      </a>

      {/* Floating Pill Navbar (Brilliant-inspired, single blurred element per R-10) */}
      <header className="sticky top-3 z-40 px-4">
        <div className="max-w-5xl mx-auto rounded-full border hairline bg-[var(--bg-canvas)]/88 backdrop-blur-md px-4 sm:px-5 h-14 flex items-center justify-between gap-4 studio-shell">
          <a
            href="#hero-section"
            className="inline-flex items-center gap-2 text-[var(--text-primary)] no-underline shrink-0"
          >
            <BrandMark className="w-6 h-6 text-[var(--text-primary)]" />
            <span className="font-display text-xl font-semibold tracking-tight">
              Kelar<span className="text-[var(--brand-primary)]">.</span>
            </span>
          </a>

          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
            <a
              href="#matriks-lookup"
              className="min-h-[40px] inline-flex items-center px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--tone-2)] transition-colors"
            >
              Anatomi Lookup
            </a>
            <a
              href="#kurikulum"
              className="min-h-[40px] inline-flex items-center px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--tone-2)] transition-colors"
            >
              Studio Lab
            </a>
            <a
              href="#simulasi-magang"
              className="min-h-[40px] inline-flex items-center px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--tone-2)] transition-colors"
            >
              Tes Magang
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div
              className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--tone-2)]"
              aria-label={`Progress belajar: ${completedCount} dari ${totalModules} modul selesai`}
            >
              <div className="w-12 h-1.5 rounded-full bg-[var(--tone-3)] overflow-hidden">
                <div
                  className="h-full bg-[var(--brand-primary)] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="font-mono-excel text-[11px] font-medium text-[var(--text-secondary)]">
                {completedCount}/{totalModules} Modul
              </span>
            </div>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[var(--text-primary)] hover:bg-[var(--tone-2)] transition-colors"
            >
              {theme === 'light' ? (
                <Moon size={17} weight="bold" aria-hidden="true" />
              ) : (
                <Sun size={17} weight="bold" aria-hidden="true" />
              )}
            </button>

            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="md:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
            >
              {mobileMenuOpen ? (
                <X size={19} weight="bold" aria-hidden="true" />
              ) : (
                <List size={19} weight="bold" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="md:hidden max-w-5xl mx-auto mt-2 rounded-2xl border hairline bg-[var(--tone-1)] studio-shell px-4 py-4 space-y-1"
          >
            <a
              href="#matriks-lookup"
              onClick={() => setMobileMenuOpen(false)}
              className="block min-h-[44px] px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-[var(--tone-2)]"
            >
              Anatomi Lookup
            </a>
            <a
              href="#kurikulum"
              onClick={() => setMobileMenuOpen(false)}
              className="block min-h-[44px] px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-[var(--tone-2)]"
            >
              Studio Lab (850-1.000 Baris)
            </a>
            <a
              href="#simulasi-magang"
              onClick={() => setMobileMenuOpen(false)}
              className="block min-h-[44px] px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-[var(--tone-2)]"
            >
              Tes Magang
            </a>
            <div className="pt-3 mt-2 border-t hairline font-mono-excel text-xs text-[var(--text-secondary)]">
              Progress lokal: {completedCount}/{totalModules} modul lulus
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {/* Hero: Full-Bleed GLSL Silk Shader + Centered Two-Tone Display Ink + Interactive Split Showcase */}
        <section
          id="hero-section"
          aria-labelledby="hero-heading"
          className="relative pt-8 pb-16 sm:pt-12 sm:pb-24 overflow-hidden"
        >
          {/* Ambient WebGL Silk Shader Backdrop */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px]">
            <HeroThreeMatrix
              theme={theme}
              mode={visualMode}
              paused={motionPaused}
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center space-y-5 animate-editorial-in">
              <h1
                id="hero-heading"
                className="font-display text-4xl sm:text-6xl lg:text-[4.2rem] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)]"
              >
                Excel kantor,{' '}
                <em className="italic font-normal text-[var(--brand-primary)]">
                  tanpa panik
                </em>
                <span className="block text-[var(--text-muted)] font-normal mt-1">
                  di hari pertama magang.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
                Latih insting spreadsheet dengan dataset riil 850 sampai 1.000 baris per kasus: data cleaning,{' '}
                <span className="font-mono-excel text-[var(--text-primary)]">SUMIFS</span>, hingga{' '}
                <span className="font-mono-excel text-[var(--text-primary)]">
                  VLOOKUP, HLOOKUP, dan XLOOKUP
                </span>{' '}
                lengkap dengan Fill Down dan ekspor{' '}
                <span className="font-mono-excel text-[var(--text-primary)]">.xlsx</span>.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <a
                  href="#kurikulum"
                  className="btn-tactile min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
                >
                  Buka Lab 1.000 Baris
                </a>
                <a
                  href="#matriks-lookup"
                  className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)] transition-colors"
                >
                  Lihat Anatomi
                </a>
              </div>
            </div>

            {/* Interactive Before/After Split-Slider Showcase */}
            <HeroSplitShowcase
              mode={visualMode}
              onModeChange={setVisualMode}
              motionPaused={motionPaused}
              onToggleMotion={() => setMotionPaused((prev) => !prev)}
            />
          </div>
        </section>

        {/* Soft Blended Sage Band: Interactive Formula Anatomy */}
        <div id="matriks-lookup">
          <LookupComparisonSection
            activeVisualMode={visualMode}
            onPreview3D={setVisualMode}
            onOpenModuleBySlug={handleOpenModuleBySlug}
          />
        </div>

        {/* Virtualized 1,000-Row Spreadsheet Studio */}
        <section
          id="kurikulum"
          aria-labelledby="lab-heading"
          className="py-20 sm:py-28"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)] mb-2">
                  Virtualized Pro IDE
                </p>
                <h2
                  id="lab-heading"
                  className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary)]"
                >
                  Studio Latihan{' '}
                  <em className="italic font-normal text-[var(--brand-primary)]">
                    1.000 Baris
                  </em>{' '}
                  <span className="text-[var(--text-muted)] font-normal">
                    siap kerja.
                  </span>
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-md">
                Tulis rumus di baris pertama, kunci referensi dengan <code className="font-mono-excel">$</code>, lalu tarik Fill Down ke seluruh ratusan baris dalam sekali klik.
              </p>
            </div>

            <CurriculumIndex
              modules={CURRICULUM_MODULES}
              activeModuleId={activeModule.id}
              completedIds={progress.completedModuleIds}
              categoryFilter={categoryFilter}
              searchQuery={searchQuery}
              onCategoryChange={setCategoryFilter}
              onSearchChange={setSearchQuery}
              onSelectModule={handleSelectModule}
              onResetFilters={() => {
                setCategoryFilter('Semua');
                setSearchQuery('');
              }}
            />

            <SpreadsheetLab
              module={activeModule}
              isCompleted={progress.completedModuleIds.includes(activeModule.id)}
              onModulePassed={handleModulePassed}
            />
          </div>
        </section>

        {/* Soft Blended Linen Final Exam Section */}
        <section
          id="simulasi-magang"
          aria-labelledby="exam-heading"
          className="section-blend-linen py-20 sm:py-24"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
                Uji Kesiapan Akhir
              </p>
              <h2
                id="exam-heading"
                className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[var(--text-primary)]"
              >
                Uji ketahanan rumus di{' '}
                <em className="italic font-normal text-[var(--brand-primary)]">
                  1.000 order nyata.
                </em>
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                Modul 06 menggabungkan lookup master outlet untuk 1.000 transaksi, rekap omzet bersyarat Jabodetabek, dan evaluasi status dalam satu lembar kerja bergaya tes masuk Business Ops &amp; Finance.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border hairline bg-[var(--tone-1)] p-6 studio-shell space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b hairline">
                  <span className="font-mono-excel text-xs font-semibold text-[var(--text-primary)]">
                    Tes_Magang_1000.xlsx
                  </span>
                  <span className="font-mono-excel text-[11px] px-2.5 py-0.5 rounded-full bg-[var(--bg-cell-target)] text-[var(--brand-primary)] font-medium">
                    1.000 baris data
                  </span>
                </div>

                <div className="font-mono-excel text-xs text-[var(--text-secondary)]">
                  VLOOKUP / XLOOKUP · SUMIFS · COUNTIF
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleOpenModuleBySlug('simulasi-tes')}
                    className="btn-tactile w-full min-h-[44px] px-6 py-3 text-sm font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
                  >
                    Mulai Simulasi Tes (Modul 06)
                  </button>

                  {completedCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetProgress}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--danger)] transition-colors"
                    >
                      <Trash size={14} aria-hidden="true" />
                      <span>Reset Progress ({completedCount}/{totalModules})</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Colophon Footer */}
      <footer className="border-t hairline bg-[var(--band-linen)] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-base text-[var(--text-primary)]">
              Kelar<span className="text-[var(--brand-primary)]">.</span>
            </span>
            <span>Lab Excel Siap Magang</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#matriks-lookup" className="hover:text-[var(--text-primary)]">
              Anatomi Lookup
            </a>
            <a href="#kurikulum" className="hover:text-[var(--text-primary)]">
              Studio Lab
            </a>
            <a href="#simulasi-magang" className="hover:text-[var(--text-primary)]">
              Tes Magang
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
