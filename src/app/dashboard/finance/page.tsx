import {
  FINANCE_SPREADSHEET_ID,
  FINANCE_SUMMARY_RANGE,
} from "@/config/sheet-maps";
import { fetchFinanceSummary } from "@/lib/finance";
import { auth } from "@/auth";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const session = await auth();
  if (!session?.accessToken) {
    return null;
  }
  let values: string[][] = [];
  let err: string | null = null;
  try {
    values = await fetchFinanceSummary(session.accessToken);
  } catch (e) {
    err = e instanceof Error ? e.message : "Load error";
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <Link href="/dashboard" className="text-sm text-emerald-800 hover:underline">
        ← Dashboard
      </Link>
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Finance (read-only)</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Spreadsheet <code className="rounded bg-zinc-100 px-1">{FINANCE_SPREADSHEET_ID}</code>, range{" "}
          <code className="rounded bg-zinc-100 px-1">{FINANCE_SUMMARY_RANGE}</code>. Override with{" "}
          <code className="rounded bg-zinc-100 px-1">FINANCE_SUMMARY_RANGE</code>.
        </p>
      </div>
      {err && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">{err}</div>
      )}
      <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
        <table className="min-w-full border-collapse text-left text-sm">
          <tbody>
            {values.length === 0 ? (
              <tr>
                <td className="px-3 py-8 text-center text-zinc-500">No data in this range.</td>
              </tr>
            ) : (
              values.map((row, ri) => (
                <tr key={ri} className="border-b border-zinc-100 last:border-0">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 align-top text-zinc-800">
                      {String(cell ?? "")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
