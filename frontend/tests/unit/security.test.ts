// Unit tests for the request guards. Run: npm run test:unit (Node's built-in runner, no extra packages).
import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";
import {
  clientIp,
  isJsonRequest,
  isPlainObject,
  isResumeFile,
  isSameOrigin,
  rateLimit,
  resetRateLimits,
  SLUG_PATTERN,
} from "../../src/lib/security.ts";

const SITE = "https://halcer.example/api/contact";
const req = (headers: Record<string, string>, url = SITE) => new Request(url, { method: "POST", headers });

describe("isSameOrigin (CSRF)", () => {
  test("accepts a post from the site itself", () => {
    assert.equal(isSameOrigin(req({ origin: "https://halcer.example" })), true);
    assert.equal(isSameOrigin(req({ referer: "https://halcer.example/contact" })), true);
  });
  test("refuses other sites, look-alikes and missing headers", () => {
    for (const origin of ["https://evil.example", "https://halcer.example.evil.com", "http://halcer.example:8080", "null", "not a url"]) {
      assert.equal(isSameOrigin(req({ origin })), false, origin);
    }
    assert.equal(isSameOrigin(req({})), false);
  });
  test("Origin wins over Referer", () => {
    assert.equal(isSameOrigin(req({ origin: "https://evil.example", referer: "https://halcer.example/" })), false);
  });
});

describe("isJsonRequest", () => {
  test("only application/json", () => {
    assert.equal(isJsonRequest(req({ "content-type": "application/json; charset=utf-8" })), true);
    for (const ct of ["text/plain", "application/x-www-form-urlencoded", "multipart/form-data", ""]) {
      assert.equal(isJsonRequest(req(ct ? { "content-type": ct } : {})), false, ct);
    }
  });
});

describe("isPlainObject", () => {
  test("rejects null, arrays and primitives", () => {
    assert.equal(isPlainObject({ a: 1 }), true);
    for (const v of [null, [], [1], 1, "x", true, undefined]) assert.equal(isPlainObject(v), false, String(v));
  });
});

describe("clientIp", () => {
  test("prefers Cloudflare's header, then the first forwarded address", () => {
    assert.equal(clientIp(req({ "cf-connecting-ip": "1.1.1.1", "x-forwarded-for": "2.2.2.2" })), "1.1.1.1");
    assert.equal(clientIp(req({ "x-forwarded-for": "3.3.3.3, 4.4.4.4" })), "3.3.3.3");
    assert.equal(clientIp(req({})), "unknown");
  });
});

describe("rateLimit", () => {
  beforeEach(() => resetRateLimits());
  test("allows up to the limit, then blocks within the window", () => {
    const t = 1_000_000;
    for (let i = 0; i < 5; i++) assert.equal(rateLimit("k", 5, 60_000, t + i), true);
    assert.equal(rateLimit("k", 5, 60_000, t + 10), false);
  });
  test("frees up after the window and keeps keys separate", () => {
    const t = 2_000_000;
    for (let i = 0; i < 3; i++) rateLimit("a", 3, 1000, t);
    assert.equal(rateLimit("a", 3, 1000, t + 1), false);
    assert.equal(rateLimit("b", 3, 1000, t + 1), true);
    assert.equal(rateLimit("a", 3, 1000, t + 1001), true);
  });
});

describe("isResumeFile (content sniffing)", () => {
  const bytes = (...b: number[]) => new Uint8Array([...b, 0, 0, 0, 0]);
  test("accepts real PDF, DOC and DOCX signatures", () => {
    assert.equal(isResumeFile(new TextEncoder().encode("%PDF-1.7 ..."), "pdf"), true);
    assert.equal(isResumeFile(bytes(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1), "doc"), true);
    assert.equal(isResumeFile(bytes(0x50, 0x4b, 0x03, 0x04), "docx"), true);
  });
  test("refuses renamed programs, scripts, empty files and mismatched types", () => {
    assert.equal(isResumeFile(new TextEncoder().encode("MZ\x90 program"), "pdf"), false);
    assert.equal(isResumeFile(new TextEncoder().encode("<script>alert(1)</script>"), "docx"), false);
    assert.equal(isResumeFile(new Uint8Array(), "pdf"), false);
    assert.equal(isResumeFile(new TextEncoder().encode("%PDF-1.7"), "docx"), false);
    assert.equal(isResumeFile(new TextEncoder().encode("%PDF-1.7"), "exe"), false);
  });
});

describe("SLUG_PATTERN (injection through admin URLs)", () => {
  test("only lowercase words joined by single hyphens", () => {
    for (const ok of ["nec", "staff-engineer-2"]) assert.match(ok, SLUG_PATTERN);
    for (const bad of ["../roles/x", "x?permanent=true", "$ne", "A", "a--b", "-a", "a b", "a/b", ""]) {
      assert.doesNotMatch(bad, SLUG_PATTERN, bad);
    }
  });
});
