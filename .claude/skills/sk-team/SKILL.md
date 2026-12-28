---
name: sk-team
description: Run the current Claude Code or Codex session as an orchestrator that plans, advises, splits work into tasks, hands the code edits to pi worker sessions, then reviews every result. Workers run in Herdr panes when the session is inside Herdr, otherwise through the pi CLI. Requires both pi and herdr to be installed. Use when the user invokes sk-team or asks to delegate implementation to pi, in requests such as "use pi workers", "orchestrate this with pi", "giao task cho pi", "chia task cho worker pi", or "điều phối pi làm". Do not use for an ordinary implementation request that does not mention pi, sk-team, or an orchestrator with workers.
---

# sk-team

This session is the orchestrator. It owns the conversation, plan, decisions, review and final answer. Pi workers edit the code. Do not take over a worker's edits unless the plan assigns the task to the orchestrator or the user agrees.

## 1. Preflight

Run this before reading code or planning, with the path resolved from this skill's directory:

```bash
node <skill-dir>/scripts/preflight.js
```

It prints JSON and changes nothing except creating an empty run directory in the system temp folder when the check passes.

- **`ok: false`**: stop. Show the user each entry in `problems` with its install instruction, and ask them to invoke the skill again afterwards. Do not install anything, and do not do the work without the workers.
- **`ok: true`**: relay any `warnings`, keep `runId` and `runDir`, and read the one reference for `transport`:
  - `herdr`: [Herdr panes](references/herdr.md)
  - `pi-cli`: [pi CLI](references/pi-cli.md)

A host sandbox can hide an installed program or block its network and socket access. If the user says the tools are installed, rerun the preflight with the host's normal permission request before reporting them missing.

## 2. Explore and decide

Read applicable `AGENTS.md` files first. Trace the relevant source, callers, tests and existing patterns. Identify dirty work, affected contracts, risks and decisions. Use [exploration guidance](references/exploration.md) for unfamiliar flows or changes spanning modules. Keep the evidence focused enough that workers can verify it without repeating discovery.

Challenge the weakest assumption, compare a simpler approach and check what could break for existing callers. If the host offers an advisor or second-opinion tool, use it for risky or unclear choices. Ask the user only when an answer changes behavior, scope or risk.

## 3. Plan and obtain approval

Keep small work in one task. For larger changes use [task decomposition](references/task-decomposition.md). Give each task an ID, owner, goal, exact writable files, prerequisites, numbered acceptance criteria and a check. Default to sequential work. Run at most three independent workers in parallel with disjoint writes, stable inputs and noncolliding checks.

Assign authentication, authorization, secrets, money, destructive data or migrations to the orchestrator unless the user explicitly assigns that task to pi.

Use [thinking levels](references/thinking-levels.md) to choose a level and reason per worker. Keep the user's model and thinking overrides. Otherwise use pi's configured model and adapt thinking to the task.

Show a short exploration summary, transport, model, execution order, task table (ID, owner, files, thinking and reason, dependencies, checks), acceptance criteria and integration verification. Wait for approval before setup, edits or dispatch because workers use the user's pi account. Continue if the user already approved this plan or explicitly asked to proceed.

## 4. Prepare and dispatch

1. Apply the [readiness and baseline checks](references/exploration.md) before each task. Confirm setup has finished, dependencies exist and prerequisite results were accepted. Record the baseline before each worker or fix. Preserve the original baseline for final review.
2. Fill [the task template](templates/task.md) in `<runDir>/T1.md` using the actual task ID and absolute paths. Keep the approval sentence. Separate required reading, optional examples and writable paths. Include only relevant symbols, contracts, decisions, project rules and acceptance checks. Remove unused placeholders. Never include credentials.
3. Start the worker with the chosen settings using the selected transport reference. Send one short prompt pointing to its brief. Never resend just because waiting timed out.

## 5. Review and fix

A task has finished only when its report file exists. An idle pane or exit code 0 without a report is not completion. Inspect the worker output if a report is missing.

1. Compare status and the actual diff with the recorded baseline. Read new files and account for concurrent and pre-existing changes.
2. Check every acceptance criterion, allowed paths, callers, project rules, debug leftovers and unrelated edits. Run the assigned check yourself when permitted.
3. Accept only after review. Release dependent tasks once their inputs are accepted.
4. For gaps, fill [the fix template](templates/fix.md) in `<runDir>/T1.fix1.md`. Supply numbered findings tied to criteria or scope, severity, location, observed and expected behavior. Send only the delta to the same session. Require a fresh `T1.fix1.report.md`. Increment the round for the second fix.
5. Resolve blockers from the approved plan when possible. Ask the user if the answer changes scope, behavior or risk.

After two unsuccessful fix rounds, stop and explain what still fails. Offer a clearer brief, another pi model or work in this session. Never revert worker edits without asking.

## 6. Finish

When every task is accepted, review the combined diff once for problems between tasks and run the project's relevant checks. Close only the panes this run created, and leave a failed worker's pane open for the user.

Report in the user's language:

- **Result:** what changed by task ID, files, model and thinking, including any fallback or unconfirmed setting.
- **Review:** findings, fix rounds, and tasks the orchestrator did itself.
- **Checks:** commands you ran and their results, separate from results only a worker reported. Mark the rest `Not run`.
- **Open:** blockers, remaining risk, and the run directory with the briefs and reports.

Do not commit unless the user asks.
