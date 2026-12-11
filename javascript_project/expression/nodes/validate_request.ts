import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import { normaliseRequest } from "../base_lib/expression_syntax.ts";

export function validateRequestNode(inputs: NodeInputs): any {
  return {
    normalized_expression_request: normaliseRequest(
      nodeInput(inputs, "era.expression.request"),
    ),
  };
}

export { validateRequestNode as run };
