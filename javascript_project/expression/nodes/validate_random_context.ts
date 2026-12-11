import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
export function validateRandomContextNode(inputs: NodeInputs): any {
  return {
    validated_random_request: nodeInput(
      inputs,
      "era.expression.request.normalized",
    ),
  };
}

export { validateRandomContextNode as run };
