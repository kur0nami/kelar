import { ArrowLeft, CheckCircle, Table, Trash } from '@phosphor-icons/react';
import { SpreadsheetLab } from '../components/SpreadsheetLab';
import { CURRICULUM_MODULES } from '../data/curriculum';

interface ExamPageProps {
  completedModuleIds: string[];
  totalModules: number;
  onModulePassed: (moduleId: string) => void;
  onResetProgress: () => void;
  onNavigate: (to: string) => void;
}

export function ExamPage({
  completedModuleIds,
  totalModules,
  onModulePassed,
  onResetProgress,
  onNavigate,
}: ExamPageProps) {
  const examModule =
    CURRICULUM_MODULES.find((m) => m.id === 'mod-exam') ??
    CURRICULUM_MODULES[CURRICULUM_MODULES.length - 1];
  const isExamPassed = completedModuleIds.includes(examModule.id);
  const completedCount = completedModuleIds.length;

  return (
    <section aria-labelledby="exam-page-heading" className="py-10 sm:py-14">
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
              onClick={() => onNavigate('/latihan')}
              className="pressable min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
            >
              <Table size={14} weight="bold" aria-hidden="true" />
              <span>Kembali ke Studio Latihan</span>
            </button>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetProgress}
                className="pressable min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-secondary)] hover:text-[var(--danger)]"
              >
                <Trash size={14} aria-hidden="true" />
                <span className="tabular-nums">Reset Progress ({completedCount}/{totalModules})</span>
              </button>
            )}
          </div>
        </div>

        {/* Brief Exam Overview */}
        <div className="rounded-xl border hairline bg-[var(--tone-2)]/70 p-5 sm:p-6 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
                Evaluasi Akhir · 1.000 Order FMCG
              </span>
              {isExamPassed && (
                <span className="inline-flex items-center gap-1 font-mono-excel text-xs font-semibold px-2 py-0.5 rounded bg-[var(--bg-cell-target)] text-[var(--brand-primary)]">
                  <CheckCircle size={13} weight="fill" aria-hidden="true" />
                  <span>Lulus Tes</span>
                </span>
              )}
            </div>
            <h1
              id="exam-page-heading"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Simulasi Tes Masuk Perusahaan (1.000 Order)
            </h1>
            <p className="text-sm text-[var(--text-secondary)] max-w-[65ch]">
              Selesaikan dua tahap tanpa mengetik angka manual: tarik Region untuk 1.000 order di kolom C, lalu hitung 3 ringkasan eksekutif di I12:I14.
            </p>
          </div>
          <div className="font-mono-excel text-xs text-[var(--text-muted)] shrink-0">
            Target: C2:C1001 &amp; I12:I14
          </div>
        </div>

        <SpreadsheetLab
          module={examModule}
          isCompleted={isExamPassed}
          onModulePassed={onModulePassed}
        />
      </div>
    </section>
  );
}
