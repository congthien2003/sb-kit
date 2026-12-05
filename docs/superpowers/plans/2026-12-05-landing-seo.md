# Landing Page SEO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the `landing/` site rank for "agent skills" and "AI agent workflow" searches by adding keyword-bearing metadata, structured data, on-page copy and a short FAQ, in `/en` and `/vi`.

**Architecture:** All changes stay inside the existing single-page Next.js App Router site. Copy lives in `messages/{en,vi}.json` (next-intl), metadata in `generateMetadata`, JSON-LD in a small `src/lib/seo.ts` helper rendered by the page. A dependency-free integration script (`scripts/check-seo.mjs`) fetches a running production build and asserts the SEO output; it is written first and fails until each task lands.

**Tech Stack:** Next.js 16 App Router, next-intl 4, React 19, TypeScript, Node 22 (script uses built-in `fetch` and `node:assert`). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-05-landing-seo-design.md`

## Global Constraints

- All work is under `landing/`; run commands from `landing/`. Paths below are relative to it.
- No new dependencies in `package.json`.
- `NEXT_PUBLIC_SITE_URL` is required for production builds (`src/config/site.ts` throws without it); use `http://localhost:3200` for local checks.
- `npm run verify` (lint, typecheck, build) must pass, and `npm run format:check` must not get worse on touched files (follow `landing/AGENTS.md`).
- English is the primary market; `/vi` gets the same structure with localized copy. No English title or description on `/vi`.
- No keyword stuffing, hidden text, or claims not true of the product (no ratings, reviews, user counts).
- Do not change the visual design or animations. Reuse existing `kit-*` CSS classes.
- Exact copy (en title) `sb-kit – Agent Skills & Workflows for AI Coding Agents`; no `FAQPage` JSON-LD (spec decision).

## Review Focus

1. `/vi` shows the Vietnamese title and description, never the English fallback (check script, Task 2).
2. Any string inside the JSON-LD (title, description) containing `</script>` must not break out of the script tag, so `<` is escaped as `<` (`scripts/check-json-ld.mjs`, Task 3).
3. After adding the FAQ section, each page still has exactly one `<h1>` (check script, Task 4).
4. Title length is at most 60 characters and description is 120–160 characters in both locales, so snippets are not truncated (check script, Task 2).
5. `sitemap.xml` keeps its `en`/`vi` hreflang alternates and `robots.txt` still references the sitemap while disallowing `/api/` (check script, Task 5).

---

### Task 1: SEO check script (red baseline)

**Files:**
- Create: `scripts/check-seo.mjs`
- Modify: `package.json` (scripts), `README.md` (document the command)

**Interfaces:**
- Produces: `npm run seo:check` runs `node scripts/check-seo.mjs [baseUrl]` (default `http://localhost:3200`). It exits non-zero on the first failed assertion and prints which one. Later tasks only add or enable assertions in this file.

- [ ] **Step 1: Write the script with assertions for every goal.** Helper `getText(path): Promise<string>` fetches `${baseUrl}${path}` and asserts status 200. Use `node:assert/strict`. Parse HTML with regexes (no dependencies). Assertions, for `locale` in `["en", "vi"]` on `/${locale}`:
  - `<title>` text length ≤ 60, and for `en` equals `sb-kit – Agent Skills & Workflows for AI Coding Agents`.
  - `<meta name="description">` length between 120 and 160.
  - `vi` title and description differ from the `en` ones and contain Vietnamese diacritics (`/[à-ỹ]/i` on the description).
  - Exactly one `<h1`, and its text includes `agent` (case-insensitive) and `workflow` or `quy trình`.
  - One `<script type="application/ld+json">` parses as JSON with `@type` `SoftwareApplication`, `inLanguage` equal to the locale, and `url` starting with the base URL origin; the serialized script text contains no raw `<`.
  - A FAQ section exists: `id="faq"` present with at least 4 `<h3`.
  - `<link rel="canonical">` and hreflang alternates for `en` and `vi` remain present.
  - `/sitemap.xml` contains `lastmod` and `hreflang="en"` / `hreflang="vi"` alternates.
  - `/robots.txt` contains `Disallow: /api/` and a `Sitemap:` line.
- [ ] **Step 2: Add `"seo:check": "node scripts/check-seo.mjs"` to `package.json` scripts, and a short paragraph in `README.md` explaining: build, start with `NEXT_PUBLIC_SITE_URL=http://localhost:3200`, then run it.**
- [ ] **Step 3: Verify it fails.** Run (install first if `node_modules` is missing):
  ```bash
  npm ci && NEXT_PUBLIC_SITE_URL=http://localhost:3200 npm run build
  NEXT_PUBLIC_SITE_URL=http://localhost:3200 npx next start --port 3200 &
  npm run seo:check
  ```
  Expected: FAIL on the English title assertion (current title is `sb-kit`).
- [ ] **Step 4: Commit** `add landing seo check script`

---

### Task 2: Localized title and description

**Files:**
- Modify: `messages/en.json`, `messages/vi.json` (`Metadata` namespace), `src/app/[lang]/page.tsx`, `src/app/[lang]/layout.tsx`

**Interfaces:**
- Consumes: `npm run seo:check` from Task 1.
- Produces: message keys `Metadata.title` and `Metadata.description` in both locales.

- [ ] **Step 1: Add `Metadata.title` and replace `Metadata.description`** with these values (lengths verified: 54/150 en, 52/147 vi):
  - en title `sb-kit – Agent Skills & Workflows for AI Coding Agents`; description `Install ready-made agent skills for planning, debugging, review and docs. A workflow toolkit for Claude Code and AI coding agents: npx sb-kit install.`
  - vi title `sb-kit – Agent Skills & Workflow cho AI Coding Agent`; description `Cài sẵn agent skills để lập kế hoạch, tìm lỗi, review và viết tài liệu. Bộ công cụ workflow cho Claude Code và AI coding agent: npx sb-kit install.`
- [ ] **Step 2: In `generateMetadata` (`page.tsx`), set `title` to `{ absolute: t('title') }` and use `t('title')` for the `openGraph.title`, `twitter.title` and image `alt`.** Remove the `const title = siteConfig.name` usage there; `siteName` stays `siteConfig.name`.
- [ ] **Step 3: In `layout.tsx`, replace the static `metadata` export with `export async function generateMetadata({ params }): Promise<Metadata>`** that reads the locale from `params` (same fallback as `RootLayout`), loads the `Metadata` namespace, and returns `metadataBase`, `title: { default: t('title'), template: \`%s | ${siteConfig.name}\` }`, localized `description`, and `icons`.
- [ ] **Step 4: Rebuild, restart `next start`, run `npm run seo:check`.** Expected: title, description, localization and length assertions pass; later assertions (h1, JSON-LD, FAQ, sitemap, robots) still fail.
- [ ] **Step 5: Commit** `add keyword titles and localized descriptions`

---

### Task 3: SoftwareApplication JSON-LD

**Files:**
- Create: `src/lib/json-ld.ts` (no imports, so Node can load it directly), `src/lib/seo.ts`
- Modify: `src/app/[lang]/page.tsx`

**Interfaces:**
- Consumes: `siteConfig` (`src/config/site.ts`), `projectLinks` (`src/config/project-links.ts`), `Locale`.
- Produces:
  - `serializeJsonLd(data: unknown): string` in `src/lib/json-ld.ts`, returning `JSON.stringify(data)` with every `<` replaced by `\u003c`.
  - `buildSoftwareApplicationJsonLd(locale: Locale, description: string): Record<string, unknown>` in `src/lib/seo.ts`, returning `@context` `https://schema.org`, `@type` `SoftwareApplication`, `name` `siteConfig.name`, `applicationCategory` `DeveloperApplication`, `operatingSystem` `Cross-platform`, `url` the locale URL on `siteConfig.url`, `inLanguage` the locale, `description`, `offers` with price `0` and currency `USD`, `sameAs` `[projectLinks.source, projectLinks.npm]`.

- [ ] **Step 1: Write the failing test.** The JSON-LD assertions are already in `scripts/check-seo.mjs` (Task 1). Add the escape test as `scripts/check-json-ld.mjs`: import `../src/lib/json-ld.ts`, assert `serializeJsonLd({ a: '</script><b>' })` equals `{"a":"\\u003c/script>\\u003cb>"}` and contains no `<`. Add `"seo:check:unit": "node --experimental-strip-types scripts/check-json-ld.mjs"` to `package.json`.
- [ ] **Step 2: Run it to verify it fails.** Run `npm run seo:check:unit`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement `serializeJsonLd` in `src/lib/json-ld.ts`** and `buildSoftwareApplicationJsonLd` in `src/lib/seo.ts`.
- [ ] **Step 4: Render it in `Home`** (`page.tsx`) as `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(...) }} />`, passing `(await getTranslations({ locale, namespace: 'Metadata' }))('description')`.
- [ ] **Step 5: Verify.** `npm run seo:check:unit` passes. Rebuild, restart `next start`, `npm run seo:check`: the JSON-LD assertions pass (type, `inLanguage`, `url`, no raw `<`).
- [ ] **Step 6: Commit** `add softwareapplication json-ld`

---

### Task 4: Hero copy and FAQ section

**Files:**
- Create: `src/components/sections/FaqSection.tsx`
- Modify: `messages/en.json`, `messages/vi.json` (`Landing.Hero`, new `Landing.Faq`), `src/app/[lang]/page.tsx`, `src/app/[lang]/globals.css`

**Interfaces:**
- Produces: `export default async function FaqSection()` (server component, same style as `FeatureSection`), rendering `<section id="faq" className="kit-section" aria-labelledby="faq-heading">` with an `h2` and four `article` items, each with an `h3` question and a `p` answer.

- [ ] **Step 1: Hero copy.** en `Landing.Hero.title` → `Give your coding agents a workflow.` (keep eyebrow `The CLI for coding agent skills`, add "workflow" to the description if it fits two lines). vi title → `Đưa quy trình làm việc cho coding agent của bạn.` The h1 must contain "agent" and "workflow"/"quy trình". Final wording is the builder's within that constraint; check the hero still fits two lines at desktop and mobile widths with a screenshot.
- [ ] **Step 2: Add `Landing.Faq`** (eyebrow, title, `items.what|install|agents|workflow` each `question` and `answer`) in both locales. Answers must only state true facts from the repo:
  - what: agent skills are packaged instruction sets (`SKILL.md` plus rules and scripts) that teach a coding agent a repeatable workflow.
  - install: `npx sb-kit install`, pick skills from a checklist, installed to `.agents/skills`, optionally mirrored to `.claude/skills`; existing skills are kept by default.
  - agents: works with agents that read `.agents/skills`, and with Claude Code through `.claude/skills` or the Claude Code plugin.
  - workflow: for example `sk-excute` runs investigate, spec, approval, plan, approval, then implement and review.
- [ ] **Step 3: Implement `FaqSection.tsx`** reusing `kit-section`, `kit-section-heading` and `kit-card` markup. Add at most a few lines to `globals.css` only if the four cards need a layout other than the existing grid (for example a two-column `kit-faq-grid`); keep the responsive rule next to the existing `kit-feature-grid` one.
- [ ] **Step 4: Insert `<FaqSection />` in `Home`** between `<ApproachSection />` and `<ContactSection />`.
- [ ] **Step 5: Verify.** Rebuild, restart, `npm run seo:check`: h1 and FAQ assertions pass (exactly one `<h1`, `id="faq"`, at least four `<h3`). Also open `/en` and `/vi` with the pre-installed Playwright Chromium, take screenshots at 1280px and 390px width, and look at the hero and FAQ for layout breakage and dark/light theme.
- [ ] **Step 6: Commit** `add faq section and keyword hero copy`

---

### Task 5: Sitemap and robots polish

**Files:**
- Modify: `src/config/site.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`

**Interfaces:**
- Produces: `export const contentLastModified: Date` in `src/config/site.ts`, set to `new Date('2026-12-05')` and updated by hand when landing content changes.

- [ ] **Step 1: Add `contentLastModified`** and use it as `lastModified` on every sitemap entry; keep the existing hreflang `alternates`.
- [ ] **Step 2: In `robots.ts`, change `allow: '/'` to also `disallow: '/api/'`** (`rules: { userAgent: '*', allow: '/', disallow: '/api/' }`).
- [ ] **Step 3: Verify.** Rebuild, restart, `npm run seo:check`. Expected: all assertions pass.
- [ ] **Step 4: Commit** `add sitemap lastmod and block api in robots`

---

### Task 6: Full verification and performance check

**Files:** none (measurement only; fix only what it shows)

- [ ] **Step 1: Run `npm run verify` and `npm run format:check`.** Expected: lint, typecheck and build pass; if `format:check` reports files this plan touched, run Prettier on those files only.
- [ ] **Step 2: Run Lighthouse against the production server** with the pre-installed Chromium, without adding it as a dependency: `npx lighthouse http://localhost:3200/en --only-categories=seo,performance --chrome-flags="--headless --no-sandbox" --chrome-path=/opt/pw-browsers/chromium --output=json --output-path=<scratchpad>/lh-en.json`, and the same for `/vi`. Expected: SEO score 100. Record the performance score, LCP and TBT.
- [ ] **Step 3: Act on the performance numbers.** The hero already loads its Three.js scene lazily from `HeroScene.tsx`, so first check that the Three.js chunk is not in the initial JS. Change code only if LCP is above 2.5 s or TBT above 300 ms on the mobile profile, and report what was changed and the before/after numbers. If Lighthouse cannot be installed through the proxy, say so and report that this check was not run.
- [ ] **Step 4: Stop the server and report** each check's result: `seo:check`, `verify`, `format:check`, Lighthouse scores.

---

## Self-Review

- **Spec coverage:** titles/descriptions per locale and layout fallback (Task 2); JSON-LD without FAQPage (Task 3); h1/eyebrow/hero copy and visible FAQ (Task 4); sitemap `lastModified` and robots `/api/` (Task 5); Lighthouse and conditional lazy-load (Task 6); no new routes, no new dependencies (Global Constraints). Off-code owner tasks (domain env var, Search Console, GitHub topics) are in the spec and are reported to the owner at hand-off, not implemented.
- **Type consistency:** `buildSoftwareApplicationJsonLd(locale, description)` and `serializeJsonLd(data)` are defined in Task 3 and used only there; `contentLastModified` is defined and used in Task 5; message keys `Metadata.title` / `Landing.Faq.*` are defined before use.
- **Review Focus coverage:** items 1 and 4 in Task 2, item 2 in Task 3, item 3 in Task 4, item 5 in Task 5.
