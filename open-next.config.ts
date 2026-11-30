import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Default OpenNext setup for Cloudflare Workers. The site's pages are pre-rendered at build time and served
// as static assets, so no R2 incremental cache is needed (add one here if pages start using revalidation).
export default {
  ...defineCloudflareConfig({}),
  // `npm run build` runs the OpenNext build (so Cloudflare's default build command works); OpenNext itself
  // must then call Next.js directly, not `npm run build`, or it would call itself in a loop.
  buildCommand: "npx next build",
};
