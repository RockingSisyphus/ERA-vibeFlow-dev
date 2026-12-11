// 由 pnpm build:workflows 同步的 AOT 声明。
declare module '@era/vibeflow-macro' {
  export type WorkflowTraceMode = "off" | "boundary" | "full";

  export interface VibeFlowAbortSignal {
    readonly aborted: boolean;
    readonly reason: unknown;
    readonly onabort: ((event: any) => unknown) | null;
    throwIfAborted(): void;
    addEventListener(type: string, listener: any, options?: any): void;
    removeEventListener(type: string, listener: any, options?: any): void;
    dispatchEvent(event: any): boolean;
  }

  export interface WorkflowRunStatus {
    readonly state: "starting" | "running" | "stopping" | "succeeded" | "failed";
    readonly error: string | null;
    readonly updated_at: string;
    readonly info?: readonly Readonly<Record<string, unknown>>[];
  }

  export interface WorkflowTraceEvent {
    readonly kind: string;
    readonly workflowId: string;
    readonly nodeId?: string;
    readonly nodePath?: string;
    readonly path?: readonly string[];
    readonly [key: string]: unknown;
  }

  export class VibeFlowWorkflowError extends Error {
    readonly code: string;
    readonly workflowId: string;
    readonly nodePath: string;
    readonly blockPath: string;
    readonly executionErrors?: readonly Error[];
    readonly cleanupErrors?: readonly Error[];
  }

  export interface WorkflowInputs {
    readonly "substring": string;
    readonly "storedStat": { readonly "kind": "present"; readonly "value": unknown } | { readonly "kind": "missing" } | { readonly "kind": "view"; readonly "mode": "raw" | "lazy" | "prompt"; readonly "statWithMeta": unknown; readonly "statWithoutMeta": unknown } | { readonly "kind": "projection-only" };
  }

  export interface WorkflowOutputs {
    readonly "replacement": string;
  }

  export interface WorkflowReference { readonly root?: string; readonly path: string; readonly entry?: string }
  export interface WorkflowStatus { readonly id?: string; readonly state: "starting" | "running" | "stopping" | "succeeded" | "failed" | "cancelled"; readonly outputs?: any; readonly error?: any }
  export interface WorkflowSession {
    invoke_sync?(request: {workflow: WorkflowReference; inputs?: Record<string, unknown>}, context?: {signal?: any}): Record<string, unknown>;
    call(request: {workflow: WorkflowReference; launch: Record<string, unknown>; inputs?: Record<string, unknown>; timeout?: number}, context?: {signal?: any}): Promise<{id: string}>;
    wait(request: {id: string; timeout?: number}, context?: {signal?: any}): Promise<WorkflowStatus>;
    send(request: {id: string; port?: string; payload: unknown}, context?: {signal?: any}): void;
    receive(request?: {port?: string; timeout?: number}, context?: {signal?: any}): Promise<{sender: string; port: string; payload: any}>;
    kill(request: {id: string; workflow: WorkflowReference; timeout?: number}, context?: {signal?: any}): Promise<WorkflowStatus>;
  }
  export interface WorkflowNodeContext {
    readonly signal?: {readonly aborted: boolean; readonly reason: unknown; readonly onabort: ((event: any) => unknown) | null; throwIfAborted(): void; addEventListener(type: string, listener: any, options?: any): void; removeEventListener(type: string, listener: any, options?: any): void; dispatchEvent(event: any): boolean};
    readonly workflow: Readonly<Omit<WorkflowSession, "invoke_sync"> & {self(): {id: string}; invoke_sync(request: {workflow: WorkflowReference; inputs?: Record<string, unknown>}): Record<string, unknown>}>;
    trace(kind: string, details?: Readonly<Record<string, unknown>>): void;
    updateInfo(info: readonly Readonly<Record<string, unknown>>[]): void;
  }


  export interface WorkflowRunOptions {
    readonly workflowInstanceId?: string;
    readonly entry?: string;
    readonly signal?: VibeFlowAbortSignal;
    readonly trace?: WorkflowTraceMode;
    readonly onTrace?: (event: WorkflowTraceEvent) => void;
    readonly workflowSession?: WorkflowSession;
    readonly statusIntervalMs?: number;
    readonly statusFile?: string;
    readonly runDir?: string;
    readonly onStatus?: (status: WorkflowRunStatus) => void;
  }

  export const VIBEFLOW_WORKFLOW_ABI: "vibeflow.workflow.v22";
  export const VIBEFLOW_PLUGIN_ABI: "vibeflow.plugin.v6";
  export function runWorkflow(inputs: WorkflowInputs, options?: WorkflowRunOptions): WorkflowOutputs;

  export const workflowDescriptor: Readonly<{workflow: {root: string; path: string; entry?: string} | null; entry_mode: 'sync' | 'async'; inputs: readonly unknown[]; outputs: readonly unknown[]; calls: readonly Readonly<{operation: 'invoke_sync' | 'call'; workflow: {root: string; path: string; entry?: string}; launch?: unknown}>[]; entries: Readonly<Record<string, unknown>>; default_entry: string}>;
}
