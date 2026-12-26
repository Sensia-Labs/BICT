import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession } from "./session";

export async function currentUser() {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

/** For API route handlers: the signed-in user, or a 401 Response to return. */
export async function requireApiUser() {
  const user = await currentUser();
  if (!user) return { user: null, res: Response.json({ error: "unauthorized" }, { status: 401 }) };
  return { user, res: null as null };
}
