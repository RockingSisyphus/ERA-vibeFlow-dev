import { defineNode } from "@vibeflow/plugin";

export const era_service_loop_workflow_resource_api_inspect_submission_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_api_inspect_submission.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“识别提交的是操作清单还是编辑草稿”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.api_inspect_submission.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.api_inspect_submission.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.api_inspect_submission.state": ["本业务段的本地计算和酒馆操作进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      ready: ["已完成全部酒馆操作的业务进度"],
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
      state: inputs["era.communication.api_inspect_submission.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_api_prepare_application_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_api_prepare_application.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“为变量提交确定目标消息和起点”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.api_prepare_application.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.api_prepare_application.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.api_prepare_application.state": ["本业务段的本地计算和酒馆操作进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      ready: ["已完成全部酒馆操作的业务进度"],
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
      state: inputs["era.communication.api_prepare_application.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_api_return_application_result_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_api_return_application_result.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“返回变量提交在内存中的应用结果”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.api_return_application_result.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.api_return_application_result.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.api_return_application_result.state": ["本业务段的本地计算和酒馆操作进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      ready: ["已完成全部酒馆操作的业务进度"],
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
      state: inputs["era.communication.api_return_application_result.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});
