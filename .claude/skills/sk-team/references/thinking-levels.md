# Select thinking per worker

Use pi's configured model unless the user picked one. Never switch provider or model to obtain a thinking level. Resolve the level before showing the plan and record the reason in a few words.

1. Honor explicit user instructions, including a model suffix such as `provider/model:max`. A global request for all tasks also applies to fixes. Respect explicit per-task exceptions. Clarify genuinely conflicting user instructions.
2. Otherwise reuse an already agreed task setting.
3. Otherwise choose the lowest suitable level from the table. Increase for uncertainty, interacting constraints or hard-to-test behavior. File count alone does not measure difficulty.

| Level | Typical work |
| --- | --- |
| minimal | Text, formatting or mechanical rename |
| low | Small CSS or localized behavior change |
| medium | Routine CRUD, UI, tests with a clear contract |
| high | Multiple interacting components, complex business rules or cross-module refactor |
| xhigh | Concurrency, ordering or complex state transitions |
| max | Exceptional problems with several coupled constraints and no established approach |

These are starting points. Use `off` only when requested and supported.

## Capability and dispatch

Check the installed `pi --help` for accepted flags and levels, once per run. Use `pi --list-models <pattern>` when needed to resolve a named model or check thinking support. A yes/no column cannot prove support for an exact level. Inspect available model metadata or the startup display when possible. Distinguish requested, selected and confirmed settings.

- With a plain model ID, pass one `--thinking <level>` when supported. If the model already has a thinking suffix, preserve it and omit the duplicate flag. When using pi's default model, omit `--model`.
- If an explicit setting is unsupported, report the incompatibility and ask for an alternative before dispatching that task. Do not silently downgrade. If only an automatic choice is unsupported, keep the model and use a supported level or its default. Disclose the fallback.
- If support cannot be verified in advance, mark it unconfirmed. Check startup output for rejection or adjustment. Do not claim the requested level ran without evidence. Do not repeat a delivered task on a settings error.
- For a focused fix, prefer low or medium only when no user override prevents it and the transport can change the level in the same session. Otherwise retain the original setting. Never restart a worker just to reduce thinking.
