# Split by observable result

Keep a small change and its focused test in one task. Split larger work when independent results can be reviewed and verified separately. Estimate effort from the number of behaviors, unfamiliar contracts, edge cases and verification cost. A single complex module can outweigh several trivial files.

1. Assign one owner per writable path, including tests, generated artifacts and shared configuration. Identify shared inputs separately.
2. Give every task a concrete outcome, numbered acceptance criteria, exact paths, prerequisite IDs and a focused check. If no check can run, state why and how to review the result.
3. Put a shared contract or bootstrap in an earlier task when it must change. Accept that result before consumers start. If a contract already exists, cite its symbol instead of inventing setup work.
4. Default to sequential execution. Group at most three independent workers when their writes, required inputs and checks cannot interfere. Shared read-only references are fine. Serialize tasks sharing ports, output paths, fixtures or mutable services.
5. If one task dominates the estimate, look for a smaller independently testable boundary. Do not split merely to fill worker slots. Reserve combined verification for the orchestrator.

Example for a filter spanning two modules

| Task | Result | Depends on | Check |
| --- | --- | --- | --- |
| T1 | Define the shared filter type and default | — | Type contract test |
| T2 | Serialize the filter in the client | T1 | Client query test |
| T3 | Reset pagination when the filter changes | T1 | Component test |

Run T2 and T3 together only if T3 can use the accepted contract without T2's implementation. Otherwise make T2 a prerequisite. If a worker discovers another owner must change a contract, pause affected dependents and revise the handoff before continuing.
