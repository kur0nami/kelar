import { useEffect, useRef, useState } from 'react';
import { List, Moon, Sun, X } from '@phosphor-icons/react';
import { BrandMark } from './components/BrandMark';
import { CURRICULUM_MODULES } from './data/curriculum';
import { ExamPage } from './pages/ExamPage';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { PracticePage } from './pages/PracticePage';
import { LookupVisualMode, ThemeMode, UserProgress } from './types/excel';
import { useRoute } from './utils/router';
import {
  loadProgress,
  loadTheme,
  resetAllProgress,
  saveProgress,
  saveTheme,
} from './utils/storage';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Offsheet. | Lab Excel Siap Magang',
  '/belajar': 'Ruang Belajar | Offsheet.',
  '/latihan': 'Studio Latihan 1.000 Baris | Offsheet.',
  '/tes': 'Simulasi Tes Magang | Offsheet.',
};

export function App() {
  const { path, query, navigate } = useRoute();
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [visualMode, setVisualMode] = useState<LookupVisualMode>('XLOOKUP');
  const [motionPaused, setMotionPaused] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
    const themeColor = theme === 'dark' ? '#0a0c0b' : '#faf9f5';
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', themeColor);
    });
  }, [theme]);

  useEffect(() => {
    document.title = ROUTE_TITLES[path] ?? 'Offsheet. | Lab Excel Siap Magang';
  }, [path]);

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

  const handleRouteClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(to);
  };

  const completedCount = progress.completedModuleIds.length;
  const totalModules = CURRICULUM_MODULES.length;
  const progressPct = Math.round((completedCount / totalModules) * 100);

  const navItems: { label: string; to: '/' | '/belajar' | '/latihan' | '/tes' }[] = [
    { label: 'Beranda', to: '/' },
    { label: 'Belajar', to: '/belajar' },
    { label: 'Studio Latihan', to: '/latihan' },
    { label: 'Simulasi Tes', to: '/tes' },
  ];

  const isWorkspaceRoute = path === '/latihan' || path === '/tes';
  const isHomeRoute = path === '/';

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Langsung ke materi utama
      </a>

      {isHomeRoute ? (
        /* Floating Pill Navbar for Layer 1 Landing Page */
        <header className="sticky top-3 z-40 px-4 before:pointer-events-none before:absolute before:inset-x-0 before:-top-3 before:h-20 before:bg-gradient-to-b before:from-[var(--bg-canvas)] before:via-[var(--bg-canvas)]/85 before:to-transparent">
          <div className="relative z-10 max-w-5xl mx-auto rounded-full border hairline bg-[var(--bg-canvas)]/88 backdrop-blur-md px-4 sm:px-5 h-14 flex items-center justify-between gap-4 card-surface">
            <a
              href="/"
              onClick={(e) => handleRouteClick(e, '/')}
              className="inline-flex items-center gap-2 text-[var(--text-primary)] no-underline shrink-0"
            >
              <BrandMark className="w-6 h-6 text-[var(--text-primary)]" />
              <span className="font-display text-xl font-semibold tracking-tight">
                Offsheet<span className="text-[var(--brand-primary)]">.</span>
              </span>
            </a>

            <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const active = path === item.to;
                return (
                  <a
                    key={item.to}
                    href={item.to}
                    aria-current={active ? 'page' : undefined}
                    onClick={(e) => handleRouteClick(e, item.to)}
                    className={`min-h-[40px] inline-flex items-center px-3 text-xs rounded-full transition-colors ${
                      active
                        ? 'bg-[var(--tone-2)] text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)] hover:bg-[var(--tone-2)]/60'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5">
              <div
                className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--tone-2)]"
                aria-label={`Progress belajar: ${completedCount} dari ${totalModules} modul selesai`}
              >
                <div className="w-12 h-1.5 rounded-full bg-[var(--tone-3)] overflow-hidden">
                  <div
                    className="w-full h-full origin-left bg-[var(--brand-primary)] transition-transform duration-200 ease-[var(--ease-out)]"
                    style={{ transform: `scaleX(${progressPct / 100})` }}
                  />
                </div>
                <span className="font-mono-excel tabular-nums text-[11px] font-medium text-[var(--text-secondary)]">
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
              className="mobile-drawer-panel md:hidden relative z-10 max-w-5xl mx-auto mt-2 rounded-2xl border hairline bg-[var(--tone-1)] card-surface px-4 py-4 space-y-1"
            >
              {navItems.map((item) => {
                const active = path === item.to;
                return (
                  <a
                    key={item.to}
                    href={item.to}
                    aria-current={active ? 'page' : undefined}
                    onClick={(e) => handleRouteClick(e, item.to)}
                    className={`block min-h-[44px] px-3 py-2.5 text-sm rounded-lg ${
                      active
                        ? 'bg-[var(--tone-2)] text-[var(--text-primary)] font-semibold'
                        : 'font-medium hover:bg-[var(--tone-2)]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <div className="pt-3 mt-2 border-t hairline font-mono-excel text-xs text-[var(--text-secondary)]">
                Progress lokal: {completedCount}/{totalModules} modul lulus
              </div>
            </div>
          )}
        </header>
      ) : (
        /* Slim 48px Hairline App Topbar for Layer 2 Docs & Workbench */
        <header className="sticky top-0 z-40 border-b hairline bg-[var(--bg-canvas)]">
          <div className="h-12 px-4 sm:px-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-7 min-w-0">
              <a
                href="/"
                onClick={(e) => handleRouteClick(e, '/')}
                className="inline-flex items-center gap-2 text-[var(--text-primary)] no-underline shrink-0"
              >
                <BrandMark className="w-[22px] h-[22px] text-[var(--text-primary)]" />
                <span className="font-display text-[19px] font-semibold tracking-tight leading-none">
                  Offsheet<span className="text-[var(--brand-primary)]">.</span>
                </span>
              </a>

              <nav aria-label="Navigasi utama" className="hidden md:flex items-center h-12 gap-1">
                {navItems.map((item) => {
                  const active = path === item.to;
                  return (
                    <a
                      key={item.to}
                      href={item.to}
                      aria-current={active ? 'page' : undefined}
                      onClick={(e) => handleRouteClick(e, item.to)}
                      className={`h-12 px-3 inline-flex items-center text-[13px] relative transition-colors ${
                        active
                          ? 'text-[var(--text-primary)] font-semibold after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-[var(--brand-primary)]'
                          : 'text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div
                className="hidden sm:flex items-center gap-2"
                aria-label={`Progress belajar: ${completedCount} dari ${totalModules} modul selesai`}
              >
                <div className="w-[52px] h-1 rounded-full bg-[var(--hairline)] overflow-hidden">
                  <div
                    className="w-full h-full origin-left bg-[var(--brand-primary)] transition-transform duration-200 ease-[var(--ease-out)]"
                    style={{ transform: `scaleX(${progressPct / 100})` }}
                  />
                </div>
                <span className="font-mono-excel tabular-nums text-[11.5px] text-[var(--text-secondary)]">
                  {completedCount}/{totalModules} Selesai
                </span>
              </div>

              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                aria-pressed={theme === 'dark'}
                aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md border hairline bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                {theme === 'light' ? (
                  <Moon size={15} weight="bold" aria-hidden="true" />
                ) : (
                  <Sun size={15} weight="bold" aria-hidden="true" />
                )}
              </button>

              <button
                ref={menuTriggerRef}
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                className="md:hidden min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md border hairline bg-[var(--bg-surface)] text-[var(--text-primary)]"
              >
                {mobileMenuOpen ? (
                  <X size={17} weight="bold" aria-hidden="true" />
                ) : (
                  <List size={17} weight="bold" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div
              id="mobile-nav-drawer"
              className="mobile-drawer-panel md:hidden border-t hairline bg-[var(--tone-1)] px-4 py-3 space-y-1"
            >
              {navItems.map((item) => {
                const active = path === item.to;
                return (
                  <a
                    key={item.to}
                    href={item.to}
                    aria-current={active ? 'page' : undefined}
                    onClick={(e) => handleRouteClick(e, item.to)}
                    className={`block min-h-[44px] px-3 py-2.5 text-sm rounded-md ${
                      active
                        ? 'bg-[var(--tone-2)] text-[var(--text-primary)] font-semibold'
                        : 'font-medium hover:bg-[var(--tone-2)]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <div className="pt-2.5 mt-2 border-t hairline font-mono-excel text-xs text-[var(--text-secondary)]">
                Progress lokal: {completedCount}/{totalModules} modul lulus
              </div>
            </div>
          )}
        </header>
      )}

      <main id="main-content" className="flex-1">
        {path === '/' && (
          <HomePage
            theme={theme}
            visualMode={visualMode}
            motionPaused={motionPaused}
            completedCount={completedCount}
            totalModules={totalModules}
            onModeChange={setVisualMode}
            onToggleMotion={() => setMotionPaused((prev) => !prev)}
            onNavigate={navigate}
          />
        )}

        {path === '/belajar' && (
          <LearnPage
            initialTopicSlug={query.get('topik')}
            completedModuleIds={progress.completedModuleIds}
            onNavigate={navigate}
          />
        )}

        {path === '/latihan' && (
          <PracticePage
            initialModuleSlug={query.get('modul')}
            completedModuleIds={progress.completedModuleIds}
            onModulePassed={handleModulePassed}
            onNavigate={navigate}
          />
        )}

        {path === '/tes' && (
          <ExamPage
            completedModuleIds={progress.completedModuleIds}
            totalModules={totalModules}
            onModulePassed={handleModulePassed}
            onResetProgress={handleResetProgress}
            onNavigate={navigate}
          />
        )}
      </main>

      {/* Editorial Colophon Footer on Home & Learn; Workspace routes dock full-height */}
      {!isWorkspaceRoute && (
        <footer className="border-t hairline bg-[var(--band-linen)] py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-3">
              <span className="font-display font-semibold text-base text-[var(--text-primary)]">
                Offsheet<span className="text-[var(--brand-primary)]">.</span>
              </span>
              <span>Lab Excel Siap Magang</span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              {navItems.map((item) => (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={(e) => handleRouteClick(e, item.to)}
                  className="hover:text-[var(--text-primary)]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
