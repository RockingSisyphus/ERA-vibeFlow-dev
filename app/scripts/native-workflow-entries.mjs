import { fileURLToPath } from 'node:url';

const project = new URL('../../', import.meta.url);
const tavernEntries = ['sync', 'operation', 'runtime', 'parallel_reads'];

export const nativeWorkflowBuilds = [
  ...tavernEntries.map(entry => ({
    name: 'tavern-' + entry,
    module: '@era/vibeflow-tavern-' + entry.replaceAll('_', '-'),
    config: `javascript_project/tavern/configs/era.tavern.${entry}.jsonc`,
    output: `generated/era-tavern/${entry}/workflow.js`,
  })),
  {
    name: 'service',
    module: '@era/vibeflow-service',
    config: 'javascript_project/service/configs/era.service.jsonc',
    output: 'generated/era-service/workflow.js',
  },
  {
    name: 'macro',
    module: '@era/vibeflow-macro',
    config: 'javascript_project/macro/configs/era.macro.jsonc',
    output: 'generated/era-macro/era-macro.js',
  },
];

export const nativeWorkflowAliases = Object.fromEntries([
  ['@era/vibeflow-tavern', fileURLToPath(new URL('javascript_project/tavern/generated/bindings.mjs', project))],
  ...nativeWorkflowBuilds.map(({ module, output }) => [module, fileURLToPath(new URL(output, project))]),
]);
