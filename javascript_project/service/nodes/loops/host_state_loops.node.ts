import { defineNode } from "@vibeflow/plugin";

export const era_service_loop_workflow_resource_candidate_identity_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_candidate_identity.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“为消息身份准备同一候选保存请求”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.candidate_identity.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.candidate_identity.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.candidate_identity.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.candidate_identity.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_installation_scope_activate_ingress_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_installation_scope_activate_ingress.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“启用本实例的聊天监听和界面呈现”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.installation_scope_activate_ingress.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.installation_scope_activate_ingress.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.installation_scope_activate_ingress.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.installation_scope_activate_ingress.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_installation_scope_inspect_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_installation_scope_inspect.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“读取当前脚本及各处启用情况”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.installation_scope_inspect.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.installation_scope_inspect.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.installation_scope_inspect.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.installation_scope_inspect.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_installation_scope_publish_dormant_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_installation_scope_publish_dormant.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“向页面说明脚本为何处于休眠”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.installation_scope_publish_dormant.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.installation_scope_publish_dormant.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.installation_scope_publish_dormant.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.installation_scope_publish_dormant.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_sidecar_binding_apply_resolution_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_sidecar_binding_apply_resolution.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“按选定方案新建、迁移或修复状态文件”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.sidecar_binding_apply_resolution.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.sidecar_binding_apply_resolution.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.sidecar_binding_apply_resolution.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.sidecar_binding_apply_resolution.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_sidecar_binding_inspect_current_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_sidecar_binding_inspect_current.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“确认当前聊天应使用哪份状态”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.sidecar_binding_inspect_current.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.sidecar_binding_inspect_current.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.sidecar_binding_inspect_current.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.sidecar_binding_inspect_current.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_sidecar_binding_publish_choice_prompt_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_sidecar_binding_publish_choice_prompt.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“显示状态文件冲突或损坏的处理选项”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.sidecar_binding_publish_choice_prompt.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.sidecar_binding_publish_choice_prompt.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.sidecar_binding_publish_choice_prompt.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.sidecar_binding_publish_choice_prompt.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_tavern_initialization_commit_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_tavern_initialization_commit.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“按计划安装或更新角色的 ERA 资源”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.tavern_initialization_commit.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.tavern_initialization_commit.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.tavern_initialization_commit.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.tavern_initialization_commit.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_tavern_sync_read_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_tavern_sync_read.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“读取历史同步需要的消息与状态资料”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.tavern_sync_read.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.tavern_sync_read.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.tavern_sync_read.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.tavern_sync_read.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_tavern_variables_commit_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_tavern_variables_commit.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“保存消息和变量状态并确认结果”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.tavern_variables_commit.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.tavern_variables_commit.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.tavern_variables_commit.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.tavern_variables_commit.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_workbench_read_baseline_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_workbench_read_baseline.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“读取编辑草稿要对照的当前数据”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.workbench_read_baseline.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.workbench_read_baseline.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.workbench_read_baseline.state": ["本业务段的本地计算和酒馆操作进度"],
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
      state: inputs["era.communication.workbench_read_baseline.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});
