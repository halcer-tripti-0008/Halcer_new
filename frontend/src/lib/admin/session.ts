/**
 * Admin sign-in. Server-side only.
 *
 * The team signs in with the admin key (HALCER_ADMIN_KEY, the same value as the backend's ADMIN_API_KEY).
 * The browser only ever gets a signed, httpOnly session cookie, never the key itself. Changing the key signs
 * everyone out.
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "halcer_admin";
const MAX_AGE = 8 * 60 * 60; // 8 hours

const adminKey = () => process.env.HALCER_ADMIN_KEY ?? "";

/** The admin panel needs a key of at least 16 characters. */
export const adminConfigured = () => adminKey().length >= 16;

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time comparison of two equal-length hex strings. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Is this the admin key? Compares HMACs so the timing doesn't depend on the input. */
export async function checkAdminKey(input: string): Promise<boolean> {
  if (!adminConfigured()) return false;
  return safeEqual(await hmac("halcer-admin-check", input), await hmac("halcer-admin-check", adminKey()));
}

export async function startSession(): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const value = `${exp}.${await hmac(adminKey(), `session:${exp}`)}`;
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: MAX_AGE,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).set(COOKIE, "", { path: "/admin", maxAge: 0 });
}

export async function isSignedIn(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!exp || !sig || Number(exp) * 1000 < Date.now()) return false;
  return safeEqual(sig, await hmac(adminKey(), `session:${exp}`));
}

/** Call at the top of every admin page and server action. Sends signed-out visitors to the sign-in page. */
export async function requireAdmin(): Promise<void> {
  if (!(await isSignedIn())) redirect("/admin/login");
}
