import Link from "next/link";

export default function AdmissionPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <Link href="/dashboard" className="text-sm text-emerald-800 hover:underline">
        ← Dashboard
      </Link>
      <h1 className="text-2xl font-semibold text-zinc-900">Admission pipeline</h1>
      <p className="text-zinc-600">
        This section will map to a dedicated applicants tab (or workbook) with stages such as inquiry, documents,
        interview, offer, and enrolled. Point environment variables at that tab when it is ready.
      </p>
      <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">
        <p className="font-medium text-zinc-800">Planned env keys</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>
            <code className="rounded bg-zinc-100 px-1">SPREADSHEET_ADMISSION_ID</code> — spreadsheet id
          </li>
          <li>
            <code className="rounded bg-zinc-100 px-1">SPREADSHEET_ADMISSION_TAB</code> — worksheet name
          </li>
        </ul>
      </div>
    </div>
  );
}
