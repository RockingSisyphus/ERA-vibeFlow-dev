import { defineNode } from "@vibeflow/plugin";

export const era_service_loop_service_service_loop = defineNode({
  id: "era.service.loop.service.service_loop",
  node_type: "vibeflow.type.loop",
  display_name: "持续接收事件并逐项处理任务",
  description: "持续运行 ERA 主服务：等待聊天变化和脚本请求，收齐相关事件后规划一批任务，再逐项执行并回告结果。每批结束回到事件收集，页面离开或实例停止时结束，变量变化因此由同一服务按顺序处理。",
  metadata: { long_lived_endpoint: true },
  contract: {
    requires: [
      { type: "era.service.cycle.state", cardinality: "exactly_one", display_name: "服务当前处于收集还是执行及相应进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [],
    input_semantics: {
      "era.service.cycle.state": ["服务当前处于收集还是执行及相应进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
  },
  run() {
    return {
      max_iterations: null,
      carry: [
        { from: "cycle_state", as: "cycle_state", update: "cycleStateNext" },
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      cycle_state: inputs["era.service.cycle.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs() {
    return {};
  },
});

export const era_service_loop_agent_candidate_attempt_apply_stage_blocks = defineNode({
  id: "era.service.loop.agent_candidate_attempt.apply_stage_blocks",
  node_type: "vibeflow.type.loop",
  display_name: "按正文顺序处理本次生成中的指令",
  description: "接收模型本次返回的文字，从本次尝试起点按顺序处理变量指令、函数和作者调用，逐段累计变量、正文和历史。处理范围结束或失败时交回生成检查，供判断成功、恢复重试或结束。",
  contract: {
    requires: [
      { type: "era.sync.block.step.state", cardinality: "exactly_one", display_name: "当前消息位置及待处理变量指令" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "block_step_state_after", type: "era.sync.block.step.state.next", display_name: "本段正文处理后的变量和消息进度" },
    ],
    input_semantics: {
      "era.sync.block.step.state": ["当前消息位置及待处理变量指令"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      block_step_state_after: ["本段正文处理后的变量和消息进度"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "block_step_done", equals: true },
      carry: [
        { from: "block_step_state", as: "block_step_state", update: "block_step_state_after" },
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      block_step_state: inputs["era.sync.block.step.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      block_step_state_after: values.block_step_state_after,
    };
  },
});

export const era_service_loop_command_operations_operation_loop = defineNode({
  id: "era.service.loop.command_operations.operation_loop",
  node_type: "vibeflow.type.loop",
  display_name: "按原顺序执行本范围的所有操作",
  description: "反复取出下一项变量、函数或阶段调用，嵌套字段按原有顺序处理，每项使用前项已更新的结果。范围结束后交出完整变量、函数、历史、问题及随机使用进度，供当前消息、预演或压缩比较使用。",
  contract: {
    requires: [
      { type: "era.command.operation.state", cardinality: "exactly_one", display_name: "有序操作、当前变量和函数及随机进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "operation_result", type: "era.command.operation.result", display_name: "指定范围所有操作算出的完整状态" },
    ],
    input_semantics: {
      "era.command.operation.state": ["有序操作、当前变量和函数及随机进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      operation_result: ["指定范围所有操作算出的完整状态"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "operation_done", equals: true },
      carry: [
        { from: "operation_state", as: "operation_state", update: "operation_state_after" },
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      operation_state: inputs["era.command.operation.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      operation_result: values.operation_state_after,
    };
  },
});

export const era_service_loop_prepare_generation_facts_preview_history = defineNode({
  id: "era.service.loop.prepare_generation_facts.preview_history",
  node_type: "vibeflow.type.loop",
  display_name: "只读还原下一生成阶段的变量起点",
  description: "逐消息、逐段计算需要保留的历史指令，使用与正式执行相同的操作规则。结束后交出重建变量和问题；不执行作者函数或保存聊天，供下一生成阶段使用可靠起点。",
  contract: {
    requires: [
      { type: "era.sync.preview.state", cardinality: "exactly_one", display_name: "只读历史重算的当前位置和变量" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "preview_result", type: "era.sync.preview.state.next", display_name: "只读重算后的下一位置或结束结果" },
    ],
    input_semantics: {
      "era.sync.preview.state": ["只读历史重算的当前位置和变量"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      preview_result: ["只读重算后的下一位置或结束结果"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "iteration_done", equals: true },
      carry: [
        { from: "preview_state", as: "preview_state", update: "state_next" },
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      preview_state: inputs["era.sync.preview.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      preview_result: values.state_next,
    };
  },
});

export const era_service_loop_sealed_command_compaction_replay_candidates = defineNode({
  id: "era.service.loop.sealed_command_compaction.replay_candidates",
  node_type: "vibeflow.type.loop",
  display_name: "逐份确认历史压缩后仍有相同效果",
  description: "依次从各消息原始变量、函数和随机起点执行缩短指令，比较最终状态与原结果。全部方案处理完后交回可采用清单，未通过方案保留原文。",
  contract: {
    requires: [
      { type: "era.command_compaction.replay.state", cardinality: "exactly_one", display_name: "当前历史压缩方案及验证进度" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "replayed", type: "era.command_compaction.replay.state.next", display_name: "本份比较后的下一方案及累计结论" },
    ],
    input_semantics: {
      "era.command_compaction.replay.state": ["当前历史压缩方案及验证进度"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      replayed: ["本份比较后的下一方案及累计结论"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "iteration_done", equals: true },
      carry: [
        { from: "replay_state", as: "replay_state", update: "state_next" },
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      replay_state: inputs["era.command_compaction.replay.state"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      replayed: values.state_next,
    };
  },
});

export const era_service_loop_service_iteration_candidate_loop = defineNode({
  id: "era.service.loop.service_iteration.candidate_loop",
  node_type: "vibeflow.type.loop",
  display_name: "生成并检查，允许时恢复起点重试",
  description: "对当前生成阶段请求文字并应用其中指令，再检查整体结论。可重试错误先恢复本次起点再尝试，较早阶段成果保留；成功、取消或无法再重试时结束，交给阶段交接。",
  contract: {
    requires: [
      { type: "era.agent.candidate.state.selected", cardinality: "exactly_one", display_name: "本次选中的模型请求和恢复起点" },
      { type: "era.workflow.host_resources", cardinality: "exactly_one", display_name: "所属 ERA 实例的本地资源" },
    ],
    provides: [
      { key: "candidate_outcome", type: "era.agent.candidate.outcome", display_name: "生成尝试结束后的完整结果" },
    ],
    input_semantics: {
      "era.agent.candidate.state.selected": ["本次选中的模型请求和恢复起点"],
      "era.workflow.host_resources": ["所属 ERA 实例的本地资源"],
    },
    output_semantics: {
      candidate_outcome: ["生成尝试结束后的完整结果"],
    },
  },
  run() {
    return {
      max_iterations: null,
      stop_when: { from: "candidate_done", equals: true },
      carry: [
        { from: "candidate_state", as: "candidate_state", update: "candidate_state_after" },
        { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
      ],
    };
  },
  link_inputs(inputs: Readonly<Record<string, { readonly value: unknown }>>) {
    return {
      candidate_state: inputs["era.agent.candidate.state.selected"].value,
      host_resources: inputs["era.workflow.host_resources"].value,
    };
  },
  link_outputs(values: Readonly<Record<string, unknown>>) {
    return {
      candidate_outcome: values.candidate_outcome,
    };
  },
});
