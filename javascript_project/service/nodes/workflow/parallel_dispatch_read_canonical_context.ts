import { runProgress } from "../dispatch/read_canonical_context.ts";
import { advance, inspect, prepareParallelRead, prepareWait, resumeParallelRead, terminal } from "./resource_progress.ts";

const ready = (inputs: any) => inputs["era.communication.dispatch_read_canonical_context.ready"].value;

export function Prepare(inputs: any, params: any, context: any) {
  return prepareParallelRead(runProgress, inputs, params, context.signal);
}

export function Inspect(inputs: any, _params: any, context: any) {
  const pending = inputs["era.communication.dispatch_read_canonical_context.state"].value;
  resumeParallelRead(pending, inputs, context.signal);
  return { ready: pending, record_route: pending.done ? "finish" : "read" } as const;
}

export function FinishWithout(inputs:any):any {return ready(inputs).result;}
export function RecordRequest(inputs:any,_params:any,context:any):any {const pending=ready(inputs);return {inputs:{...pending.request,ownerToken:inputs["era.workflow.host_resources"].value.metadata().ownerToken},pending};}
export function ChooseWait(inputs:any):any {const value=inputs["era.communication.dispatch_read_canonical_context.record_pending"].value;const result=inspect(value,inputs["era.workflow.outputs"].value);return {waiting_ready:value,wait_route:result.wait_route};}
export function PrepareWait(inputs:any,_params:any,context:any):any {return {wait_payload:prepareWait(ready(inputs),inputs["era.workflow.host_resources"].value.metadata()).payload_async};}
export function MergeAsync(inputs:any,_params:any,context:any):any {const value=ready(inputs),ended=inputs["era.workflow.decoded_terminal"].value;inputs["era.workflow.host_resources"].value.release(ended.id);terminal(value,ended);advance(value,context.signal);return {async_context:value.result.canonical_dispatch_context};}
export function MergeImmediate(inputs:any,_params:any,context:any):any {const value=ready(inputs);advance(value,context.signal);return value.result;}
