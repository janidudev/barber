---
name: janidudev-performance
description: Check performance and resolve regressions in the JaniduDev Next.js starter. Use for frontend, database, dashboard and release checks.
---

Read janidudev.performance.json to identify the profile. Run npm run performance:audit. Read only the relevant reference under references/ and inspect the files named in findings. Keep unrelated code intact. Run npm run performance:verify after the fix. Run npm test in a clean demo checkout after building. Explain verification gaps. Do not raise budgets, refresh baselines or remove safeguards just to silence findings.
