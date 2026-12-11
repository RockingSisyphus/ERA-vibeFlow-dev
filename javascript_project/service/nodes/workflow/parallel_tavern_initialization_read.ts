import { ReadInitializationContextProgress } from "../initialize/shared_initialization_adapters.ts";
import { prepareParallelRead, resumeParallelRead } from "./resource_progress.ts";

export function Prepare(inputs: any, params: any, context: any) {
  return prepareParallelRead(ReadInitializationContextProgress, inputs, params, context.signal);
}

export function Finish(inputs: any, _params: any, context: any) {
  const pending = inputs["era.communication.tavern_initialization_read.state"].value;
  return resumeParallelRead(pending, inputs, context.signal).result;
}
