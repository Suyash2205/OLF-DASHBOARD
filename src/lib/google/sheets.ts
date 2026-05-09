import { google } from "googleapis";

export function getSheetsClient(accessToken: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  return google.sheets({ version: "v4", auth });
}

/** Escape sheet title for A1 notation */
export function quoteSheetName(sheetName: string): string {
  if (/^[A-Za-z0-9_]+$/.test(sheetName)) {
    return sheetName;
  }
  return `'${sheetName.replace(/'/g, "''")}'`;
}

export function a1Range(
  sheetName: string,
  startCol: string,
  startRow: number,
  endCol: string,
  endRow: number,
): string {
  const q = quoteSheetName(sheetName);
  return `${q}!${startCol}${startRow}:${endCol}${endRow}`;
}
