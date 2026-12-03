// Wakes the backend before the website is built, so pre-rendered pages get the database content.
// A free Render service sleeps when idle and takes 30-60 s to start; the site's content requests time out after
// 4 s and would quietly fall back to the built-in content. Never fails the build: without HALCER_API_URL, or if
// the backend doesn't answer in time, it prints a warning and the build continues with the built-in content.
const base = (process.env.HALCER_API_URL || "").replace(/\/+$/, "");
if (!base) {
  console.log("[wake-backend] HALCER_API_URL not set: building with the built-in content.");
  process.exit(0);
}
const deadline = Date.now() + 120_000;
for (let attempt = 1; Date.now() < deadline; attempt++) {
  try {
    const res = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(20_000) });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.database === "up") {
      console.log(`[wake-backend] Backend is up (attempt ${attempt}): building with the database content.`);
      process.exit(0);
    }
    console.log(`[wake-backend] Attempt ${attempt}: HTTP ${res.status}, database ${body.database ?? "?"}; retrying...`);
  } catch (err) {
    console.log(`[wake-backend] Attempt ${attempt}: ${err instanceof Error ? err.message : err}; retrying...`);
  }
  await new Promise((r) => setTimeout(r, 5_000));
}
console.warn("[wake-backend] WARNING: backend did not answer within 2 minutes; building with the built-in content.");
