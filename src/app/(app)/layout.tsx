import { Suspense } from "react";
import { Nav } from "@/components/nav";
import { requireUser } from "@/lib/auth";

async function UserBadge() {
  const user = await requireUser();
  return <span className="hidden text-sm text-slate-500 md:inline">{user.name}</span>;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-sm font-bold text-white">B</div>
            <span className="font-semibold">B-ICT Monitor</span>
          </div>
          <Nav />
          <Suspense><UserBadge /></Suspense>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
