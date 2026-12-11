/** 按依赖顺序重建公开包与六个原生构建目标，全部成功后安装AOT候选。 */
import { spawnSync } from 'node:child_process';
import {
  closeSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync,
  renameSync, rmSync, rmdirSync, writeFileSync,
} from 'node:fs';
import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRuntimePackages } from './build-runtime-packages.mjs';
import { nativeWorkflowAliases, nativeWorkflowBuilds } from './native-workflow-entries.mjs';
import { appMacroDeclaration } from './macro-declaration.mjs';
import { generateBindings } from '../../javascript_project/tavern/scripts/generate-bindings.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url));
const reports = fileURLToPath(new URL('../../reports/native-workflows/', import.meta.url));
mkdirSync(reports, { recursive: true });
const reportRoot = mkdtempSync(reports + 'build-') + '/';
console.log('Build reports: ' + reportRoot);
const temporary = reportRoot + 'tmp';
mkdirSync(temporary);
const buildEnv = { ...process.env, TMPDIR: temporary, TMP: temporary, TEMP: temporary };
const pending = [];
function candidate(destination) {
  const staged = reportRoot + 'candidate-' + pending.length;
  pending.push({ staged, destination: root + destination });
  return staged;
}
function execute(command, args, name) {
  const logPath = `${reportRoot}${name}.log`;
  const log = openSync(logPath, 'w');
  let result;
  try {
    result = spawnSync(command, args, { cwd: root, env: buildEnv, stdio: ['ignore', log, log] });
  } finally {
    closeSync(log);
  }
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${name} 构建失败，详见 ${logPath}`);
  rmSync(logPath);
  console.log(`${name}: complete`);
}
try {
  buildRuntimePackages();
  const bindings = nativeWorkflowAliases['@era/vibeflow-tavern'];
  mkdirSync(dirname(bindings), { recursive: true });
  const declaration = JSON.parse(readFileSync(`${root}javascript_project/tavern/bindings.jsonc`, 'utf8'));
  writeFileSync(bindings, generateBindings(declaration));
  console.log('bindings: complete');
  for (const { name, config, output } of nativeWorkflowBuilds) {
    execute(
      'python',
      [
        'run.py', 'build', '--workspace', 'vibeflow_config.jsonc',
        '--config', config, '--target', 'browser', '--profile', 'single-esm',
        '--out-dir', candidate(dirname(output)), '--entry-name', basename(output),
      ],
      name,
    );
  }

  // 所有入口构建成功后才安装候选；旧ABI产物不作为构建失败的回退。
  for (const { staged, destination } of pending) {
    mkdirSync(dirname(destination), { recursive: true });
    rmSync(destination, { recursive: true, force: true });
    renameSync(staged, destination);
  }
  writeFileSync(
    `${root}app/@types/vibeflow-macro.d.ts`,
    appMacroDeclaration(readFileSync(nativeWorkflowAliases['@era/vibeflow-macro'].replace(/\.js$/, '.d.ts'), 'utf8')),
  );
} finally {
  rmSync(temporary, { recursive: true, force: true });
  for (const { staged } of pending) rmSync(staged, { recursive: true, force: true });
  if (readdirSync(reportRoot).length === 0) rmdirSync(reportRoot);
}
