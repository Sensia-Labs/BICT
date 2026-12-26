"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { SESSION_COOKIE, signSession } from "@/lib/session";
import { rateLimit, rateLimitReset } from "@/lib/rate-limit";

const BCRYPT_COST = 12;

/** Best-effort client IP, for per-client rate limiting. */
async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

const LoginInput = z.object({ email: z.email(), password: z.string().min(1) });

export async function login(_: { error?: string } | undefined, form: FormData) {
  // Throttle sign-in attempts so passwords cannot be guessed at speed.
  const ip = await clientIp();
  const limit = rateLimit(`login:${ip}`, 8, 300);
  if (!limit.ok) return { error: `Too many attempts. Try again in ${Math.ceil(limit.retryAfterS / 60)} min.` };

  const parsed = LoginInput.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Enter a valid email and password." };
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, parsed.data.email.toLowerCase()));
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { error: "Incorrect email or password." };
  }
  rateLimitReset(`login:${ip}`);
  const token = await signSession({ id: user.id, email: user.email, name: user.name });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 12,
  });
  redirect("/dashboard");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function acknowledgeAlert(id: number) {
  const user = await requireUser();
  await db.update(schema.alerts).set({ acknowledgedAt: new Date(), acknowledgedBy: user.name })
    .where(eq(schema.alerts.id, id));
  revalidatePath("/alerts");
}

export async function setGpsEnabled(enabled: boolean) {
  await requireUser();
  await db.insert(schema.settings).values({ id: 1, gpsEnabled: enabled })
    .onConflictDoUpdate({ target: schema.settings.id, set: { gpsEnabled: enabled } });
  revalidatePath("/settings");
}

// ---- Profile ----

export type FormState = { ok?: string; error?: string; fieldErrors?: Record<string, string> } | undefined;

const ProfileInput = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(80, "Use 80 characters or fewer."),
  email: z.email("Enter a valid email address.").transform((e) => e.toLowerCase()),
});

async function refreshSession(user: { id: number; email: string; name: string }) {
  const token = await signSession(user);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 12,
  });
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser();
  const parsed = ProfileInput.safeParse({ name: form.get("name"), email: form.get("email") });
  if (!parsed.success) {
    const f = parsed.error.flatten().fieldErrors;
    return { fieldErrors: { name: f.name?.[0] ?? "", email: f.email?.[0] ?? "" } };
  }
  const { name, email } = parsed.data;
  if (email !== me.email) {
    const [taken] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email));
    if (taken && taken.id !== me.id) return { fieldErrors: { email: "Another account already uses this email." } };
  }
  await db.update(schema.users).set({ name, email, updatedAt: new Date() }).where(eq(schema.users.id, me.id));
  await refreshSession({ id: me.id, name, email });
  revalidatePath("/", "layout");
  return { ok: "Profile saved." };
}

const PasswordInput = z.object({
  current: z.string().min(1, "Enter your current password."),
  next: z.string().min(8, "Use at least 8 characters.").max(128, "Use 128 characters or fewer."),
  confirm: z.string(),
}).refine((v) => v.next === v.confirm, { path: ["confirm"], message: "The two new passwords do not match." });

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser();
  const limit = rateLimit(`pwd:${me.id}`, 6, 300);
  if (!limit.ok) return { fieldErrors: { current: `Too many attempts. Try again in ${Math.ceil(limit.retryAfterS / 60)} min.` } };
  const parsed = PasswordInput.safeParse({ current: form.get("current"), next: form.get("next"), confirm: form.get("confirm") });
  if (!parsed.success) {
    const f = parsed.error.flatten().fieldErrors;
    return { fieldErrors: { current: f.current?.[0] ?? "", next: f.next?.[0] ?? "", confirm: f.confirm?.[0] ?? "" } };
  }
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, me.id));
  if (!user || !(await bcrypt.compare(parsed.data.current, user.passwordHash))) {
    return { fieldErrors: { current: "This is not your current password." } };
  }
  if (await bcrypt.compare(parsed.data.next, user.passwordHash)) {
    return { fieldErrors: { next: "Choose a password different from the current one." } };
  }
  await db.update(schema.users)
    .set({ passwordHash: await bcrypt.hash(parsed.data.next, BCRYPT_COST), passwordChangedAt: new Date() })
    .where(eq(schema.users.id, me.id));
  revalidatePath("/profile");
  return { ok: "Password changed." };
}
