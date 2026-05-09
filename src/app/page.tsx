import Link from "next/link";
import { auth } from "@/auth";

export default async function Home() {
  const session = await auth();
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-100 px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-center text-2xl font-semibold text-zinc-900">OLF staff portal</h1>
        <p className="mt-2 text-center text-sm text-zinc-600">
          Admission and fees tools connected to your Google Sheets. Sign in with your school Google account.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          {session?.user ? (
            <>
              <p className="text-center text-sm text-zinc-600">
                Signed in as <span className="font-medium">{session.user.email}</span>
              </p>
              <Link
                href="/dashboard"
                className="flex h-11 items-center justify-center rounded-lg bg-emerald-800 text-sm font-medium text-white hover:bg-emerald-900"
              >
                Open dashboard
              </Link>
            </>
          ) : (
            <Link
              href="/api/auth/signin?callbackUrl=/dashboard"
              className="flex h-11 items-center justify-center rounded-lg bg-emerald-800 text-sm font-medium text-white hover:bg-emerald-900"
            >
              Sign in with Google
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
