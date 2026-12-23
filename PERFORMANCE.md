# JaniduDev Performance 1.0

A local development plugin for JaniduDev Next.js Starter 1.x, Node 24, Next.js 16 App Router, TypeScript and npm lockfile v3. Each client project carries the plugin in vendor/performance. Commit that folder, the configuration, manifests, instructions and workflow with the app. No public npm publication, API key, AI call or runtime JavaScript is needed for the checks. npm installation, Next builds and your configured app services can independently use the network.

## Using the plugin

From the generated app root, run npm ci once. On PowerShell use npm.cmd if necessary.

| Command | Purpose |
| --- | --- |
| npm run performance:audit | Quick source scan without building |
| npm run performance:verify | Fresh production build followed by all source and bundle checks |
| npm run performance:check | Check the current production output. Run after npm run build. |
| npm run performance:baseline | Save route sizes after an approved build. Commit janidudev.baseline.json to compare future builds. |
| npm run performance:baseline -- --force | Replace an existing baseline after reviewing the change |
| npm run performance:audit -- --strict | Turn advisory findings into failures |
| npm run --silent performance:check -- --json | Machine-readable report for a local tool or agent |

Stop the dev server before building. Prefer verify if any input changed. Check warns through a build error for newer source files, but timestamps cannot detect all stale outputs. Exit 0 means no blocking findings, 1 indicates a failed check and 2 indicates an execution or configuration error. Original npm run budget remains available. On the stock starter, GitHub Actions runs performance:check after build and type checking. A failed job blocks merging only if configured as a required status check. For a custom workflow verify the command was added or insert it after the build.

## Checks by profile

- All profiles check required starter files and dependencies, static routes, page script budgets and optional baseline growth. The local TypeScript parser flags native images, responsive fill images without sizes, blocking script candidates, early embeds, selected heavy imports, repeated literal fetch calls, client shells, SQL wildcard reads and short polling intervals. It rejects direct server-package imports in client modules. Image source sizes are advisory.
- Business and management check service-page ISR, presence of server-only and private-response safeguards, submission throttling and duplicate protection patterns. These are targeted source checks tied to the original file names.
- Management additionally checks the inbox cursor index, page bound, owner guard, path invalidation, aggregate expiry and TanStack update patterns. Run the starter smoke tests with npm test after building in a clean demo checkout to check actual API behavior.

## Defaults

janidudev.performance.json selects landing, business or management. The original startup script limits are 185 KiB public and 225 KiB admin. Service details use 900 seconds. Additional plugin defaults flag public image files over 200 KiB and fail growth above 8 KiB per route against an optional baseline. Adjust thresholds with measured project-specific justification. Custom route or file layouts may require editing vendor/performance/cli.mjs. The plugin is deliberately coupled to the starter.

## How to respond to findings

For a budget failure, inspect large imports on the named route, split interactive controls out of layouts, defer below-fold libraries and rebuild. For source warnings, confirm actual usage before changing code. For an ISR failure inspect the service page and confirm the build still prerenders service slugs. A privacy failure requires reviewing the actual response headers. The plugin never rewrites your app logic or modifies cache and database settings.

## Measurement limits

Bundle size is an estimate from unique local external script tags per prerendered HTML page compressed with gzip. This excludes inline payloads, remote scripts, dynamic imports, media and dynamic routes. Source rules match patterns and can miss indirect calls or raise false positives after refactors. They do not prove authorization, measure query latency, observe actual duplicate network traffic or measure Core Web Vitals. Verify these separately with staging traces, browser tools and field data.

## Agent use

AGENTS.md and CLAUDE.md point to a short skill under .agents/skills/janidudev-performance with separate frontend, backend and management references. Agent behavior depends on the editor. Share only the relevant findings and ask the agent to fix them, rerun verification and report unresolved issues. Agent work can still consume credits.
