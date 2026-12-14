import { ArrowLeft, CheckCircle, Trash } from '@phosphor-icons/react';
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
    <section
      aria-label="Evaluasi Akhir Simulasi Tes Magang"
      className="lg:h-[calc(100dvh-48px)] flex flex-col lg:overflow-hidden bg-[var(--bg-surface)]"
    >
      {/* Slim 40px Exam Context Bar */}
      <div className="min-h-[40px] px-4 py-1.5 border-b hairline bg-[var(--tone-2)] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono-excel text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
            Evaluasi Akhir Magang
          </span>
          <span className="text-[var(--text-secondary)]">
            1.000 Order Distribusi FMCG · Target C2:C1001 &amp; I12:I14
          </span>
          {isExamPassed && (
            <span className="inline-flex items-center gap-1 font-mono-excel text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--bg-cell-target)] text-[var(--brand-primary)]">
              <CheckCircle size={12} weight="fill" aria-hidden="true" />
              <span>Lulus Tes</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('/latihan')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--tone-1)] transition-colors"
          >
            <ArrowLeft size={13} weight="bold" aria-hidden="true" />
            <span>Studio Latihan</span>
          </button>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border hairline bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--danger)] transition-colors"
            >
              <Trash size={12} aria-hidden="true" />
              <span>Reset Progress ({completedCount}/{totalModules})</span>
            </button>
          )}
        </div>
      </div>

      {/* Full-Height Workbench */}
      <div className="flex-1 min-h-0">
        <SpreadsheetLab
          module={examModule}
          isCompleted={isExamPassed}
          onModulePassed={onModulePassed}
          isExamMode
        />
      </div>
    </section>
  );
}
