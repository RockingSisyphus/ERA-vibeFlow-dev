import * as expression from "@era/vibeflow-expression/workflow";
import { Coordinator } from "../../../kernel/javascript/coordinator.mjs";

export function runCompaction(target, request) {
  const scope = new Coordinator()
    .bind(expression.workflowDescriptor, expression.runWorkflow)
    .bind(target.workflowDescriptor, target.runWorkflow);
  return scope.invoke_sync({
    workflow: { ...target.workflowDescriptor.workflow, entry: "main" },
    inputs: { compaction_request: request },
  }).compactionResponse;
}
