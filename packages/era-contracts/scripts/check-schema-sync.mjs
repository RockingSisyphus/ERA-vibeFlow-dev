import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const schemasRoot = path.join(packageRoot, "schemas");

// 这些公开类型必须由对应工作流注册，漏掉注册也应报告。
const requiredTypes = {
  macro: [
    "era.macro.substring",
    "era.macro.stored_stat",
    "era.macro.replacement",
    "era.macro.substring.checked",
    "era.macro.stored_stat.checked",
    "era.macro.contains",
    "era.macro.occurrence_plan",
    "era.macro.replacement.candidate",
    "era.macro.replacement.internal",
    "era.macro.resolved_occurrences",
    "era.macro.snapshot",
    "era.macro.substring.for_replace",
  ],
  service: [
    "era.transport.event.raw",
    "era.transport.event",
    "era.service.state",
    "era.service.state.current",
    "era.service.state.next",
    "era.service.state.post_batch",
    "era.collection.reduction",
    "era.batch.plan",
    "era.batch.execution.state",
    "era.batch.execution.state.next",
    "era.batch.execution.state.after",
    "era.step.request",
    "era.step.request.routed",
    "era.task.result",
    "era.batch.finalization",
    "era.collection.control",
    "era.batch.result",
  ],
};

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

function withoutDraft(schema) {
  const { $schema: _draft, ...portableSchema } = schema;
  return portableSchema;
}

// 使用工作流声明的 SDK 读取插件真正注册的资源；普通 Node 沿用项目分发的同一 SDK。
const sdk = new URL("../../../kernel/javascript/sdk.mjs", import.meta.url).href;
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    return specifier === "@vibeflow/plugin"
      ? { url: sdk, shortCircuit: true }
      : nextResolve(specifier, context);
  },
});
const publicSchemas = new Set(await readdir(schemasRoot));
const checked = {};
try {
  for (const [root, required] of Object.entries(requiredTypes)) {
    const { plugin } = await import(`../../../javascript_project/${root}/plugins/contracts/plugin.ts`);
    const shared = new Set();
    for (const { descriptor } of plugin.resources) {
      if (descriptor.kind !== "data_schema") continue;
      const key = descriptor.type_key;
      const filename = `${key}.schema.json`;
      if (root === "service" && !publicSchemas.has(filename)) continue;
      assert(!shared.has(key), `${root} 重复注册 ${key}`);
      assert.deepEqual(descriptor.schema, await readJson(path.join(schemasRoot, filename)),
        `${root} 注册的 ${key} 与公开 Schema 不一致`);
      shared.add(key);
    }
    for (const key of required) assert(shared.has(key), `${root} 缺少公开契约 ${key}`);
    checked[root] = shared.size;
  }
} finally {
  hooks.deregister();
}

const macroInput = await readJson(path.join(schemasRoot, "era.macro.inputs.v1.schema.json"));
assert.deepEqual(macroInput.properties.storedStat, withoutDraft(await readJson(path.join(schemasRoot, "era.macro.stored_stat.schema.json"))));
const dispatchV3 = withoutDraft(await readJson(path.join(schemasRoot, "era.dispatch.context.v3.schema.json")));
const routedStep = await readJson(path.join(schemasRoot, "era.step.request.routed.schema.json"));
for (const step of routedStep.oneOf) {
  const dispatch = step.properties.dispatchContext.oneOf.find(schema => schema.properties.schemaVersion.const === 3);
  assert.deepEqual(dispatch, dispatchV3, "已路由步骤内嵌的 V3 派发格式偏离公开 Schema");
}

const eventSchema = await readJson(
  path.join(schemasRoot, "era.transport.event.schema.json"),
);
const stateSchema = await readJson(
  path.join(schemasRoot, "era.service.state.schema.json"),
);
const taskResultSchema = await readJson(
  path.join(schemasRoot, "era.task.result.schema.json"),
);
const collectionControlSchema = await readJson(
  path.join(schemasRoot, "era.collection.control.schema.json"),
);
const batchResultSchema = await readJson(
  path.join(schemasRoot, "era.batch.result.schema.json"),
);

const transportArgSchema = await readJson(
  path.join(schemasRoot, "era.transport.arg.v1.schema.json"),
);
const failureSchema = await readJson(
  path.join(schemasRoot, "era.failure.v1.schema.json"),
);
const settlementSchema = await readJson(
  path.join(schemasRoot, "era.settlement.v1.schema.json"),
);
const notificationSchema = await readJson(
  path.join(schemasRoot, "era.notification.v1.schema.json"),
);
const diagnosticSchema = await readJson(
  path.join(schemasRoot, "era.diagnostic.v1.schema.json"),
);
const collectionCommandSchema = await readJson(
  path.join(schemasRoot, "era.collection.command.v1.schema.json"),
);
const domainTaskSchema = await readJson(
  path.join(schemasRoot, "era.domain.task.v1.schema.json"),
);
const plannedSourceSchema = await readJson(
  path.join(schemasRoot, "era.planned.source.v1.schema.json"),
);
const plannedStepSchema = await readJson(
  path.join(schemasRoot, "era.planned.step.v1.schema.json"),
);
const taskStateUpdateSchema = await readJson(
  path.join(schemasRoot, "era.task.state_update.v1.schema.json"),
);
const batchPlanSchema = await readJson(
  path.join(schemasRoot, "era.batch.plan.schema.json"),
);
const batchExecutionStateSchema = await readJson(
  path.join(schemasRoot, "era.batch.execution.state.schema.json"),
);

assert.deepEqual(
  eventSchema.properties.args.items,
  withoutDraft(transportArgSchema),
  "传输事件内嵌参数标签已偏离 canonical Schema",
);
assert.deepEqual(
  stateSchema.properties.collection.items,
  withoutDraft(eventSchema),
  "服务状态内嵌事件已偏离 canonical Schema",
);
assert.deepEqual(
  collectionControlSchema.properties.commands.items,
  withoutDraft(collectionCommandSchema),
  "事件集控制命令已偏离 canonical Schema",
);
assert.deepEqual(
  batchResultSchema.properties.settlements.items,
  withoutDraft(settlementSchema),
  "批次结果结算已偏离 canonical Schema",
);
assert.deepEqual(
  batchResultSchema.properties.notifications.items,
  withoutDraft(notificationSchema),
  "批次结果通知已偏离 canonical Schema",
);
assert.deepEqual(
  batchResultSchema.properties.diagnostics.items,
  withoutDraft(diagnosticSchema),
  "批次结果诊断已偏离 canonical Schema",
);
assert.deepEqual(
  settlementSchema.oneOf[2].properties.error,
  withoutDraft(failureSchema),
  "失败结算已偏离 canonical 错误 Schema",
);
assert.deepEqual(
  taskResultSchema.properties.settlements.items,
  withoutDraft(settlementSchema),
  "任务结果结算已偏离 canonical Schema",
);
assert.deepEqual(
  taskResultSchema.properties.notifications.items,
  withoutDraft(notificationSchema),
  "任务结果通知已偏离 canonical Schema",
);
assert.deepEqual(
  taskResultSchema.properties.diagnostics.items,
  withoutDraft(diagnosticSchema),
  "任务结果诊断已偏离 canonical Schema",
);
assert.deepEqual(
  taskResultSchema.properties.stateUpdate,
  withoutDraft(taskStateUpdateSchema),
  "任务结果状态更新已偏离 canonical Schema",
);
assert.deepEqual(
  batchPlanSchema.properties.steps.items,
  withoutDraft(plannedStepSchema),
  "批次计划步骤已偏离 canonical Schema",
);
assert.deepEqual(
  batchExecutionStateSchema.properties.steps.items,
  withoutDraft(plannedStepSchema),
  "批次执行状态步骤已偏离 canonical Schema",
);
assert.deepEqual(
  plannedStepSchema.oneOf[0].properties.task,
  withoutDraft(domainTaskSchema),
  "execute 步骤任务已偏离 canonical Schema",
);
assert.deepEqual(
  plannedStepSchema.oneOf[0].properties.sources.items,
  withoutDraft(plannedSourceSchema),
  "execute 步骤来源已偏离 canonical Schema",
);

for (const file of await readdir(schemasRoot)) {
  if (file.endsWith(".schema.json")) {
    await readJson(path.join(schemasRoot, file));
  }
}

process.stdout.write(
  `Schema 同步检查通过：${checked.macro} 个 Macro 注册类型、` +
    `${checked.service} 个 Service 注册类型与严格计划/任务复合组件。\n`,
);
