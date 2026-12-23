import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "bict_session";
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET);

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
    const { payload } = await jwtVerify(token, key());
    return { id: payload.id as number, email: payload.email as string, name: payload.name as string };
  } catch {
    return null;
  }
}
