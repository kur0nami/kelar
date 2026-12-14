export type CellRawValue = string | number | boolean | null;

export interface CellStyleHint {
  align?: 'left' | 'right' | 'center';
  format?: 'currency' | 'number' | 'percent' | 'text';
  bold?: boolean;
}

export interface EditableRange {
  col: number;
  startRow: number; // 0-based inclusive
  endRow: number; // 0-based inclusive
}

export interface TargetCellCheck {
  address: string; // e.g. "G2"
  row: number;
  col: number;
  expectedValue: string | number;
  numericTolerance?: number;
  requiredFormulaTokens?: string[];
  hintFormula: string;
}

export interface RangeTaskCheck {
  col: number;
  startRow: number; // 0-based inclusive (usually 1 for row 2)
  endRow: number; // 0-based inclusive
  expectedValues: (string | number)[];
  numericTolerance?: number;
  requiredFormulaTokens: string[];
  hintFormulaRow2: string;
  labelRange: string; // e.g. "D2:D901"
}

export interface LessonTask {
  id: string;
  title: string;
  instruction: string;
  rangeCheck?: RangeTaskCheck;
  cellChecks?: TargetCellCheck[];
  hints: string[];
}

export interface LessonModule {
  id: string;
  order: number;
  slug: string;
  category:
    | 'Rumus Dasar'
    | 'Teks & Cleaning'
    | 'Logika & Rekap'
    | 'Lookup'
    | 'Pivot Table'
    | 'Simulasi Magang';
  labKind?: 'spreadsheet' | 'pivot';
  title: string;
  subtitle: string;
  formulasCovered: string[];
  estimatedMinutes: number;
  rowCount: number;
  corporateContext: string;
  syntaxGuide: {
    signature: string;
    arguments: { name: string; desc: string }[];
    officeTrap: string;
  };
  sheetName: string;
  initialData: CellRawValue[][];
  editableRanges: EditableRange[];
  summaryEditableCells?: string[];
  columnWidths?: number[];
  columnFormats?: Record<number, CellStyleHint>;
  cellFormats?: Record<string, CellStyleHint>;
  tasks: LessonTask[];
}

export interface UserProgress {
  completedModuleIds: string[];
  examBestScore: number | null;
  examCompletedAt: string | null;
}

export type ThemeMode = 'light' | 'dark';

export type LookupVisualMode = 'VLOOKUP' | 'HLOOKUP' | 'XLOOKUP';
