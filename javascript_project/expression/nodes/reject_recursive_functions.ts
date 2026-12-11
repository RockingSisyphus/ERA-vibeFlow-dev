import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import { Diagnostic } from "../base_lib/expression_types.ts";
import { rejectRecursiveFunctions } from "../base_lib/expression_functions.ts";

export function rejectRecursiveFunctionsNode(inputs: NodeInputs): any {
  const graph = nodeInput<{
    dependencies: Readonly<Record<string, readonly string[]>>;
    diagnostics: readonly Diagnostic[];
  }>(inputs, "era.expression.function_library.call_graph");
  return {
    acyclic_function_graph: {
      dependencies: graph.dependencies,
      diagnostics: [
        ...graph.diagnostics,
        ...rejectRecursiveFunctions(graph.dependencies),
      ],
    },
  };
}

export { rejectRecursiveFunctionsNode as run };
