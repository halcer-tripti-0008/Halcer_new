// Integration tests against a running site. Run: npm run build:next && npm start, then
//   BASE_URL=http://localhost:3000 npm run test:integration
// They never send a real email or application: every form post here is one the site must refuse.
import assert from "node:assert/strict";
import { describe, test } from "node:test";

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
const ORIGIN = new URL(BASE).origin;
// Against localhost each request gets its own fake visitor IP, so one test's rate limit doesn't affect the next.
// Cloudflare refuses requests that forge cf-connecting-ip (error 1000), so against the live site every request
// comes from your real IP: the rate limit then kicks in part-way, and 429 also counts as a correct refusal.
const LIVE = !["localhost", "127.0.0.1"].includes(new URL(BASE).hostname);
let ipCounter = 0;
const ip = () => `198.51.100.${(ipCounter++ % 250) + 1}`;
/** The status a refusal should have; against the live site a rate-limit 429 is an equally valid refusal. */
const refused = (status, expected) => status === expected || (LIVE && status === 429);
const get = (path, init = {}) => fetch(BASE + path, { redirect: "manual", ...init });
const post = (path, body, headers = {}) =>
  fetch(BASE + path, { method: "POST", redirect: "manual", body, headers: { ...(LIVE ? {} : { "cf-connecting-ip": ip() }), ...headers } });
const json = (o) => JSON.stringify(o);

describe("pages", () => {
  for (const path of ["/", "/about", "/services", "/services/ai-genai-engineering", "/case-studies", "/projects/llm-prompt-evaluation",
    "/insights", "/insights/genai-in-production", "/careers", "/careers/staff-distributed-systems-engineer", "/contact",
    "/privacy", "/terms", "/cookies"]) {
    test(`${path} renders with a canonical URL`, async () => {
      const r = await get(path);
      assert.equal(r.status, 200);
      assert.match(await r.text(), new RegExp(`<link rel="canonical" href="[^"]*${path === "/" ? "" : path}"`));
    });
  }
  test("unknown pages are real 404s with the branded page", async () => {
    for (const path of ["/nope", "/services/nope", "/insights/nope", "/careers/nope", "/projects/nope"]) {
      const r = await get(path);
      assert.equal(r.status, 404, path);
      assert.match(await r.text(), /find that page/, path);
    }
  });
  test("traversal and odd paths never 500", async () => {
    for (const path of ["/projects/%2e%2e%2fadmin", "/careers/..%2f..%2fadmin", "/insights/%3Cscript%3E", "/" + "a".repeat(2000)]) {
      const r = await get(path);
      assert.ok(r.status < 500, `${path} -> ${r.status}`);
    }
  });
  test("/projects redirects to /case-studies", async () => {
    const r = await get("/projects");
    assert.ok([307, 308].includes(r.status));
    assert.match(r.headers.get("location"), /\/case-studies$/);
  });
});

describe("security headers and redirects", () => {
  test("pages and APIs send the security headers", async () => {
    for (const path of ["/", "/api/contact"]) {
      const h = (await get(path)).headers;
      assert.match(h.get("strict-transport-security") ?? "", /max-age=\d+/, path);
      assert.equal(h.get("x-frame-options"), "DENY", path);
      assert.equal(h.get("x-content-type-options"), "nosniff", path);
      assert.match(h.get("content-security-policy") ?? "", /frame-ancestors 'none'/, path);
      assert.equal(h.get("x-powered-by"), null, path);
    }
  });
  test("plain http is redirected to https", async () => {
    // Live: a real http:// request (Cloudflare overwrites a forged X-Forwarded-Proto). Local: simulate the proxy header.
    const r = LIVE
      ? await fetch(BASE.replace(/^https:/, "http:") + "/about", { redirect: "manual" })
      : await get("/about", { headers: { "x-forwarded-proto": "http" } });
    assert.equal(r.status, 308);
    assert.match(r.headers.get("location"), /^https:\/\/[^/]+\/about$/);
  });
  test("admin pages are never cached or indexed", async () => {
    const r = await get("/admin/login");
    assert.match(r.headers.get("cache-control") ?? "", /no-store/);
    assert.match(r.headers.get("x-robots-tag") ?? "", /noindex/);
  });
  test("robots.txt and sitemap.xml", async () => {
    assert.match(await (await get("/robots.txt")).text(), /Disallow: \/admin[\s\S]*Sitemap: /);
    const sitemap = await (await get("/sitemap.xml")).text();
    assert.ok((sitemap.match(/<loc>/g) ?? []).length >= 25);
  });
});

describe("/api/contact attack and edge cases", () => {
  const sameSite = { origin: ORIGIN, "content-type": "application/json" };
  test("refuses posts without an Origin (scripts, curl) and from other sites (CSRF)", async () => {
    assert.equal((await post("/api/contact", json({ name: "x", email: "a@b.co" }), { "content-type": "application/json" })).status, 403);
    assert.equal((await post("/api/contact", json({}), { origin: "https://evil.example", "content-type": "application/json" })).status, 403);
  });
  test("refuses text/plain and form posts (the cross-site form trick)", async () => {
    for (const [body, ct] of [[json({}), "text/plain"], ["name=x", "application/x-www-form-urlencoded"]]) {
      const r = await post("/api/contact", body, { origin: ORIGIN, "content-type": ct });
      assert.ok(refused(r.status, 415), `${ct} -> ${r.status}`);
    }
  });
  test("malformed bodies get 400, never 500", async () => {
    for (const body of ["null", "[]", "1", '"x"', "{bad", "[".repeat(100_000)]) {
      const r = await post("/api/contact", body, sameSite);
      assert.ok(refused(r.status, 400), `${body.slice(0, 10)} -> ${r.status}`);
    }
  });
  test("invalid names and emails get 400", async () => {
    for (const body of [{ name: "   ", email: "a@b.co" }, { name: "QA", email: "a@b" }, { name: "QA", email: "a@b.co\r\nBcc: x@y.co" }, { name: 1, email: "a@b.co" }]) {
      const r = await post("/api/contact", json(body), sameSite);
      assert.ok(refused(r.status, 400), `${json(body)} -> ${r.status}`);
    }
  });
  test("honeypot posts are accepted silently and sent nowhere", async () => {
    const r = await post("/api/contact", json({ website: "spam", name: "", email: "" }), sameSite);
    assert.ok(refused(r.status, 200), String(r.status));
  });
  test("rate limit: a burst from one visitor is cut off with 429", async () => {
    if (LIVE) {
      // Live: earlier tests already used this IP's allowance; a further burst must hit the limit.
      const codes = [];
      for (let i = 0; i < 8; i++) codes.push((await post("/api/contact", "null", sameSite)).status);
      assert.ok(codes.includes(429), `no 429 in ${codes}`);
      assert.ok(codes.every((c) => c === 400 || c === 429), String(codes));
      return;
    }
    // A visitor id unique to this run: the server remembers earlier runs' requests for the rest of the window.
    const headers = { ...sameSite, "cf-connecting-ip": `2001:db8::${Date.now().toString(16).slice(-4)}` };
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await post("/api/contact", "null", headers)).status);
    assert.deepEqual(codes, [400, 400, 400, 400, 400, 429]);
  });
  test("GET is not allowed", async () => {
    assert.equal((await get("/api/contact")).status, 405);
  });
});

describe("/api/apply attack and edge cases", () => {
  const form = (fields, file) => {
    const f = new FormData();
    for (const [k, v] of Object.entries(fields)) f.set(k, v);
    if (file) f.set("resume", new Blob([file.bytes]), file.name);
    return f;
  };
  const valid = { role: "staff-distributed-systems-engineer", firstName: "QA", lastName: "Test", email: "qa-test@example.com" };
  test("refuses cross-site and header-less posts", async () => {
    assert.equal((await post("/api/apply", form(valid))).status, 403);
    assert.equal((await post("/api/apply", form(valid), { origin: "https://evil.example" })).status, 403);
  });
  test("refuses a program renamed to .pdf", async () => {
    const r = await post("/api/apply", form(valid, { name: "cv.pdf", bytes: new TextEncoder().encode("MZ\x90 fake program") }), { origin: ORIGIN });
    assert.ok(refused(r.status, 400), String(r.status));
    if (r.status === 400) assert.match((await r.json()).error, /real PDF/);
  });
  test("refuses wrong types, empty and oversized files, unknown roles", async () => {
    const o = { origin: ORIGIN };
    const cases = [
      form(valid, { name: "cv.exe", bytes: new Uint8Array([1]) }),
      form(valid),
      form(valid, { name: "cv.pdf", bytes: new Uint8Array(4 * 1024 * 1024 + 1) }),
      form({ ...valid, role: "nope" }),
    ];
    for (const [i, body] of cases.entries()) {
      const r = await post("/api/apply", body, o);
      assert.ok(refused(r.status, 400), `case ${i} -> ${r.status}`);
    }
  });
});

describe("admin endpoints without a session", () => {
  test("upload refuses other sites and signed-out visitors", async () => {
    const f = new FormData();
    f.set("file", new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47])]), "a.png");
    assert.equal((await post("/admin/upload", f, { origin: "https://evil.example" })).status, 403);
    assert.equal((await post("/admin/upload", f, { origin: ORIGIN })).status, 401);
  });
  test("/admin sends signed-out visitors to the sign-in page", async () => {
    const r = await get("/admin");
    assert.ok([303, 307, 308].includes(r.status));
    assert.match(r.headers.get("location") ?? "", /\/admin\/login/);
  });
  test("forged server-action calls from another site are refused", async () => {
    // Next.js compares Origin with the host and aborts the action. It reports that as 500 (or 400 for an unknown
    // action id); either way nothing runs. What must never happen is a 2xx.
    const r = await post("/admin/login", "[]", { "next-action": "deadbeef", "content-type": "text/plain", origin: "https://evil.example" });
    assert.ok(r.status >= 400, String(r.status));
  });
});
