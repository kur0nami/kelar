import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, MagnifyingGlass } from '@phosphor-icons/react';
import { PivotLab } from '../components/PivotLab';
import { SpreadsheetLab } from '../components/SpreadsheetLab';
import { CURRICULUM_MODULES } from '../data/curriculum';

interface PracticePageProps {
  initialModuleSlug?: string | null;
  completedModuleIds: string[];
  onModulePassed: (moduleId: string) => void;
  onNavigate: (to: string) => void;
}

const PRACTICE_MODULES = CURRICULUM_MODULES.filter((m) => m.id !== 'mod-exam');

const CATEGORY_GROUP_LABEL: Record<string, string> = {
  'Rumus Dasar': 'Rumus Dasar',
  'Teks & Cleaning': 'Teks & Cleaning',
  'Logika & Rekap': 'Logika & Lookup',
  Lookup: 'Logika & Lookup',
  'Pivot Table': 'Analisis Pivot',
};

export function PracticePage({
  initialModuleSlug,
  completedModuleIds,
  onModulePassed,
  onNavigate,
}: PracticePageProps) {
  const [activeModuleId, setActiveModuleId] = useState<string>(() => {
    const found = PRACTICE_MODULES.find((m) => m.slug === initialModuleSlug);
    return found ? found.id : PRACTICE_MODULES[0].id;
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialModuleSlug) {
      const found = PRACTICE_MODULES.find((m) => m.slug === initialModuleSlug);
      if (found) {
        setActiveModuleId(found.id);
        setSearchQuery('');
      }
    }
  }, [initialModuleSlug]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeModule =
    PRACTICE_MODULES.find((m) => m.id === activeModuleId) ?? PRACTICE_MODULES[0];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredModules = useMemo(
    () =>
      PRACTICE_MODULES.filter((mod) => {
        if (!normalizedQuery) return true;
        return (
          mod.title.toLowerCase().includes(normalizedQuery) ||
          mod.subtitle.toLowerCase().includes(normalizedQuery) ||
          mod.formulasCovered.some((f) => f.toLowerCase().includes(normalizedQuery))
        );
      }),
    [normalizedQuery],
  );

  const groupedModules = useMemo(() => {
    const groups: { label: string; items: typeof PRACTICE_MODULES }[] = [];
    for (const mod of filteredModules) {
      const label = CATEGORY_GROUP_LABEL[mod.category] ?? mod.category;
      const existing = groups.find((g) => g.label === label);
      if (existing) existing.items.push(mod);
      else groups.push({ label, items: [mod] });
    }
    return groups;
  }, [filteredModules]);

  return (
    <section
      aria-label="Studio Latihan Excel"
      className="lg:grid lg:grid-cols-[236px_minmax(0,1fr)] lg:h-[calc(100dvh-48px)] lg:overflow-hidden bg-[var(--bg-surface)]"
    >
      {/* Mobile Compact Module Switcher (<lg) */}
      <div className="lg:hidden px-3 py-2 bg-[var(--tone-2)] border-b hairline flex items-center gap-2">
        <label htmlFor="mobile-practice-select" className="sr-only">
          Pilih modul latihan
        </label>
        <select
          id="mobile-practice-select"
          aria-label="Pilih modul latihan"
          value={activeModule.id}
          onChange={(e) => setActiveModuleId(e.target.value)}
          className="flex-1 min-w-0 min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-md border hairline bg-[var(--bg-surface)] text-[var(--text-primary)]"
        >
          {PRACTICE_MODULES.map((mod) => (
            <option key={mod.id} value={mod.id}>
              {String(mod.order).padStart(2, '0')}. {mod.title} ({mod.rowCount})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onNavigate('/tes')}
          className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md border hairline bg-[var(--bg-surface)] text-[var(--brand-primary)] shrink-0"
        >
          <span>Modul 10</span>
          <ArrowRight size={12} weight="bold" aria-hidden="true" />
        </button>
      </div>

      {/* Desktop Left 236px Module Navigator */}
      <aside
        aria-label="Daftar modul studio"
        className="hidden lg:flex lg:flex-col bg-[var(--tone-2)] border-r hairline h-full overflow-hidden"
      >
        <div className="p-2.5 border-b hairline">
          <div className="relative">
            <label htmlFor="module-search" className="sr-only">
              Cari modul atau rumus latihan
            </label>
            <MagnifyingGlass
              size={13}
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              ref={searchInputRef}
              id="module-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari modul atau rumus..."
              className="w-full h-[30px] pl-7 pr-7 text-xs rounded-[5px] border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono-excel text-[10px] px-1 rounded border hairline bg-[var(--bg-canvas)] text-[var(--text-muted)]"
            >
              /
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-2">
          {filteredModules.length === 0 ? (
            <div className="p-3 space-y-2.5 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                Tidak ada modul yang cocok.
              </p>
              <p className="text-[var(--text-secondary)]">
                Coba kata kunci SUM, XLOOKUP, atau Pivot.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="w-full min-h-[34px] px-2.5 py-1.5 text-xs font-semibold rounded border hairline bg-[var(--bg-surface)] text-[var(--brand-primary)] hover:bg-[var(--bg-cell-target)]"
              >
                Reset Filter Modul
              </button>
            </div>
          ) : (
            groupedModules.map((grp) => (
              <div key={grp.label} className="mb-2.5 last:mb-0">
                <p className="text-[10.5px] font-semibold text-[var(--text-muted)] px-2 pt-1.5 pb-1">
                  {grp.label}
                </p>
                <ul className="space-y-0.5">
                  {grp.items.map((mod) => {
                    const isActive = mod.id === activeModule.id;
                    const isDone = completedModuleIds.includes(mod.id);
                    const idxLabel = String(mod.order).padStart(2, '0');
                    return (
                      <li key={mod.id}>
                        <button
                          type="button"
                          onClick={() => setActiveModuleId(mod.id)}
                          aria-current={isActive ? 'step' : undefined}
                          className={`w-full px-2 py-1.5 rounded-[5px] text-left text-[12.25px] flex items-center justify-between gap-1.5 transition-colors ${
                            isActive
                              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold ring-1 ring-inset ring-[var(--border-line)] shadow-xs'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--tone-1)]/60'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`font-mono-excel tabular-nums text-[10.5px] shrink-0 ${
                                isActive ? 'text-[var(--brand-primary)] font-semibold' : 'text-[var(--text-muted)]'
                              }`}
                            >
                              {idxLabel}
                            </span>
                            <span className="truncate">{mod.title}</span>
                          </span>
                          <span className="flex items-center gap-1 font-mono-excel tabular-nums text-[10.5px] text-[var(--text-muted)] shrink-0">
                            <span>{mod.rowCount.toLocaleString('id-ID')}</span>
                            {isDone && (
                              <span
                                className="w-[13px] h-[13px] rounded-full bg-[var(--brand-primary)] text-[var(--on-brand-primary)] inline-flex items-center justify-center"
                                aria-label="Lulus"
                              >
                                <Check size={8} weight="bold" aria-hidden="true" />
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="px-3 py-2.5 border-t hairline text-[11.5px] text-[var(--text-secondary)] flex items-center justify-between gap-2">
          <span>Evaluasi Akhir (1.000)</span>
          <button
            type="button"
            onClick={() => onNavigate('/tes')}
            className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline"
          >
            <span>Modul 10</span>
            <ArrowRight size={11} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Main Studio Canvas + Right Inspector */}
      <div className="min-w-0 lg:h-full lg:overflow-hidden">
        {activeModule.labKind === 'pivot' ? (
          <PivotLab
            module={activeModule}
            isCompleted={completedModuleIds.includes(activeModule.id)}
            onModulePassed={onModulePassed}
            onOpenGuide={() => onNavigate(`/belajar?topik=${activeModule.slug}`)}
          />
        ) : (
          <SpreadsheetLab
            module={activeModule}
            isCompleted={completedModuleIds.includes(activeModule.id)}
            onModulePassed={onModulePassed}
            onOpenGuide={() => onNavigate(`/belajar?topik=${activeModule.slug}`)}
          />
        )}
      </div>
    </section>
  );
}
