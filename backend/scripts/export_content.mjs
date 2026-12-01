// Export the site's content (frontend/src/data/*.ts) to app/seed/*.json for `python -m app.seed`.
// Usage (from backend/):  node scripts/export_content.mjs      (Node 22.18+ / 23.6+, which run TypeScript directly)
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const dataDir = resolve(import.meta.dirname, "..", "..", "frontend", "src", "data");
const out = resolve(import.meta.dirname, "..", "app", "seed");
const tmp = mkdtempSync(join(tmpdir(), "halcer-export-"));

try {
  // Copy frontend/src/data and add ".ts" to relative imports so Node can load the files.
  cpSync(dataDir, tmp, { recursive: true });
  for (const f of readdirSync(tmp).filter((f) => f.endsWith(".ts"))) {
    const p = join(tmp, f);
    writeFileSync(p, readFileSync(p, "utf8").replace(/from "\.\/([\w-]+)"/g, 'from "./$1.ts"'));
  }
  const load = (f) => import(pathToFileURL(join(tmp, f)).href);
  const [{ CLIENTS }, { DOMAINS, ROLES, JOB_DETAILS }, { ARTICLES }, { CASE_STUDIES }] = await Promise.all(
    ["clients.ts", "careers.ts", "articles.ts", "projects.ts"].map(load),
  );

  const write = (name, data) => writeFileSync(join(out, `${name}.json`), JSON.stringify(data, null, 2) + "\n");
  const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  write("clients", CLIENTS.map((c) => ({ slug: slugify(c.name), ...c })));
  write("domains", DOMAINS.map(({ id, ...d }) => ({ slug: id, ...d })));
  write("roles", ROLES.map((r) => {
    const d = JOB_DETAILS[r.slug];
    return d
      ? { ...r, about: d.about, responsibilities: d.responsibilities, requirements: d.requirements, nice_to_have: d.niceToHave ?? [] }
      : r;
  }));
  write("articles", ARTICLES);
  write("case_studies", CASE_STUDIES);
  console.log(`clients ${CLIENTS.length}, domains ${DOMAINS.length}, roles ${ROLES.length}, articles ${ARTICLES.length}, case studies ${CASE_STUDIES.length}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
