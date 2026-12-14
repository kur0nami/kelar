import { useMemo } from 'react';
import { CheckCircle, MagnifyingGlass } from '@phosphor-icons/react';
import { LessonModule } from '../types/excel';

interface CurriculumIndexProps {
  modules: LessonModule[];
  activeModuleId: string;
  completedIds: string[];
  categoryFilter: string;
  searchQuery: string;
  onCategoryChange: (cat: string) => void;
  onSearchChange: (q: string) => void;
  onSelectModule: (id: string) => void;
  onResetFilters: () => void;
}

export function CurriculumIndex({
  modules,
  activeModuleId,
  completedIds,
  categoryFilter,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onSelectModule,
  onResetFilters,
}: CurriculumIndexProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(modules.map((m) => m.category)));
    return ['Semua', ...unique];
  }, [modules]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = modules.filter((mod) => {
    const matchCategory = categoryFilter === 'Semua' || mod.category === categoryFilter;
    const matchQuery =
      normalizedQuery.length === 0 ||
      mod.title.toLowerCase().includes(normalizedQuery) ||
      mod.subtitle.toLowerCase().includes(normalizedQuery) ||
      mod.formulasCovered.some((f) => f.toLowerCase().includes(normalizedQuery));
    return matchCategory && matchQuery;
  });

  return (
    <div aria-label="Navigasi Chapter Kurikulum" className="mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b hairline">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter kategori modul">
          {categories.map((cat) => {
            const selected = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={selected}
                onClick={() => onCategoryChange(cat)}
                className={`min-h-[44px] px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors ${
                  selected
                    ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'bg-[var(--tone-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--tone-3)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <label htmlFor="module-search" className="sr-only">
            Cari rumus atau modul latihan
          </label>
          <MagnifyingGlass
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            id="module-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari rumus (SUM, AVERAGE, XLOOKUP, PIVOT...)"
            className="w-full min-h-[44px] pl-9 pr-3 py-2 text-base sm:text-sm rounded-lg border hairline bg-[var(--tone-1)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b hairline">
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Tidak ada modul yang cocok dengan &ldquo;{searchQuery || categoryFilter}&rdquo;.
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Coba kata kunci lain seperti VLOOKUP, HLOOKUP, XLOOKUP, atau kembalikan semua chapter.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-tactile min-h-[44px] px-4 py-2 text-xs font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)] self-start sm:self-auto"
          >
            Reset Filter Modul
          </button>
        </div>
      ) : (
        <ul
          aria-label="Pilihan modul latihan"
          className="flex items-stretch overflow-x-auto thin-scroll border-b hairline gap-1.5 sm:gap-2 pt-3"
        >
          {filtered.map((mod) => {
            const isActive = mod.id === activeModuleId;
            const isDone = completedIds.includes(mod.id);
            return (
              <li key={mod.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectModule(mod.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`min-h-[58px] px-4 py-2.5 text-left border-b-2 transition-colors flex items-center gap-3 whitespace-nowrap rounded-t-md ${
                    isActive
                      ? 'border-[var(--brand-primary)] bg-[var(--tone-1)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--tone-2)]/60'
                  }`}
                >
                  <span
                    className={`font-mono-excel text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-[var(--brand-primary)] text-[var(--on-brand-primary)]'
                        : 'bg-[var(--tone-2)] text-[var(--text-muted)]'
                    }`}
                  >
                    {String(mod.order).padStart(2, '0')}
                  </span>
                  <div>
                    <span className={`text-sm block leading-tight ${isActive ? 'font-semibold' : 'font-medium'}`}>
                      {mod.title}
                    </span>
                    <span className="font-mono-excel text-[11px] text-[var(--text-muted)] block mt-0.5">
                      {mod.rowCount.toLocaleString('id-ID')} baris
                    </span>
                  </div>
                  {isDone && (
                    <CheckCircle
                      size={16}
                      weight="fill"
                      className="text-[var(--brand-primary)] shrink-0"
                      aria-label="Lulus"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
