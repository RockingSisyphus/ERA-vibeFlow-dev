import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import { SequenceState } from "../base_lib/expression_types.ts";

export function selectNextOperationNode(inputs: NodeInputs): any {
  const sequenceState = nodeInput<SequenceState>(
    inputs,
    "era.expression.sequence.state",
  );
  return {
    current_operation: {
      sequenceState,
      operation: sequenceState.operations[sequenceState.cursor] ?? null,
    },
  };
}

export { selectNextOperationNode as run };
