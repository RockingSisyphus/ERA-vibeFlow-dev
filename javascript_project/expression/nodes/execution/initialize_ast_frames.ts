import { nodeInput, type NodeInputs } from "../../base_lib/expression_node_inputs.ts";
import { SequenceState, Ast } from "../../base_lib/expression_types.ts";
import { createAstFrameState } from "../../base_lib/expression_execution.ts";

export function initializeAstFramesNode(inputs: NodeInputs): any {
  const current = nodeInput<{
    sequenceState: SequenceState;
    operation: { ast: Ast | null } | null;
  }>(inputs, "era.expression.operation.current");
  const ast =
    current.sequenceState.compiled.valid && current.operation?.ast
      ? current.operation.ast
      : { kind: "literal" as const, value: 0 };
  return { ast_frame_state: createAstFrameState(current.sequenceState, ast) };
}

export { initializeAstFramesNode as run };
