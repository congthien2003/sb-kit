# Explore once, hand off evidence

The orchestrator reads applicable AGENTS.md files, checks the working tree and traces the narrowest path that explains the request. Start from the observed behavior, a named symbol or a nearby test. Follow direct callers, consumers and data contracts until you can name the change and its verification. For a local copy edit, the containing component and relevant test may be enough.

For changes across modules, record a short internal summary. Reuse the relevant parts in each brief.

- **Flow** — entry point → implementation → affected consumers. Cite paths and symbols.
- **Reuse** — one analogous implementation, its conventions and any differences that matter.
- **Contracts** — inputs, outputs, error handling, invariants and shared types. Mark confirmed facts separately from assumptions.
- **Impact** — behavior that must stay unchanged, dirty files, tests and risks.
- **Decisions** — chosen approach, alternatives ruled out and unresolved questions that affect scope, behavior or risk.

Stop once the remaining details are local implementation choices. Avoid repository dumps, secrets and unrelated conversation history. Use targeted searches and short excerpts. If the source contradicts an earlier assumption, update the decision before handing off.

## Before releasing a task

After approval, check the actual working directory, runtime, package manager, installed dependencies and check command relevant to that task. Verify paths and symbols against the current tree. Wait for setup or another task that is still writing any input. Confirm the prerequisite output exists and was accepted.

For a new project, schedule bootstrap before consumers. Perform only approved setup. If a dependency is missing, identify the blocked task and the smallest remedy. Continue independent work where possible. Refresh stale briefs after setup or a contract change.

## Review baseline

Before each dispatch and fix, record the project root, status and which other workers are active in the run directory. Keep separate baselines per task and round.

- In Git, run `git status --short --untracked-files=all` and `git rev-parse --verify HEAD`. With a valid HEAD, record its hash. Run `git stash create` for tracked edits. Use its hash when present, or the recorded HEAD only on successful empty output.
- An unborn branch has no HEAD. Skip stash creation and snapshot existing project files including staged additions. Outside Git use the same file-based comparison. If a command unexpectedly fails, diagnose it before relying on a baseline.
- For files outside the recorded commit, including pre-existing untracked files, record paths and content hashes. Keep before-copies of existing editable files under the run directory when needed for a diff. Skip dependencies, generated output and credentials. Never copy secrets into run artifacts. Record expected new paths as absent.
- Compare status, paths and hashes again at review. Use `git diff <recorded-hash>` for tracked files and compare before-copies for existing untracked or unborn files. Read new files. Attribute changes by task ownership and surface unexpected modifications. Never stage, reset or revert to establish a baseline.
