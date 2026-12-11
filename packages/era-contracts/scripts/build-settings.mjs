import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../../../app/package.json', import.meta.url));
const ts = require('typescript');
const source = fileURLToPath(
  new URL('../../../javascript_project/service/base_lib/era_settings/settings.ts', import.meta.url),
);
const program = ts.createProgram([source], {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ES2022,
  strict: true,
  declaration: true,
  noEmitOnError: true,
  types: [],
});
const result = program.emit(undefined, (name, content) => {
  writeFileSync(new URL(`../${basename(name)}`, import.meta.url), `// Generated from base_lib/era_settings; do not edit.\n${content}`);
});
if (result.emitSkipped) {
  throw new Error(ts.formatDiagnostics(result.diagnostics, {
    getCanonicalFileName: name => name,
    getCurrentDirectory: () => process.cwd(),
    getNewLine: () => '\n',
  }));
}
