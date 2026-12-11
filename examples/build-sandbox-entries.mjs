import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";

export async function buildSandboxEntries(packageRoot) {
  execFileSync("pnpm", ["build"], { cwd: packageRoot, stdio: "inherit" });
  const manifest = JSON.parse(await readFile(new URL("package.json", packageRoot), "utf8"));
  const workflow = manifest.exports["./workflow"];
  const load = entry => import(new URL(entry, packageRoot));
  const [engine, node, browser] = await Promise.all([
    load(manifest.exports["./engine"].default),
    load(workflow.node),
    load(workflow.browser),
  ]);
  return { engine, node, browser };
}
