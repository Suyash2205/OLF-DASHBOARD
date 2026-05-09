import { auth } from "@/auth";
import {
  FEES_DATA_START_ROW,
  FEES_SHEET_NAME,
  FEES_SPREADSHEET_ID,
  isAllowedSpreadsheet,
} from "@/config/sheet-maps";
import { a1Range, getSheetsClient } from "@/lib/google/sheets";
import { NextResponse } from "next/server";

/** GET ?range=A1:Z99 (A1 notation including sheet name if needed). */
export async function GET(
  request: Request,
  context: { params: Promise<{ spreadsheetId: string }> },
) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.error === "RefreshAccessTokenError") {
    return NextResponse.json({ error: "SessionExpired" }, { status: 401 });
  }
  const { spreadsheetId } = await context.params;
  if (!isAllowedSpreadsheet(spreadsheetId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const url = new URL(request.url);
  const range = url.searchParams.get("range");
  if (!range) {
    return NextResponse.json({ error: "Missing range" }, { status: 400 });
  }
  try {
    const sheets = getSheetsClient(session.accessToken);
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });
    return NextResponse.json({
      range: res.data.range,
      values: res.data.values ?? [],
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Sheets error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

/**
 * PATCH JSON body:
 * { "mode": "row", "sheetRow": 5, "fields": { "parentsTook": "yes", "pending": "No", "reason": "" } }
 * Only supported for fees spreadsheet; updates columns F–H by default mapping.
 */
export async function PATCH(
  req: Request,
  context: { params: Promise<{ spreadsheetId: string }> },
) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { spreadsheetId } = await context.params;
  if (spreadsheetId !== FEES_SPREADSHEET_ID) {
    return NextResponse.json({ error: "Unsupported spreadsheet" }, { status: 400 });
  }
  const body = (await req.json()) as {
    mode?: string;
    sheetRow?: number;
    fields?: Partial<Record<"parentsTook" | "pending" | "reason", string>>;
  };
  if (body.mode !== "row" || typeof body.sheetRow !== "number" || !body.fields) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const row = body.sheetRow;
  if (row < FEES_DATA_START_ROW) {
    return NextResponse.json({ error: "Invalid row" }, { status: 400 });
  }
  const f = body.fields.parentsTook ?? "";
  const g = body.fields.pending ?? "";
  const h = body.fields.reason ?? "";
  const range = a1Range(FEES_SHEET_NAME, "F", row, "H", row);
  try {
    const sheets = getSheetsClient(session.accessToken);
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [[f, g, h]] },
    });
    return NextResponse.json({ ok: true, range });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Sheets error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
