import {defineNode} from "@vibeflow/plugin";

export const era_tavern_initialize_end = defineNode({
  "display_name": "标记酒馆子流程结束",
  "description": "标明当前酒馆子流程的终点。实际结果由已执行的处理步骤提供，长期资源的退出仍由所属实例的运行流程确认。",
  "version": "0.1.0",
  "contract": {"requires":[],"provides":[],"params_schema":{"outputKeys":{"type":"object"}},"params_defaults":{"outputKeys":{}},"input_semantics":{},"output_semantics":{}},
  "implementations": [{"language":"typescript","targets":["browser","node"],"completion":"immediate","source":{"kind":"file","ref":"nodes/flow.ts","export":"Terminal"}}],
  "rulesets": ["vibeflow.process"],
  "base_libs": ["era.tavern.browser","era.tavern.contracts","era.tavern.frames","era.tavern.resources"],
  "id": "era.tavern.initialize.end",
  "node_type": "vibeflow.type.terminal"
});

export const era_tavern_initialize_start = defineNode({
  "display_name": "标记酒馆子流程开始",
  "description": "标明当前酒馆子流程的起点，帮助阅读执行顺序。具体实例创建、事件处理或资源操作由图中的对应步骤完成。",
  "version": "0.1.0",
  "contract": {"requires":[],"provides":[],"params_schema":{"outputKeys":{"type":"object"}},"params_defaults":{"outputKeys":{}},"input_semantics":{},"output_semantics":{}},
  "implementations": [{"language":"typescript","targets":["browser","node"],"completion":"immediate","source":{"kind":"file","ref":"nodes/flow.ts","export":"Terminal"}}],
  "rulesets": ["vibeflow.process"],
  "base_libs": ["era.tavern.browser","era.tavern.contracts","era.tavern.frames","era.tavern.resources"],
  "id": "era.tavern.initialize.start",
  "node_type": "vibeflow.type.terminal"
});
