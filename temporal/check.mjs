import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { TestWorkflowEnvironment } from '@temporalio/testing';
import { Worker } from '@temporalio/worker';

const taskQueue = 'caserek-case-opening';
const workflowsPath = fileURLToPath(new URL('./workflows.mjs', import.meta.url));

// Stand-in data only. No real service is called.
const fakeCase = {
  slug: 'neon-drift',
  name: 'Neon Drift Case',
  price: 2.49,
  image: '/images/cases/case-1.png',
  category: 'case',
  items: [
    {
      id: 'neon-drift-ms-0',
      name: 'MP9 | Storm',
      weapon: 'MP9',
      finish: 'Storm',
      rarity: 'milspec',
      minFloat: 0,
      maxFloat: 1,
      price: 1.2,
      image: '/images/skins/stand-in.png',
    },
  ],
};

const fakeWinner = {
  uid: 'stand-in-1',
  caseSlug: 'neon-drift',
  caseName: 'Neon Drift Case',
  skinId: 'neon-drift-ms-0',
  name: 'MP9 | Storm',
  weapon: 'MP9',
  finish: 'Storm',
  rarity: 'milspec',
  wear: 'Field-Tested',
  float: 0.25,
  price: 1.2,
  image: '/images/skins/stand-in.png',
  statTrak: false,
  wonAt: 0,
};

test('openCaseWorkflow retries one failed activity and completes', async () => {
  let openCaseAttempts = 0;

  const activities = {
    async getCaseBySlug(slug) {
      assert.equal(slug, 'neon-drift');
      return fakeCase;
    },
    async openCase() {
      openCaseAttempts += 1;
      if (openCaseAttempts === 1) {
        throw new Error('stand-in failure on the first attempt');
      }
      return fakeWinner;
    },
    async buildRollerStrip() {
      return [fakeCase.items[0]];
    },
    async formatResult() {
      return { name: fakeWinner.name, wear: 'FT', float: '0.25000', price: '$1.20' };
    },
  };

  const env = await TestWorkflowEnvironment.createLocal({
    server: {
      executable: { type: 'cached-download', version: 'v1.10.1' },
      startupTimeout: '1 minute',
    },
  });

  try {
    const worker = await Worker.create({
      connection: env.nativeConnection,
      taskQueue,
      workflowsPath,
      activities,
    });

    const result = await worker.runUntil(
      env.client.workflow.execute('openCaseWorkflow', {
        taskQueue,
        workflowId: 'open-case-retry-test',
        args: ['neon-drift'],
      })
    );

    assert.equal(openCaseAttempts, 2);
    assert.deepEqual(result, {
      winner: fakeWinner,
      strip: [fakeCase.items[0]],
      display: { name: fakeWinner.name, wear: 'FT', float: '0.25000', price: '$1.20' },
    });
  } finally {
    await env.teardown();
  }
});