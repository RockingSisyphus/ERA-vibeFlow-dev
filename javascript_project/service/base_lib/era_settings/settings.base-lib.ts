import { defineBaseLib } from "@vibeflow/plugin";

export const era_settings = defineBaseLib({
  id: "era.settings",
  display_name: "ERA 脚本设置规则",
  description: "为面板和 Service 应用同一套脚本设置默认值，检查字段类型与允许的范围，并标明已忽略的未知字段。",
  version: "1.0.0",
  implementations: [
    {
      language: "typescript",
      targets: ["browser", "node"],
      source: { kind: "file", ref: "base_lib/era_settings/settings.ts" },
    },
  ],
  dependencies: [],
  external_packages: [],
  rulesets: ["vibeflow.base_lib"],
});
