import { nodeInput, type NodeInputs } from "../base_lib/expression_node_inputs.ts";
import {
  NormalizedRequest,
  CompiledLibrary,
} from "../base_lib/expression_types.ts";
import { compileFunctionLibrary } from "../base_lib/expression_functions.ts";
import { initializeSequenceState } from "../base_lib/expression_execution.ts";

export function initializeRandomSequenceStateNode(inputs: NodeInputs): any {
  const request = nodeInput<NormalizedRequest>(
    inputs,
    "era.expression.request.normalized",
  );
  const compiled = nodeInput<CompiledLibrary>(
    inputs,
    "era.expression.function_library.compiled",
  );
  const snapshotCompiled = request.snapshotFunctionLibrary
    ? compileFunctionLibrary(request.snapshotFunctionLibrary)
    : compiled;
  return {
    sequence_state: initializeSequenceState(
      request,
      compiled,
      nodeInput(inputs, "era.expression.operations.parsed"),
      snapshotCompiled,
    ),
  };
}

export { initializeRandomSequenceStateNode as run };
