import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import { Diagnostic } from "../base_lib/expression_types.ts";

export function buildFunctionCallGraphNode(inputs: NodeInputs): any {
  const dependencies = nodeInput<Readonly<Record<string, readonly string[]>>>(
    inputs,
    "era.expression.function_library.dependencies",
  );
  const purity = nodeInput<{ diagnostics: readonly Diagnostic[] }>(
    inputs,
    "era.expression.function_library.purity",
  );
  return {
    function_call_graph: { dependencies, diagnostics: purity.diagnostics },
  };
}

export { buildFunctionCallGraphNode as run };
