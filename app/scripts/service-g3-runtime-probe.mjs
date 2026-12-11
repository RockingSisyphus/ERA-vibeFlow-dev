/// <reference types="node" />

import { decodePacket } from '../../base_lib/workflow_values/codec.mjs';
import { nativeG3 } from '../tests/native-tavern/g3-fixture.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { importGeneratedService } from './import-generated-service.mjs';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const generatedModuleUrl = pathToFileURL(
  resolve(
    process.env.ERA_SERVICE_BUILD_DIR ?? resolve(import.meta.dirname, '../../generated/era-service'),
    'workflow.js',
  ),
);
const reportArgument = process.argv.indexOf('--report');
const reportUrl =
  reportArgument >= 0
    ? pathToFileURL(resolve(process.argv[reportArgument + 1]))
    : new URL('../../reports/service-g3-runtime.json', import.meta.url);

/**
 * 生成的 Service workflow 位于仓库根目录，而它的 browser runtime 依赖属于
 * app 包。为让 Node 探针按与 webpack 相同的 package root 解析这些依赖，临时
 * 在本次临时目录链接 app 依赖并导入完全相同的生成物；绝不改写或重新打包 workflow 内容。
 */
const importGeneratedWorkflow = () => importGeneratedService(generatedModuleUrl);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

/** 在同一真实永久 Service 内覆盖工作台三个规划出口、失败出口和失败后的公共提交。 */
function workbenchProbePayload(sequence, fake) {
  if (sequence === 9) return { scope: 'always', operations: [{ edit: { __workbenchProbe: 3 } }], windowToken: 1 };
  const record = fake.snapshot().workbenchRecord;
  const intent = {
    domain: 'variable',
    mode: 'add',
    path: ['__workbenchProbe'],
    initial: '',
    value: 1,
    identityKey: JSON.stringify(record.owner),
    sidecarId: record.sidecarId,
    revision: record.revision,
    protections: [],
    choice: '',
  };
  if (sequence === 6)
    Object.assign(intent, { domain: 'function', name: 'workbenchProbe', value: { params: ['x'], expr: 'x+1' } });
  if (sequence === 7)
    Object.assign(intent, {
      domain: 'ordered',
      mode: 'batch',
      path: [],
      initial: record.state.statData,
      operations: [{ edit: { __workbenchProbe: 2 } }],
    });
  if (sequence === 8) Object.assign(intent, { mode: 'edit', initial: -1, value: 999 });
  return { command: 'workbench-commit', windowToken: 1, intent };
}

async function probeNativeWorkflow(workflow) {
  const traceEvents = [];
  const fake = await nativeG3(workflow, traceEvents);
  const execution = fake.owner.work;
  const workflowStopped = execution.then(
    () => ({ kind: 'stopped', error: null }),
    error => ({ kind: 'stopped', error }),
  );
  const afterActivation = fake.snapshot();
  const startupAdmission = fake.emit({
    type: 'app_ready',
    source: 'tavern',
    args: [],
    occurredAt: 999,
  });
  const startupObservation = await Promise.race([
    startupAdmission.done.then(outcome => ({ kind: 'outcome', outcome })),
    workflowStopped,
  ]);
  if (startupObservation.kind === 'stopped') {
    throw new Error(
      `启动初始化导致 workflow 停止：${String(startupObservation.error)}；trace=${JSON.stringify(traceEvents.slice(-30))}`,
    );
  }
  const startupOutcome = startupObservation.outcome;
  assert(
    startupOutcome.status === 'completed',
    `启动初始化未结算：${JSON.stringify(startupOutcome)}；trace=${JSON.stringify(traceEvents.slice(-30))}`,
  );
  const resourcesAdmission = fake.emit({
    type: 'era.ui.initialize_resources',
    source: 'ui',
    args: [{ mode: 'traditional' }],
    occurredAt: 1_000,
  });
  const resourcesOutcome = await resourcesAdmission.done;
  assert(
    resourcesOutcome?.status === 'completed',
    `资源初始化未结算：${JSON.stringify({ admission: resourcesAdmission, outcome: resourcesOutcome, trace: traceEvents.slice(-20) })}`,
  );

  const outcomes = [];
  for (let sequence = 1; sequence <= 11; sequence += 1) {
    fake.setReadFailure(sequence === 10);
    const type =
      sequence === 1
        ? 'message_received'
        : sequence === 3 || (sequence >= 5 && sequence <= 9)
          ? 'era.facade.commit'
          : 'era.facade.sync';
    const admission = fake.emit({
      type,
      source: sequence === 1 ? 'tavern' : 'era-api',
      args:
        sequence >= 5 && sequence <= 9
          ? [workbenchProbePayload(sequence, fake)]
          : sequence === 3
            ? [
                {
                  scope: 'always',
                  operations: [{ insert: { __eraRuntimeProbe: { value: sequence } } }],
                  windowToken: 1,
                },
              ]
            : sequence === 1
              ? []
              : [{ mode: 'full' }],
      occurredAt: 1_000 + sequence,
    });
    assert(admission.accepted === true, `第 ${sequence} 个事件未被接纳。`);
    const observed = await Promise.race([
      admission.done.then(outcome => ({ kind: 'outcome', outcome })),
      workflowStopped,
    ]);
    if (observed.kind === 'stopped') {
      const error = observed.error instanceof Error ? observed.error : new Error(String(observed.error));
      error.message += `\n最后 trace：${JSON.stringify(traceEvents.slice(-30))}`;
      throw error;
    }
    outcomes.push(observed.outcome);
  }

  const stopStartedAt = performance.now();
  fake.owner.page.dispatchEvent(new Event('pagehide'));
  await execution;
  const stopMs = performance.now() - stopStartedAt;
  let executionCode = null;
  try {
    await execution;
  } catch (error) {
    executionCode = error && typeof error === 'object' && 'code' in error ? error.code : null;
  }
  const afterStop = fake.snapshot();

  assert(workflow.createWorkflowHost === undefined, '主Service不得导出旧Host工厂。');
  assert(
    afterActivation.listenerCount > 0 && afterStop.listenerCount === 0,
    '原生入口必须在激活后登记监听，并在卸载时全部释放。',
  );
  assert(afterActivation.registrations === 1, 'workflow allow 分支必须只注册一套监听器。');
  assert(afterStop.removals === 1, '卸载必须只释放一次实例资源。');
  assert(
    outcomes.every((outcome, index) => outcome.status === (index === 7 || index === 9 ? 'failed' : 'completed')),
    `真实同步与 Facade 事件必须完整结算，Sidecar 失败后下一任务仍须完成：${JSON.stringify(outcomes)}`,
  );
  assert(afterStop.message.includes('<era_tx s="a">'), 'ERA.commit 必须写入独立 always 事务。');
  assert(!afterStop.message.includes('"__workbenchProbe":999'), '陈旧草稿失败后不能把拟写入值追加到消息。');
  assert(
    afterStop.workbenchRecord.state.statData.__workbenchProbe === 3,
    '工作台三个出口与失败后公共提交必须产生真实最终状态。',
  );
  assert(afterStop.workbenchRecord.state.statFunc.workbenchProbe.expr === 'x+1', '函数草稿必须进入最终 Sidecar。');
  for (const node of ['plan_variables', 'plan_functions', 'normalize_ordered', 'reject_draft', 'publish_preparation'])
    assert(
      traceEvents.some(event => JSON.stringify(event).includes(node)),
      `真实 AOT 未执行工作台节点 ${node}`,
    );
  assert(afterStop.sidecarRecords >= 1, '即时 commit 必须提交 Sidecar。');
  assert(executionCode === null, `原生入口卸载收尾应正常返回：${String(executionCode)}`);
  assert(stopMs <= 1_000, `Host 停止耗时 ${stopMs}ms，超过 1 秒。`);

  return { afterActivation, afterStop, startupOutcome, resourcesOutcome, outcomes, executionCode, stopMs };
}

async function probeWorkflowFrames(workflow) {
  const frames = [];
  let executionCode = null;
  const fake = await nativeG3({
    async runWorkflowAsync(inputs, options) {
      const session = options.workflowSession;
      try {
        return await workflow.runWorkflowAsync(inputs, {
          ...options,
          workflowSession: {
            ...session,
            send(request, ...args) {
              const sent = session.send(request, ...args);
              if (request.port === 'era.service.out') frames.push(decodePacket(request.payload).value);
              return sent;
            },
          },
        });
      } catch (error) {
        executionCode = error?.code ?? null;
        throw error;
      }
    },
  });
  const close = () => fake.owner.page.dispatchEvent(new Event('pagehide'));
  const watchdog = setTimeout(close, 2_000);
  try {
    for (const occurredAt of [1_001, 1_002]) {
      const admission = fake.emit({ type: 'era.facade.sync', source: 'era-api', args: [], occurredAt });
      assert(admission.accepted, '同步事件未被接纳。');
      const outcome = await admission.done;
      assert(outcome.status === 'completed', `同步事件结算失败：${JSON.stringify(outcome)}`);
    }
  } finally {
    clearTimeout(watchdog);
    close();
    await fake.owner.work;
  }

  const kinds = frames.map(frame => frame.kind);
  const frameIds = frames.map(frame => frame.frameId);
  const results = frames.filter(frame => frame.kind === 'batch-result');
  assert(
    JSON.stringify(kinds) ===
      JSON.stringify(['collection-control', 'batch-result', 'collection-control', 'batch-result']),
    `帧顺序异常：${JSON.stringify(kinds)}，执行码：${String(executionCode)}`,
  );
  assert(new Set(frameIds).size === frameIds.length, 'frameId 必须全部唯一。');
  const throughSequences = results.map(frame => frame.throughSequence);
  const settlementSequences = results.flatMap(frame => frame.settlements.map(item => item.sequence));
  assert(
    JSON.stringify(throughSequences) === JSON.stringify([1, 2]),
    'throughSequence 顺序异常。',
  );
  assert(
    JSON.stringify(settlementSequences) === JSON.stringify([1, 2]),
    '每个来源必须恰好结算一次。',
  );
  assert(executionCode === 'VF_ABORTED', `关闭页面后的 Service 取消码异常：${String(executionCode)}`);
  return { kinds, frameIds, throughSequences, settlementSequences, executionCode };
}

const stagedWorkflow = await importGeneratedWorkflow();
const workflow = stagedWorkflow.workflow;
assert(workflow.VIBEFLOW_WORKFLOW_ABI === 'vibeflow.workflow.v22', 'Workflow ABI 不是 v22。');
assert(workflow.VIBEFLOW_PLUGIN_ABI === 'vibeflow.plugin.v6', 'Plugin ABI 不是 v6。');

const report = {
  status: 'PASS',
  generatedModule: generatedModuleUrl.pathname,
  abi: workflow.VIBEFLOW_WORKFLOW_ABI,
  pluginAbi: workflow.VIBEFLOW_PLUGIN_ABI,
  native: await probeNativeWorkflow(workflow),
  workflow: await probeWorkflowFrames(workflow),
};

await mkdir(new URL('.', reportUrl), { recursive: true });
await writeFile(reportUrl, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
await stagedWorkflow.cleanup();
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
