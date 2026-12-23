"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { hashKey, keyHint, newKeyCode } from "@/lib/device-keys";

export type AddState = { key?: string; serial?: string; name?: string; fieldErrors?: Record<string, string> } | undefined;

const AddInput = z.object({
  name: z.string().trim().min(2, "Give the module a name of at least 2 characters.").max(60, "Use 60 characters or fewer."),
  serial: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{4,32}$/, "Use the serial number printed on the module: 4 to 32 letters, digits or dashes."),
});

export async function addDevice(_: AddState, form: FormData): Promise<AddState> {
  const me = await requireUser();
  const parsed = AddInput.safeParse({ name: form.get("name"), serial: form.get("serial") });
  if (!parsed.success) {
    const f = z.flattenError(parsed.error).fieldErrors;
    return { fieldErrors: { name: f.name?.[0] ?? "", serial: f.serial?.[0] ?? "" } };
  }
  const [exists] = await db.select({ id: schema.devices.id }).from(schema.devices).where(eq(schema.devices.serial, parsed.data.serial));
  if (exists) return { fieldErrors: { serial: "A module with this serial number is already connected." } };

  const key = newKeyCode();
  await db.insert(schema.devices).values({ ...parsed.data, keyHash: hashKey(key), keyHint: keyHint(key), createdBy: me.name });
  revalidatePath("/devices");
  return { key, serial: parsed.data.serial, name: parsed.data.name };
}

export async function regenerateKey(id: number): Promise<{ key: string; serial: string; name: string } | { error: string }> {
  await requireUser();
  const [d] = await db.select().from(schema.devices).where(eq(schema.devices.id, id));
  if (!d) return { error: "This module no longer exists." };
  const key = newKeyCode();
  await db.update(schema.devices).set({ keyHash: hashKey(key), keyHint: keyHint(key) }).where(eq(schema.devices.id, id));
  revalidatePath("/devices");
  return { key, serial: d.serial, name: d.name };
}

export async function removeDevice(id: number) {
  await requireUser();
  await db.delete(schema.devices).where(eq(schema.devices.id, id));
  revalidatePath("/devices");
}
