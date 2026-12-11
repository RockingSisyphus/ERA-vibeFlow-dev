import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
export function guardRandomCompactionNode(inputs: NodeInputs): any {
  return {
    random_guarded_symbolic_layer: nodeInput(
      inputs,
      "era.expression.symbolic.layer",
    ),
  };
}

export { guardRandomCompactionNode as run };
