import {
  type JsonValue,
  type EraFloorIdentityV1,
  type EraAgentFloorCandidateV1,
  type EraMessageSourceBasisV1,
  type EraTavernMessageContextV2,
  cloneEraPortableJsonV1,
  type EraDispatchContextV2,
  type EraDispatchContextV3,
  isEraDispatchContextV2,
  isEraDispatchContextV3,
} from "@era/vibeflow-contracts";
import {
  type EraSyncCursorV1,
  type PlannedStepV1,
  type BatchExecutionStateV1,
} from "../service_types.ts";
import {
  type EraActionsTakenV1,
  type EraSyncPlanV1,
} from "../domain/sync/sync_types.ts";

export type SyncFailureCategory = "input" | "domain" | "tavern" | "cancelled";

export interface SyncFailureV1 {
  readonly code: string;
  readonly message: string;
  readonly category: SyncFailureCategory;
  readonly retryable: false;
  readonly details?: Readonly<Record<string, JsonValue>>;
}

export interface SyncContextV1 {
  /** 读取工作状态时确认是否仍有原生候选的待写内容；普通读取可不携带。 */
  readonly nativeCandidatePending?: boolean;
  readonly scopeWindow?: Readonly<Record<string, unknown>>;
  readonly schemaVersion: 1;
  readonly step: PlannedStepV1;
  readonly consecutive: SyncConsecutiveFacts;
  /**
   * 批次状态里的块级续做游标：只有「上一层楼层算到一半就被交接/中断」时才有值。
   *
   * `blockIndex` 是**已提交块的下标（含）**，恢复时从 `blockIndex + 1` 继续；`stat`/`statFunc`
   * 是那条楼层算到该块为止的已提交世界。游标身份与当前处理楼层不一致时按「从楼层起点重算」。
   */
  readonly syncCursor?: EraSyncCursorV1 | null;
  readonly status: "ready" | "failed";
  readonly messagesRaw: EraTavernMessageContextV2 | null;
  readonly variablesRaw: unknown;
  readonly failure: SyncFailureV1 | null;
}

export interface SyncPayloadV1 {
  readonly mk: string;
  readonly message_id: number;
  readonly is_user: boolean;
  readonly actions: EraActionsTakenV1;
  readonly consecutiveProcessingCount: number;
}

export interface SyncWorkV1 {
  readonly schemaVersion: 1;
  readonly step: PlannedStepV1;
  readonly disposition: "commit" | "no-op" | "failed";
  readonly plan: EraSyncPlanV1 | null;
  readonly payload: SyncPayloadV1 | null;
  readonly failure: SyncFailureV1 | null;
  /**
   * 逐块提交时的块级续做游标；随任务状态更新写进服务状态。
   *
   * 只有「计算中的楼层」带它：`null` 表示这条楼层已经算完、续做点清空；完全没有这个键
   * 表示本次提交不涉及游标（既有整条提交路径就是这样）。
   */
  readonly syncCursor?: EraSyncCursorV1 | null;
  /**
   * 逐块提交楼层的收尾呈现意图。
   *
   * 这条楼层的写入已经发生在循环体里，尾链不再走提交路径；刷新显示属于「逐块提交做不到的
   * 事」，因此由工作项显式携带意图，交由呈现节点执行。
   */
  readonly initialPresentation?: EraFloorIdentityV1 | null;
  /**
   * 逐块提交时随工作项搬运的块步进状态。
   *
   * 为什么要嵌在这里：内核按类型做数据流，同一 nodeset 里同一类型只能有一个产出者，因此
   * 「构造提交」与「折回状态」两个节点不能都提供块步进状态类型。把状态放进提交请求（请求的
   * 结果就是 `{...request, status, …}`）可以让折回节点从结果里读回它，不需要新增中间类型。
   */
  readonly blockStepState?: Readonly<Record<string, unknown>>;
}

export interface SyncNotificationV1 {
  readonly type: string;
  readonly args: readonly JsonValue[];
}

export interface SyncMessageWriteV1 {
  readonly messageId: number;
  readonly content: string;
  readonly extra?: Readonly<Record<string, JsonValue>>;
}

export interface SyncCommitRequestV1 {
  readonly schemaVersion: 2;
  readonly step: PlannedStepV1;
  readonly plan: Exclude<EraSyncPlanV1, { readonly status: "failed" }>;
  /** 零消息同步没有可声称的消息身份；其状态提交显式使用 null。 */
  readonly payload: SyncPayloadV1 | null;
  readonly messageWrites: readonly SyncMessageWriteV1[];
  readonly stat: unknown;
  readonly statFunc: Readonly<Record<string, unknown>>;
  readonly meta: Readonly<Record<string, unknown>>;
  readonly floorIdentity: EraFloorIdentityV1 | null;
  readonly agentFloorCandidate: EraAgentFloorCandidateV1 | null;
  /** 单楼写入首次补上状态栏标记时，由同一次写入触发宿主呈现。 */
  readonly messageRefresh?: "none" | "affected";
  /** 本次生成的最终展示变化；非持久化，不用于普通状态更新。 */
  readonly initialPresentation: EraFloorIdentityV1 | null;
  /** 与工作项同义的块级续做游标；提交成功后由结果把它投影为任务状态更新。 */
  readonly syncCursor?: EraSyncCursorV1 | null;
  /** 与该请求一同搬运的块步进状态；提交结果会原样带回来，供折回节点读回。 */
  readonly blockStepState?: Readonly<Record<string, unknown>>;
  readonly sourceBasis: EraMessageSourceBasisV1;
}

export interface SyncMessageCommitV1 extends SyncCommitRequestV1 {
  readonly status: "ready" | "failed" | "fatal";
  readonly confirmedMessageWrites: number;
  readonly variablesCommitted: false;
  readonly failure: SyncFailureV1 | null;
}

export interface SyncCommitResultV1 extends SyncCommitRequestV1 {
  readonly status: "committed" | "deferred" | "no-op" | "failed" | "fatal";
  readonly confirmedMessageWrites: number;
  readonly variablesCommitted: boolean;
  readonly failure: SyncFailureV1 | null;
  readonly sourceChanged?: boolean;
  readonly presentationDiagnostic?: Readonly<{
    code: string;
    message: string;
  }>;
}

export type SyncCommitEnvelopeV1 =
  | { readonly mode: "non-commit"; readonly work: SyncWorkV1 }
  | { readonly mode: "commit"; readonly request: SyncCommitRequestV1 };

export interface SyncCommitContractFailureV1 {
  readonly schemaVersion: 1;
  readonly step: PlannedStepV1;
  readonly failure: SyncFailureV1;
}

export type WriteObservation =
  | { readonly kind: "confirmed" }
  | { readonly kind: "not-written"; readonly message: string }
  | { readonly kind: "unknown"; readonly message: string };

export class SyncContractError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "SyncContractError";
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function isPlainRecord(
  value: unknown,
): value is Record<string, unknown> {
  if (!isRecord(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/** 把宿主值收敛为可移植 JSON，并把数组空洞/undefined 固定为 null。 */
export function cloneSyncJson<T>(value: T, path = "$", depth = 0): T {
  void path;
  void depth;
  return cloneEraPortableJsonV1(value) as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (isRecord(error) && typeof error.message === "string") {
    return error.message;
  }
  return String(error);
}

/** 历史同步按当前消息重算；公开 Facade 提交不属于可丢弃的历史快照。 */
export function isHistorySyncStep(step: PlannedStepV1): boolean {
  if (step.kind !== "execute" || step.task.kind !== "sync" ||
      step.task.reason === "facade-commit") return false;
  const event = step.task.primaryEvent;
  return event.source === "tavern" ||
    event.source === "era-api" &&
      (event.type === "manual_sync" || event.type === "manual_full_sync");
}

/** 为了让既有写入保护和重新同步分支读取原错误事实，解开能力及原生Node的已知包装。
 * 只转换错误数据，不选择业务路径；未知错误保留自身身份及cause。 */
export function unwrapCapabilityFailure(error: unknown): unknown {
  while (
    isRecord(error) &&
    (error.code === "VF_CAPABILITY_FAILED" || error.code === "VF_NODE_FAILED") &&
    error.cause !== undefined
  ) {
    error = error.cause;
  }
  return error;
}

export function isCancellation(error: unknown): boolean {
  return (
    (error instanceof Error && error.name === "AbortError") ||
    (isRecord(error) && error.name === "AbortError") ||
    /abort|cancel|取消/i.test(errorMessage(error))
  );
}

export function syncFailure(
  code: string,
  message: string,
  category: SyncFailureCategory,
  details?: Readonly<Record<string, JsonValue>>,
): SyncFailureV1 {
  return {
    code,
    message,
    category,
    retryable: false,
    ...(details === undefined ? {} : { details: cloneSyncJson(details) }),
  };
}

export function assertSyncStep(
  value: unknown,
): Extract<PlannedStepV1, { readonly kind: "execute" }> {
  if (!isRecord(value) || value.kind !== "execute") {
    throw new TypeError("同步任务只接受 execute 步骤。");
  }
  const task = value.task;
  if (!isRecord(task) || task.kind !== "sync") {
    throw new TypeError("同步任务收到的领域任务不是 sync。");
  }
  if (!Array.isArray(value.sources) || value.sources.length === 0) {
    throw new TypeError("同步任务没有可结算来源。");
  }
  return value as unknown as Extract<
    PlannedStepV1,
    { readonly kind: "execute" }
  >;
}

export function assertBatchState(value: unknown): BatchExecutionStateV1 {
  if (
    !isRecord(value) ||
    value.schemaVersion !== 1 ||
    !isRecord(value.nextState)
  ) {
    throw new TypeError("同步任务缺少有效的批次执行状态。");
  }
  const next = value.nextState;
  if (
    !Number.isSafeInteger(next.consecutiveProcessingCount) ||
    Number(next.consecutiveProcessingCount) < 0 ||
    (next.consecutiveMk !== null &&
      (typeof next.consecutiveMk !== "string" ||
        next.consecutiveMk.length === 0))
  ) {
    throw new TypeError("批次执行状态的连续 MK 字段无效。");
  }
  return value as unknown as BatchExecutionStateV1;
}

export function unwrapSuccessful(value: unknown, depth = 0): unknown {
  if (!isRecord(value) || depth > 4) return value;
  if (value.ok === false) {
    throw isRecord(value.error)
      ? value.error
      : new Error(errorMessage(value.error));
  }
  if (
    value.ok === true &&
    Object.prototype.hasOwnProperty.call(value, "value")
  ) {
    return unwrapSuccessful(value.value, depth + 1);
  }
  return value;
}

export function variablesRecord(
  value: unknown,
  depth = 0,
): Record<string, unknown> {
  const unwrapped = unwrapSuccessful(value);
  if (!isRecord(unwrapped) || depth > 4) {
    throw new TypeError("变量读取结果不是对象。");
  }
  if (
    Object.prototype.hasOwnProperty.call(unwrapped, "stat_data") ||
    Object.prototype.hasOwnProperty.call(unwrapped, "ERAMetaData") ||
    Object.prototype.hasOwnProperty.call(unwrapped, "stat") ||
    Object.prototype.hasOwnProperty.call(unwrapped, "meta")
  ) {
    return unwrapped;
  }
  for (const key of ["variables", "value", "data", "chat"]) {
    if (isRecord(unwrapped[key]))
      return variablesRecord(unwrapped[key], depth + 1);
  }
  return unwrapped;
}

export type DispatchContext = EraDispatchContextV2 | EraDispatchContextV3;

export function dispatchContext(step: PlannedStepV1): DispatchContext {
  const value = assertSyncStep(step).dispatchContext;
  if (!isEraDispatchContextV2(value) && !isEraDispatchContextV3(value)) {
    throw new TypeError("同步步骤缺少有效的 EraDispatchContextV2/V3。");
  }
  return value;
}

export function successfulPlan(
  plan: EraSyncPlanV1,
): Exclude<EraSyncPlanV1, { readonly status: "failed" }> {
  if (plan.status === "failed") throw new TypeError("同步计划已经失败。");
  return plan;
}

/** 批次编排只向同步计算提供这两个事实。 */
export interface SyncConsecutiveFacts {
  readonly mk: string | null;
  readonly count: number;
}
export interface SyncPlanningInput {
  readonly step: PlannedStepV1;
  readonly consecutive: SyncConsecutiveFacts;
  readonly status: "ready" | "failed";
  readonly messagesRaw: unknown;
  readonly variablesRaw: unknown;
  readonly failure: SyncFailureV1 | null;
}
export function consecutiveFacts(value: unknown): SyncConsecutiveFacts {
  const state = assertBatchState(value);
  return {
    mk: state.nextState.consecutiveMk,
    count: state.nextState.consecutiveProcessingCount,
  };
}

/** State carried between in-memory sync block steps. */
export interface EraBlockStepStateV1 {
  readonly work: SyncWorkV1;
  readonly done: boolean;
  readonly sourceBasis: EraMessageSourceBasisV1 | null;
  readonly stageOutcome?: Readonly<Record<string, unknown>>;
  readonly functionFrame?: {
    readonly id: string;
    readonly callIndex: number;
    readonly appliedBlocks: number;
    readonly phase: "start" | "waiting" | "applying";
    readonly remaining: number;
    readonly request: Readonly<Record<string, unknown>> | null;
  } | null;
  readonly scopeWindow?: Readonly<Record<string, unknown>>;
  readonly apiContext?: Readonly<Record<string, unknown>>;
}

export interface PositionState {
  state: EraBlockStepStateV1;
  position: any;
  incomingFunctionEvent?: any;
  failure?: any;
  consumedSource: boolean;
  diagnosticsBefore: number;
}
