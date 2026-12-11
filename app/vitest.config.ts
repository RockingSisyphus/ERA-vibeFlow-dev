import { nativeWorkflowAliases } from './scripts/native-workflow-entries.mjs';
import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const reports = fileURLToPath(new URL('../reports/', import.meta.url));
mkdirSync(reports, { recursive: true });
const temporary = mkdtempSync(reports + '.vitest-');
process.once('exit', () => rmSync(temporary, { recursive: true, force: true }));

export default defineConfig({
  plugins: [vue()],
  server: { watch: { ignored: ['**/reports/**', '**/ARCHITECTURE.jsonc'] } },
  test: {
    // AOT与Vue模块较大；限制并行加载，避免共享机器上冷导入挤占单项断言时间。
    maxWorkers: 4,
    env: { TMPDIR: temporary, TMP: temporary, TEMP: temporary },
  },
  resolve: {
    alias: nativeWorkflowAliases,
  },
});
