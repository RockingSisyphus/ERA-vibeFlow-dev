import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtemp,
  open,
  readFile,
  rename,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repository = fileURLToPath(new URL("..", import.meta.url));

export async function buildWorkflowPackage({
  root,
  workflow,
  external,
  declarationRoot,
  installDeclarations,
}) {
  const reports = path.join(repository, "reports");
  await mkdir(reports, { recursive: true });
  const temp = await mkdtemp(path.join(reports, ".workflow-package-"));
  const env = { ...process.env, TMPDIR: temp, TMP: temp, TEMP: temp };
  const output = path.join(temp, "release");
  const destination = path.join(root, "generated/release");
  const runTool = (name, args, cwd = root) =>
    execFileSync(path.join(root, "node_modules/.bin", name), args, {
      cwd,
      env,
      stdio: "inherit",
    });

  try {
    const tsconfig = path.join(root, "tsconfig.json");
    const { name } = JSON.parse(
      await readFile(path.join(root, "package.json"), "utf8"),
    );
    const workflowImport = `${name}/workflow`;
    await symlink(
      path.join(root, "node_modules"),
      path.join(temp, "node_modules"),
      "dir",
    );
    await mkdir(output, { recursive: true });

    for (const target of ["node", "browser"]) {
      const generated = path.join(temp, target);
      const buildLog = path.join(temp, `${target}.build.log`);
      const log = await open(buildLog, "w");
      let build;
      try {
        build = spawnSync(
          "python",
          [
            "run.py",
            "build",
            "--config",
            path.join(root, "configs", workflow),
            "--target",
            target,
            "--profile",
            "esm-module",
            "--out-dir",
            generated,
          ],
          { cwd: repository, env, stdio: ["ignore", log.fd, "inherit"] },
        );
      } finally {
        await log.close();
      }
      if (build.error) throw build.error;
      if (build.status !== 0) {
        const diagnostics = await readFile(buildLog, "utf8");
        throw new Error(
          `VibeFlow ${target} build failed (${build.status})\n${diagnostics.trimEnd()}`,
        );
      }
      runTool(
        "esbuild",
        [
          path.join(generated, "workflow.js"),
          "--bundle",
          `--platform=${target}`,
          "--format=esm",
          "--packages=external",
          `--outfile=${output}/${target}.js`,
        ],
        temp,
      );
      await copyFile(
        path.join(generated, "workflow.d.ts"),
        path.join(output, `${target}.d.ts`),
      );
    }

    for (const extension of ["js", "d.ts"]) {
      await copyFile(
        path.join(output, `browser.${extension}`),
        path.join(output, `workflow.${extension}`),
      );
    }

    runTool(
      "esbuild",
      [
        path.join(root, "api/engine.ts"),
        "--bundle",
        "--platform=neutral",
        "--format=esm",
        `--alias:${workflowImport}=${path.join(output, "workflow.js")}`,
        ...external.map((name) => `--external:${name}`),
        `--outfile=${output}/engine.js`,
      ],
      temp,
    );

    const { compilerOptions } = JSON.parse(await readFile(tsconfig, "utf8"));
    const paths = Object.fromEntries(
      Object.entries(compilerOptions.paths ?? {}).map(([name, targets]) => [
        name,
        targets.map((target) => path.resolve(root, target)),
      ]),
    );
    paths[workflowImport] = [path.join(output, "workflow.d.ts")];
    const stagingConfig = path.join(temp, "tsconfig.json");
    await writeFile(
      stagingConfig,
      JSON.stringify({ extends: tsconfig, compilerOptions: { paths } }),
    );
    const declarations = path.join(temp, "declarations");
    runTool("tsc", [
      "--project",
      stagingConfig,
      "--noEmit",
      "false",
      "--noEmitOnError",
      "--declaration",
      "--emitDeclarationOnly",
      "--rootDir",
      declarationRoot ?? root,
      "--outDir",
      declarations,
    ]);
    await installDeclarations(declarations, output);
    await mkdir(path.dirname(destination), { recursive: true });
    await rm(destination, { recursive: true, force: true });
    await rename(output, destination);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
