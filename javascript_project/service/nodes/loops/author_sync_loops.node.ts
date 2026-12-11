import { defineNode } from "@vibeflow/plugin";
import { resourceLoopInputs, resourceLoopOptions } from "../../base_lib/workflow/resource_loop.ts";

export const era_service_loop_workflow_resource_sync_answer_author_sync_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_sync_answer_author_sync.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“回告运行中作者函数的历史同步请求”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.sync_answer_author_sync.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.sync_answer_author_sync.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.sync_answer_author_sync.state": ["本业务段的本地计算和酒馆操作进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      ready: ["已完成全部酒馆操作的业务进度"],
    },
  },
  base_libs: ["era.service.resource_loop"],
  run() {
    return resourceLoopOptions();
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return resourceLoopInputs(inputs, "era.communication.sync_answer_author_sync.state");
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_sync_begin_author_call_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_sync_begin_author_call.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“检查并启动消息中的作者函数”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.sync_begin_author_call.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.sync_begin_author_call.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.sync_begin_author_call.state": ["本业务段的本地计算和酒馆操作进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      ready: ["已完成全部酒馆操作的业务进度"],
    },
  },
  base_libs: ["era.service.resource_loop"],
  run() {
    return resourceLoopOptions();
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return resourceLoopInputs(inputs, "era.communication.sync_begin_author_call.state");
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_sync_finish_author_call_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_sync_finish_author_call.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“结束作者函数并整理正文记录”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.sync_finish_author_call.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.sync_finish_author_call.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.sync_finish_author_call.state": ["本业务段的本地计算和酒馆操作进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      ready: ["已完成全部酒馆操作的业务进度"],
    },
  },
  base_libs: ["era.service.resource_loop"],
  run() {
    return resourceLoopOptions();
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return resourceLoopInputs(inputs, "era.communication.sync_finish_author_call.state");
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_sync_prepare_author_commit_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_sync_prepare_author_commit.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“把作者函数提交的操作接到当前位置”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.sync_prepare_author_commit.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.sync_prepare_author_commit.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.sync_prepare_author_commit.state": ["本业务段的本地计算和酒馆操作进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      ready: ["已完成全部酒馆操作的业务进度"],
    },
  },
  base_libs: ["era.service.resource_loop"],
  run() {
    return resourceLoopOptions();
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return resourceLoopInputs(inputs, "era.communication.sync_prepare_author_commit.state");
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_sync_present_finalized_floor_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_sync_present_finalized_floor.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“保存确认后刷新消息显示”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.sync_present_finalized_floor.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.sync_present_finalized_floor.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.sync_present_finalized_floor.state": ["本业务段的本地计算和酒馆操作进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      ready: ["已完成全部酒馆操作的业务进度"],
    },
  },
  base_libs: ["era.service.resource_loop"],
  run() {
    return resourceLoopOptions();
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return resourceLoopInputs(inputs, "era.communication.sync_present_finalized_floor.state");
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});

export const era_service_loop_workflow_resource_sync_receive_author_event_operation_loop = defineNode({
  id: "era.service.loop.workflow_resource_sync_receive_author_event.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按业务顺序完成实际需要的酒馆操作",
  description: "本步骤用于“确认上次提交并等待作者函数下一步”：每次接回当前操作的实际结果后才准备下一项，保持原错误和取消处理；不预先并发所有可能操作。",
  contract: {
    requires: [
      { type: "era.communication.sync_receive_author_event.state", cardinality: "exactly_one", display_name: "本业务段的本地计算和酒馆操作进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "ready", type: "era.communication.sync_receive_author_event.ready", display_name: "已完成全部酒馆操作的业务进度" },
    ],
    input_semantics: {
      "era.communication.sync_receive_author_event.state": ["本业务段的本地计算和酒馆操作进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      ready: ["已完成全部酒馆操作的业务进度"],
    },
  },
  base_libs: ["era.service.resource_loop"],
  run() {
    return resourceLoopOptions();
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return resourceLoopInputs(inputs, "era.communication.sync_receive_author_event.state");
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      ready: values.next_state,
    };
  },
});
