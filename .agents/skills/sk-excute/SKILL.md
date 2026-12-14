---
name: sk-excute
description: Handle a small feature, bug fix, refactor, or tooling and documentation change with a short inline workflow. Understand the request, read the relevant code, get approval for a short spec, get approval for a todo plan, implement, then review the diff and run build and test when allowed. Trigger on "implement this feature", "fix this", "triển khai tính năng", "sửa lỗi", "làm task này", and "làm task nhỏ", even when no spec or plan exists yet. Stop and ask to split authentication, authorization, destructive data, migration, multi-consumer, or architecture work. Do not dispatch scout, researcher, or worker unless the user explicitly names that role. Do not commit unless explicitly requested.
---

# sk-excute

Short inline workflow for a small task. One main agent owns every step. Do not edit files before both the spec and the plan are approved. Do not commit unless the user asks.

A task is not small when it changes authentication, authorization, destructive data, migrations, many consumers, or architecture. Stop after step 1 and ask the user to split it. Do not write a deeper plan inside this skill.

Do not dispatch `scout`, `researcher`, or `worker`, and do not read [delegation rules](references/delegation.md), unless the user explicitly names that role. The packaged role skills are not part of this workflow.

## Workflow

### 1. Understand the request

Restate the requested change, the expected observable result, and whether the task is small. Ask only when the answer changes behavior, scope, or risk. If it is not small, stop and ask how to split it.

### 2. Read the relevant code

Read the applicable `AGENTS.md`, local docs, and only the files, symbols, callers, consumers, and tests needed to write the spec. Do not scan the whole repository.

### 3. Write the spec

Write a short spec:

- Intended behavior and acceptance criteria with stable IDs such as `S1`.
- Scope and non-goals.
- Source evidence, unknowns, and how verification will run, including commands the project forbids.

Present the spec.

### 4. Wait for spec approval

Stop until the user approves the spec. Do not write the plan or edit files before that.

### 5. Write the todo plan

After approval, read only details the spec still lacks. Write an ordered todo list. Each item has an ID such as `T1`, the change and target files or symbols, the acceptance IDs it completes, and the check that closes it. Label commands the agent may not run.

### 6. Wait for plan approval

Stop until the user approves the plan. Do not add a self-review gate or dispatch a reviewer. If intended behavior changes, revise the spec and get approval again before changing the plan.

### 7. Implement

Implement inline, one todo at a time, in dependency order, with the smallest diff that meets the approved scope. Preserve unrelated and user-owned changes. Stop for renewed approval if scope or behavior changes.

### 8. Review, build, and test

Review the diff against the acceptance criteria, contracts, callers, consumers, scope, generated files, debug code, secrets, and unrelated edits. Fix findings inside the approved scope and review the affected area again.

Then run the project's existing build and test when the user and project instructions allow those commands. If they forbid commands, or the repo has no such command, report `Not run` and give the exact commands. A project instruction that forbids build, test, or verification unless explicitly allowed means those checks are `Not run`. Source review never counts as a passed build or test. Fix in-scope failures and rerun the failed check. Do not report completion while a blocking finding remains, or while a forbidden check is presented as passed.

## Output

- **Spec gate:** short spec, acceptance IDs, evidence, verification limits, and an approval question.
- **Plan gate:** ordered todos, verification limits, and an approval question.
- **Delivery:** changed files and behavior, review outcome, commands actually run and their results, `Not run` checks, and commit status.
