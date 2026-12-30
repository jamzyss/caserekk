import { fileURLToPath } from 'node:url';
import { loadClientConnectConfig } from '@temporalio/envconfig';
import { NativeConnection, Worker } from '@temporalio/worker';
import * as activities from './activities.mjs';

const taskQueue = 'caserek-case-opening';
const workflowsPath = fileURLToPath(new URL('./workflows.mjs', import.meta.url));

const { connectionOptions, namespace } = loadClientConnectConfig();
const connection = await NativeConnection.connect(connectionOptions);

const worker = await Worker.create({
  connection,
  namespace,
  taskQueue,
  workflowsPath,
  activities,
});

console.log(`Worker connected. Task queue: ${taskQueue}`);
await worker.run();