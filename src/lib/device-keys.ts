import "server-only";
import { createHash, randomBytes } from "node:crypto";

// Crockford base32 without I, L, O, U: easy to read aloud and type on a module.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** A new key code such as BICT-7KQ4-M2XP-9VHD-R3TW (80 random bits). */
export function newKeyCode() {
  const bytes = randomBytes(16);
  let out = "";
  for (let i = 0; i < 16; i++) out += ALPHABET[bytes[i] % 32];
  return `BICT-${out.match(/.{4}/g)!.join("-")}`;
}

/** Normalise what someone typed (case, spaces, dashes) before hashing. */
export const normaliseKey = (k: string) => k.toUpperCase().replace(/[^0-9A-Z]/g, "");

export const hashKey = (k: string) => createHash("sha256").update(normaliseKey(k)).digest("hex");

/** Last 4 characters, to help people tell keys apart. */
export const keyHint = (k: string) => normaliseKey(k).slice(-4);
