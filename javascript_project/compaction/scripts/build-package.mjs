import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildWorkflowPackage } from "../../../tools/build-workflow-package.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const repository = path.resolve(root, "../..");

await buildWorkflowPackage({
  root,
  workflow: "era.command_compaction.jsonc",
  external: ["mathjs", "@era/vibeflow-expression", "@stdlib/math-base-special-gamma"],
  declarationRoot: repository,
  async installDeclarations(declarations, output) {
    const emitted = path.join(declarations, "javascript_project/compaction");
    for (const file of ["api/engine.d.ts", "base_lib/command_compaction_interpreter.d.ts"]) {
      const destination = path.join(output, "types", file);
      await mkdir(path.dirname(destination), { recursive: true });
      await copyFile(path.join(emitted, file), destination);
    }
  },
});
