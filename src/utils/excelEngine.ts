import { DetailedCellError, HyperFormula } from 'hyperformula';
import * as XLSX from 'xlsx';
import {
  CellRawValue,
  CellStyleHint,
  LessonModule,
  LessonTask,
  RangeTaskCheck,
  TargetCellCheck,
} from '../types/excel';

export function colIndexToLetter(colIndex: number): string {
  let n = colIndex;
  let result = '';
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

export function coordToAddress(row: number, col: number): string {
  return `${colIndexToLetter(col)}${row + 1}`;
}

/**
 * Normalizes Indonesian/European semicolon formula separators (outside string quotes)
 * into commas so students used to Indonesian regional Excel (`;`) or US Excel (`,`) both succeed.
 */
export function normalizeFormulaInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('=')) return raw;

  let out = '';
  let inQuotes = false;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      out += ch;
    } else if (ch === ';' && !inQuotes) {
      out += ',';
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * HyperFormula treats bare TRUE/FALSE identifiers as named expressions unless written as TRUE()/FALSE().
 */
export function toHyperFormulaSyntax(raw: string): string {
  const commaNormalized = normalizeFormulaInput(raw);
  if (!commaNormalized.startsWith('=')) return commaNormalized;

  const parts = commaNormalized.split('"');
  for (let i = 0; i < parts.length; i += 2) {
    parts[i] = parts[i].replace(/\b(TRUE|FALSE)\b(?!\s*\()/gi, (m) => `${m.toUpperCase()}()`);
  }
  return parts.join('"');
}

/**
 * Shifts relative row references (e.g. A2 -> A3) when filling down,
 * while preserving $-locked absolute row references (e.g. $F$2:$H$13, F$2).
 */
export function shiftFormulaRows(formula: string, deltaRow: number): string {
  if (deltaRow === 0 || !formula.trim().startsWith('=')) return formula;
  const parts = formula.split('"');
  for (let i = 0; i < parts.length; i += 2) {
    parts[i] = parts[i].replace(
      /(?<![A-Z0-9_.])(\$?[A-Z]{1,3})(\$?)(\d+)(?![A-Z0-9_])/gi,
      (_match, colPart: string, rowLock: string, rowDigits: string) => {
        if (rowLock === '$') return `${colPart}${rowLock}${rowDigits}`;
        const nextRow = Math.max(1, Number(rowDigits) + deltaRow);
        return `${colPart}${nextRow}`;
      },
    );
  }
  return parts.join('"');
}

export function formatEvaluatedValue(
  val: CellRawValue | DetailedCellError,
  style?: CellStyleHint,
): { text: string; isError: boolean } {
  if (val === null || val === undefined || val === '') {
    return { text: '', isError: false };
  }
  if (val instanceof DetailedCellError) {
    return { text: val.value || '#ERROR!', isError: true };
  }
  if (typeof val === 'number') {
    if (style?.format === 'currency') {
      return {
        text: `Rp ${Math.round(val).toLocaleString('id-ID')}`,
        isError: false,
      };
    }
    if (style?.format === 'percent') {
      return {
        text: `${(val * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`,
        isError: false,
      };
    }
    return {
      text: val.toLocaleString('id-ID', { maximumFractionDigits: 2 }),
      isError: false,
    };
  }
  if (typeof val === 'boolean') {
    return { text: val ? 'TRUE' : 'FALSE', isError: false };
  }
  return { text: String(val), isError: false };
}

export interface CellDisplaySnapshot {
  rawInput: string;
  displayValue: string;
  rawEvaluated: CellRawValue | DetailedCellError;
  isError: boolean;
  isFormula: boolean;
}

export interface TaskEvaluationSummary {
  taskId: string;
  passedCount: number;
  totalCount: number;
  allPassed: boolean;
  firstFailureReason: string | null;
  failedRowIndices: number[];
}

export class SheetEngineSession {
  private hf: HyperFormula;
  private gridInputs: CellRawValue[][];
  private columnFormats?: Record<number, CellStyleHint>;
  private cellFormats?: Record<string, CellStyleHint>;
  public readonly initTimeMs: number;

  constructor(
    initialGrid: CellRawValue[][],
    columnFormats?: Record<number, CellStyleHint>,
    cellFormats?: Record<string, CellStyleHint>,
  ) {
    const t0 = performance.now();
    this.gridInputs = initialGrid.map((r) => [...r]);
    this.columnFormats = columnFormats;
    this.cellFormats = cellFormats;

    const hfReady = this.gridInputs.map((row) =>
      row.map((cell) => {
        if (typeof cell === 'string' && cell.trim().startsWith('=')) {
          return toHyperFormulaSyntax(cell);
        }
        return cell === '' ? null : cell;
      }),
    );

    this.hf = HyperFormula.buildFromArray(hfReady, { licenseKey: 'gpl-v3' });
    this.initTimeMs = Math.round((performance.now() - t0) * 10) / 10;
  }

  public getRowCount(): number {
    return this.gridInputs.length;
  }

  public getColCount(): number {
    return this.gridInputs[0]?.length ?? 0;
  }

  public getRawInput(row: number, col: number): string {
    const raw = this.gridInputs[row]?.[col];
    return raw === null || raw === undefined ? '' : String(raw);
  }

  public getCell(row: number, col: number): CellDisplaySnapshot {
    const rawStr = this.getRawInput(row, col);
    const isFormula = rawStr.trim().startsWith('=');
    const evaluated = this.hf.getCellValue({ sheet: 0, row, col });
    const addr = coordToAddress(row, col);
    const style = this.cellFormats?.[addr] ?? this.columnFormats?.[col];
    const formatted = formatEvaluatedValue(evaluated, style);

    return {
      rawInput: rawStr,
      displayValue: rawStr === '' && !isFormula ? '' : formatted.text,
      rawEvaluated: evaluated,
      isError: formatted.isError,
      isFormula,
    };
  }

  public setCell(row: number, col: number, value: string): void {
    const trimmed = value.trim();
    let stored: CellRawValue = value;
    let hfValue: CellRawValue = value;

    if (trimmed === '') {
      stored = '';
      hfValue = null;
    } else if (trimmed.startsWith('=')) {
      stored = value;
      hfValue = toHyperFormulaSyntax(value);
    } else if (!Number.isNaN(Number(trimmed))) {
      const num = Number(trimmed);
      stored = num;
      hfValue = num;
    }

    this.gridInputs[row][col] = stored;
    this.hf.setCellContents({ sheet: 0, row, col }, [[hfValue]]);
  }

  public fillDownColumn(sourceRow: number, col: number, endRow: number, rawFormula: string): number {
    const t0 = performance.now();
    const isFormula = rawFormula.trim().startsWith('=');
    this.hf.batch(() => {
      for (let r = sourceRow; r <= endRow; r++) {
        const nextRaw = isFormula ? shiftFormulaRows(rawFormula, r - sourceRow) : rawFormula;
        const hfVal = isFormula
          ? toHyperFormulaSyntax(nextRaw)
          : nextRaw.trim() === ''
            ? null
            : !Number.isNaN(Number(nextRaw.trim()))
              ? Number(nextRaw.trim())
              : nextRaw;
        this.gridInputs[r][col] = isFormula ? nextRaw : hfVal === null ? '' : hfVal;
        this.hf.setCellContents({ sheet: 0, row: r, col }, [[hfVal]]);
      }
    });
    return Math.round((performance.now() - t0) * 10) / 10;
  }

  private checkFormulaTokens(rawStr: string, requiredTokens?: string[]): string | null {
    if (!requiredTokens || requiredTokens.length === 0) return null;
    if (!rawStr.startsWith('=')) {
      return 'harus diisi rumus (awalan =), bukan ketik manual.';
    }
    const upper = rawStr.toUpperCase();
    const missing = requiredTokens.find((group) =>
      !group.split('|').some((alt) => upper.includes(alt.toUpperCase())),
    );
    if (missing) {
      return `belum memakai fungsi ${missing.replace(/\|/g, ' atau ')}.`;
    }
    return null;
  }

  private checkSingleCell(target: TargetCellCheck): { passed: boolean; reason: string | null } {
    const rawStr = this.getRawInput(target.row, target.col).trim();
    if (!rawStr) {
      return { passed: false, reason: `${target.address} masih kosong.` };
    }
    const snap = this.getCell(target.row, target.col);
    if (snap.isError) {
      return {
        passed: false,
        reason: `${target.address} menghasilkan error (${snap.displayValue}).`,
      };
    }
    const tokenErr = this.checkFormulaTokens(rawStr, target.requiredFormulaTokens);
    if (tokenErr) {
      return { passed: false, reason: `${target.address} ${tokenErr}` };
    }

    const actual = snap.rawEvaluated;
    if (typeof target.expectedValue === 'number') {
      const num = typeof actual === 'number' ? actual : Number(actual);
      const tol = target.numericTolerance ?? 0.01;
      if (Number.isNaN(num) || Math.abs(num - target.expectedValue) > tol) {
        return {
          passed: false,
          reason: `${target.address} bernilai ${snap.displayValue}, seharusnya ${target.expectedValue.toLocaleString('id-ID')}.`,
        };
      }
    } else {
      const aStr = String(actual ?? '').trim().toLowerCase();
      const eStr = String(target.expectedValue).trim().toLowerCase();
      if (aStr !== eStr) {
        return {
          passed: false,
          reason: `${target.address} bernilai "${String(actual ?? '')}", seharusnya "${target.expectedValue}".`,
        };
      }
    }

    return { passed: true, reason: null };
  }

  private checkRange(spec: RangeTaskCheck): {
    passedCount: number;
    totalCount: number;
    firstFailureReason: string | null;
    failedRowIndices: number[];
  } {
    let passedCount = 0;
    let firstFailureReason: string | null = null;
    const failedRowIndices: number[] = [];
    const totalCount = spec.endRow - spec.startRow + 1;

    let row2Passed = false;
    let firstBelowFailedWithError = false;

    for (let r = spec.startRow; r <= spec.endRow; r++) {
      const idx = r - spec.startRow;
      const expected = spec.expectedValues[idx];
      const addr = coordToAddress(r, spec.col);
      const rawStr = this.getRawInput(r, spec.col).trim();

      if (!rawStr) {
        failedRowIndices.push(r);
        if (!firstFailureReason) {
          firstFailureReason =
            r === spec.startRow
              ? `${addr} masih kosong.`
              : `${addr} masih kosong (lakukan Fill Down dari ${coordToAddress(spec.startRow, spec.col)} sampai ${coordToAddress(spec.endRow, spec.col)}).`;
        }
        continue;
      }

      const snap = this.getCell(r, spec.col);
      if (snap.isError) {
        failedRowIndices.push(r);
        if (r > spec.startRow && row2Passed) firstBelowFailedWithError = true;
        if (!firstFailureReason) {
          firstFailureReason = `${addr} error (${snap.displayValue}).`;
        }
        continue;
      }

      const tokenErr = this.checkFormulaTokens(rawStr, spec.requiredFormulaTokens);
      if (tokenErr) {
        failedRowIndices.push(r);
        if (!firstFailureReason) {
          firstFailureReason = `${addr} ${tokenErr}`;
        }
        continue;
      }

      let valueOk = false;
      if (typeof expected === 'number') {
        const num = typeof snap.rawEvaluated === 'number' ? snap.rawEvaluated : Number(snap.rawEvaluated);
        const tol = spec.numericTolerance ?? 0.01;
        valueOk = !Number.isNaN(num) && Math.abs(num - expected) <= tol;
      } else {
        valueOk =
          String(snap.rawEvaluated ?? '').trim().toLowerCase() ===
          String(expected).trim().toLowerCase();
      }

      if (!valueOk) {
        failedRowIndices.push(r);
        if (!firstFailureReason) {
          firstFailureReason = `${addr} bernilai "${String(snap.rawEvaluated ?? '')}", seharusnya "${expected}".`;
        }
        continue;
      }

      if (r === spec.startRow) row2Passed = true;
      passedCount++;
    }

    if (firstBelowFailedWithError && row2Passed) {
      firstFailureReason =
        `Baris awal (${coordToAddress(spec.startRow, spec.col)}) benar tapi baris bawah meleset/error. Kemungkinan lupa kunci tanda $ pada area tabel master (misal $F$2:$H$13) sebelum Fill Down!`;
    }

    return {
      passedCount,
      totalCount,
      firstFailureReason,
      failedRowIndices: failedRowIndices.slice(0, 5),
    };
  }

  public evaluateTasks(tasks: LessonTask[]): {
    allPassed: boolean;
    summaries: TaskEvaluationSummary[];
  } {
    const summaries: TaskEvaluationSummary[] = [];

    for (const task of tasks) {
      if (task.rangeCheck) {
        const r = this.checkRange(task.rangeCheck);
        summaries.push({
          taskId: task.id,
          passedCount: r.passedCount,
          totalCount: r.totalCount,
          allPassed: r.passedCount === r.totalCount,
          firstFailureReason: r.firstFailureReason,
          failedRowIndices: r.failedRowIndices,
        });
      } else if (task.cellChecks && task.cellChecks.length > 0) {
        let passedCount = 0;
        let firstFailureReason: string | null = null;
        const failedRowIndices: number[] = [];

        for (const c of task.cellChecks) {
          const res = this.checkSingleCell(c);
          if (res.passed) {
            passedCount++;
          } else {
            failedRowIndices.push(c.row);
            if (!firstFailureReason) firstFailureReason = res.reason;
          }
        }

        summaries.push({
          taskId: task.id,
          passedCount,
          totalCount: task.cellChecks.length,
          allPassed: passedCount === task.cellChecks.length,
          firstFailureReason,
          failedRowIndices,
        });
      }
    }

    return {
      allPassed: summaries.every((s) => s.allPassed),
      summaries,
    };
  }

  public exportToXlsx(sheetName: string, fileName: string): void {
    const rows = this.gridInputs.length;
    const cols = this.getColCount();
    const aoa: (string | number | boolean | null)[][] = [];

    for (let r = 0; r < rows; r++) {
      const rowArr: (string | number | boolean | null)[] = [];
      for (let c = 0; c < cols; c++) {
        const raw = this.gridInputs[r][c];
        if (typeof raw === 'string' && raw.trim().startsWith('=')) {
          const val = this.hf.getCellValue({ sheet: 0, row: r, col: c });
          if (val instanceof DetailedCellError) rowArr.push(val.value);
          else rowArr.push(val ?? null);
        } else {
          rowArr.push(raw === '' ? null : raw);
        }
      }
      aoa.push(rowArr);
    }

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const raw = this.gridInputs[r][c];
        if (typeof raw === 'string' && raw.trim().startsWith('=')) {
          const addr = coordToAddress(r, c);
          const formulaBody = normalizeFormulaInput(raw).slice(1);
          const existing = ws[addr] || { t: 's', v: '' };
          ws[addr] = { ...existing, f: formulaBody };
        }
      }
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
    XLSX.writeFile(wb, fileName);
  }

  public destroy(): void {
    this.hf.destroy();
  }
}

export function isCellEditableInModule(module: LessonModule, row: number, col: number): boolean {
  const addr = coordToAddress(row, col);
  if (module.summaryEditableCells?.includes(addr)) return true;
  return module.editableRanges.some(
    (range) => range.col === col && row >= range.startRow && row <= range.endRow,
  );
}
