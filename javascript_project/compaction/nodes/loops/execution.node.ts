import { defineNode } from "@vibeflow/plugin";

export const era_compaction_loop_compact_layer_segment_loop = defineNode({
  id: "era.compaction.loop.compact_layer.segment_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原文顺序完成各段指令压缩",
  description: "依序处理正文段和同范围指令组，每段都从前段实际结束状态开始，累计已确认缩短文字或原文。全部段完成后，仍需比较整条消息效果才返回可采用结果。",
  contract: {
    requires: [
      { type: "era.command_compaction.segment.state", cardinality: "exactly_one", display_name: "分段压缩的进度、累计文字和状态" },
    ],
    provides: [
      { key: "segment_state_final", type: "era.command_compaction.segment.state", display_name: "分段压缩的进度、累计文字和状态" },
    ],
    input_semantics: {
      "era.command_compaction.segment.state": ["分段压缩的进度、累计文字和状态"],
    },
    output_semantics: {
      segment_state_final: ["分段压缩的进度、累计文字和状态"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "segmentDone", equals: true },
      carry: [
        { from: "segment_state", as: "segment_state", update: "segmentStateNext" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      segment_state: inputs["era.command_compaction.segment.state"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      segment_state_final: values.segmentStateNext,
    };
  },
});

export const era_compaction_loop_workflow_execute_invoke_loop = defineNode({
  id: "era.compaction.loop.workflow_execute.invoke_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序完成本段所需的同步调用",
  description: "本步骤用于“执行原指令，公式交给独立计算流程”：每次只调用当前确有需要的目标，接回结果后才判断下一次；次数由实际输入决定，不并发，不预先计算后续请求。",
  contract: {
    requires: [
      { type: "era.migration.compaction.execute.state", cardinality: "exactly_one", display_name: "仅保留在当前工作流的业务进度" },
    ],
    provides: [
      { key: "final_state", type: "era.migration.compaction.execute.final", display_name: "本段全部原生调用完成后的业务进度" },
    ],
    input_semantics: {
      "era.migration.compaction.execute.state": ["仅保留在当前工作流的业务进度"],
    },
    output_semantics: {
      final_state: ["本段全部原生调用完成后的业务进度"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "done", equals: true },
      carry: [
        { from: "state", as: "state", update: "next_state" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      state: inputs["era.migration.compaction.execute.state"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      final_state: values.next_state,
    };
  },
});

export const era_compaction_loop_workflow_rewrite_invoke_loop = defineNode({
  id: "era.compaction.loop.workflow_rewrite.invoke_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序完成本段所需的同步调用",
  description: "本步骤用于“生成缩短方案并取得公式改写结果”：每次只调用当前确有需要的目标，接回结果后才判断下一次；次数由实际输入决定，不并发，不预先计算后续请求。",
  contract: {
    requires: [
      { type: "era.migration.compaction.rewrite.state", cardinality: "exactly_one", display_name: "仅保留在当前工作流的业务进度" },
    ],
    provides: [
      { key: "final_state", type: "era.migration.compaction.rewrite.final", display_name: "本段全部原生调用完成后的业务进度" },
    ],
    input_semantics: {
      "era.migration.compaction.rewrite.state": ["仅保留在当前工作流的业务进度"],
    },
    output_semantics: {
      final_state: ["本段全部原生调用完成后的业务进度"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "done", equals: true },
      carry: [
        { from: "state", as: "state", update: "next_state" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      state: inputs["era.migration.compaction.rewrite.state"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      final_state: values.next_state,
    };
  },
});

export const era_compaction_loop_workflow_verify_invoke_loop = defineNode({
  id: "era.compaction.loop.workflow_verify.invoke_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序完成本段所需的同步调用",
  description: "本步骤用于“重算缩短方案并比较当前段效果”：每次只调用当前确有需要的目标，接回结果后才判断下一次；次数由实际输入决定，不并发，不预先计算后续请求。",
  contract: {
    requires: [
      { type: "era.migration.compaction.verify.state", cardinality: "exactly_one", display_name: "仅保留在当前工作流的业务进度" },
    ],
    provides: [
      { key: "final_state", type: "era.migration.compaction.verify.final", display_name: "本段全部原生调用完成后的业务进度" },
    ],
    input_semantics: {
      "era.migration.compaction.verify.state": ["仅保留在当前工作流的业务进度"],
    },
    output_semantics: {
      final_state: ["本段全部原生调用完成后的业务进度"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "done", equals: true },
      carry: [
        { from: "state", as: "state", update: "next_state" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      state: inputs["era.migration.compaction.verify.state"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      final_state: values.next_state,
    };
  },
});

export const era_compaction_loop_workflow_verify_layer_invoke_loop = defineNode({
  id: "era.compaction.loop.workflow_verify_layer.invoke_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序完成本段所需的同步调用",
  description: "本步骤用于“调用公式流程核对整条消息效果”：每次只调用当前确有需要的目标，接回结果后才判断下一次；次数由实际输入决定，不并发，不预先计算后续请求。",
  contract: {
    requires: [
      { type: "era.migration.compaction.verify_layer.state", cardinality: "exactly_one", display_name: "仅保留在当前工作流的业务进度" },
    ],
    provides: [
      { key: "final_state", type: "era.migration.compaction.verify_layer.final", display_name: "本段全部原生调用完成后的业务进度" },
    ],
    input_semantics: {
      "era.migration.compaction.verify_layer.state": ["仅保留在当前工作流的业务进度"],
    },
    output_semantics: {
      final_state: ["本段全部原生调用完成后的业务进度"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "done", equals: true },
      carry: [
        { from: "state", as: "state", update: "next_state" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      state: inputs["era.migration.compaction.verify_layer.state"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      final_state: values.next_state,
    };
  },
});
