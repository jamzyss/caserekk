import { TestWorkflowEnvironment } from '@temporalio/testing';

// Local Temporal server for development only. Workflow history stays in memory.
const env = await TestWorkflowEnvironment.createLocal({
  server: {
    port: 7233,
    ui: true,
    executable: { type: 'cached-download', version: 'v1.10.1' },
    startupTimeout: '1 minute',
  },
});

console.log('Temporal dev server is running on localhost:7233 (in-memory history, development only).');
console.log('Temporal Web UI: http://localhost:8233');

const shutdown = async () => {
  await env.teardown();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

setInterval(() => {}, 60000);