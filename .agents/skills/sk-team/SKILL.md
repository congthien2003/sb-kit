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

## 2. Plan

1. Read the applicable `AGENTS.md`, then the code, callers and tests the request touches. Ask the user only when the answer changes behavior, scope or risk.
2. Act as advisor on your own plan: look for the weakest assumption, a simpler approach, and what could break for existing callers. If the host offers an advisor or second-opinion tool, use it for risky or unclear choices. Settle design decisions here, because a worker sees only its brief.
3. Split the work into tasks that one worker can finish and one check can prove. Prefer a few coherent tasks over many tiny ones; every worker has to load the context again. A small change is one task.
4. Give each task an ID (`T1`), goal, allowed files, dependencies, acceptance criteria, check command, and owner.

Set the owner to `orchestrator` for authentication, authorization, secrets, money, destructive data or migrations, unless the user explicitly assigns that task to pi.

Run tasks one at a time by default. Run them in parallel, three workers at most, only when their files do not overlap, neither needs the other's result, and their checks do not collide in the shared working tree.

Show the plan with the transport and the worker model (pi's configured default unless the user named one). Wait for the user's approval before dispatching: workers edit files and use the user's pi account. If the user already approved this plan or told you to proceed without asking, continue.

## 3. Dispatch

Before each task, record the state you will review against. This leaves the working tree unchanged:

```bash
git status --short
git stash create    # prints a commit for current tracked changes; empty output means use HEAD
```

Note which untracked files already exist. They are not in that commit.

Write the brief to `<runDir>/T1.md`, using absolute paths:

```markdown
# Task T1: <title>

The user has approved the plan for this task through the orchestrator. Do not write
another plan or wait for approval. Implement it now.

## Goal
<observable result, and why it is needed>

## Context
<relevant files and symbols, decisions already made, project rules that apply>

## Files you may change
<exact list, including new files>

## Acceptance
<criteria>

## Rules
- Change only the files listed above. Preserve changes that are already in the working tree.
- Do not commit, change git history, add dependencies, or start subagents.
- Nobody is watching to answer questions. If something blocks you or needs a decision,
  stop and report it.

## Check
<command to run, or "none: do not run checks">

## Report
When you finish or stop, write <runDir>/T1.report.md. Its first line is exactly
`STATUS: DONE` or `STATUS: BLOCKED`. Then list the changed files, the commands you ran
with their results, and open issues.
```

The approval sentence matters: many pi setups tell the agent to plan first and wait, which would stall a worker.

Never put credentials in a brief. Send the worker one short prompt that points to the file, following the transport reference.

## 4. Review

A task has finished only when its report file exists. An idle pane or exit code 0 without a report is not completion; inspect the worker output. The report is the worker's claim, not proof, so check it yourself:

1. Compare `git status --short` with the recorded state, then read `git diff <recorded commit or HEAD>` and every new file.
2. Check the diff against the acceptance criteria, allowed files, callers, project rules, leftover debug code, and unrelated edits.
3. Run the check command yourself when the project and user allow it.

Then decide:

- **Accept:** continue with the next task.
- **Fix:** write `<runDir>/T1.fix1.md` with numbered findings (`file:line`, what is wrong, the expected result) and a new report path, `T1.fix1.report.md`. Send it to the same worker session, which still has the context.
- **Blocked:** answer from the approved plan if you can, as a fix brief. Ask the user when the answer would change scope or behavior.

After two fix rounds without acceptance, stop and show the user what still fails. Offer a clearer brief, another pi model, or doing the task in this session. Do not revert a worker's edits without asking; the files may also hold the user's changes.

## 5. Finish

When every task is accepted, review the combined diff once for problems between tasks and run the project's relevant checks. Close only the panes this run created, and leave a failed worker's pane open for the user.

Report in the user's language:

- **Result:** what changed, by task ID, with the files.
- **Review:** findings, fix rounds, and tasks the orchestrator did itself.
- **Checks:** commands you ran and their results, separate from results only a worker reported. Mark the rest `Not run`.
- **Open:** blockers, remaining risk, and the run directory with the briefs and reports.

Do not commit unless the user asks.
