// Signed session cookie, shared by the proxy and the route handlers.
// Uses Web Crypto (HMAC-SHA256) so it runs anywhere Next.js does, with no extra dependencies.

export const SESSION_COOKIE = "opsdesk_session";
/** Readable by the browser for display only (name, role). The server never trusts it. */
export const WHO_COOKIE = "opsdesk_who";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type SessionRole = "AGENT" | "SUPERVISOR";
export interface SessionPayload {
  uid: string;
  role: SessionRole;
  /** Expiry, seconds since epoch. */
  exp: number;
}
export interface WhoCookie {
  name: string;
  email: string;
  role: SessionRole;
}

const enc = new TextEncoder();
let keyPromise: Promise<CryptoKey> | null = null;

function signingKey(): Promise<CryptoKey> {
  if (!keyPromise) {
    // SESSION_SECRET if set; otherwise derived from DATABASE_URL, which is already a server-only secret.
    const secret = process.env.SESSION_SECRET || process.env.DATABASE_URL;
    if (!secret) throw new Error("Set SESSION_SECRET (or DATABASE_URL) to sign sessions");
    keyPromise = crypto.subtle.importKey("raw", enc.encode(`opsdesk-session:v1:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, [
      "sign",
      "verify",
    ]);
  }
  return keyPromise;
}

function toB64Url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encodeJson(value: unknown): string {
  return toB64Url(enc.encode(JSON.stringify(value)));
}
export function decodeJson<T>(s: string): T | null {
  try {
    return JSON.parse(new TextDecoder().decode(fromB64Url(s))) as T;
  } catch {
    return null;
  }
}

export async function signSession(uid: string, role: SessionRole): Promise<string> {
  const payload: SessionPayload = { uid, role, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE };
  const body = encodeJson(payload);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await signingKey(), enc.encode(body)));
  return `${body}.${toB64Url(sig)}`;
}

/** Returns the payload if the token is genuine and unexpired, otherwise null. */
export async function verifySession(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  let ok = false;
  try {
    ok = await crypto.subtle.verify("HMAC", await signingKey(), fromB64Url(sig), enc.encode(body));
  } catch {
    return null;
  }
  if (!ok) return null;
  const p = decodeJson<SessionPayload>(body);
  if (!p || typeof p.uid !== "string" || (p.role !== "AGENT" && p.role !== "SUPERVISOR")) return null;
  if (typeof p.exp !== "number" || p.exp < Date.now() / 1000) return null;
  return p;
}

/** Reads one cookie from a raw Cookie header. */
export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > -1 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return undefined;
}

/** Only same-site paths are allowed as a post-sign-in destination. */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\") || next.startsWith("/sign-in")) return "/";
  return next;
}
