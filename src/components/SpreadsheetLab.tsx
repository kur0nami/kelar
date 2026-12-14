import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowDown,
  ArrowUpRight,
  Check,
  CheckCircle,
  DownloadSimple,
  Lightbulb,
  WarningCircle,
} from '@phosphor-icons/react';
import { LessonModule } from '../types/excel';
import {
  colIndexToLetter,
  coordToAddress,
  isCellEditableInModule,
  SheetEngineSession,
  TaskEvaluationSummary,
} from '../utils/excelEngine';

interface SpreadsheetLabProps {
  module: LessonModule;
  isCompleted: boolean;
  onModulePassed: (moduleId: string) => void;
  onOpenGuide?: () => void;
  isExamMode?: boolean;
}

const ROW_HEIGHT = 34;
const OVERSCAN = 5;

export function SpreadsheetLab({
  module,
  isCompleted,
  onModulePassed,
  onOpenGuide,
  isExamMode = false,
}: SpreadsheetLabProps) {
  const sessionRef = useRef<SheetEngineSession | null>(null);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [renderVersion, setRenderVersion] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(540);

  const getInitialActiveCoord = (mod: LessonModule) => {
    const firstRange = mod.editableRanges[0];
    if (firstRange) return { row: firstRange.startRow, col: firstRange.col };
    const firstCell = mod.tasks[0]?.cellChecks?.[0];
    if (firstCell) return { row: firstCell.row, col: firstCell.col };
    return { row: 1, col: 0 };
  };

  const [activeCoord, setActiveCoord] = useState<{ row: number; col: number }>(() =>
    getInitialActiveCoord(module),
  );
  const [editingCoord, setEditingCoord] = useState<{ row: number; col: number } | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [hintLevel, setHintLevel] = useState<Record<string, number>>({});
  const [evalReport, setEvalReport] = useState<{
    allPassed: boolean;
    summaries: TaskEvaluationSummary[];
  } | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inlineInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      if (el.clientHeight > 120) setViewportHeight(el.clientHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    try {
      sessionRef.current?.destroy();
      const nextSession = new SheetEngineSession(
        module.initialData,
        module.columnFormats,
        module.cellFormats,
      );
      sessionRef.current = nextSession;
      setEngineError(null);
      const startCoord = getInitialActiveCoord(module);
      setActiveCoord(startCoord);
      setEditingCoord(null);
      setEvalReport(null);
      setHintLevel({});
      setScrollTop(0);
      if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
      setDraftValue(nextSession.getRawInput(startCoord.row, startCoord.col));
      setStatusNotice(
        `Sheet: ${module.sheetName} · Dimuat dalam ${nextSession.initTimeMs}ms (${module.rowCount.toLocaleString('id-ID')} baris).`,
      );
      setRenderVersion((v) => v + 1);
    } catch (err) {
      setEngineError(err instanceof Error ? err.message : 'Gagal memuat engine spreadsheet.');
    }

    return () => {
      sessionRef.current?.destroy();
      sessionRef.current = null;
    };
  }, [module]);

  const session = sessionRef.current;
  const totalDataRows = Math.max(0, module.initialData.length - 1);
  const numCols = module.initialData[0]?.length ?? 0;

  const activeAddress = coordToAddress(activeCoord.row, activeCoord.col);
  const activeEditable = isCellEditableInModule(module, activeCoord.row, activeCoord.col);
  const activeRawStr = useMemo(
    () => (session ? session.getRawInput(activeCoord.row, activeCoord.col) : ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session, activeCoord.row, activeCoord.col, renderVersion],
  );

  const activeEditableRange = useMemo(
    () =>
      module.editableRanges.find(
        (r) =>
          r.col === activeCoord.col &&
          activeCoord.row >= r.startRow &&
          activeCoord.row < r.endRow,
      ) ?? null,
    [module.editableRanges, activeCoord.col, activeCoord.row],
  );

  useEffect(() => {
    if (!editingCoord) {
      setDraftValue(activeRawStr);
    }
  }, [activeRawStr, editingCoord]);

  useEffect(() => {
    if (editingCoord && inlineInputRef.current) {
      inlineInputRef.current.focus();
    }
  }, [editingCoord]);

  const startDataIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const visibleCount = Math.ceil(viewportHeight / ROW_HEIGHT) + OVERSCAN * 2;
  const endDataIdx = Math.min(totalDataRows, startDataIdx + visibleCount);

  const visibleRowNumbers: number[] = [];
  for (let i = startDataIdx; i < endDataIdx; i++) {
    visibleRowNumbers.push(i + 1);
  }
  const topSpacerHeight = startDataIdx * ROW_HEIGHT;
  const bottomSpacerHeight = Math.max(0, (totalDataRows - endDataIdx) * ROW_HEIGHT);

  const firstVisibleSheetRow = Math.min(
    module.initialData.length,
    Math.floor(scrollTop / ROW_HEIGHT) + 2,
  );
  const lastVisibleSheetRow = Math.min(
    module.initialData.length,
    firstVisibleSheetRow + Math.max(1, Math.floor(viewportHeight / ROW_HEIGHT) - 2),
  );

  const jumpToSheetRow = (sheetRowOneBased: number, targetCol?: number) => {
    const row0 = Math.max(1, Math.min(module.initialData.length - 1, sheetRowOneBased - 1));
    const col = targetCol ?? activeCoord.col;
    setActiveCoord({ row: row0, col });
    if (scrollContainerRef.current) {
      const targetTop = Math.max(0, (row0 - 2) * ROW_HEIGHT);
      scrollContainerRef.current.scrollTop = targetTop;
      setScrollTop(targetTop);
    }
  };

  const commitCellValue = (row: number, col: number, value: string) => {
    if (!session) return;
    const addr = coordToAddress(row, col);
    if (!isCellEditableInModule(module, row, col)) {
      setStatusNotice(`Cell ${addr} adalah data referensi (terkunci). Edit cell target hijau.`);
      return;
    }
    session.setCell(row, col, value);
    setRenderVersion((v) => v + 1);
    setStatusNotice(null);
  };

  const handleFillDownActiveColumn = () => {
    if (!session || !activeEditableRange) return;
    const formulaToCopy = draftValue.trim() || session.getRawInput(activeCoord.row, activeCoord.col).trim();
    if (!formulaToCopy) {
      setStatusNotice(`Isi rumus di ${activeAddress} terlebih dahulu sebelum Fill Down.`);
      return;
    }
    session.setCell(activeCoord.row, activeCoord.col, formulaToCopy);
    const ms = session.fillDownColumn(
      activeCoord.row,
      activeCoord.col,
      activeEditableRange.endRow,
      formulaToCopy,
    );
    const countFilled = activeEditableRange.endRow - activeCoord.row + 1;
    setEditingCoord(null);
    setRenderVersion((v) => v + 1);
    setStatusNotice(
      `Fill Down selesai: ${countFilled.toLocaleString('id-ID')} baris (${activeAddress}:${coordToAddress(activeEditableRange.endRow, activeCoord.col)}) dalam ${ms}ms.`,
    );
  };

  const handleSelectCell = (row: number, col: number) => {
    if (editingCoord) {
      commitCellValue(editingCoord.row, editingCoord.col, draftValue);
      setEditingCoord(null);
    }
    setActiveCoord({ row, col });
  };

  const handleStartInlineEdit = (row: number, col: number) => {
    const addr = coordToAddress(row, col);
    if (!isCellEditableInModule(module, row, col)) {
      setStatusNotice(`Cell ${addr} terkunci. Klik cell target hijau untuk menulis rumus.`);
      return;
    }
    setActiveCoord({ row, col });
    setEditingCoord({ row, col });
    setDraftValue(session ? session.getRawInput(row, col) : '');
  };

  const handleGridKeyDown = (e: React.KeyboardEvent, row: number, col: number) => {
    if (editingCoord) return;

    const maxRow = module.initialData.length - 1;
    const maxCol = Math.max(0, numCols - 1);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextR = Math.min(maxRow, row + 1);
      handleSelectCell(nextR, col);
      if (scrollContainerRef.current) {
        const rowTop = (nextR - 1) * ROW_HEIGHT;
        if (rowTop + ROW_HEIGHT > scrollContainerRef.current.scrollTop + viewportHeight - 40) {
          scrollContainerRef.current.scrollTop += ROW_HEIGHT;
        }
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextR = Math.max(1, row - 1);
      handleSelectCell(nextR, col);
      if (scrollContainerRef.current && (nextR - 1) * ROW_HEIGHT < scrollContainerRef.current.scrollTop) {
        scrollContainerRef.current.scrollTop = Math.max(0, (nextR - 1) * ROW_HEIGHT);
      }
    } else if (e.key === 'ArrowRight' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      handleSelectCell(row, Math.min(maxCol, col + 1));
    } else if (e.key === 'ArrowLeft' || (e.key === 'Tab' && e.shiftKey)) {
      e.preventDefault();
      handleSelectCell(row, Math.max(0, col - 1));
    } else if (e.key === 'Enter' || e.key === 'F2') {
      e.preventDefault();
      handleStartInlineEdit(row, col);
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      if (isCellEditableInModule(module, row, col)) {
        e.preventDefault();
        commitCellValue(row, col, '');
        setDraftValue('');
      }
    }
  };

  const handleCheckAllRows = () => {
    if (!session || engineError) return;
    const outcome = session.evaluateTasks(module.tasks);
    setEvalReport(outcome);
    if (outcome.allPassed) {
      onModulePassed(module.id);
    }
  };

  const handleFillSampleSolution = () => {
    if (!session) return;
    let totalMs = 0;
    for (const task of module.tasks) {
      if (task.rangeCheck) {
        totalMs += session.fillDownColumn(
          task.rangeCheck.startRow,
          task.rangeCheck.col,
          task.rangeCheck.endRow,
          task.rangeCheck.hintFormulaRow2,
        );
      }
      if (task.cellChecks) {
        for (const c of task.cellChecks) {
          session.setCell(c.row, c.col, c.hintFormula);
        }
      }
    }
    setEditingCoord(null);
    setRenderVersion((v) => v + 1);
    setStatusNotice(
      `Kunci contoh diterapkan ke ${module.rowCount.toLocaleString('id-ID')} baris (${Math.round(totalMs)}ms). Klik "Cek Semua Baris" untuk verifikasi.`,
    );
  };

  const handleResetSheet = () => {
    try {
      sessionRef.current?.destroy();
      const fresh = new SheetEngineSession(
        module.initialData,
        module.columnFormats,
        module.cellFormats,
      );
      sessionRef.current = fresh;
      const startCoord = getInitialActiveCoord(module);
      setActiveCoord(startCoord);
      setEditingCoord(null);
      setEvalReport(null);
      setDraftValue(fresh.getRawInput(startCoord.row, startCoord.col));
      setStatusNotice('Lembar kerja direset ke data mentah awal.');
      setRenderVersion((v) => v + 1);
    } catch (err) {
      setEngineError(err instanceof Error ? err.message : 'Gagal reset lembar kerja.');
    }
  };

  const handleDownloadXlsx = () => {
    if (!session) return;
    session.exportToXlsx(module.sheetName, `Offsheet_${module.sheetName}.xlsx`);
    setStatusNotice(`File Offsheet_${module.sheetName}.xlsx (${module.rowCount} baris) diekspor.`);
  };

  const currentHintPlaceholder = useMemo(() => {
    for (const task of module.tasks) {
      if (task.rangeCheck && task.rangeCheck.col === activeCoord.col) {
        return task.rangeCheck.hintFormulaRow2;
      }
      const matchCell = task.cellChecks?.find((c) => c.address === activeAddress);
      if (matchCell) return matchCell.hintFormula;
    }
    return '=VLOOKUP(...)';
  }, [module.tasks, activeCoord.col, activeAddress]);

  const orderLabel = String(module.order).padStart(2, '0');
  const taskSummaries = useMemo(
    () => (session ? session.evaluateTasks(module.tasks).summaries : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session, module.tasks, renderVersion],
  );
  const completedTaskCount = taskSummaries.filter((s) => s.allPassed).length;

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_288px] lg:h-full bg-[var(--bg-surface)]">
      {/* Center Sheet Canvas */}
      <div className="flex flex-col min-w-0 lg:h-full">
        {/* Compact 44px Toolbar */}
        <div className="min-h-[44px] px-3.5 py-1.5 border-b hairline bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="text-[13.5px] font-semibold text-[var(--text-primary)] truncate">
              {orderLabel}. {module.title}
            </h1>
            <span className="hidden sm:inline-block font-mono-excel text-[11px] px-1.5 py-0.5 rounded border hairline bg-[var(--bg-surface)] text-[var(--text-muted)] shrink-0">
              {module.sheetName}.xlsx
            </span>
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--brand-primary)] hover:underline shrink-0"
              >
                <span>Baca Materi</span>
                <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
            <div
              className="hidden md:inline-flex items-center border hairline rounded-[5px] bg-[var(--tone-3)]/70 p-0.5 font-mono-excel text-[11px]"
              role="group"
              aria-label="Lompat cepat baris"
            >
              {[
                { label: 'Baris 2', row: 2 },
                { label: '500', row: 500 },
                { label: String(module.initialData.length), row: module.initialData.length },
              ].map((jmp) => (
                <button
                  key={jmp.row}
                  type="button"
                  onClick={() => jumpToSheetRow(jmp.row)}
                  className="px-2 py-0.5 rounded-[3px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
                >
                  {jmp.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetSheet}
              className="active:scale-[0.98] transition-transform h-[30px] inline-flex items-center gap-1 px-2.5 text-xs font-medium rounded-[5px] border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
            >
              <ArrowCounterClockwise size={13} weight="bold" aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadXlsx}
              className="active:scale-[0.98] transition-transform h-[30px] inline-flex items-center gap-1 px-2.5 text-xs font-medium rounded-[5px] border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
            >
              <DownloadSimple size={13} weight="bold" aria-hidden="true" />
              <span>Export .xlsx</span>
            </button>

            <button
              type="button"
              onClick={handleCheckAllRows}
              className="active:scale-[0.98] transition-transform h-[30px] inline-flex items-center gap-1 px-3 text-xs font-semibold rounded-[5px] bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
            >
              <Check size={13} weight="bold" aria-hidden="true" />
              <span>Cek Semua Baris</span>
            </button>
          </div>
        </div>

        {/* Formula Bar */}
        <div className="min-h-[38px] px-3.5 py-1.5 border-b hairline bg-[var(--bg-surface)] flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="min-w-[54px] h-[26px] px-2 flex items-center justify-center font-mono-excel text-[11.5px] font-semibold border hairline rounded-[4px] bg-[var(--tone-2)] text-[var(--text-primary)]"
              aria-label={`Cell aktif ${activeAddress}`}
            >
              {activeAddress}
            </div>
            <span className="font-mono-excel italic text-xs font-semibold text-[var(--accent-amber)] select-none">
              fx
            </span>
          </div>

          <label htmlFor="excel-formula-input" className="sr-only">
            Formula bar untuk cell {activeAddress}
          </label>
          <input
            id="excel-formula-input"
            type="text"
            value={draftValue}
            disabled={!activeEditable}
            onChange={(e) => setDraftValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitCellValue(activeCoord.row, activeCoord.col, draftValue);
                setEditingCoord(null);
              } else if (e.key === 'Escape') {
                setDraftValue(activeRawStr);
                setEditingCoord(null);
              }
            }}
            onBlur={() => {
              if (activeEditable && draftValue !== activeRawStr) {
                commitCellValue(activeCoord.row, activeCoord.col, draftValue);
              }
            }}
            placeholder={
              activeEditable
                ? `Ketik rumus (misal ${currentHintPlaceholder}) lalu Enter`
                : 'Cell referensi terkunci (klik cell target hijau)'
            }
            className="flex-1 min-w-[180px] h-[28px] px-2.5 font-mono-excel text-xs border hairline rounded-[4px] bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-70 focus:border-[var(--brand-primary)] focus:outline-none"
          />

          <div className="flex items-center gap-1.5 shrink-0">
            {activeEditableRange && (
              <button
                type="button"
                onClick={handleFillDownActiveColumn}
                className="h-[28px] inline-flex items-center gap-1 px-2.5 text-[11px] font-mono-excel font-semibold rounded-[4px] border border-[var(--brand-primary)]/40 bg-[var(--bg-cell-target)] text-[var(--brand-primary)] hover:bg-[var(--bg-cell-active)] transition-colors whitespace-nowrap"
              >
                <ArrowDown size={12} weight="bold" aria-hidden="true" />
                <span>
                  Fill Down ({activeAddress}:{coordToAddress(activeEditableRange.endRow, activeEditableRange.col)})
                </span>
              </button>
            )}

            {!isExamMode && (
              <button
                type="button"
                onClick={handleFillSampleSolution}
                className="h-[28px] px-2.5 text-[11.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--tone-2)] rounded-[4px] transition-colors whitespace-nowrap"
              >
                Isi Kunci Contoh
              </button>
            )}
          </div>
        </div>

        {/* Inline Verification Result Strip */}
        {evalReport && (
          <div
            role="status"
            aria-live="polite"
            className={`px-3.5 py-2 border-b hairline text-xs flex items-start gap-2.5 shrink-0 ${
              evalReport.allPassed
                ? 'bg-[var(--bg-cell-target)] text-[var(--brand-primary)]'
                : 'bg-[var(--danger-soft)] text-[var(--danger)]'
            }`}
          >
            {evalReport.allPassed ? (
              <CheckCircle size={16} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <WarningCircle size={16} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="flex-1">
              <p className="font-semibold text-[var(--text-primary)]">
                {evalReport.allPassed
                  ? `Mantap! Seluruh ${module.rowCount.toLocaleString('id-ID')} baris & metrik pada Modul ${orderLabel} lulus verifikasi rumus.`
                  : 'Masih ada baris atau sel yang belum tepat:'}
              </p>
              {!evalReport.allPassed && (
                <ul className="mt-1 space-y-0.5 font-mono-excel text-[11px]">
                  {evalReport.summaries
                    .filter((s) => !s.allPassed && s.firstFailureReason)
                    .map((s) => (
                      <li key={s.taskId}>
                        - [{s.passedCount.toLocaleString('id-ID')}/{s.totalCount.toLocaleString('id-ID')}] {s.firstFailureReason}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Engine Error State or Virtualized Grid */}
        {engineError || !session ? (
          <div className="p-6 bg-[var(--danger-soft)] text-[var(--danger)] text-sm flex items-start gap-3">
            <WarningCircle size={20} weight="bold" className="shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Engine spreadsheet mengalami kendala.</p>
              <p className="text-xs mt-1">{engineError || 'Memuat data...'}</p>
              <button
                type="button"
                onClick={handleResetSheet}
                className="mt-3 min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded border hairline bg-[var(--bg-surface)] text-[var(--text-primary)]"
              >
                Muat Ulang Lembar Kerja
              </button>
            </div>
          </div>
        ) : (
          <div
            ref={scrollContainerRef}
            onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
            className="flex-1 h-[440px] lg:h-auto overflow-auto thin-scroll relative bg-[var(--bg-surface)]"
          >
            <table
              role="grid"
              aria-rowcount={module.initialData.length}
              aria-label={`Lembar kerja ${module.sheetName} (${module.rowCount} baris)`}
              className="w-full border-collapse text-[12.25px]"
            >
              <thead className="sticky top-0 z-20">
                <tr className="bg-[var(--tone-2)] border-b hairline h-[26px]">
                  <th
                    scope="col"
                    className="w-10 min-w-[40px] px-1 text-center font-mono-excel text-[11px] font-semibold text-[var(--text-muted)] border-r hairline"
                  >
                    #
                  </th>
                  {Array.from({ length: numCols }).map((_, cIdx) => {
                    const colLetter = colIndexToLetter(cIdx);
                    const width = module.columnWidths?.[cIdx] ?? 120;
                    const isNarrowSep = width <= 32;
                    return (
                      <th
                        key={colLetter}
                        scope="col"
                        style={{ minWidth: `${width}px`, width: isNarrowSep ? `${width}px` : undefined }}
                        className={`text-center font-mono-excel text-[11px] font-semibold border-r hairline last:border-r-0 ${
                          isNarrowSep ? 'px-0' : 'px-2.5'
                        } ${
                          activeCoord.col === cIdx
                            ? 'bg-[var(--bg-cell-target)] text-[var(--brand-primary)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {colLetter}
                      </th>
                    );
                  })}
                </tr>
                <tr className="bg-[var(--bg-subtle)] border-b hairline h-[32px]">
                  <th
                    scope="row"
                    className="px-1 text-center font-mono-excel text-[11px] font-semibold text-[var(--text-muted)] border-r hairline bg-[var(--tone-2)]"
                  >
                    1
                  </th>
                  {module.initialData[0].map((headerCell, cIdx) => (
                    <th
                      key={cIdx}
                      scope="col"
                      className="px-2.5 text-left text-xs font-semibold text-[var(--text-primary)] border-r hairline last:border-r-0 whitespace-nowrap"
                    >
                      {String(headerCell ?? '')}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {topSpacerHeight > 0 && (
                  <tr aria-hidden="true" style={{ height: `${topSpacerHeight}px` }}>
                    <td colSpan={numCols + 1} className="p-0 border-0" />
                  </tr>
                )}

                {visibleRowNumbers.map((rIdx) => (
                  <tr
                    key={rIdx}
                    aria-rowindex={rIdx + 1}
                    style={{ height: `${ROW_HEIGHT}px` }}
                    className="border-b hairline"
                  >
                    <th
                      scope="row"
                      className={`px-1 text-center font-mono-excel text-[11px] font-semibold border-r hairline bg-[var(--tone-2)] ${
                        activeCoord.row === rIdx
                          ? 'bg-[var(--bg-cell-target)] text-[var(--brand-primary)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {rIdx + 1}
                    </th>
                    {Array.from({ length: numCols }).map((__, cIdx) => {
                      const addr = coordToAddress(rIdx, cIdx);
                      const isTarget = isCellEditableInModule(module, rIdx, cIdx);
                      const isActive = activeCoord.row === rIdx && activeCoord.col === cIdx;
                      const isEditing = editingCoord?.row === rIdx && editingCoord?.col === cIdx;
                      const snap = session.getCell(rIdx, cIdx);
                      const styleHint = module.cellFormats?.[addr] ?? module.columnFormats?.[cIdx];

                      const alignClass =
                        styleHint?.align === 'right'
                          ? 'text-right'
                          : styleHint?.align === 'center'
                            ? 'text-center'
                            : 'text-left';

                      const showFillHandle = isActive && activeEditableRange !== null && !isEditing;

                      return (
                        <td
                          key={addr}
                          tabIndex={isActive ? 0 : -1}
                          onClick={() => handleSelectCell(rIdx, cIdx)}
                          onDoubleClick={() => handleStartInlineEdit(rIdx, cIdx)}
                          onKeyDown={(e) => handleGridKeyDown(e, rIdx, cIdx)}
                          aria-selected={isActive}
                          aria-readonly={!isTarget}
                          className={`relative p-0 border-r hairline last:border-r-0 select-none align-middle transition-colors ${
                            isTarget
                              ? isActive
                                ? 'bg-[var(--bg-cell-active)]'
                                : 'bg-[var(--bg-cell-target)]'
                              : 'bg-[var(--bg-surface)]'
                          } ${isActive ? 'ring-2 ring-inset ring-[var(--brand-primary)] z-10' : ''} ${
                            isTarget ? 'cursor-cell' : 'cursor-pointer'
                          }`}
                        >
                          {isEditing ? (
                            <input
                              ref={inlineInputRef}
                              type="text"
                              value={draftValue}
                              aria-label={`Edit rumus cell ${addr}`}
                              onChange={(e) => setDraftValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  commitCellValue(rIdx, cIdx, draftValue);
                                  setEditingCoord(null);
                                  const nextRow = Math.min(module.initialData.length - 1, rIdx + 1);
                                  setActiveCoord({ row: nextRow, col: cIdx });
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setDraftValue(activeRawStr);
                                  setEditingCoord(null);
                                }
                              }}
                              onBlur={() => {
                                commitCellValue(rIdx, cIdx, draftValue);
                                setEditingCoord(null);
                              }}
                              className="w-full h-[33px] px-2.5 font-mono-excel text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] outline-none"
                            />
                          ) : (
                            <div
                              className={`h-[33px] px-2.5 flex items-center justify-between gap-2 ${alignClass} ${
                                snap.isError
                                  ? 'text-[var(--danger)] font-mono-excel font-semibold'
                                  : styleHint?.format === 'currency' ||
                                      styleHint?.format === 'number' ||
                                      styleHint?.format === 'percent'
                                    ? 'tabular-nums font-mono-excel text-[11.75px]'
                                    : ''
                              } ${styleHint?.bold ? 'font-semibold' : ''}`}
                            >
                              <span className="w-full truncate">
                                {snap.displayValue || (isTarget ? 'Ketik =...' : '')}
                              </span>
                            </div>
                          )}

                          {showFillHandle && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFillDownActiveColumn();
                              }}
                              title="Klik untuk Fill Down rumus ke seluruh baris bawah"
                              aria-label={`Fill Down rumus dari ${addr} ke seluruh kolom`}
                              className="absolute right-0 bottom-0 w-2 h-2 bg-[var(--brand-primary)] border border-[var(--bg-surface)] z-20"
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {bottomSpacerHeight > 0 && (
                  <tr aria-hidden="true" style={{ height: `${bottomSpacerHeight}px` }}>
                    <td colSpan={numCols + 1} className="p-0 border-0" />
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 28px Sheet Status Bar */}
        <div className="min-h-[28px] px-3.5 py-1 border-t hairline bg-[var(--tone-2)] font-mono-excel text-[11px] text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span className="truncate max-w-xl">
            {statusNotice ||
              `Sheet: ${module.sheetName} · Baris ${firstVisibleSheetRow}-${lastVisibleSheetRow} dari ${module.initialData.length}`}
          </span>
          <span className="tabular-nums shrink-0">
            Baris {firstVisibleSheetRow}-{lastVisibleSheetRow} / {module.initialData.length} · ; atau , didukung
          </span>
        </div>
      </div>

      {/* Right 288px Task Inspector */}
      <aside
        aria-label="Checklist Tugas dan Sintaks"
        className="bg-[var(--bg-canvas)] border-t lg:border-t-0 lg:border-l hairline p-4 flex flex-col gap-4 lg:h-full lg:overflow-y-auto thin-scroll"
      >
        <div className="pb-3 border-b hairline">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-mono-excel text-[10.5px] font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
              Tugas Modul {orderLabel} · {completedTaskCount}/{module.tasks.length} Selesai
            </span>
            {isCompleted && (
              <span className="font-mono-excel text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-[var(--bg-cell-target)] text-[var(--brand-primary)]">
                Lulus
              </span>
            )}
          </div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
            Konteks Kasus Kantor
          </h2>
          <p className="text-[12.25px] text-[var(--text-secondary)] leading-relaxed">
            {module.corporateContext}
          </p>
        </div>

        <div className="divide-y hairline">
          {module.tasks.map((task, idx) => {
            const revealedCount = hintLevel[task.id] ?? 0;
            const summary = taskSummaries[idx];
            const passedCount = summary?.passedCount ?? 0;
            const totalCount =
              summary?.totalCount ??
              (task.rangeCheck
                ? task.rangeCheck.endRow - task.rangeCheck.startRow + 1
                : task.cellChecks?.length ?? 0);
            const taskPassed = totalCount > 0 && passedCount === totalCount;

            const focusRow = task.rangeCheck
              ? task.rangeCheck.startRow + 1
              : (task.cellChecks?.[0]?.row ?? 1) + 1;
            const focusCol = task.rangeCheck
              ? task.rangeCheck.col
              : task.cellChecks?.[0]?.col ?? 0;
            const focusAddr = coordToAddress(focusRow - 1, focusCol);
            const targetTag = task.rangeCheck
              ? task.rangeCheck.labelRange
              : task.cellChecks?.map((c) => c.address).join(', ') ?? focusAddr;

            return (
              <section key={task.id} aria-labelledby={`task-title-${task.id}`} className="py-3 first:pt-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-excel text-[11px] font-semibold text-[var(--accent-amber)]">
                    {targetTag}
                  </span>
                  <span
                    className={`font-mono-excel tabular-nums text-[10.5px] font-semibold px-1.5 py-0.5 rounded ${
                      taskPassed
                        ? 'bg-[var(--bg-cell-target)] text-[var(--brand-primary)]'
                        : 'bg-[var(--tone-3)] text-[var(--text-muted)]'
                    }`}
                  >
                    {taskPassed
                      ? `${passedCount}/${totalCount} OK`
                      : `${passedCount.toLocaleString('id-ID')}/${totalCount.toLocaleString('id-ID')}`}
                  </span>
                </div>

                <h3 id={`task-title-${task.id}`} className="text-[12.75px] font-semibold text-[var(--text-primary)]">
                  {idx + 1}. {task.title}
                </h3>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {task.instruction}
                </p>

                {revealedCount > 0 && (
                  <div className="space-y-1">
                    {task.hints.slice(0, revealedCount).map((hint, hIdx) => (
                      <p
                        key={hIdx}
                        className="px-2.5 py-1.5 rounded bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] font-mono-excel text-[11px] leading-snug"
                      >
                        {hint}
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  <button
                    type="button"
                    onClick={() => jumpToSheetRow(focusRow, focusCol)}
                    className="text-[11.5px] font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    Fokus ke {focusAddr}
                  </button>

                  {revealedCount < task.hints.length && (
                    <button
                      type="button"
                      onClick={() =>
                        setHintLevel((prev) => ({
                          ...prev,
                          [task.id]: Math.min(task.hints.length, (prev[task.id] ?? 0) + 1),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--accent-amber)] hover:underline"
                    >
                      <Lightbulb size={12} weight="bold" aria-hidden="true" />
                      <span>Buka Hint ({revealedCount}/{task.hints.length})</span>
                    </button>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Bottom Pinned Compact Syntax Note */}
        <div className="mt-auto pt-3 border-t hairline text-[11.75px] text-[var(--text-secondary)] space-y-1.5">
          <p className="font-semibold text-[11px] text-[var(--text-primary)]">
            Sintaks &amp; Catatan Kantor
          </p>
          <code className="block font-mono-excel text-[10.75px] p-2 rounded border hairline bg-[var(--bg-surface)] text-[var(--brand-primary)] overflow-x-auto">
            {module.syntaxGuide.signature}
          </code>
          <p className="leading-relaxed">{module.syntaxGuide.officeTrap}</p>
        </div>
      </aside>
    </div>
  );
}
