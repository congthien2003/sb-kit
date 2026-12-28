# Transport: Herdr panes

Each task gets its own pane and pi session, so the user can watch it. The commands below use bash syntax. If the installed version rejects one, run `herdr agent` or `herdr pane` without a subcommand to see the current syntax.

## Start a worker

1. Look at the layout. Split a wide pane to the `right` and a narrow or tall one `down`:

   ```bash
   herdr pane layout --pane "$HERDR_PANE_ID"
   herdr pane split --current --direction right --cwd "$PWD" --no-focus
   ```

   Take the pane ID from `.result.pane.pane_id`. Never guess it. For a second parallel worker, split the first worker's pane `down` by passing its ID instead of `--current`.

2. Start pi with a unique lowercase name built from the task and `runId`:

   ```bash
   herdr agent start sk-t1-<runId> --kind pi --pane <pane-id> --timeout 60000 -- --name "sk-team T1"
   ```

   Append pi flags after `--` according to [thinking levels](thinking-levels.md). For example, append `--thinking medium` for a routine task on a supported default model, or `--model <provider/id> --thinking high` when the user selected that model. For a model with a thinking suffix, pass only `--model <provider/id:level>`.

   Check the startup display when available. On `agent_not_ready`, read the pane. If pi shows a trust, login or approval question, ask the user; do not answer it for them.

## Send work and wait

```bash
herdr agent prompt sk-t1-<runId> "Read <runDir>/T1.md and carry out that task." --wait --timeout 540000
```

Keep `--timeout` below the host's own command limit, or run the command in the background. Then:

| Outcome | What to do |
| --- | --- |
| Settled as `idle` or `done` | Read the report file. If it is missing, read the pane. |
| `agent_prompt_stalled` | Common on the first prompt while pi is still loading. The prompt was usually delivered, so **do not send it again**. Run `herdr agent wait <name> --until working --timeout 60000`, then `herdr agent wait <name> --timeout 540000`. If it never starts working and there is no report, read the pane. |
| `timeout` | The worker may still be running. Check `herdr agent get <name>` and wait again. |
| `blocked` | Read the pane and take the question to the user. |

```bash
herdr agent get <name>
herdr agent read <name> --source recent-unwrapped --lines 120
```

Send a fix brief to the same agent name. Keep the existing thinking level unless a supported in-session control can apply the agreed change. Never send startup flags as prompt text.

```bash
herdr agent prompt sk-t1-<runId> "Read <runDir>/T1.fix1.md and carry out that follow-up." --wait --timeout 540000
```

## Clean up

After accepting a task, close its pane with `herdr pane close <pane-id>`. Close only panes created by this run. Never stop the Herdr server or touch other agents.
