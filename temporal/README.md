# Temporal durable workflow for caserek

What Temporal does: When a step fails, Temporal retries it. When the process crashes, the workflow resumes from the last saved step instead of starting over. Temporal calls this durable execution, and it is open source (MIT).

## Process: open a simulated case

The app opens a case in one click (`app/case/[slug]/CaseOpener.tsx`). The logic lives in
`lib/draw.ts`, `lib/cases.ts` and `lib/format.ts`. The workflow splits this process into
numbered activities that wrap the existing exported functions.

| # | Activity | Real function (file) | Retryable failures |
|---|----------|----------------------|--------------------|
| 1 | `getCaseBySlug` | `getCaseBySlug` (`lib/cases.ts`) | Unknown slug or unavailable case data. Retries, then fails after the attempt limit. |
| 2 | `openCase` | `openCase` (`lib/draw.ts`) | The roll can fail halfway (rarity, skin, wear, StatTrak, price). Retries the step. |
| 3 | `buildRollerStrip` | `buildRollerStrip` (`lib/draw.ts`) | Building the visual roller strip can fail on a bad winner item. Retries the step. |
| 4 | `formatResult` | `formatMoney`, `formatFloat`, `wearShort` (`lib/format.ts`) | Formatting the display text. Retries the step. |

The workflow `openCaseWorkflow(caseSlug)` calls the activities in that order and returns
`{ winner, strip, display }`.

All four activities use one retry policy: `initialInterval: '1 second'`,
`backoffCoefficient: 2`, `maximumAttempts: 5`, `startToCloseTimeout: '10 seconds'`.

The app code is unchanged. Nothing in `app/`, `components/` or `lib/` imports Temporal yet.
Temporal is wired in only when you choose to call the workflow from the app.

## Files

- `temporal/README.md` - this guide and the plan above.
- `temporal/workflows.mjs` - the workflow `openCaseWorkflow`. It imports only
  `@temporalio/workflow` and calls the activities through `proxyActivities` with the retry
  policy. It stays deterministic: no random calls, no I/O.
- `temporal/activities.mjs` - the activities. Each one wraps a real exported function from
  `lib/cases.ts`, `lib/draw.ts` or `lib/format.ts` under the same name the workflow uses.
- `temporal/worker.mjs` - the worker. It reads `loadClientConnectConfig()` from
  `@temporalio/envconfig`, connects with `NativeConnection.connect(connectionOptions)` and
  creates the worker with `Worker.create({ connection, namespace, taskQueue, workflowsPath, activities })`.
- `temporal/starter.mjs` - the starter. It creates a `Client` on `Connection.connect(...)`
  and starts `openCaseWorkflow` on the task queue `caserek-case-opening`.
- `temporal/server.mjs` - a local Temporal server for development with the Web UI on
  http://localhost:8233. It stays running until you stop it with Ctrl+C. History stays in
  memory, so it is for development only.
- `temporal/check.mjs` - an isolated test with stand-in activities (same real activity
  names). It uses `TestWorkflowEnvironment.createLocal` and `node:test`. It never calls the
  real functions or a network service.

## Developer commands

Run these in a terminal, from the project root. The test is safe: it uses stand-ins.

```
npm run temporal:test
```

To see a workflow run by hand, open three terminals:

1. `npm run temporal:server` - starts the local server and Web UI.
2. `npm run temporal:worker` - starts the worker that hosts the workflow and activities.
3. `npm run temporal:start` - starts the workflow with the starter.

The starter runs the real functions in `lib/`: it rolls a case and prints the item. It has
no payment, account or network side effects, but it does execute the app's real logic.
Pass a case slug to pick a case: `npm run temporal:start -- neon-drift`.

Open the Temporal Web UI at http://localhost:8233 to see the workflow, its steps, retries
and history.

## Retries and idempotency

- Keep workflows deterministic. Network, file, database and LLM calls belong in activities.
- Temporal saves every activity input and result in the workflow history.
- A retry can repeat a step. Where an API takes an idempotency key, pass one. These case
  functions have no side effects and take no idempotency key, so nothing extra is needed.
- `openCase` is a random simulator. If a retried attempt rolls again, the saved result is
  the one from the attempt that succeeded.
- Do not put secrets, tokens or password hashes in activity inputs or results. They are
  saved in history.

## Learn more

Temporal TypeScript tutorials: https://learn.temporal.io/getting_started/typescript/