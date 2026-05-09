import { FeesTable } from "@/components/fees/fees-table";
import { FEES_SHEET_NAME, FEES_SPREADSHEET_ID } from "@/config/sheet-maps";
import { fetchFeesRows } from "@/lib/fees";
import { auth } from "@/auth";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function FeesPage() {
  const session = await auth();
  if (!session?.accessToken) {
    return null;
  }
  let data: Awaited<ReturnType<typeof fetchFeesRows>>;
  let loadError: string | null = null;
  try {
    data = await fetchFeesRows(session.accessToken);
  } catch (e) {
    loadError = e instanceof Error ? e.message : "Could not load sheet";
    data = { headers: [], rows: [] };
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <Link href="/dashboard" className="text-sm text-emerald-800 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">Fees (Sheet sync)</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Spreadsheet <code className="rounded bg-zinc-100 px-1">{FEES_SPREADSHEET_ID}</code>, tab{" "}
          <code className="rounded bg-zinc-100 px-1">{FEES_SHEET_NAME}</code>. Set{" "}
          <code className="rounded bg-zinc-100 px-1">SPREADSHEET_FEES_TAB</code> if your tab name differs.
        </p>
      </div>

      {loadError && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <strong>Could not read the sheet.</strong> {loadError} — check sharing with your Google account and the tab
          name env var.
        </div>
      )}

      <FeesTable headers={data.headers} rows={data.rows} />
    </div>
  );
}
