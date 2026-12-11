import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { appMacroDeclaration } from './macro-declaration.mjs';

const generatedRoot = new URL('../../generated/era-macro/', import.meta.url);
const manifestPath = new URL('vibeflow-build.json', generatedRoot);
const appDeclarationPath = new URL('../@types/vibeflow-macro.d.ts', import.meta.url);
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const target = manifest.target_metadata;

assert(manifest.format === 'vibeflow.aot-build.v6', 'Macro build manifest 格式错误');
assert(manifest.project_target === 'javascript', 'Macro 必须使用 JavaScript Target');
assert(manifest.entry === 'era-macro.js', 'Macro 入口文件名错误');
assert(manifest.entry_mode === 'sync', 'Macro 必须保持同步入口');
assert(
  Array.isArray(target.external_packages) && target.external_packages.length === 0,
  'Macro 不得保留外置运行时依赖',
);
assert(
  Array.isArray(target.plugins?.active) &&
    target.plugins.active.length === 0 &&
    Array.isArray(target.plugins?.planned) &&
    target.plugins.planned.length === 0,
  'Macro 不得启用或计划 Plugin',
);
const [declarations, appDeclarations] = await Promise.all([
  readFile(new URL('era-macro.d.ts', generatedRoot), 'utf8'),
  readFile(appDeclarationPath, 'utf8'),
]);
assert(appDeclarations === appMacroDeclaration(declarations), 'App Macro 声明需要通过 build:workflows 刷新');

const workflowModule = await import(new URL('era-macro.js', generatedRoot));
assert(typeof workflowModule.runWorkflow === 'function', 'Macro 运行时没有导出 runWorkflow');
assert(workflowModule.runWorkflowAsync === undefined, 'Macro 运行时不得导出 runWorkflowAsync');
assert.equal(workflowModule.VIBEFLOW_WORKFLOW_ABI, manifest.abi_version, 'Macro Workflow ABI 错误');
assert.equal(workflowModule.VIBEFLOW_PLUGIN_ABI, target.plugin_abi_version, 'Macro Plugin ABI 错误');

const report = {
  status: 'PASS',
  workflowId: manifest.workflow_id,
  entryMode: manifest.entry_mode,
  externalPackages: target.external_packages,
  toolchain: target.toolchain,
  planSha256: manifest.plan_sha256,
  files: manifest.files,
};

await writeFile(
  new URL('../../reports/macro-build-manifest.json', import.meta.url),
  `${JSON.stringify(report, null, 2)}\n`,
);
process.stdout.write(`${JSON.stringify(report)}\n`);
