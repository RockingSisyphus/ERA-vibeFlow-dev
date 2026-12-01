import { defineNode } from "@vibeflow/plugin";

export const era_expression_loop_execute_layer_operation_loop = defineNode({
  id: "era.expression.loop.execute_layer.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "依次计算公式并沿用前项结果",
  description: "按请求顺序逐项计算公式，携带当前变量、函数和随机进度，成功结果供后项读取，失败原因继续保留。所有操作处理完才返回本轮计算结果，随后整理可用的缩短建议。",
  contract: {
    requires: [
      { type: "era.expression.sequence.state", cardinality: "exactly_one", display_name: "当前公式计算位置和已更新变量" },
    ],
    provides: [
      { key: "numeric_execution", type: "era.expression.execution.result", display_name: "本轮公式得到的变量和随机使用记录" },
    ],
    input_semantics: {
      "era.expression.sequence.state": ["当前公式计算位置和已更新变量"],
    },
    output_semantics: {
      numeric_execution: ["本轮公式得到的变量和随机使用记录"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "sequenceDone", equals: true },
      carry: [
        { from: "sequence_state", as: "sequence_state", update: "sequenceStateNext" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      sequence_state: inputs["era.expression.sequence.state"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      numeric_execution: values.operationExecutionResult,
    };
  },
});
