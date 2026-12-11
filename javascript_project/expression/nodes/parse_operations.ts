import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import { parseOperations } from "../base_lib/expression_syntax.ts";

export function parseOperationsNode(inputs: NodeInputs): any {
  return {
    parsed_operations: parseOperations(
      nodeInput(inputs, "era.expression.request.normalized"),
    ),
  };
}

export { parseOperationsNode as run };
