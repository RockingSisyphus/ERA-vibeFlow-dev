import { defineNode } from "@vibeflow/plugin";

export const era_tavern_loop_ordinary_runtime_authors = defineNode({
  id: "era.tavern.loop.ordinary_runtime.authors",
  node_type: "vibeflow.type.loop",
  display_name: "持续按顺序执行作者函数",
  description: "从当前实例作者队列取出一个函数，等待它真正执行结束再取下一项。函数等待变量提交确认时，由同时运行的主服务在对应消息位置处理；实例停止后结束本分支。",
  contract: {
    requires: [
      { type: "era.tavern.call.frame", cardinality: "exactly_one", display_name: "协同运行五条职责并统一等待退出的请求和已有进度" },
    ],
    provides: [
      { key: "authors_result", type: "era.tavern.task.finished", display_name: "当前职责已真实完成或退出的确认" },
    ],
    input_semantics: {
      "era.tavern.call.frame": ["协同运行五条职责并统一等待退出的请求和已有进度"],
    },
    output_semantics: {
      authors_result: ["当前职责已真实完成或退出的确认"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "done", equals: true },
      carry: [
        { from: "frame", as: "frame", update: "frame" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      frame: inputs["era.tavern.call.frame"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      authors_result: values.frame,
    };
  },
});

export const era_tavern_loop_ordinary_runtime_notifications = defineNode({
  id: "era.tavern.loop.ordinary_runtime.notifications",
  node_type: "vibeflow.type.loop",
  display_name: "持续收集通知完成并统一收尾",
  description: "从当前实例队列接收已发起通知的完成事实，登记各项结果；整组齐全后按原顺序报告并释放。一个未完成通知不会阻止后到的完成项入队，实例停止时进入统一收尾。",
  contract: {
    requires: [
      { type: "era.tavern.call.frame", cardinality: "exactly_one", display_name: "协同运行五条职责并统一等待退出的请求和已有进度" },
    ],
    provides: [
      { key: "notifications_result", type: "era.tavern.task.finished", display_name: "当前职责已真实完成或退出的确认" },
    ],
    input_semantics: {
      "era.tavern.call.frame": ["协同运行五条职责并统一等待退出的请求和已有进度"],
    },
    output_semantics: {
      notifications_result: ["当前职责已真实完成或退出的确认"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "done", equals: true },
      carry: [
        { from: "frame", as: "frame", update: "frame" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      frame: inputs["era.tavern.call.frame"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      notifications_result: values.frame,
    };
  },
});

export const era_tavern_loop_ordinary_runtime_timers = defineNode({
  id: "era.tavern.loop.ordinary_runtime.timers",
  node_type: "vibeflow.type.loop",
  display_name: "持续等待最近期限并处理安排变化",
  description: "每轮选择最近有效计时，等待到期或安排改变；新增、替换和取消会使等待重新选择。有效到期交给对应事件或告警流程，实例停止后结束并释放实际计时。",
  contract: {
    requires: [
      { type: "era.tavern.call.frame", cardinality: "exactly_one", display_name: "协同运行五条职责并统一等待退出的请求和已有进度" },
    ],
    provides: [
      { key: "timers_result", type: "era.tavern.task.finished", display_name: "当前职责已真实完成或退出的确认" },
    ],
    input_semantics: {
      "era.tavern.call.frame": ["协同运行五条职责并统一等待退出的请求和已有进度"],
    },
    output_semantics: {
      timers_result: ["当前职责已真实完成或退出的确认"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "done", equals: true },
      carry: [
        { from: "frame", as: "frame", update: "frame" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      frame: inputs["era.tavern.call.frame"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      timers_result: values.frame,
    };
  },
});

export const era_tavern_loop_workflow_service_events = defineNode({
  id: "era.tavern.loop.workflow_service.events",
  node_type: "vibeflow.type.loop",
  display_name: "持续交接事件直到实例结束",
  description: "由本地生命周期和明确结束通知退出，不保留图外调度循环；实际收发在可展开子流程中。",
  contract: {
    requires: [
      { type: "era.tavern.call.frame", cardinality: "exactly_one", display_name: "当前酒馆实例的本地资源与生命周期" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "events_finished", type: "era.workflow.events_branch", display_name: "交接事件分支退出确认" },
    ],
    input_semantics: {
      "era.tavern.call.frame": ["当前酒馆实例的本地资源与生命周期"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      events_finished: ["交接事件分支退出确认"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "done", equals: true },
      carry: [
        { from: "frame", as: "frame", update: "next_frame" },
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      frame: inputs["era.tavern.call.frame"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      events_finished: values.next_frame,
    };
  },
});

export const era_tavern_loop_workflow_service_results = defineNode({
  id: "era.tavern.loop.workflow_service.results",
  node_type: "vibeflow.type.loop",
  display_name: "持续接收并落实回信直到实例结束",
  description: "由本地生命周期和明确结束通知退出，不保留图外调度循环；实际收发在可展开子流程中。",
  contract: {
    requires: [
      { type: "era.tavern.call.frame", cardinality: "exactly_one", display_name: "当前酒馆实例的本地资源与生命周期" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "results_finished", type: "era.workflow.results_branch", display_name: "接收并落实回信分支退出确认" },
    ],
    input_semantics: {
      "era.tavern.call.frame": ["当前酒馆实例的本地资源与生命周期"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      results_finished: ["接收并落实回信分支退出确认"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "done", equals: true },
      carry: [
        { from: "frame", as: "frame", update: "next_frame" },
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      frame: inputs["era.tavern.call.frame"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      results_finished: values.next_frame,
    };
  },
});
