import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from '@phosphor-icons/react';
import { CurriculumIndex } from '../components/CurriculumIndex';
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
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (initialModuleSlug) {
      const found = PRACTICE_MODULES.find((m) => m.slug === initialModuleSlug);
      if (found) {
        setActiveModuleId(found.id);
        setCategoryFilter('Semua');
        setSearchQuery('');
      }
    }
  }, [initialModuleSlug]);

  const activeModule =
    PRACTICE_MODULES.find((m) => m.id === activeModuleId) ?? PRACTICE_MODULES[0];

  return (
    <section aria-labelledby="practice-heading" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-8 border-b hairline">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="min-h-[44px] inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-md hover:bg-[var(--tone-2)] transition-colors"
          >
            <ArrowLeft size={15} weight="bold" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate(`/belajar?topik=${activeModule.slug}`)}
              className="pressable min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
            >
              <BookOpen size={14} weight="bold" aria-hidden="true" />
              <span>Baca Materi Topik Ini</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/tes')}
              className="pressable min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border hairline rounded-md bg-[var(--tone-2)] text-[var(--text-primary)] hover:bg-[var(--tone-3)]"
            >
              <span>Lanjut Simulasi Tes</span>
              <ArrowRight size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)] mb-1.5">
              Studio Praktik · 850-1.000 Baris
            </p>
            <h1
              id="practice-heading"
              className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]"
            >
              Studio Latihan
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)] max-w-md">
            Ketik rumus di baris ke-2, kunci tabel master dengan <code className="font-mono-excel">$</code>, lalu tarik Fill Down ke seluruh ratusan baris sekaligus.
          </p>
        </div>

        <CurriculumIndex
          modules={PRACTICE_MODULES}
          activeModuleId={activeModule.id}
          completedIds={completedModuleIds}
          categoryFilter={categoryFilter}
          searchQuery={searchQuery}
          onCategoryChange={setCategoryFilter}
          onSearchChange={setSearchQuery}
          onSelectModule={setActiveModuleId}
          onResetFilters={() => {
            setCategoryFilter('Semua');
            setSearchQuery('');
          }}
        />

        {activeModule.labKind === 'pivot' ? (
          <PivotLab
            module={activeModule}
            isCompleted={completedModuleIds.includes(activeModule.id)}
            onModulePassed={onModulePassed}
          />
        ) : (
          <SpreadsheetLab
            module={activeModule}
            isCompleted={completedModuleIds.includes(activeModule.id)}
            onModulePassed={onModulePassed}
          />
        )}
      </div>
    </section>
  );
}
