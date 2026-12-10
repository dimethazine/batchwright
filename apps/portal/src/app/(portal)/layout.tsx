import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { logout } from "@/app/login/actions";
import { requireUser } from "@/lib/session";

async function SignedInAs() {
  const user = await requireUser();
  return (
    <div className="flex items-center gap-4 text-sm text-gray-600">
      <span>{user.email}</span>
      <form action={logout}>
        <button type="submit" className="text-blue-700 hover:text-blue-900 hover:underline">Sign out</button>
      </form>
    </div>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-15 max-w-[1200px] items-center justify-between gap-4 px-6">
          <Link href="/locations" className="flex items-center gap-2.5 font-bold">
            <Logo /> Northwind Admin
          </Link>
          <Suspense fallback={null}>
            <SignedInAs />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-6 py-8">{children}</main>
    </div>
  );
}
