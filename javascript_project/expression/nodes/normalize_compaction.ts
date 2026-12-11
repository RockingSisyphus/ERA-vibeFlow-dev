import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import type { SequenceState } from "../base_lib/expression_types.ts";
import { completeSequenceState, type CompletedSequence } from "../base_lib/expression_execution_core.ts";
import { normaliseCompaction } from "../base_lib/expression_symbolic.ts";

export function normalizeCompactionNode(inputs: NodeInputs): any {
  const sequence = nodeInput<SequenceState>(
    inputs,
    "era.expression.sequence.state",
  );
  const execution = nodeInput<CompletedSequence>(inputs, "era.expression.execution.result");
  return {
    expression_response: normaliseCompaction(
      completeSequenceState(sequence, execution),
      nodeInput(inputs, "era.expression.symbolic.layer"),
    ),
  };
}

export { normalizeCompactionNode as run };
