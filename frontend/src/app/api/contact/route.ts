import { adminApi, apiConfigured } from "@/lib/admin/backend";
import { clientIp, isJsonRequest, isPlainObject, isSameOrigin, rateLimit } from "@/lib/security";

// Resend's send-email endpoint; RESEND_API_URL can point elsewhere for local testing.
const RESEND_URL = process.env.RESEND_API_URL || "https://api.resend.com/emails";

const TO = process.env.CONTACT_TO || "hello@halcer.com";
const FROM = process.env.CONTACT_FROM || "Halcer Website <onboarding@resend.dev>";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

type Enquiry = { name: string; email: string; interest: string; phone: string; message: string };

/** Emails the enquiry to CONTACT_TO through Resend. "off" when RESEND_API_KEY isn't set. */
async function emailEnquiry(e: Enquiry): Promise<"sent" | "off" | "failed"> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return "off";
  const rows: [string, string][] = [
    ["Name", e.name],
    ["Email", e.email],
    ["Interested in", e.interest || "—"],
    ["Phone", e.phone || "—"],
  ];
  const html =
    `<h2>New enquiry from the Halcer website</h2>` +
    `<table cellpadding="6">${rows.map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v)}</td></tr>`).join("")}</table>` +
    `<h3>Message</h3><p style="white-space:pre-wrap">${esc(e.message || "(no message)")}</p>`;
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nMessage:\n${e.message || "(no message)"}`;
  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: e.email,
        subject: `Website enquiry from ${e.name}${e.interest ? ` — ${e.interest}` : ""}`,
        html,
        text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) return "sent";
    console.error("Contact email failed", res.status, await res.text().catch(() => ""));
  } catch (err) {
    console.error("Contact email failed", err);
  }
  return "failed";
}

/** Saves the enquiry in the database (Admin → Enquiries). "off" when the backend isn't connected. */
async function saveEnquiry(e: Enquiry, emailed: boolean): Promise<"saved" | "off" | "failed"> {
  if (!apiConfigured() || !process.env.HALCER_ADMIN_KEY) return "off";
  const res = await adminApi("POST", "/enquiries", { ...e, emailed });
  if (res.ok) return "saved";
  console.error("Saving the enquiry failed", res.status, res.error);
  return "failed";
}

/**
 * Contact form: emails the enquiry to CONTACT_TO (default hello@halcer.com) through Resend and saves it in the
 * database, where the team reads it under Admin → Enquiries. The visitor gets "sent" if either worked, so a
 * message is never lost just because one of the two is down or not set up.
 */
export async function POST(request: Request) {
  // Only this site's own pages may post here (blocks cross-site form posts and scripted spam).
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden." }, { status: 403 });
  if (!isJsonRequest(request)) return Response.json({ error: "Invalid request." }, { status: 415 });
  if (!rateLimit(`contact:${clientIp(request)}`, 5, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!isPlainObject(parsed)) throw new Error("not an object");
    body = parsed;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Hidden field that real visitors never fill in: silently accept and drop bot posts.
  if (clean(body.website, 200)) return Response.json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const interest = clean(body.interest, 120);
  const phone = clean(body.phone, 60);
  const message = clean(body.message, 5000);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Please enter your name and a valid email address." }, { status: 400 });
  }

  const enquiry: Enquiry = { name, email, interest, phone, message };
  const emailed = await emailEnquiry(enquiry);
  const saved = await saveEnquiry(enquiry, emailed === "sent");

  if (emailed === "sent" || saved === "saved") return Response.json({ ok: true });
  if (emailed === "off" && saved === "off") {
    return Response.json({ error: "Email sending is not set up yet." }, { status: 503 });
  }
  return Response.json({ error: "We could not send your message. Please try again." }, { status: 502 });
}
