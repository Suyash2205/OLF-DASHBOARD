"use server";

import { auth } from "@/auth";
import {
  FEES_DATA_START_ROW,
  FEES_SHEET_NAME,
  FEES_SPREADSHEET_ID,
} from "@/config/sheet-maps";
import { a1Range, getSheetsClient } from "@/lib/google/sheets";
import { revalidatePath } from "next/cache";

export async function updateFeesRowAction(input: {
  sheetRow: number;
  parentsTook: string;
  pending: string;
  reason: string;
}) {
  const session = await auth();
  if (!session?.accessToken) {
    return { error: "Not signed in" };
  }
  if (session.error === "RefreshAccessTokenError") {
    return { error: "Session expired; sign in again." };
  }
  const row = input.sheetRow;
  if (row < FEES_DATA_START_ROW) {
    return { error: "Invalid row" };
  }
  const range = a1Range(FEES_SHEET_NAME, "F", row, "H", row);
  try {
    const sheets = getSheetsClient(session.accessToken);
    await sheets.spreadsheets.values.update({
      spreadsheetId: FEES_SPREADSHEET_ID,
      range,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [[input.parentsTook, input.pending, input.reason]],
      },
    });
    revalidatePath("/dashboard/fees");
    return { ok: true as const };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Update failed";
    return { error: message };
  }
}
