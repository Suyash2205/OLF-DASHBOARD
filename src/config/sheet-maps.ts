/** Workbook B — Fees Update 2025-26 (tabular student fees). */
export const FEES_SPREADSHEET_ID =
  process.env.SPREADSHEET_FEES_ID ??
  "1UPOAYn9uUilTwbf5pPChFjvbmJlCgKN1PDGLAcKqevs";

/** Tab name containing the main fee table (row 2 = headers). Override via env. */
export const FEES_SHEET_NAME = process.env.SPREADSHEET_FEES_TAB ?? "Sheet1";

/** Header row (1-based). */
export const FEES_HEADER_ROW = 2;
export const FEES_DATA_START_ROW = FEES_HEADER_ROW + 1;

/** Column letters (1-based sheet layout from your workbook). */
export const FEES_COLUMNS = {
  serial: "A",
  name: "B",
  standard: "C",
  year: "D",
  givenDate: "E",
  parentsTook: "F",
  pending: "G",
  reason: "H",
} as const;

export type FeesColumnKey = keyof typeof FEES_COLUMNS;

/** Workbook A — finance / summary. */
export const FINANCE_SPREADSHEET_ID =
  process.env.SPREADSHEET_FINANCE_ID ??
  "1S8KjoBfO3yPmvZom7v3BFP890iKF-uPQeq0_R3_F4Zg";

/** Read-only range for dashboard shell (override for your Summary tab layout). */
export const FINANCE_SUMMARY_RANGE =
  process.env.FINANCE_SUMMARY_RANGE ?? "Summary!A1:E25";

export function allowedSpreadsheetIds(): string[] {
  return [FEES_SPREADSHEET_ID, FINANCE_SPREADSHEET_ID].filter(
    (id, i, arr) => id && arr.indexOf(id) === i,
  );
}

export function isAllowedSpreadsheet(id: string): boolean {
  return allowedSpreadsheetIds().includes(id);
}
