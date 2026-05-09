import {
  FEES_HEADER_ROW,
  FEES_SHEET_NAME,
  FEES_SPREADSHEET_ID,
} from "@/config/sheet-maps";
import { a1Range, getSheetsClient } from "@/lib/google/sheets";

export type FeeRow = {
  sheetRow: number;
  serial: string;
  name: string;
  standard: string;
  year: string;
  givenDate: string;
  parentsTook: string;
  pending: string;
  reason: string;
};

export async function fetchFeesRows(accessToken: string): Promise<{
  headers: string[];
  rows: FeeRow[];
}> {
  const sheets = getSheetsClient(accessToken);
  const range = a1Range(FEES_SHEET_NAME, "A", FEES_HEADER_ROW, "H", 2000);
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: FEES_SPREADSHEET_ID,
    range,
  });
  const values = res.data.values ?? [];
  if (values.length === 0) {
    return { headers: [], rows: [] };
  }
  const headers = (values[0] ?? []).map((c) => String(c ?? ""));
  const rows: FeeRow[] = [];
  for (let i = 1; i < values.length; i++) {
    const r = values[i] ?? [];
    const name = String(r[1] ?? "").trim();
    if (!name) continue;
    const sheetRow = FEES_HEADER_ROW + i;
    rows.push({
      sheetRow,
      serial: String(r[0] ?? ""),
      name,
      standard: String(r[2] ?? ""),
      year: String(r[3] ?? ""),
      givenDate: String(r[4] ?? ""),
      parentsTook: String(r[5] ?? ""),
      pending: String(r[6] ?? ""),
      reason: String(r[7] ?? ""),
    });
  }
  return { headers, rows };
}
