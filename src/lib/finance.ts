import {
  FINANCE_SPREADSHEET_ID,
  FINANCE_SUMMARY_RANGE,
} from "@/config/sheet-maps";
import { getSheetsClient } from "@/lib/google/sheets";

export async function fetchFinanceSummary(accessToken: string): Promise<string[][]> {
  const sheets = getSheetsClient(accessToken);
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: FINANCE_SPREADSHEET_ID,
    range: FINANCE_SUMMARY_RANGE,
  });
  return res.data.values ?? [];
}
