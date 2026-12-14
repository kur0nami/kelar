import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowDown,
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
}

const ROW_HEIGHT = 40;
const VIEWPORT_HEIGHT = 440;
const OVERSCAN = 5;

export function SpreadsheetLab({ module, isCompleted, onModulePassed }: SpreadsheetLabProps) {
  const sessionRef = useRef<SheetEngineSession | null>(null);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [renderVersion, setRenderVersion] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);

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

  // Initialize / rebuild HyperFormula session when module changes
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
        `Dataset ${module.rowCount.toLocaleString('id-ID')} baris dimuat dalam ${nextSession.initTimeMs}ms.`,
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
  const totalDataRows = Math.max(0, module.initialData.length - 1); // exclude frozen row 0
  const numCols = module.initialData[0]?.length ?? 0;

  const activeAddress = coordToAddress(activeCoord.row, activeCoord.col);
  const activeEditable = isCellEditableInModule(module, activeCoord.row, activeCoord.col);
  const activeRawStr = useMemo(
    () => (session ? session.getRawInput(activeCoord.row, activeCoord.col) : ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session, activeCoord.row, activeCoord.col, renderVersion],
  );

  // Check if active cell belongs to a fillable range (e.g. C2 in C2:C901)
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

  // Compute virtualized data row slice (indices inside initialData: 1 .. initialData.length - 1)
  const startDataIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const visibleCount = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT) + OVERSCAN * 2;
  const endDataIdx = Math.min(totalDataRows, startDataIdx + visibleCount);

  const visibleRowNumbers: number[] = [];
  for (let i = startDataIdx; i < endDataIdx; i++) {
    visibleRowNumbers.push(i + 1); // 0-based index in initialData (row 1 = sheet Row 2)
  }
  const topSpacerHeight = startDataIdx * ROW_HEIGHT;
  const bottomSpacerHeight = Math.max(0, (totalDataRows - endDataIdx) * ROW_HEIGHT);

  const firstVisibleSheetRow = Math.min(
    module.initialData.length,
    Math.floor(scrollTop / ROW_HEIGHT) + 2,
  );
  const lastVisibleSheetRow = Math.min(
    module.initialData.length,
    firstVisibleSheetRow + Math.floor(VIEWPORT_HEIGHT / ROW_HEIGHT) - 1,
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
      setStatusNotice(`Cell ${addr} adalah data referensi (terkunci). Edit cell target berwarna hijau.`);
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
      `Fill Down selesai: ${countFilled.toLocaleString('id-ID')} baris (${activeAddress}:${coordToAddress(activeEditableRange.endRow, activeCoord.col)}) dihitung dalam ${ms}ms.`,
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
        if (rowTop + ROW_HEIGHT > scrollContainerRef.current.scrollTop + VIEWPORT_HEIGHT - 44) {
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
      `Kunci contoh diisi & di-Fill Down ke ${module.rowCount.toLocaleString('id-ID')} baris (${Math.round(totalMs)}ms). Klik "Cek Semua Baris" untuk verifikasi.`,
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
    setStatusNotice(
      `File Offsheet_${module.sheetName}.xlsx (${module.rowCount.toLocaleString('id-ID')} baris + rumus dinamis) siap dibuka di Excel.`,
    );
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

  return (
    <div className="space-y-8">
      {/* Studio Context & Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono-excel text-xs font-semibold text-[var(--accent-amber)] uppercase tracking-wider">
              MODUL {String(module.order).padStart(2, '0')} / {module.category}
            </span>
            <span className="font-mono-excel text-xs px-2 py-0.5 rounded bg-[var(--tone-2)] text-[var(--text-secondary)]">
              {module.rowCount.toLocaleString('id-ID')} baris
            </span>
            {module.formulasCovered.map((fn) => (
              <span
                key={fn}
                className="font-mono-excel text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--bg-cell-target)] text-[var(--brand-primary)]"
              >
                {fn}
              </span>
            ))}
            {isCompleted && (
              <span className="inline-flex items-center gap-1 font-mono-excel text-xs font-semibold text-[var(--brand-primary)]">
                <CheckCircle size={14} weight="fill" aria-hidden="true" />
                <span>Lulus</span>
              </span>
            )}
          </div>
          <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            <span className="text-[var(--text-muted)] font-normal mr-2">
              {String(module.order).padStart(2, '0')}.
            </span>
            {module.title}
          </h3>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {module.corporateContext}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetSheet}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)] transition-colors"
          >
            <ArrowCounterClockwise size={15} weight="bold" aria-hidden="true" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadXlsx}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)] transition-colors"
          >
            <DownloadSimple size={15} weight="bold" aria-hidden="true" />
            <span>Download .xlsx</span>
          </button>
          <button
            type="button"
            onClick={handleCheckAllRows}
            className="btn-tactile min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
          >
            <Check size={15} weight="bold" aria-hidden="true" />
            <span>Cek Semua Baris</span>
          </button>
        </div>
      </div>

      {/* Unified Studio IDE Surface */}
      <div className="border hairline rounded-xl bg-[var(--tone-1)] overflow-hidden studio-shell">
        {/* Authentic Excel Formula Bar + Fill Down Action */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 px-3 py-2.5 border-b hairline bg-[var(--tone-2)]">
          <div className="flex items-center gap-2">
            <div
              className="min-w-[60px] h-[38px] px-2.5 flex items-center justify-center font-mono-excel text-xs font-semibold border hairline rounded-sm bg-[var(--bg-surface)] text-[var(--text-primary)]"
              aria-label={`Cell aktif ${activeAddress}`}
            >
              {activeAddress}
            </div>
            <span className="font-mono-excel italic text-sm font-semibold text-[var(--accent-amber)] select-none px-1">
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
                : 'Cell referensi terkunci (klik cell target berwarna hijau)'
            }
            className="flex-1 min-w-[220px] min-h-[38px] px-3 py-1.5 font-mono-excel text-base sm:text-sm border hairline rounded-sm bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-70"
          />

          <div className="flex items-center gap-2">
            {activeEditableRange && (
              <button
                type="button"
                onClick={handleFillDownActiveColumn}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm border border-[var(--brand-primary)]/40 bg-[var(--bg-cell-target)] text-[var(--brand-primary)] hover:bg-[var(--bg-cell-active)] transition-colors whitespace-nowrap"
              >
                <ArrowDown size={14} weight="bold" aria-hidden="true" />
                <span>
                  Fill Down ({activeAddress} &rarr;{' '}
                  {coordToAddress(activeEditableRange.endRow, activeEditableRange.col)})
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleFillSampleSolution}
              className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded-sm transition-colors whitespace-nowrap"
            >
              Isi Kunci Contoh
            </button>
          </div>
        </div>

        {/* Engine Error State (R-27) */}
        {engineError || !session ? (
          <div className="p-6 bg-[var(--danger-soft)] text-[var(--danger)] text-sm flex items-start gap-3">
            <WarningCircle size={20} weight="bold" className="shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Engine spreadsheet mengalami kendala.</p>
              <p className="text-xs mt-1">{engineError || 'Memuat data...'}</p>
              <button
                type="button"
                onClick={handleResetSheet}
                className="mt-3 min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-sm bg-[var(--bg-surface)] text-[var(--text-primary)] border hairline"
              >
                Muat Ulang Lembar Kerja
              </button>
            </div>
          </div>
        ) : (
          <div
            ref={scrollContainerRef}
            onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
            style={{ height: `${VIEWPORT_HEIGHT}px` }}
            className="overflow-auto thin-scroll relative"
          >
            <table
              role="grid"
              aria-rowcount={module.initialData.length}
              aria-label={`Lembar kerja ${module.sheetName} (${module.rowCount} baris)`}
              className="w-full border-collapse text-xs sm:text-sm"
            >
              {/* Sticky Excel Column Headers + Frozen Row 1 */}
              <thead className="sticky top-0 z-20">
                <tr className="bg-[var(--bg-grid-header)] border-b hairline h-[34px]">
                  <th
                    scope="col"
                    className="w-14 min-w-[56px] px-2 text-center font-mono-excel text-[11px] font-semibold text-[var(--text-muted)] border-r hairline"
                  >
                    #
                  </th>
                  {Array.from({ length: numCols }).map((_, cIdx) => {
                    const colLetter = colIndexToLetter(cIdx);
                    const width = module.columnWidths?.[cIdx] ?? 120;
                    return (
                      <th
                        key={colLetter}
                        scope="col"
                        style={{ minWidth: `${width}px` }}
                        className={`px-3 text-center font-mono-excel text-[11px] font-semibold border-r hairline last:border-r-0 ${
                          activeCoord.col === cIdx
                            ? 'bg-[var(--bg-subtle)] text-[var(--brand-primary)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {colLetter}
                      </th>
                    );
                  })}
                </tr>
                <tr className="bg-[var(--bg-subtle)] border-b hairline h-[38px]">
                  <th
                    scope="row"
                    className="px-2 text-center font-mono-excel text-[11px] font-semibold text-[var(--text-muted)] border-r hairline bg-[var(--bg-grid-header)]"
                  >
                    1
                  </th>
                  {module.initialData[0].map((headerCell, cIdx) => (
                    <th
                      key={cIdx}
                      scope="col"
                      className="px-3 text-left text-xs font-semibold text-[var(--text-primary)] border-r hairline last:border-r-0 whitespace-nowrap"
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
                      className={`px-2 text-center font-mono-excel text-[11px] font-semibold border-r hairline bg-[var(--bg-grid-header)] ${
                        activeCoord.row === rIdx
                          ? 'bg-[var(--bg-subtle)] text-[var(--brand-primary)]'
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
                              className="w-full h-[39px] px-3 font-mono-excel text-base sm:text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] outline-none"
                            />
                          ) : (
                            <div
                              className={`h-[39px] px-3 flex items-center justify-between gap-2 ${alignClass} ${
                                snap.isError
                                  ? 'text-[var(--danger)] font-mono-excel font-semibold'
                                  : styleHint?.format === 'currency' ||
                                      styleHint?.format === 'number' ||
                                      styleHint?.format === 'percent'
                                    ? 'tabular-nums font-mono-excel text-xs'
                                    : ''
                              } ${styleHint?.bold ? 'font-semibold' : ''}`}
                            >
                              <span className="w-full truncate">
                                {snap.displayValue || (isTarget ? 'Ketik =...' : '')}
                              </span>
                            </div>
                          )}

                          {/* Authentic Excel Fill Handle for 1-click Fill Down */}
                          {showFillHandle && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFillDownActiveColumn();
                              }}
                              title="Klik untuk Fill Down rumus ke seluruh baris bawah"
                              aria-label={`Fill Down rumus dari ${addr} ke seluruh kolom`}
                              className="absolute right-0 bottom-0 w-2.5 h-2.5 bg-[var(--brand-primary)] border border-[var(--bg-surface)] z-20"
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

        {/* Virtualized Viewport Footer with Quick Row Jumpers */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-t hairline bg-[var(--bg-subtle)] text-xs text-[var(--text-secondary)]">
          <span className="truncate max-w-xl">
            {statusNotice ||
              'Ketik rumus di baris 2, lalu tekan Fill Down (atau klik pojok kanan-bawah sel aktif) untuk menyalin ke seluruh baris.'}
          </span>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="font-mono-excel tabular-nums text-[11px] text-[var(--text-muted)] mr-1">
              Baris {firstVisibleSheetRow}-{lastVisibleSheetRow} dari {module.initialData.length}
            </span>
            {[
              { label: 'Baris 2', row: 2 },
              { label: 'Baris 250', row: 250 },
              { label: 'Baris 500', row: 500 },
              { label: `Baris ${module.initialData.length}`, row: module.initialData.length },
            ].map((jmp) => (
              <button
                key={jmp.row}
                type="button"
                onClick={() => jumpToSheetRow(jmp.row)}
                className="min-h-[30px] px-2 py-0.5 font-mono-excel text-[11px] border hairline rounded-sm bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-colors"
              >
                {jmp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Verification Status Banner */}
      {evalReport && (
        <div
          role="status"
          aria-live="polite"
          className={`border-y py-4 px-2 ${
            evalReport.allPassed
              ? 'border-[var(--brand-primary)] text-[var(--text-primary)]'
              : 'border-[var(--danger)] text-[var(--text-primary)]'
          }`}
        >
          <div className="flex items-start gap-3">
            {evalReport.allPassed ? (
              <CheckCircle size={20} weight="fill" className="text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <WarningCircle size={20} weight="fill" className="text-[var(--danger)] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="flex-1">
              <p className="text-sm font-semibold">
                {evalReport.allPassed
                  ? `Mantap! Seluruh ${module.rowCount.toLocaleString('id-ID')} baris & metrik pada Modul ${String(module.order).padStart(2, '0')} lulus verifikasi rumus.`
                  : 'Masih ada baris atau sel yang belum tepat. Cek ringkasan diagnostik di bawah:'}
              </p>
              {!evalReport.allPassed && (
                <ul className="mt-2 space-y-1 text-xs font-mono-excel text-[var(--danger)]">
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
        </div>
      )}

      {/* Integrated Workbench Split Below Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-4">
        <div className="lg:col-span-7">
          <div className="flex items-baseline justify-between pb-3 border-b hairline">
            <h4 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Daftar Tugas Praktik
            </h4>
            <span className="font-mono-excel text-xs text-[var(--text-muted)]">
              {module.rowCount.toLocaleString('id-ID')} baris target
            </span>
          </div>
          <div className="divide-y hairline">
            {module.tasks.map((task, idx) => {
              const revealedCount = hintLevel[task.id] ?? 0;
              const liveSummary = session ? session.evaluateTasks([task]).summaries[0] : null;
              const passedCount = liveSummary?.passedCount ?? 0;
              const totalCount =
                liveSummary?.totalCount ??
                (task.rangeCheck
                  ? task.rangeCheck.endRow - task.rangeCheck.startRow + 1
                  : task.cellChecks?.length ?? 0);
              const pct = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;

              const focusRow = task.rangeCheck
                ? task.rangeCheck.startRow + 1
                : (task.cellChecks?.[0]?.row ?? 1) + 1;
              const focusCol = task.rangeCheck
                ? task.rangeCheck.col
                : task.cellChecks?.[0]?.col ?? 0;
              const focusAddr = coordToAddress(focusRow - 1, focusCol);

              return (
                <section
                  key={task.id}
                  aria-labelledby={`task-title-${task.id}`}
                  className="py-6 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
                      Tugas 0{idx + 1}
                    </span>
                    <span
                      className={`font-mono-excel tabular-nums text-xs font-semibold ${
                        passedCount === totalCount && totalCount > 0
                          ? 'text-[var(--brand-primary)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {passedCount.toLocaleString('id-ID')} / {totalCount.toLocaleString('id-ID')} ({pct}%)
                    </span>
                  </div>

                  {/* Thin real progress track */}
                  <div className="w-full h-1.5 bg-[var(--tone-2)] overflow-hidden rounded-full">
                    <div
                      className="w-full h-full origin-left bg-[var(--brand-primary)] transition-transform duration-200 ease-[var(--ease-out)]"
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
                  </div>

                  <h5
                    id={`task-title-${task.id}`}
                    className="text-lg font-semibold text-[var(--text-primary)] tracking-tight"
                  >
                    {task.title}
                  </h5>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {task.instruction}
                  </p>

                  {revealedCount > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {task.hints.slice(0, revealedCount).map((hint, hIdx) => (
                        <p
                          key={hIdx}
                          className="px-3.5 py-2.5 rounded-lg bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] text-xs font-mono-excel"
                        >
                          Hint {hIdx + 1}: {hint}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => jumpToSheetRow(focusRow, focusCol)}
                      className="min-h-[44px] px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)] transition-colors"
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
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--accent-amber)] hover:bg-[var(--accent-amber-soft)] rounded-md transition-colors"
                      >
                        <Lightbulb size={15} weight="bold" aria-hidden="true" />
                        <span>Buka Hint ({revealedCount}/{task.hints.length})</span>
                      </button>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        {/* Right: Soft Tonal Syntax & Office Trap Panel */}
        <aside
          aria-label="Panduan Sintaks dan Jebakan Kantor"
          className="lg:col-span-5"
        >
          <div className="rounded-xl border hairline bg-[var(--tone-2)]/75 p-6 space-y-5">
            <div className="flex items-baseline justify-between gap-2 pb-3 border-b hairline">
              <h4 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                Anatomi Sintaks
              </h4>
              <span className="font-mono-excel text-[11px] text-[var(--text-muted)]">
                {module.formulasCovered.join(' · ')}
              </span>
            </div>

            <div className="font-mono-excel text-xs sm:text-sm p-3.5 rounded-lg border hairline bg-[var(--tone-1)] text-[var(--brand-primary)] overflow-x-auto">
              {module.syntaxGuide.signature}
            </div>

            <dl className="space-y-3 text-sm">
              {module.syntaxGuide.arguments.map((arg) => (
                <div key={arg.name} className="pb-2.5 border-b hairline last:border-b-0 last:pb-0">
                  <dt className="font-mono-excel text-xs font-semibold text-[var(--text-primary)]">
                    {arg.name}
                  </dt>
                  <dd className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                    {arg.desc}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="p-3.5 rounded-lg bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] text-xs sm:text-sm leading-relaxed">
              <span className="font-semibold">Jebakan Kantor: </span>
              {module.syntaxGuide.officeTrap}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
