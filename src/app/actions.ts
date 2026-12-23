"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { SESSION_COOKIE, signSession } from "@/lib/session";

const LoginInput = z.object({ email: z.email(), password: z.string().min(1) });

export async function login(_: { error?: string } | undefined, form: FormData) {
  const parsed = LoginInput.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Enter a valid email and password." };
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, parsed.data.email.toLowerCase()));
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { error: "Incorrect email or password." };
  }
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
