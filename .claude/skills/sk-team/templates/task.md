# Task <ID> — <title>

The user has approved the plan for this task through the orchestrator. Do not write another plan or wait for approval. Implement it now.

## Execution
- Owner, model, thinking and reason — <settings>
- Prerequisites — <accepted IDs and outputs or none>
- Environment — <absolute working directory, runtime, relevant installed dependencies>

## Goal
<observable result and why it matters>

## Context
- Read first — <absolute paths, symbols and relevant behavior>
- Reference only — <optional example to reuse and when to read it>
- Existing contracts — <types, callers, invariants and accepted shared inputs>
- Decisions and project rules — <settled approach, constraints and existing edits to preserve>

## Allowed changes
<exact absolute paths, including any new files>

## Implementation guidance
<task-specific guidance and explicit exclusions>

## Worker rules
- Verify the relevant symbols before editing. Read additional direct dependencies only to resolve a concrete gap. Keep searches scoped to the project and output short. Do not scan the whole repo, parent directories or user profile.
- Follow applicable project instructions. Make local implementation choices within scope. Do not reopen settled design decisions or expand the task.
- Edit only allowed files and the requested report. Preserve existing changes. Do not install dependencies, change Git history, commit or start subagents.
- Run only the assigned verification. If blocked by missing context, conflicting instructions or a needed scope change, stop and report the precise blocker and what would unblock it.

## Acceptance
- AC1 — <observable criterion>

## Check
<exact command and working directory, or "none: do not run checks" with reason>

## Report
Immediately on completion or blockage, write <absolute runDir>/<ID>.report.md. First line exactly `STATUS: DONE` or `STATUS: BLOCKED`. List files changed, evidence by AC, checks and results, skipped checks and open issues. Do not include credentials.
