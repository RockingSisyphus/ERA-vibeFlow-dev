import { defineNode } from "@vibeflow/plugin";

export const era_tavern_loop_collection_control_apply_commands_loop = defineNode({
  id: "era.tavern.loop.collection_control.apply_commands_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按清单逐条执行计时要求",
  description: "接收主服务已确定的计时清单，每轮执行一条启动、取消或保留要求后推进。所有项目处理完才结束，随后返回整份控制确认。",
  contract: {
    requires: [
      { type: "era.tavern.frame.collection_control.prepare_commands", cardinality: "exactly_one", display_name: "按顺序执行事件收集的计时要求的请求和已有进度" },
    ],
    provides: [
      { key: "era_tavern_flow_collection_control_apply_commands_loop_frame", type: "era.tavern.frame.collection_control.prepare_commands", display_name: "按顺序执行事件收集的计时要求的处理进度及结果" },
    ],
    input_semantics: {
      "era.tavern.frame.collection_control.prepare_commands": ["按顺序执行事件收集的计时要求的请求和已有进度"],
    },
    output_semantics: {
      era_tavern_flow_collection_control_apply_commands_loop_frame: ["按顺序执行事件收集的计时要求的处理进度及结果"],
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
      frame: inputs["era.tavern.frame.collection_control.prepare_commands"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      era_tavern_flow_collection_control_apply_commands_loop_frame: values.frame,
    };
  },
});

export const era_tavern_loop_frame_send_start_notifications_loop = defineNode({
  id: "era.tavern.loop.frame_send.start_notifications_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按清单发起通知并登记完成等待",
  description: "接收本批需要发送的页面和阶段通知，按原顺序逐条发起并记录实际完成位置。清单遍历完即结束本段，监听处理的真实完成由通知分支持续收集。",
  contract: {
    requires: [
      { type: "era.tavern.frame.notification_batch.begin", cardinality: "exactly_one", display_name: "执行主服务回传的确认、计时和通知的请求和已有进度" },
    ],
    provides: [
      { key: "era_tavern_frame_send_start_notifications_loop_frame", type: "era.tavern.frame.notification_batch.begin", display_name: "执行主服务回传的确认、计时和通知的处理进度及结果" },
    ],
    input_semantics: {
      "era.tavern.frame.notification_batch.begin": ["执行主服务回传的确认、计时和通知的请求和已有进度"],
    },
    output_semantics: {
      era_tavern_frame_send_start_notifications_loop_frame: ["执行主服务回传的确认、计时和通知的处理进度及结果"],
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
      frame: inputs["era.tavern.frame.notification_batch.begin"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      era_tavern_frame_send_start_notifications_loop_frame: values.frame,
    };
  },
});

export const era_tavern_loop_functions_next_finish_wait_request_loop = defineNode({
  id: "era.tavern.loop.functions_next_finish.wait_request_loop",
  node_type: "vibeflow.type.loop",
  display_name: "等待作者提交下一操作或真正结束",
  description: "每轮检查本次作者调用，有请求就取出，函数结束且无待确认操作时交出结束；仍在运行时等待唤醒再检查。取得一份结果后结束本次等待，供消息流程继续处理。",
  contract: {
    requires: [
      { type: "era.tavern.call.frame.next_state", cardinality: "exactly_one", display_name: "等到作者提出操作或真正结束的请求和已有进度" },
    ],
    provides: [
      { key: "functions_next_wait_request_loop_frame", type: "era.tavern.frame.functions_next.check_active", display_name: "等到作者提出操作或真正结束的处理进度及结果" },
    ],
    input_semantics: {
      "era.tavern.call.frame.next_state": ["等到作者提出操作或真正结束的请求和已有进度"],
    },
    output_semantics: {
      functions_next_wait_request_loop_frame: ["等到作者提出操作或真正结束的处理进度及结果"],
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
      frame: inputs["era.tavern.call.frame.next_state"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      functions_next_wait_request_loop_frame: values.frame,
    };
  },
});

export const era_tavern_loop_functions_release_reject_pending_loop = defineNode({
  id: "era.tavern.loop.functions_release.reject_pending_loop",
  node_type: "vibeflow.type.loop",
  display_name: "逐项结束已失效作者的待确认请求",
  description: "作者调用关闭后，每轮让一项仍在等待的操作以调用失效结束。全部处理完才进入参数解绑，保证没有作者提交永久等待。",
  contract: {
    requires: [
      { type: "era.tavern.frame.functions_release.close_call", cardinality: "exactly_one", display_name: "结束作者调用并释放相关等待的请求和已有进度" },
    ],
    provides: [
      { key: "era_tavern_flow_functions_release_reject_pending_loop_frame", type: "era.tavern.frame.functions_release.close_call", display_name: "结束作者调用并释放相关等待的处理进度及结果" },
    ],
    input_semantics: {
      "era.tavern.frame.functions_release.close_call": ["结束作者调用并释放相关等待的请求和已有进度"],
    },
    output_semantics: {
      era_tavern_flow_functions_release_reject_pending_loop_frame: ["结束作者调用并释放相关等待的处理进度及结果"],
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
      frame: inputs["era.tavern.frame.functions_release.close_call"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      era_tavern_flow_functions_release_reject_pending_loop_frame: values.frame,
    };
  },
});

export const era_tavern_loop_messages_update_content_update_messages_loop = defineNode({
  id: "era.tavern.loop.messages_update_content.update_messages_loop",
  node_type: "vibeflow.type.loop",
  display_name: "逐条整理本次消息批量修改",
  description: "按本次更新清单，逐项合并需要保留的消息附加资料并记下影响范围。准备完后统一发起一次消息更新；本循环只整理清单，随后才等待保存及回读确认。",
  contract: {
    requires: [
      { type: "era.tavern.frame.messages_update_content.choose_update", cardinality: "exactly_one", display_name: "准备并发起一次消息批量更新的请求和已有进度" },
    ],
    provides: [
      { key: "era_tavern_flow_messages_update_content_update_messages_loop_frame", type: "era.tavern.frame.messages_update_content.choose_update", display_name: "准备并发起一次消息批量更新的处理进度及结果" },
    ],
    input_semantics: {
      "era.tavern.frame.messages_update_content.choose_update": ["准备并发起一次消息批量更新的请求和已有进度"],
    },
    output_semantics: {
      era_tavern_flow_messages_update_content_update_messages_loop_frame: ["准备并发起一次消息批量更新的处理进度及结果"],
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
      frame: inputs["era.tavern.frame.messages_update_content.choose_update"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      era_tavern_flow_messages_update_content_update_messages_loop_frame: values.frame,
    };
  },
});

export const era_tavern_loop_notification_finalize_report_failures_loop = defineNode({
  id: "era.tavern.loop.notification_finalize.report_failures_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序查看整组通知结果",
  description: "整组通知都结束后，按原发送顺序逐项读取结论，实际失败写出告警。全部报告完才释放通知组，已经完成的变量和事件结算结果继续保留。",
  contract: {
    requires: [
      { type: "era.tavern.frame.notification_finalize.read", cardinality: "exactly_one", display_name: "按原顺序报告并释放已完成通知组的请求和已有进度" },
    ],
    provides: [
      { key: "era_tavern_notification_finalize_report_failures_loop_frame", type: "era.tavern.frame.notification_finalize.read", display_name: "按原顺序报告并释放已完成通知组的处理进度及结果" },
    ],
    input_semantics: {
      "era.tavern.frame.notification_finalize.read": ["按原顺序报告并释放已完成通知组的请求和已有进度"],
    },
    output_semantics: {
      era_tavern_notification_finalize_report_failures_loop_frame: ["按原顺序报告并释放已完成通知组的处理进度及结果"],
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
      frame: inputs["era.tavern.frame.notification_finalize.read"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      era_tavern_notification_finalize_report_failures_loop_frame: values.frame,
    };
  },
});

export const era_tavern_loop_settlement_settle_receipts_loop = defineNode({
  id: "era.tavern.loop.settlement.settle_receipts_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按序向每个原事件回告结果",
  description: "对本批原事件清单逐项返回真实处理结果并释放其页面引用，全部结束后再处理诊断及通知。若有严重停止原因，回告前已标记不可继续接收，避免回调中重新进入正常服务。",
  contract: {
    requires: [
      { type: "era.tavern.frame.settlement.mark_fatal_transition", cardinality: "exactly_one", display_name: "逐项回告批次事件并整理后续通知的请求和已有进度" },
    ],
    provides: [
      { key: "era_tavern_flow_settlement_settle_receipts_loop_frame", type: "era.tavern.frame.settlement.mark_fatal_transition", display_name: "逐项回告批次事件并整理后续通知的处理进度及结果" },
    ],
    input_semantics: {
      "era.tavern.frame.settlement.mark_fatal_transition": ["逐项回告批次事件并整理后续通知的请求和已有进度"],
    },
    output_semantics: {
      era_tavern_flow_settlement_settle_receipts_loop_frame: ["逐项回告批次事件并整理后续通知的处理进度及结果"],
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
      frame: inputs["era.tavern.frame.settlement.mark_fatal_transition"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      era_tavern_flow_settlement_settle_receipts_loop_frame: values.frame,
    };
  },
});

export const era_tavern_loop_stop_prefix_cancel_receipts_loop = defineNode({
  id: "era.tavern.loop.stop_prefix.cancel_receipts_loop",
  node_type: "vibeflow.type.loop",
  display_name: "逐项向未完成事件说明实例停止",
  description: "实例停止时，按序让尚未确认的原事件以取消结束，并释放其持有资料。全部处理完才继续停止收尾，已完成事件不会重复回告。",
  contract: {
    requires: [
      { type: "era.tavern.frame.stop.clear_timers", cardinality: "exactly_one", display_name: "解除实例监听、计时和剩余等待的请求和已有进度" },
    ],
    provides: [
      { key: "era_tavern_flow_stop_cancel_receipts_loop_frame", type: "era.tavern.frame.stop.clear_timers", display_name: "解除实例监听、计时和剩余等待的处理进度及结果" },
    ],
    input_semantics: {
      "era.tavern.frame.stop.clear_timers": ["解除实例监听、计时和剩余等待的请求和已有进度"],
    },
    output_semantics: {
      era_tavern_flow_stop_cancel_receipts_loop_frame: ["解除实例监听、计时和剩余等待的处理进度及结果"],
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
      frame: inputs["era.tavern.frame.stop.clear_timers"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      era_tavern_flow_stop_cancel_receipts_loop_frame: values.frame,
    };
  },
});

export const era_tavern_loop_subscription_publish_publish_loop = defineNode({
  id: "era.tavern.loop.subscription_publish.publish_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按序等待本阶段所有有效作者回调",
  description: "按本阶段捕获的订阅清单逐项检查并执行匹配回调，等待本项结束后再处理下一项。取消或清单结束时退出，返回本阶段是否仍允许继续生成。",
  contract: {
    requires: [
      { type: "era.tavern.frame.subscription_publish.read_cycle", cardinality: "exactly_one", display_name: "将阶段结果依次交给作者回调的请求和已有进度" },
    ],
    provides: [
      { key: "subscription_publish_loop_frame", type: "era.tavern.call.frame", display_name: "将阶段结果依次交给作者回调的处理进度及结果" },
    ],
    input_semantics: {
      "era.tavern.frame.subscription_publish.read_cycle": ["将阶段结果依次交给作者回调的请求和已有进度"],
    },
    output_semantics: {
      subscription_publish_loop_frame: ["将阶段结果依次交给作者回调的处理进度及结果"],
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
      frame: inputs["era.tavern.frame.subscription_publish.read_cycle"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      subscription_publish_loop_frame: values.frame,
    };
  },
});
