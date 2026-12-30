import { getCaseBySlug as realGetCaseBySlug } from '../lib/cases.ts';
import {
  openCase as realOpenCase,
  buildRollerStrip as realBuildRollerStrip,
} from '../lib/draw.ts';
import { formatFloat, formatMoney, wearShort } from '../lib/format.ts';

// Activity names must match the proxies in temporal/workflows.mjs.

export async function getCaseBySlug(caseSlug) {
  const caseDef = realGetCaseBySlug(caseSlug);
  if (!caseDef) {
    throw new Error(`Case not found: ${caseSlug}`);
  }
  return caseDef;
}

export async function openCase(caseDef) {
  return realOpenCase(caseDef);
}

export async function buildRollerStrip(caseDef, winner) {
  return realBuildRollerStrip(caseDef, winner);
}

// Display helpers from lib/format.ts, wrapped in one activity.
export async function formatResult(winner) {
  return {
    name: winner.name,
    wear: wearShort(winner.wear),
    float: formatFloat(winner.float),
    price: formatMoney(winner.price),
  };
}