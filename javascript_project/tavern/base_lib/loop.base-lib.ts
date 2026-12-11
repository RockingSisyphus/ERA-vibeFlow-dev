import { defineBaseLib } from "@vibeflow/plugin";

export const era_tavern_loop = defineBaseLib({
  id: "era.tavern.loop_options",
  display_name: "酒馆辅助流程的循环规则",
  description: "等到当前职责报告完成才退出。中间各轮把最新状态交给下一轮，事件和回信职责还会接回原实例持有的资源。",
  version: "1.0.0",
  implementations: [
    {
      language: "typescript",
      targets: ["browser", "node"],
      source: { kind: "file", ref: "base_lib/loop.ts" },
    },
  ],
  dependencies: [],
  external_packages: [],
  rulesets: ["vibeflow.base_lib"],
});
