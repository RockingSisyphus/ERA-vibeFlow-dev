/** 按真实依赖顺序重建本地公开包，更新消费者锁文件，再供AOT及App使用。 */
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
export function buildRuntimePackages() {
  mkdirSync(resolve(root, 'reports'), { recursive: true });
  const temporary = mkdtempSync(resolve(root, 'reports/.runtime-packages-'));
  const buildEnv = { ...process.env, TMPDIR: temporary, TMP: temporary, TEMP: temporary };
  function run(command, args, directory) {
    const result = spawnSync(command, args, {
      cwd: resolve(root, directory),
      env: buildEnv,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    if (result.stdout) process.stdout.write(result.stdout);
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`${directory}: ${command} ${args.join(' ')} failed (${result.status})`);
    return result.stdout;
  }
  function pack(directory) {
    const filename = run('npm', ['pack', '--ignore-scripts'], directory).trim();
    return resolve(root, directory, filename);
  }
  function archivePaths(directory, archives) {
    return archives.map(archive => relative(resolve(root, directory), archive));
  }
  function refresh(directory, archives) {
    const manifestPath = resolve(root, directory, 'package.json');
    const peers = JSON.parse(readFileSync(manifestPath, 'utf8')).peerDependencies;
    run('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', ...archivePaths(directory, archives)], directory);
    // npm 对同名开发依赖的文件安装也会改写 peer 范围；保留公开兼容范围。
    if (peers)
      for (const filename of ['package.json', 'package-lock.json']) {
        const path = resolve(root, directory, filename);
        const value = JSON.parse(readFileSync(path, 'utf8'));
        (filename === 'package.json' ? value : value.packages['']).peerDependencies = peers;
        writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
      }
  }
  try {
    run(process.execPath, ['scripts/sync-macro-schemas.mjs'], 'packages/era-contracts');
    run(process.execPath, ['scripts/check-schema-sync.mjs'], 'packages/era-contracts');
    run(process.execPath, ['scripts/build-settings.mjs'], 'packages/era-contracts');
    const contracts = pack('packages/era-contracts');
    const examples = pack('packages/era-example-resources');
    const uiArchives = ['era-floor-snapshot', 'era-macro-syntax', 'era-workbench'].map(name => {
      const directory = `packages/${name}`;
      run(process.execPath, ['build.mjs'], directory);
      return pack(directory);
    });
    run(process.execPath, ['scripts/build-package.mjs'], 'javascript_project/expression');
    const expression = pack('javascript_project/expression');
    refresh('javascript_project/compaction', [expression]);
    run(process.execPath, ['scripts/build-package.mjs'], 'javascript_project/compaction');
    const compaction = pack('javascript_project/compaction');
    refresh('javascript_project/service', [expression, compaction, contracts, examples]);
    for (const name of ['macro', 'tavern']) refresh(`javascript_project/${name}`, [contracts]);
    // App 与各 AOT root 都安装本轮 npm pack 返回的文件。
    const appArchives = [expression, compaction, contracts, examples, ...uiArchives];
    run('pnpm', ['add', '--offline', ...archivePaths('app', appArchives)], 'app');
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) buildRuntimePackages();
