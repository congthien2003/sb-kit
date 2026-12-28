# Transport: pi CLI

Used when this session is not inside a Herdr pane. Each task is one non-interactive pi process with its own named session. Run it from the project root:

```bash
pi -p --session-id sk-team-<runId>-T1 --name "sk-team T1" \
  "Read <runDir>/T1.md and carry out that task." < /dev/null > <runDir>/T1.log 2>&1
```

- Keep `< /dev/null` so pi cannot wait on the host's open input. In PowerShell, pipe `$null` into pi instead and redirect with `*>`.
- Put pi flags before the prompt according to [thinking levels](thinking-levels.md). For example, use `--thinking medium` for a routine task on a supported default model or `--model <provider/id> --thinking high` when the user selected that model. With a thinking suffix, pass only `--model <provider/id:level>`. Check the log for rejected or adjusted settings.
- A task can outlast the host's command limit. Use the host's background execution and wait for the process to exit; do not start a second process for the same task.
- The log says that no session exists with this ID the first time. That is expected.

When the process exits, read `T1.report.md`. If the exit code is not zero or the report is missing, read the end of `T1.log`. For a login, quota or model error, stop and tell the user; do not retry in a loop. Run `pi auth check --provider <provider>` if you need to confirm a login problem. Never print credentials.

Send a fix brief to the same session by reusing its ID. Preserve the selected model and user overrides. Repeat the original flags when required to preserve settings. Only lower automatic thinking for a focused fix if the installed pi supports the change on resume.

```bash
pi -p --session-id sk-team-<runId>-T1 \
  "Read <runDir>/T1.fix1.md and carry out that follow-up." < /dev/null > <runDir>/T1.fix1.log 2>&1
```

To stop a worker, stop only the process you started. The user can open a worker's session later with `pi --session-id sk-team-<runId>-T1` from the same directory.
