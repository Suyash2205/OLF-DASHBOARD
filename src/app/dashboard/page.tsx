import { auth } from "@/auth";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const session = await auth();
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Welcome</h1>
        <p className="mt-2 text-zinc-600">
          Signed in as <span className="font-medium">{session?.user?.email}</span>. Use the sections below to work
          with Google Sheets-backed data.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        <li>
          <Link
            href="/dashboard/fees"
            className="block rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow"
          >
            <h2 className="font-semibold text-zinc-900">Fees</h2>
            <p className="mt-1 text-sm text-zinc-600">Search, filter, and update fee status columns on the fees sheet.</p>
          </Link>
        </li>
        <li>
          <Link
            href="/dashboard/admission"
            className="block rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow"
          >
            <h2 className="font-semibold text-zinc-900">Admission</h2>
            <p className="mt-1 text-sm text-zinc-600">Pipeline placeholder until your applicant tab is connected.</p>
          </Link>
        </li>
        <li className="sm:col-span-2">
          <Link
            href="/dashboard/finance"
            className="block rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow"
          >
            <h2 className="font-semibold text-zinc-900">Finance</h2>
            <p className="mt-1 text-sm text-zinc-600">Read-only snapshot from the finance workbook Summary range.</p>
          </Link>
        </li>
      </ul>
    </div>
  );
}
