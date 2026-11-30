import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Default OpenNext setup for Cloudflare Workers. The site's pages are pre-rendered at build time and served
// as static assets, so no R2 incremental cache is needed (add one here if pages start using revalidation).
export default defineCloudflareConfig({});
