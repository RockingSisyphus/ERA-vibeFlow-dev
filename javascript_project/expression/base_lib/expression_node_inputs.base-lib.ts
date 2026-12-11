import { defineBaseLib } from "@vibeflow/plugin";

export const expression_node_inputs = defineBaseLib({
  id: "era.expression.node_inputs",
  display_name: "取出公式计算的节点输入",
  description: "识别节点输入是否带有值的外层结构，交出内部值；已经直接提供业务值时原样使用。",
  version: "1.0.0",
  implementations: [{
    language: "typescript",
    targets: ["browser", "node"],
    source: { kind: "file", ref: "base_lib/expression_node_inputs.ts" },
  }],
  dependencies: [],
  external_packages: [],
  rulesets: ["vibeflow.base_lib"],
});
