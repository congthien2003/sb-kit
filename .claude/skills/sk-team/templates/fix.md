# <ID> — Fix round <N>

Continue the approved task in this session. Fix only the numbered findings below. Keep the original file boundaries, worker rules and project constraints. Preserve unrelated edits. Do not replan or wait for approval.

## Findings
1. F1 — <severity> · <AC ID or scope rule> · <absolute file:line>
   - Observed — <behavior and evidence>
   - Expected — <specific correction and how to verify it>

## Updated context
<only changed facts or resolved blockers, omit if unchanged>

## Check
<exact command and working directory or "none: do not run checks" with reason>

## Report
Immediately write <absolute runDir>/<ID>.fix<N>.report.md with first line exactly `STATUS: DONE` or `STATUS: BLOCKED`. List changed files, evidence per finding, checks and results, and remaining blockers. If a fix needs wider scope or could overwrite someone else's work, stop and report it.
