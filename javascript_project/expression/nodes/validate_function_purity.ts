import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import { validateFunctionPurity } from "../base_lib/expression_functions.ts";
import { ParsedFunction } from "../base_lib/expression_types.ts";

export function validateFunctionPurityNode(inputs: NodeInputs): any {
  return {
    function_purity_report: {
      diagnostics: validateFunctionPurity(
        nodeInput<readonly ParsedFunction[]>(
          inputs,
          "era.expression.function_library.parsed",
        ),
      ),
    },
  };
}

export { validateFunctionPurityNode as run };
