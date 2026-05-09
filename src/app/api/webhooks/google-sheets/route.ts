import { allowedSpreadsheetIds } from "@/config/sheet-maps";
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(req: Request) {
  const expected = process.env.SHEETS_WEBHOOK_SECRET;
  if (!expected) {
    return NextResponse.json(
      { error: "SHEETS_WEBHOOK_SECRET not configured" },
      { status: 500 },
    );
  }
  const header = req.headers.get("x-webhook-secret");
  const auth = req.headers.get("authorization");
  const token =
    header === expected
      ? true
      : auth?.startsWith("Bearer ")
        ? auth.slice(7) === expected
        : false;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let spreadsheetId: string | undefined;
  try {
    const body = (await req.json()) as { spreadsheetId?: string };
    spreadsheetId = body.spreadsheetId;
  } catch {
    /* optional body */
  }

  const allow = new Set(allowedSpreadsheetIds());
  if (spreadsheetId && !allow.has(spreadsheetId)) {
    return NextResponse.json({ error: "Unknown spreadsheet" }, { status: 400 });
  }

  for (const id of allow) {
    revalidateTag(`spreadsheet:${id}`, "default");
  }
  revalidatePath("/dashboard/fees");
  revalidatePath("/dashboard/finance");
  revalidatePath("/dashboard");

  return NextResponse.json({
    ok: true,
    revalidated: spreadsheetId ?? "all-dashboard-routes",
  });
}
