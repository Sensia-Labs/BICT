import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "bict_session";

/*
 * The session secret must be set and reasonably long. If it is missing or weak,
 * cookies would be signed with a predictable key and anyone could forge a
 * session, so we fail fast instead of starting in an insecure state.
 */
let cached: Uint8Array | null = null;
function key() {
  if (cached) return cached;
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET is missing or too short. Set it to a random string of at least 32 characters.");
  }
  cached = new TextEncoder().encode(secret);
  return cached;
}

export interface SessionUser { id: number; email: string; name: string }

export async function signSession(user: SessionUser) {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(key());
}

export async function verifySession(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return { id: payload.id as number, email: payload.email as string, name: payload.name as string };
  } catch {
    return null;
  }
}
