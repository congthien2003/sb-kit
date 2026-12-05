# Landing page SEO (approach A) — design

Status: awaiting approval. Size: small change (existing page, no new routes).

## Intent

Get more organic search visits to the `landing/` site (Next.js App Router, next-intl, `/en` and `/vi`). The audience is people who use AI coding agents. They search for things like "agent skills", "AI agent workflow", "Claude Code skills". English is the primary market (the owner's choice); `/vi` gets the same treatment at a lighter level.

Today the page already has canonical, hreflang, Open Graph, `robots.txt` and `sitemap.xml`. What is missing is keyword relevance and entity signals: the `<title>` is just "sb-kit", the h1 contains none of the searched terms, and there is no structured data.

## Goals

1. **Titles and descriptions with the target keywords**, per locale, in `generateMetadata` (`src/app/[lang]/page.tsx`) and the `Metadata` namespace of `messages/en.json` / `messages/vi.json`.
   - en title proposal: `sb-kit – Agent Skills & Workflows for AI Coding Agents` (about 55 chars).
   - Descriptions of 140–160 chars naming "agent skills", "workflow", "Claude Code", and the one-line install command. Final copy is the builder's, reviewed by the owner.
   - The root layout default (`src/app/[lang]/layout.tsx`) stops being English-only text on `/vi`.
2. **JSON-LD `SoftwareApplication`** (name, `DeveloperApplication` category, free offer, `url`, `sameAs` to GitHub and npm from `src/config/project-links.ts`, `inLanguage`). Rendered server-side as `<script type="application/ld+json">` with `<` escaped.
3. **On-page keyword alignment without changing the design.**
   - h1, hero eyebrow and description should naturally contain "agent skills" and "workflow" (for example `Give your coding agents a workflow.`, with the eyebrow carrying "agent skills"). Keep it within the current two-line layout.
   - Add one short visible "What are agent skills?" section (3–4 Q&A) for long-tail queries.
4. **Sitemap and robots polish.** `lastModified` in the sitemap; `robots.txt` disallows `/api/`.
5. **Performance check, because speed affects ranking.** Run Lighthouse (SEO and performance) on a production build. The hero uses Three.js. Fix only what the measurement shows, for example lazy-loading the hero scene with `next/dynamic` if LCP or blocking time is poor.

## Non-goals

- New routes: per-skill pages (approach B), blog or guides (approach C). Separate projects if wanted later.
- Redesigning the page, the social preview image, or the animations.
- Backlink building, paid search, analytics.

## Anti-goals (would be a failure even if it "works")

- Keyword stuffing, hidden text, or copy that reads worse for humans.
- Claims that are not true of the product (ratings, reviews, user counts).
- The `/vi` page showing English titles or descriptions.
- Any regression in lint, typecheck, build, or the visual design.

## Constraints

- No new dependencies. Use the Next.js metadata API and existing next-intl messages.
- `NEXT_PUBLIC_SITE_URL` is required for production builds (`src/config/site.ts` throws without it) and drives every canonical, sitemap and JSON-LD URL.
- Follow `landing/AGENTS.md`: `npm run verify` (lint, typecheck, build) must pass; run Prettier.

## Approaches considered

- **A. Optimize the existing single page (chosen).** Cheap, certain to help, and the foundation for the others. Limit: two URLs, so only broad keywords.
- **B. A plus one page per skill.** Most upside for long-tail keywords, but needs skill metadata inside `landing/` (its Docker build context excludes the repo root) and enough real content per page to avoid thin pages. Deferred as a follow-up project.
- **C. A plus blog or guides.** Best long term for competitive terms, but needs ongoing writing. Deferred.

## Decisions I made on my own (please check)

- **No `FAQPage` JSON-LD.** I mentioned it earlier, but since 2023 Google shows FAQ rich results only for government and health sites, so it would add no visible benefit. The visible FAQ section is kept for its text content.
- The visible "What are agent skills?" section is my addition; it adds content to the page.
- `lastModified` is a fixed constant updated when content changes, not "now" on every build.

## Left to the builder

Exact copy for titles, descriptions, h1 and FAQ (en and vi), JSON-LD field details, and the performance fixes, if any, after measuring.

## Outside the code (the owner does these)

- Set `NEXT_PUBLIC_SITE_URL` to the real production domain.
- Submit `/sitemap.xml` in Google Search Console.
- Add GitHub repository topics (for example `agent-skills`, `claude-code`, `ai-agents`) and keep the npm `keywords` current; these also feed search.
