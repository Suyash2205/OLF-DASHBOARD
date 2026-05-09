import { auth, signOut } from "@/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/api/auth/signin?callbackUrl=/dashboard");
  }

  return (
    <div className="min-h-full bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="font-semibold text-zinc-900">
              OLF Portal
            </Link>
            <nav className="flex flex-wrap gap-4 text-sm text-zinc-600">
              <Link href="/dashboard/fees" className="hover:text-zinc-900">
                Fees
              </Link>
              <Link href="/dashboard/admission" className="hover:text-zinc-900">
                Admission
              </Link>
              <Link href="/dashboard/finance" className="hover:text-zinc-900">
                Finance
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="max-w-[200px] truncate text-zinc-500" title={session.user.email ?? ""}>
              {session.user.email}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-zinc-800 hover:bg-zinc-50"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
