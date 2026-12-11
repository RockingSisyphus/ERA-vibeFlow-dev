import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import { parseFunctionDefinitions } from "../base_lib/expression_functions.ts";

export function parseFunctionDefinitionsNode(inputs: NodeInputs): any {
  return {
    parsed_function_library: parseFunctionDefinitions(
      nodeInput(inputs, "era.expression.request.normalized"),
    ),
  };
}

export { parseFunctionDefinitionsNode as run };
