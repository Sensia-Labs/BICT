import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { CalendarDays, KeyRound, UserRound } from "lucide-react";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/ui";
import { PasswordForm, ProfileForm } from "./forms";

const longDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const time = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

function since(d: Date) {
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days < 1) return "today";
  if (days < 60) return `${days} day${days > 1 ? "s" : ""} ago`;
  const months = Math.floor(days / 30.4);
  return months < 24 ? `${months} months ago` : `${Math.floor(months / 12)} years ago`;
}

async function Profile() {
  const me = await requireUser();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, me.id));
  if (!user) return null;
  const initials = user.name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <aside className="h-fit rounded-2xl border border-line bg-white p-6">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand font-display text-2xl font-bold text-white">{initials}</span>
          <p className="mt-4 font-display text-xl font-semibold">{user.name}</p>
          <p className="text-sm text-ink-soft">{user.email}</p>
          <span className="mt-3 rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand">Care staff</span>
        </div>
        <dl className="mt-6 space-y-4 border-t border-line pt-6 text-sm">
          <Fact icon={<CalendarDays size={16} />} k="Account created" v={longDate(user.createdAt)} n={`at ${time(user.createdAt)}, ${since(user.createdAt)}`} />
          <Fact icon={<UserRound size={16} />} k="Profile last updated" v={user.updatedAt ? longDate(user.updatedAt) : "Never changed"} n={user.updatedAt ? `at ${time(user.updatedAt)}` : undefined} />
          <Fact icon={<KeyRound size={16} />} k="Password last changed" v={user.passwordChangedAt ? longDate(user.passwordChangedAt) : "Not since the account was created"} n={user.passwordChangedAt ? `at ${time(user.passwordChangedAt)}` : undefined} />
        </dl>
      </aside>

      <div className="space-y-6">
        <Panel title="Personal details">
          <p className="-mt-2 mb-5 text-sm text-ink-soft">Your name appears on alerts you acknowledge. You sign in with this email.</p>
          <ProfileForm name={user.name} email={user.email} />
        </Panel>
        <Panel title="Password">
          <p className="-mt-2 mb-5 text-sm text-ink-soft">Use at least 8 characters. You stay signed in on this device after the change.</p>
          <PasswordForm />
        </Panel>
      </div>
    </div>
  );
}

function Fact({ icon, k, v, n }: { icon: React.ReactNode; k: string; v: string; n?: string }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 text-ink-soft">{icon}</span>
      <div><dt className="text-ink-soft">{k}</dt><dd className="font-medium">{v}</dd>{n && <dd className="text-xs text-ink-soft">{n}</dd>}</div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profile" description="Your account details and password." />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-paper" />}><Profile /></Suspense>
    </>
  );
}
