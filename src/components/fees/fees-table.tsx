"use client";

import type { FeeRow } from "@/lib/fees";
import { updateFeesRowAction } from "@/app/dashboard/fees/actions";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Props = {
  headers: string[];
  rows: FeeRow[];
};

export function FeesTable({ headers, rows }: Props) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [standard, setStandard] = useState("");
  const [pending, setPending] = useState("");
  const [editing, setEditing] = useState<FeeRow | null>(null);
  const [form, setForm] = useState({
    parentsTook: "",
    pending: "",
    reason: "",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const standards = useMemo(() => {
    const s = new Set<string>();
    for (const r of rows) {
      if (r.standard.trim()) s.add(r.standard.trim());
    }
    return [...s].sort();
  }, [rows]);

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (ql && !r.name.toLowerCase().includes(ql)) return false;
      if (standard && r.standard.trim() !== standard) return false;
      if (pending) {
        const p = r.pending.trim().toLowerCase();
        if (pending === "yes" && p !== "yes") return false;
        if (pending === "no" && p === "yes") return false;
      }
      return true;
    });
  }, [rows, q, standard, pending]);

  function openEdit(row: FeeRow) {
    setEditing(row);
    setForm({
      parentsTook: row.parentsTook,
      pending: row.pending,
      reason: row.reason,
    });
    setMessage(null);
  }

  function save() {
    if (!editing) return;
    startTransition(async () => {
      const res = await updateFeesRowAction({
        sheetRow: editing.sheetRow,
        parentsTook: form.parentsTook,
        pending: form.pending,
        reason: form.reason,
      });
      if ("error" in res && res.error) {
        setMessage(res.error);
        return;
      }
      setMessage("Saved to Google Sheet.");
      setEditing(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-600">Search name</span>
          <input
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Type to filter…"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-600">Standard</span>
          <select
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900"
            value={standard}
            onChange={(e) => setStandard(e.target.value)}
          >
            <option value="">All</option>
            {standards.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-600">Pending</span>
          <select
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900"
            value={pending}
            onChange={(e) => setPending(e.target.value)}
          >
            <option value="">All</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>
      </div>

      {message && (
        <p className="text-sm text-zinc-700" role="status">
          {message}
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border border-zinc-200">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-zinc-100 text-zinc-800">
            <tr>
              {(headers.length ? headers : ["Sr", "Name", "Std", "Year", "Date", "Parents", "Pending", "Reason"]).map(
                (h, i) => (
                  <th key={i} className="px-3 py-2 font-medium">
                    {h}
                  </th>
                ),
              )}
              <th className="px-3 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.sheetRow} className="border-t border-zinc-100 odd:bg-white even:bg-zinc-50/80">
                <td className="px-3 py-2">{r.serial}</td>
                <td className="px-3 py-2 font-medium text-zinc-900">{r.name}</td>
                <td className="px-3 py-2">{r.standard}</td>
                <td className="px-3 py-2">{r.year}</td>
                <td className="px-3 py-2">{r.givenDate}</td>
                <td className="px-3 py-2">{r.parentsTook}</td>
                <td className="px-3 py-2">{r.pending}</td>
                <td className="px-3 py-2">{r.reason}</td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    className="rounded-md bg-zinc-900 px-2 py-1 text-xs font-medium text-white hover:bg-zinc-800"
                    onClick={() => openEdit(r)}
                  >
                    Edit F–H
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-zinc-500">
        Showing {filtered.length} of {rows.length} rows (sheet row numbers preserved for writes).
      </p>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-zinc-900">Update fee fields</h3>
            <p className="mt-1 text-sm text-zinc-600">
              {editing.name} (sheet row {editing.sheetRow}) — columns Parents took, Pending, Reason
            </p>
            <div className="mt-4 space-y-3">
              <label className="flex flex-col gap-1 text-sm">
                <span>Parents took</span>
                <input
                  className="rounded-md border border-zinc-300 px-3 py-2"
                  value={form.parentsTook}
                  onChange={(e) => setForm((f) => ({ ...f, parentsTook: e.target.value }))}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span>Pending</span>
                <input
                  className="rounded-md border border-zinc-300 px-3 py-2"
                  value={form.pending}
                  onChange={(e) => setForm((f) => ({ ...f, pending: e.target.value }))}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span>Reason for leaving</span>
                <input
                  className="rounded-md border border-zinc-300 px-3 py-2"
                  value={form.reason}
                  onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-zinc-300 px-4 py-2 text-sm"
                onClick={() => setEditing(null)}
                disabled={isPending}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
                onClick={save}
                disabled={isPending}
              >
                {isPending ? "Saving…" : "Save to Sheet"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
