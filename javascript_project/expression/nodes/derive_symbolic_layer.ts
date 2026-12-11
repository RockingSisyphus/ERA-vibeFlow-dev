import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import type { SequenceState } from "../base_lib/expression_types.ts";
import { completeSequenceState, type CompletedSequence } from "../base_lib/expression_execution_core.ts";
import { deriveSymbolicLayer } from "../base_lib/expression_symbolic.ts";

export function deriveSymbolicLayerNode(inputs: NodeInputs): any {
  const sequence = nodeInput<SequenceState>(
    inputs,
    "era.expression.sequence.state",
  );
  const execution = nodeInput<CompletedSequence>(inputs, "era.expression.execution.result");
  return {
    symbolic_layer: deriveSymbolicLayer(completeSequenceState(sequence, execution)),
  };
}

export { deriveSymbolicLayerNode as run };
