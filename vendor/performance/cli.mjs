#!/usr/bin/env node
import {
  existsSync,
  readFileSync,
  statSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";
import { inspect } from "./inspect.mjs";
const read = (file) => readFileSync(file, "utf8");
const json = (file) => JSON.parse(read(file));
const [task = "audit", ...args] = process.argv.slice(2);
const has = (flag) => args.includes(flag);
function main() {
  if (task === "--help") {
    console.log(
      "janidudev-performance audit|check|baseline [--json] [--strict] [--force]",
    );
    return;
  }
  if (
    !["audit", "check", "baseline"].includes(task) ||
    args.some((a) => !["--json", "--strict", "--force"].includes(a))
  )
    throw Error("Invalid arguments. See --help.");
  const cfg = json("janidudev.performance.json");
  const mode = cfg.profile,
    site = mode !== "landing",
    admin = mode === "management";
  if (!["landing", "business", "management"].includes(mode))
    throw Error("Invalid profile");
  for (const key of [
    "publicKiB",
    "adminKiB",
    "imageKiB",
    "growthKiB",
    "isrSeconds",
  ])
    if (!Number.isSafeInteger(cfg[key]) || cfg[key] < 1)
      throw Error("Invalid " + key);
  const findings = [],
    routes = {},
    report = { profile: mode, task, routes, findings };
  const add = (level, rule, file, message, line) =>
    findings.push({ level, rule, file, message, line });
  const fail = (...a) => add("error", ...a),
    warn = (...a) => add("warning", ...a);
  const must = (file, rule, re, message, fn = fail) => {
    if (!existsSync(file) || !re.test(read(file))) fn(rule, file, message);
  };
  const pkg = json("package.json");
  const required = [
    "next",
    "react",
    "react-dom",
    "@vercel/speed-insights",
    ...(site
      ? ["@neondatabase/serverless", "@upstash/redis", "server-only", "zod"]
      : []),
    ...(admin ? ["@tanstack/react-query"] : []),
  ];
  for (const d of required)
    if (!pkg.dependencies?.[d])
      fail("profile", "package.json", "Missing starter dependency " + d);
  for (const d of [
    "@neondatabase/serverless",
    "@upstash/redis",
    "@tanstack/react-query",
  ])
    if (!required.includes(d) && pkg.dependencies?.[d])
      warn("profile", "package.json", "Review extra dependency " + d);
  for (const file of [
    "app/page.tsx",
    "app/layout.tsx",
    "app/sitemap.ts",
    "lib/site.ts",
    ...(site
      ? [
          "app/about/page.tsx",
          "app/services/page.tsx",
          "app/services/[slug]/page.tsx",
          "app/enquire/form.tsx",
          "app/api/enquiries/route.ts",
          "schema.sql",
        ]
      : []),
    ...(admin
      ? ["app/admin/page.tsx", "app/api/admin/route.ts", "lib/roles.ts"]
      : []),
  ])
    if (!existsSync(file)) fail("profile", file, "Missing starter file");
  if (!admin && (existsSync("app/admin") || existsSync("app/api/admin")))
    fail(
      "profile",
      "app/admin",
      "Unexpected management routes. Review the selected profile.",
    );
  if (site) {
    must(
      "lib/api.ts",
      "privacy",
      /private,\s*no-store/i,
      "Keep private JSON responses out of shared caches.",
    );
    must(
      "lib/store.ts",
      "idempotency",
      /ON CONFLICT\s*\(id\)\s*DO NOTHING/i,
      "Preserve enquiry retry protection.",
    );
    must(
      "app/api/enquiries/route.ts",
      "receipt",
      /await\s+receive\s*\(/,
      "Await durable acceptance before confirming the enquiry.",
    );
    must(
      "app/api/enquiries/route.ts",
      "rate-limit",
      /await\s+limit\s*\(/,
      "Check live submission throttling.",
    );
    must(
      "lib/store.ts",
      "server-only",
      /import\s+["']server-only/,
      "Keep database access on the server.",
    );
    must(
      "app/services/[slug]/page.tsx",
      "isr",
      new RegExp("revalidate\\s*=\\s*" + cfg.isrSeconds + "\\b"),
      "Preserve the service revalidation interval.",
    );
  }
  if (admin) {
    must(
      "app/api/admin/route.ts",
      "invalidate",
      /revalidatePath\s*\(\s*['"]\/services\//,
      "Invalidate only the edited service path.",
    );
    must(
      "app/api/admin/route.ts",
      "role",
      /role\(r\)\s*!==?\s*["']owner/,
      "Review owner-only write authorization.",
    );
    must(
      "schema.sql",
      "index",
      /ON\s+enquiries\s*\(created\s+DESC,\s*id\s+DESC/i,
      "Retain the inbox cursor index.",
    );
    must(
      "lib/management.ts",
      "pagination",
      /LIMIT\s+21\b/i,
      "Keep the 20-row inbox and one lookahead row.",
    );
    must(
      "lib/management.ts",
      "redis-ttl",
      /\bex:\s*30\b/,
      "Review aggregate expiration.",
      warn,
    );
    must(
      "app/admin/admin.tsx",
      "query-cache",
      /setQueryData\s*[<(]/,
      "Prefer patching a saved item to refetching the whole list.",
      warn,
    );
    must(
      "app/admin/admin.tsx",
      "query-cache",
      /staleTime:\s*[1-9]/,
      "Set an explicit freshness window.",
      warn,
    );
  }
  const ts = createRequire(resolve("package.json"))("typescript");
  let newest = 0,
    latest = "";
  function walk(dir) {
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const file = dir + "/" + e.name;
      if (e.isDirectory()) {
        if (e.name !== "node_modules" && !e.name.startsWith(".")) walk(file);
        continue;
      }
      if (!e.isFile()) continue;
      if (dir === "public" || dir.startsWith("public/")) {
        if (
          /\.(avif|webp|jpe?g|png|gif|svg)$/i.test(file) &&
          statSync(file).size > cfg.imageKiB * 1024
        )
          warn(
            "image-size",
            file,
            "Source image exceeds " +
              cfg.imageKiB +
              " KiB. Check the actual served sizes.",
          );
      } else if (/\.(tsx?|jsx?|mjs|css)$/.test(file)) {
        const time = statSync(file).mtimeMs;
        if (time > newest) {
          newest = time;
          latest = file;
        }
        if (!file.endsWith(".css")) inspect(ts, file, read(file), warn, fail);
      }
    }
  }
  for (const dir of ["app", "lib", "components", "public", "src"]) walk(dir);
  const base = "janidudev.baseline.json";
  if (task !== "audit") {
    const manifest = ".next/prerender-manifest.json";
    if (!existsSync(manifest) || !existsSync(".next/BUILD_ID"))
      fail("build", manifest, "Run npm run build before this check.");
    else {
      if (newest > statSync(manifest).mtimeMs + 1000)
        fail(
          "stale-build",
          latest,
          "Source changed since build. Rebuild before checking.",
        );
      const all = json(manifest).routes;
      for (const route of [
        "/",
        "/sitemap.xml",
        ...(site ? ["/about", "/services", "/enquire"] : []),
        ...(admin ? ["/admin"] : []),
      ])
        if (!Object.hasOwn(all, route))
          fail("static", route, "Missing from production prerender manifest.");
      if (site && !Object.keys(all).some((p) => p.startsWith("/services/")))
        fail(
          "static",
          "/services/[slug]",
          "No service details were prerendered.",
        );
      const sizes = new Map();
      for (const [route, entry] of Object.entries(all)) {
        if (
          site &&
          route.startsWith("/services/") &&
          entry.initialRevalidateSeconds !== cfg.isrSeconds
        )
          fail("isr", route, "Unexpected service ISR interval.");
        if (
          route.startsWith("/_") ||
          route.endsWith(".xml") ||
          route.startsWith("/api/")
        )
          continue;
        const file = resolve(
          ".next/server/app" + (route === "/" ? "/index" : route) + ".html",
        );
        if (
          !file.startsWith(resolve(".next/server/app") + sep) ||
          !existsSync(file)
        ) {
          fail(
            "html",
            route,
            "Expected local App Router HTML. Check build output.",
          );
          continue;
        }
        const html = read(file);
        const chunks = new Set(
          [
            ...html.matchAll(/<script[^>]+src="\/_next\/(static\/[^"?]+\.js)/g),
          ].map((m) => decodeURIComponent(m[1])),
        );
        if (!chunks.size) {
          fail(
            "chunks",
            route,
            "No local scripts found. Inspect the Next build format.",
          );
          continue;
        }
        let bytes = 0;
        for (const name of chunks) {
          const path = resolve(".next", name);
          if (
            !path.startsWith(resolve(".next/static") + sep) ||
            !existsSync(path)
          ) {
            fail("chunk", route, "Missing local JavaScript chunk. Rebuild.");
            continue;
          }
          if (!sizes.has(path))
            sizes.set(path, gzipSync(readFileSync(path)).length);
          bytes += sizes.get(path);
        }
        const limit =
          route === "/admin" || route.startsWith("/admin/")
            ? cfg.adminKiB
            : cfg.publicKiB;
        routes[route] = { bytes, kiB: Math.ceil(bytes / 1024), limit };
        if (bytes > limit * 1024)
          fail(
            "budget",
            route,
            "Initial scripts exceed " +
              limit +
              " KiB gzip. Inspect imports and defer optional UI.",
          );
      }
      if (task === "check" && existsSync(base)) {
        const old = json(base);
        if (old.profile !== mode || !old.routes)
          throw Error("Baseline does not match this profile.");
        for (const [route, record] of Object.entries(routes)) {
          const before = old.routes[route]?.bytes;
          if (
            Number.isFinite(before) &&
            record.bytes - before > 1024 * cfg.growthKiB
          )
            fail(
              "growth",
              route,
              "Script growth exceeds " +
                cfg.growthKiB +
                " KiB from the saved baseline.",
            );
        }
      }
    }
  }
  if (task === "baseline" && existsSync(base) && !has("--force"))
    fail(
      "baseline",
      base,
      "Already exists. Review changes first, then pass --force to refresh.",
    );
  report.passed = !findings.some((f) => f.level === "error" || has("--strict"));
  if (task === "baseline" && report.passed)
    writeFileSync(
      base,
      JSON.stringify({ profile: mode, routes }, null, 2) + "\n",
    );
  if (has("--json")) console.log(JSON.stringify(report, null, 2));
  else {
    console.log("JaniduDev Performance / " + mode + " / " + task);
    for (const [r, v] of Object.entries(routes))
      console.log(r + "  " + v.kiB + " / " + v.limit + " KiB gzip");
    for (const f of findings)
      console.log(
        f.level.toUpperCase() +
          " " +
          f.rule +
          " " +
          f.file +
          (f.line ? ":" + f.line : "") +
          "  " +
          f.message,
      );
    if (task === "baseline" && report.passed) console.log("Saved " + base);
    console.log(
      (report.passed ? "PASS" : "FAIL") + " · " + findings.length + " findings",
    );
  }
  if (!report.passed) process.exitCode = 1;
}
try {
  main();
} catch (e) {
  const message =
    e instanceof SyntaxError
      ? "Invalid JSON input. Check configuration, manifests and baseline."
      : e.message;
  console.error(
    has("--json") ? JSON.stringify({ passed: false, error: message }) : message,
  );
  process.exitCode = 2;
}
