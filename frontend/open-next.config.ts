import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Pages are pre-rendered at build time and served from Workers static assets, so a visit costs almost no Worker
// CPU (the Free plan allows 10 ms per request; rendering pages on every request ran over it and caused 500/1102
// errors). Cache interception answers from that cache before Next.js loads.
// The cache is filled by `opennextjs-cloudflare populateCache local` (a file copy into .open-next/assets), which
// `npm run build` runs: Cloudflare's deploy step is plain `wrangler deploy`, which would otherwise leave it empty.
// Trade-off: this cache is read-only. Content changed in the admin panel appears on the site after the next
// deploy, not within a minute. For live updates, switch to the R2 incremental cache (needs an R2 bucket binding).
export default {
  ...defineCloudflareConfig({
    incrementalCache: staticAssetsIncrementalCache,
    enableCacheInterception: true,
  }),
  // `npm run build` runs the OpenNext build (so Cloudflare's default build command works); OpenNext itself
  // must then call Next.js directly, not `npm run build`, or it would call itself in a loop.
  buildCommand: "npx next build",
};
