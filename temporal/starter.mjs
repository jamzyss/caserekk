import { Client, Connection } from '@temporalio/client';
import { loadClientConnectConfig } from '@temporalio/envconfig';

const taskQueue = 'caserek-case-opening';
const caseSlug = process.argv[2] ?? 'neon-drift';

const { connectionOptions, namespace } = loadClientConnectConfig();
const connection = await Connection.connect(connectionOptions);
const client = new Client({ connection, namespace });

const result = await client.workflow.execute('openCaseWorkflow', {
  taskQueue,
  workflowId: `open-case-${caseSlug}-${Date.now()}`,
  args: [caseSlug],
});

console.log(JSON.stringify(result.winner, null, 2));
await connection.close();