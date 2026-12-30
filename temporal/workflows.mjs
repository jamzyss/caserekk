import { proxyActivities } from '@temporalio/workflow';

// One retry policy for all steps: retry with backoff, up to 5 attempts.
const { getCaseBySlug, openCase, buildRollerStrip, formatResult } = proxyActivities({
  startToCloseTimeout: '10 seconds',
  retry: {
    initialInterval: '1 second',
    backoffCoefficient: 2,
    maximumAttempts: 5,
  },
});

// Workflow: open one simulated case and prepare the result for the roller.
export async function openCaseWorkflow(caseSlug) {
  const caseDef = await getCaseBySlug(caseSlug);
  const winner = await openCase(caseDef);
  const strip = await buildRollerStrip(caseDef, winner);
  const display = await formatResult(winner);
  return { winner, strip, display };
}