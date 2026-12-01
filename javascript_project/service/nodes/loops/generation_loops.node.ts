import { defineNode } from "@vibeflow/plugin";

export const era_service_loop_workflow_resource_agent_candidate_seed_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_agent_candidate_seed.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“准备本次生成尝试及失败恢复起点”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.agent_candidate_seed.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.agent_candidate_seed.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.agent_candidate_seed.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.agent_candidate_seed.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_agent_execute_session_v2_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_agent_execute_session_v2.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“执行本次规划、正文或结算生成”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.agent_execute_session_v2.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.agent_execute_session_v2.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.agent_execute_session_v2.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.agent_execute_session_v2.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_agent_execute_settings_command_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_agent_execute_settings_command.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“读取或修改多阶段生成设置”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.agent_execute_settings_command.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.agent_execute_settings_command.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.agent_execute_settings_command.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.agent_execute_settings_command.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_agent_prepare_settings_request_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_agent_prepare_settings_request.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“整理本次生成设置操作所需资料”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.agent_prepare_settings_request.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.agent_prepare_settings_request.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.agent_prepare_settings_request.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.agent_prepare_settings_request.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_prepare_generation_facts_read_facts_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_prepare_generation_facts_read_facts.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“确认生成阶段及应保留的正文”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.prepare_generation_facts_read_facts.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.prepare_generation_facts_read_facts.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.prepare_generation_facts_read_facts.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.prepare_generation_facts_read_facts.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});
