# Content Management Guide

All portfolio content lives in `content/` and is validated against strict Zod schemas before build via `pnpm validate:content`.

## Directory Structure

- `content/profile.json`: Personal info, hero/about copy, links, education, awards, and PDF filenames.
- `content/experience.json`: Work history entries linked to `projects.json` slugs.
- `content/projects.json`: Project metadata (`slug`, `kind`, `published`, `order`, `summary`, optional `demo`/`repository`).
- `content/metrics.json`: Verified metrics linked to published project slugs with explicit `source`.
- `content/ui.json`: Bilingual (`en` / `vi`) UI labels.
- `content/cases/<slug>.en.mdx` & `content/cases/<slug>.vi.mdx`: Case study bodies with `## ` headings.
- `public/resumes/*.pdf`: Local resume PDFs (gitignored by default until approved for public release).

## Adding a New Project

1. Add a unique lowercase kebab-case `slug` entry to `content/projects.json` with `published: false` while drafting, and `null` for any missing `cover`, `demo`, or `repository` (never `""`).
   ```json
   {
     "slug": "realtime-telemetry-ui",
     "title": "Realtime Telemetry UI",
     "kind": "project",
     "role": "Frontend Developer",
     "tech": ["Next.js", "TypeScript", "WebSockets"],
     "summary": {
       "en": "Live device status monitoring dashboard.",
       "vi": "Dashboard theo dõi trạng thái thiết bị theo thời gian thực."
     },
     "published": false,
     "featured": false,
     "order": 5,
     "cover": null,
     "demo": null,
     "repository": null
   }
   ```
2. Create both `content/cases/realtime-telemetry-ui.en.mdx` and `content/cases/realtime-telemetry-ui.vi.mdx` with `## Challenge`, `## Implementation`, `## Outcome`, and `## Trade-off` sections.
3. Run `pnpm validate:content` to verify schemas, cross-references, and MDX presence.
4. Set `"published": true` when ready and re-run `pnpm validate:content` and `pnpm build`.
