// Estimate cold script cost from the generated HTML, excluding prefetch, inline RSC, analytics and dynamic chunks.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { strict as assert } from "node:assert";
const routes = JSON.parse(
  readFileSync(".next/prerender-manifest.json", "utf8"),
).routes;
for (const path of Object.keys(routes)) {
  if (path.startsWith("/_") || path.endsWith(".xml")) continue;
  const html = readFileSync(
    ".next/server/app" + (path === "/" ? "/index" : path) + ".html",
    "utf8",
  );
  const src = new Set(
    [...html.matchAll(/<script[^>]+src="\/_next\/(static\/[^"?]+\.js)/g)].map(
      (m) => m[1],
    ),
  );
  assert.ok(src.size, "Inspect HTML format for " + path);
  const kb = Math.ceil(
    [...src].reduce(
      (v, s) =>
        v + gzipSync(readFileSync(".next/" + decodeURIComponent(s))).length,
      0,
    ) / 1024,
  );
  console.log(path, kb, "KiB gzip script estimate");
  assert.ok(
    kb <= (path === "/admin" ? 225 : 185),
    "Review script growth on " + path,
  );
}
