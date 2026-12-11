import { cp } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildWorkflowPackage } from "../../../tools/build-workflow-package.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

await buildWorkflowPackage({
  root,
  workflow: "era.expression.jsonc",
  external: ["mathjs", "@stdlib/math-base-special-gamma"],
  async installDeclarations(declarations, output) {
    await cp(declarations, path.join(output, "types"), { recursive: true });
  },
});
