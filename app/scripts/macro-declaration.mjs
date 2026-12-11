/** 将 AOT 声明绑定到 Webpack 提供的同步宏模块名。 */
export function appMacroDeclaration(source) {
  const body = source
    .trimEnd()
    .split('\n')
    .map(line => (line ? `  ${line}` : ''))
    .join('\n');
  return `// 由 pnpm build:workflows 同步的 AOT 声明。\ndeclare module '@era/vibeflow-macro' {\n${body}\n}\n`;
}
