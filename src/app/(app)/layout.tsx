import Link from "next/link";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { Brand } from "@/components/brand";
import { Nav } from "@/components/nav";
import { logout } from "@/app/actions";
import { requireUser } from "@/lib/auth";

async function UserBlock() {
  const user = await requireUser();
  const initials = user.name.split(" ").map((p) => p[0]).join("").slice(0, 2);
  return (
    <div className="flex items-center gap-3">
      <Link href="/profile" className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 -m-1 hover:bg-white" title="Your profile">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">{initials}</span>
      <div className="hidden min-w-0 flex-1 lg:block">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-ink-soft">{user.email}</p>
      </div>
      </Link>
      <form action={logout}>
        <button aria-label="Sign out" title="Sign out" className="rounded-md p-2 text-ink-soft hover:bg-white hover:text-ink">
          <LogOut size={16} />
        </button>
      </form>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur lg:h-screen lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
        <Brand href="/dashboard" />
        <div className="lg:flex-1"><Nav /></div>
        <Suspense><UserBlock /></Suspense>
      </aside>
      <main className="min-w-0 bg-white px-4 py-6 sm:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
