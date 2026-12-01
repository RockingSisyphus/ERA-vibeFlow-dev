import { defineNode } from "@vibeflow/plugin";

export const era_service_loop_workflow_apply_edit_invoke_loop = defineNode({
  id: "era.service.loop.workflow_apply_edit.invoke_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序完成本段所需的同步调用",
  description: "本步骤用于“修改变量，公式交给独立计算流程”：每次只调用当前确有需要的目标，接回结果后才判断下一次；次数由实际输入决定，不并发，不预先计算后续请求。",
  contract: {
    requires: [
      { type: "era.migration.service.apply_edit.state", cardinality: "exactly_one", display_name: "仅保留在当前工作流的业务进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "final_state", type: "era.migration.service.apply_edit.final", display_name: "本段全部原生调用完成后的业务进度" },
    ],
    input_semantics: {
      "era.migration.service.apply_edit.state": ["仅保留在当前工作流的业务进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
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
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      state: inputs["era.migration.service.apply_edit.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      final_state: values.next_state,
    };
  },
});

export const era_service_loop_workflow_apply_function_group_invoke_loop = defineNode({
  id: "era.service.loop.workflow_apply_function_group.invoke_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序完成本段所需的同步调用",
  description: "本步骤用于“整组修改函数并调用公式流程校验”：每次只调用当前确有需要的目标，接回结果后才判断下一次；次数由实际输入决定，不并发，不预先计算后续请求。",
  contract: {
    requires: [
      { type: "era.migration.service.apply_function_group.state", cardinality: "exactly_one", display_name: "仅保留在当前工作流的业务进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "final_state", type: "era.migration.service.apply_function_group.final", display_name: "本段全部原生调用完成后的业务进度" },
    ],
    input_semantics: {
      "era.migration.service.apply_function_group.state": ["仅保留在当前工作流的业务进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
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
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      state: inputs["era.migration.service.apply_function_group.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      final_state: values.next_state,
    };
  },
});

export const era_service_loop_workflow_apply_stage_call_invoke_loop = defineNode({
  id: "era.service.loop.workflow_apply_stage_call.invoke_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序完成本段所需的同步调用",
  description: "本步骤用于“由独立公式流程计算阶段函数结果”：每次只调用当前确有需要的目标，接回结果后才判断下一次；次数由实际输入决定，不并发，不预先计算后续请求。",
  contract: {
    requires: [
      { type: "era.migration.service.apply_stage_call.state", cardinality: "exactly_one", display_name: "仅保留在当前工作流的业务进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "final_state", type: "era.migration.service.apply_stage_call.final", display_name: "本段全部原生调用完成后的业务进度" },
    ],
    input_semantics: {
      "era.migration.service.apply_stage_call.state": ["仅保留在当前工作流的业务进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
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
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      state: inputs["era.migration.service.apply_stage_call.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      final_state: values.next_state,
    };
  },
});

export const era_service_loop_workflow_plan_variables_invoke_loop = defineNode({
  id: "era.service.loop.workflow_plan_variables.invoke_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序完成本段所需的同步调用",
  description: "本步骤用于“校验编辑稿公式并形成变量操作”：每次只调用当前确有需要的目标，接回结果后才判断下一次；次数由实际输入决定，不并发，不预先计算后续请求。",
  contract: {
    requires: [
      { type: "era.migration.service.plan_variables.state", cardinality: "exactly_one", display_name: "仅保留在当前工作流的业务进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "final_state", type: "era.migration.service.plan_variables.final", display_name: "本段全部原生调用完成后的业务进度" },
    ],
    input_semantics: {
      "era.migration.service.plan_variables.state": ["仅保留在当前工作流的业务进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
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
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      state: inputs["era.migration.service.plan_variables.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      final_state: values.next_state,
    };
  },
});

export const era_service_loop_workflow_prepare_candidates_invoke_loop = defineNode({
  id: "era.service.loop.workflow_prepare_candidates.invoke_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序完成本段所需的同步调用",
  description: "本步骤用于“调用独立压缩流程生成历史缩短方案”：每次只调用当前确有需要的目标，接回结果后才判断下一次；次数由实际输入决定，不并发，不预先计算后续请求。",
  contract: {
    requires: [
      { type: "era.migration.service.prepare_candidates.state", cardinality: "exactly_one", display_name: "仅保留在当前工作流的业务进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "final_state", type: "era.migration.service.prepare_candidates.final", display_name: "本段全部原生调用完成后的业务进度" },
    ],
    input_semantics: {
      "era.migration.service.prepare_candidates.state": ["仅保留在当前工作流的业务进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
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
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      state: inputs["era.migration.service.prepare_candidates.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      final_state: values.next_state,
    };
  },
});
