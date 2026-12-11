import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import { extractFunctionDependencies } from "../base_lib/expression_functions.ts";

export function extractFunctionDependenciesNode(inputs: NodeInputs): any {
  return {
    function_dependencies: extractFunctionDependencies(
      nodeInput(inputs, "era.expression.function_library.parsed"),
    ),
  };
}

export { extractFunctionDependenciesNode as run };
