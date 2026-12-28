# Changelog

## [Unreleased]

## [4.0.0] - 2026-12-28

### Added

- Add supporting `sk-team`: the current Claude Code or Codex session plans, splits, dispatches, and reviews work while pi workers edit the code in Herdr panes or through the pi CLI. A preflight checks for `pi` and `herdr` and stops with install instructions when either is missing. Up to three independent workers run in parallel, with per-task briefs, selectable thinking levels, and up to two fix rounds per task.

### Changed

- Shorten `sk-excute` to one inline workflow with separate spec and plan approvals. It no longer dispatches scout, researcher, or worker roles unless the user names one, and no longer adds a plan self-review step or consults an advisor.
- Size `sk-excute` tasks after reading the code. Changes that are hard to undo or affect access, data, or money get a risk section in the spec; work too broad for one plan is split first.
- Run existing project checks in `sk-excute` unless the user, project, or host forbids them, and report skipped checks as `Not run` and pre-existing failures separately.
- Replace the `sk-excute` evals with ten cases covering sizing, risk, checks, existing changes, embedded instructions, and explicit roles.
- Update `sk-start-next-hono` for Hono 5, Next.js 16, and Cloudflare's current CLI and compatibility-date guidance.
- Link every bundled file from `sk-create-slide`, add PDF export steps and agent metadata, and give the template a working slide controller.
- Answer in the user's language in `sk-doc` and `sk-explain`, find every version-bearing file in `sk-release`, and add Vietnamese trigger phrases to six skills.
- Add a `sk-team` workflow section to the landing page, add `sk-team` to the hero skill dock, and refresh landing copy and visuals for the shortened `sk-excute` flow.
- Describe `sk-excute` as approval-gated in the plugin and marketplace manifests.

### Fixed

- Fix `sk-create-slide` rules that contradicted its presets and CSS: fonts, minimum body size, and leftover steps from another skill. Slides now snap on the page scroller.
- Fix the broken nested code block in the `sk-release` output format.

### Breaking changes

- Generated `create next-hono` workspaces now set `engines.node` to `>=22.12.0` (was `>=20.12.0`), matching Hono 5. The sb-kit CLI itself still supports Node.js 20.12.
- `sk-excute` no longer automatically dispatches `scout`, `researcher`, or `worker` roles, consults an advisor, or runs a plan self-review gate; those roles require an explicit user request.
- The `create next-hono` handoff no longer starts `sk-excute` during setup and asks for one setup plan approval instead of spec then plan approval.

## [3.7.0] - 2026-11-26

### Added

- Package sb-kit as a Claude Code plugin with its own marketplace (`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`). Install with `/plugin install sb-kit --marketplace congthien2003/sb-kit`, or `/plugin marketplace add congthien2003/sb-kit` then `/plugin install sb-kit@sb-kit`. The plugin ships every skill in `.agents/skills/`, including ones the CLI picker hides.
- Add an ISC `LICENSE` file.
- Add tests that keep `.claude/skills/` identical to `.agents/skills/` and keep the plugin manifest version in step with `package.json`.
- Add a social preview image to the landing page.

### Changed

- Sync the `.claude/skills/` mirror with `.agents/skills/` (adds `sk-app-context`, updates `sk-landing-page`).
- Remove the legacy root `index.html` landing page in favor of `landing/`.

## [3.6.0] - 2026-11-19

### Added

- Add a standalone Next.js landing page, plus landing-page skill content strategy and visual-direction references.
- Export configured Pi extensions to `pi-extensions.json`.

### Changed

- Open the full skill checklist directly in `sb-kit install`, without preset or category selection.
- Update the CLI skill catalog and package exclusions to remove retired/unsupported offerings.

### Breaking changes

- Replace the installer preset/category flow with direct skill selection.
- Remove `deep-research`, `frontend-design`, `sk-release`, and `vercel-*` skills from the CLI package/catalog. `sk-release` remains repository-local.

## [3.5.0] - 2026-11-01

### Added

- Add supporting `sk-app-context` to create or update a short `PRODUCT.md` that records who the app is for, its main tasks, and UI/UX priorities. It labels confirmed facts and assumptions, never overwrites an existing file, and edits `AGENTS.md` only with approval.
- Add a shared `sk-visualizer` base template, plus proposal and technical doc document types.
- Make `sk-visualizer` follow provided source documents, with small linked additions when needed. Technical docs with only a topic use bounded web research, or a stated disclaimer when research is unavailable. Code samples are not compiled or run.

### Changed

- Make `sk-visualizer` pages read top to bottom: every page uses the base template, and each document type lists core and optional sections that guide a valid reading sequence. Agents may adapt sections to the content, checklists are always optional, and empty sections are omitted rather than filled with invented content.
- Replace per-page visual directions with one soft surface style, and add scroll reveal, hover lift, smooth details, and table row transitions. Content stays visible without JavaScript, in print, and under reduced motion.
- Make the rendered page the `sk-visualizer` quality bar: pages are rendered at desktop and phone widths and fixed against a UI checklist before delivery.
- Rebuild the `sk-visualizer` sample page from the base template as a report example.
- Give `sk-visualizer` an ordered file-generation procedure, a default output path, and render tips that do not depend on one browser or OS. Add tests that keep the template placeholders, snippets, and reference links in step with `SKILL.md`.

## [3.4.0] - 2026-10-22

### Added

- Add core `sk-idea-to-docs` to turn an idea into overview, spec and implementation plan docs, with templates and three eval definitions.
- Add optional Cloudflare Workers backend setup guidance to `sk-start-next-hono`, including Wrangler, typed bindings, PostgreSQL/Drizzle with Hyperdrive, and optional native R2 bindings. Keep the CLI's Node.js bootstrap and the existing Next.js deployment unchanged.

### Changed

- Size `sk-excute` specs and todo plans for low- and medium-risk tasks from the initial request, retaining separate user approvals for the spec and plan. Reuse evidence and investigate only missing or changed implementation details after spec approval.
- Allow available-session advisor consultation during spec/plan preparation, require targeted rechecks after fixing plan findings, and review/fix implementation changes before handoff. Move optional delegation details into an on-demand reference.
- Expand `sk-start-next-hono` guidance for authenticated proxy forwarding, Origin guards, response validation, request-scoped database cleanup, and evidence-based dependency selection. These are setup instructions, not a claim of verified application security.
- Explain `Install missing only` and `Replace selected` in CLI help and add focused output regression assertions without changing installer behavior.
- Synchronize the README and landing-page descriptions with the updated workflows and backend choices.

## [3.3.0] - 2026-10-19

### Changed

- Simplify `sk-excute` to investigate → spec (user approves) → plan with main-agent self-review (user approves) → implement. Remove the mandatory spec and worker-handoff reviewer sub-agent; the main agent reviews worker changes.
- Map `scout`, `researcher`, and `worker` by function rather than host agent name, run children on a lower-cost model tier, and cap child packet and output size.
- Shrink `sk-excute` and its role contracts.

### Removed

- Remove the `sk-excute-reviewer` skill, its preset entries, and its automatic companion installation. Existing installed copies are left in place as unmanaged skills.

## [3.2.1] - 2026-10-13

### Changed

- Require an independent, read-only review after each coherent worker handoff; resolve blocking findings and perform targeted re-review before the orchestrator's final review.

## [3.2.0] - 2026-10-08

### Added

- Add offline selected-skill updates with preview, explicit local/unknown overwrite consent, retained original/receipt backups, per-target rollback and interruption recovery journals.
- Add `sk-review-diff` for scoped read-only code change reviews, with three eval definitions.
- Add supporting `sk-debug` with diagnosis evidence labels, privacy boundaries and three eval definitions.
- Add editable installation presets with explicit required-companion consent; retain Manual as the default.
- Automatically include all four `sk-excute-*` role skills when `sk-excute` is selected.
- Add offline, read-only `sb-kit doctor` with text/JSON findings and provenance-aware exit codes.
- Add per-root install receipts with raw SHA256 fingerprints, safe-path validation and mutation journals. Skipped and legacy skills retain their provenance.

### Fixed

- Close `sk-excute` companion, consent, and routing gaps.

### Changed

- Promote `sk-review-diff` to core and move `sk-review-diff` and `sk-verify-code-ui-only` out of the report picker category.

### Breaking changes

- Remove the packaged `sk-excute-fast` skill; use `sk-excute` for all implementation scopes. Existing project installations are preserved.
- Keep `sk-create-skill` and `skill-creator` repository-local and exclude them from the package and installer picker; existing project installations are not automatically removed.

## [3.0.1] - 2026-10-05

### Fixed

- Fix the core bundle classification so `sk-verify-code-ui-only` is installed by `create next-hono` and displayed in the SaboKit core catalog while retaining its report picker category.

### Changed

- Update installer integration coverage, README, and landing-page catalog counts for 13 core and 7 supporting skills.

## [3.0.0] - 2026-10-04

### Added

- Add `sk-create-skill` as a supporting coordinator for approved SaboKit skill creation and improvement, with prerequisite, handoff, catalog, installer, documentation, and eval guidance.
- Add `sk-verify-code-ui-only` for evidence-backed, read-only audits of UI component reuse, typography, and spacing.
- Bundle `skill-creator` as an explicitly selectable companion for skill authorship and improvement.
- Add coordinator metadata and three skill-coordination eval definitions.

### Changed

- Document skill selection, companion prerequisites, and usage in README and the existing root landing page.
- Complete the catalog for all 20 packaged skills: 12 core and 8 supporting.
- Extend CLI integration coverage for skill selection, installation, catalog consistency, and release metadata.

### Breaking changes

- Remove `herdr-orchestra` from the packaged skill catalog and installer picker. Existing installed copies are not deleted.

## [2.6.0] - 2026-09-16

### Added

- Add `sk-excute-fast` for small, low-risk changes with fast approval gates.
- Add `sk-explain` for evidence-backed explanations of source-code questions, flows, and state transitions.

### Changed

- Include both skills in the core bundle and expose them through the report catalog.
- Update CLI integration coverage and the README skill catalog.

## [2.5.0] - 2026-09-06

### Added

- Add `sk-landing-page` for product landing pages at `landing/index.html`.
- Add three `sk-visualizer` references for system change reports, specs, and implementation plans.
- Add integration assertions for installing visualizer reference files.

### Changed

- Add explicit English/Vietnamese selection and matching fonts to `sk-visualizer`.
- Replace the root landing page with a redesigned `landing/index.html`.
- Document `sk-landing-page` installation and usage in README.

## [2.4.1] - 2026-08-31

### Changed

- Refine `sk-visualizer` design guidance for coherent typography, spacing, responsive overflow, subtle corner radii, restrained motion, and accessibility checks.

## [2.4.0] - 2026-08-18

### Added

- Add portable `sk-excute` workflow roles: explorer, researcher, reviewer, and implementer.
- Add categorized multi-select skill picker for `sb-kit install`.
- Add `Replace selected` conflict mode for selected existing skills.
- Add landing-page screenshot demonstrating skill selection.

### Changed

- Expand the `sk-excute` workflow with evidence gathering, review gates, and explicit inline/sub-agent behavior.
- Update `create next-hono` to install the complete `sk-excute` role set.
- Refresh README and landing-page documentation for the new installation flow.

## [2.2.1] - 2026-08-11

### Added

- Add `herdr-orchestra` to using herdr terminal.

## [2.2.0] - 2026-08-11

### Added

- Add `sb-kit create next-hono <project-name> [--claude]` to bootstrap a pnpm workspace with generated Next.js and Hono applications, root tooling, core skills, formatting, and an agent handoff prompt.
- Add `sk-start-next-hono` to finish the generated workspace with the project architecture, PostgreSQL and Drizzle, authentication boundaries, the same-origin API proxy, and optional Cloudflare R2.
- Add repository guidance for maintaining and verifying the CLI.

### Fixed

- Run pnpm commands through `cmd.exe` on Windows so Node.js 26 does not fail with `spawnSync pnpm.cmd EINVAL`.
- Allow required pnpm 11 dependency build scripts and remove nested generator lockfiles and workspace files.

### Changed

- Expand `sk-excute` with evidence-based diagnosis, optional primary-source research, and explicit verification levels.
- Update the README and landing page with the two-stage Next.js and Hono setup flow.

### Breaking changes

- None.

## [2.0.0] - 2026-07-17

### Added

- Add interactive radio prompts for selecting skill groups and optional Claude Code installation.
- Add `sk-release` and `sk-doc` to the sb-kit core skill group.

### Fixed

- Use one terminal prompt manager throughout installation so scripted input is not lost between prompts.

### Changed

- Package `.agents` as the single skill source and copy from it when Claude Code installation is selected.
- Update the README and landing page for the new installation flow.

### Breaking changes

- The installer no longer creates `.claude/skills` by default; select `Yes` to install for Claude Code.
- The package no longer includes a `.claude` source directory.
- Node.js 20.12.0 or later is now required.
