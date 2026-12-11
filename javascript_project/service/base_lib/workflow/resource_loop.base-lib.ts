import { defineBaseLib } from "@vibeflow/plugin";

export const era_service_resource_loop = defineBaseLib({
  id: "era.service.resource_loop",
  display_name: "酒馆操作循环的共用规则",
  description: "接回各业务段实际完成的酒馆操作后传递下一轮状态和所属实例资源，直到该业务段完成，再交出最后一轮进度。",
  version: "1.0.0",
  implementations: [
    {
      language: "typescript",
      targets: ["browser", "node"],
      source: { kind: "file", ref: "base_lib/workflow/resource_loop.ts" },
    },
  ],
  dependencies: [],
  external_packages: [],
  rulesets: ["vibeflow.base_lib"],
});
