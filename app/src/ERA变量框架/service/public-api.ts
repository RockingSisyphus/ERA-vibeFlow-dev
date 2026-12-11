/**
 * @file ERA唯一公共对象
 * @description 负责公开请求、即时状态及订阅投影。依赖Service执行变量操作，不承载业务事务；函数调用以显式上下文选择相同API合同。
 */
import type { EraGenerationListener, EraGenerationStage } from './generation-subscriptions';

import {
  captureEraLifecycleToken,
  waitForEraCurrentWork,
  requestEraService,
  requestEraFunctionContext,
  subscribeEraGeneration,
  clearEraGenerationSubscriptions,
} from './client';
import {
  readActiveSidecarRuntimeSnapshot,
  readWorkingState,
  subscribeSidecarRuntimeSnapshot,
  type SidecarRuntimeSnapshot,
} from './sidecar-runtime-snapshot';
import type { EraSettlement } from './types';
import { currentTavernIdentityMatches, projectPublicState, projectPublicStateAtMessage } from './public-state';
import type { EraStatusbarSource } from './statusbar-identity';

export const ERA_FACADE_EVENT = {
  COMMIT: 'era.facade.commit',
  SYNC: 'era.facade.sync',
} as const;

export type EraCommitScope = 'message' | 'branch' | 'always';
export type EraCommitOptions = Readonly<{ scope?: EraCommitScope; invalidateOnInputChange?: boolean }>;
export type EraStateListener = (state: EraPublicState, change: Readonly<{ apiWrite: boolean }>) => void;
export type EraStatusbarOverflow = 'placeholder' | 'empty' | 'hidden';
export type EraGetOptions = Readonly<{ force?: boolean; overflow?: EraStatusbarOverflow }>;
/** 每个数组元素映射为一个有序 ERA 标签，不在浏览器 facade 中合并或防抖。 */
export type EraCommitOperation =
  | { readonly insert: Readonly<Record<string, unknown>> }
  | { readonly edit: Readonly<Record<string, unknown>> }
  | { readonly delete: Readonly<Record<string, unknown>> }
  | { readonly functionInsert: Readonly<Record<string, unknown>> }
  | { readonly functionEdit: Readonly<Record<string, unknown>> }
  | { readonly functionDelete: Readonly<Record<string, unknown>> };

/** 当前身份对应的 Sidecar 只读投影；loading 时绝不回退到上一聊天或聊天变量。 */
export interface EraPublicState {
  readonly status: 'ready' | 'loading';
  readonly identity: SidecarRuntimeSnapshot['identity'] | null;
  readonly sidecarId: string | null;
  readonly revision: number | null;
  readonly statData: unknown;
  readonly statFunc: Readonly<Record<string, unknown>>;
  readonly eraMeta: Readonly<Record<string, unknown>>;
  readonly stat: unknown;
  readonly statWithoutMeta: unknown;
  readonly selectedMks: readonly (string | null)[];
  readonly editLogs: Readonly<Record<string, unknown>>;
  readonly functionEditLogs: Readonly<Record<string, unknown>>;
  readonly mk: string | null;
  readonly message_id: number | null;
  readonly is_user: false;
}

/** 单次提交的应用回执；Promise 返回前操作已在内存生效，聊天和 Sidecar 可在批次结束后保存。 */
export interface EraCommitReceipt {
  readonly status: 'committed' | 'skipped';
  readonly scope: EraCommitScope;
  readonly messageId: number;
  readonly state: EraPublicState;
}

/** ERA UI 展示的托管楼层摘要，不包含逐楼完整快照。 */
export interface EraStatusbarListItem {
  readonly messageId: number;
  readonly mk: string;
  readonly active: boolean;
  readonly selected: boolean;
  readonly summary: string;
}

/** 公共 API 只依赖状态栏生命周期端口，不反向依赖具体 Host 实现。 */
export interface EraStatusbarController {
  mount(frameWindow: Window): Promise<void>;
  list(): readonly EraStatusbarListItem[];
  select(messageId: number): Promise<void>;
  clearSelection(): void;
  stop(): void;
}

export type EraStatusbarFactory = (
  facade: EraFacade,
  commitFromStatusbar: (
    source: EraStatusbarSource,
    operations: readonly EraCommitOperation[],
    options?: EraCommitOptions,
  ) => Promise<EraCommitReceipt>,
) => EraStatusbarController;

/** 角色卡作者可用的唯一 ERA 公共接口，写入口只有 commit。 */
export interface EraFacade {
  /** 获取当前原生工具参数对象对应的消息内执行上下文。 */
  forCall(parameters: object): EraFacade;
  commit(
    operations: readonly EraCommitOperation[],
    options?: EraCommitOptions,
  ): Promise<EraCommitReceipt>;
  get(options?: EraGetOptions): EraPublicState;
  ready(options?: EraGetOptions): Promise<EraPublicState>;
  subscribe(listener: EraStateListener): () => void;
  sync(options?: Readonly<{ mode?: 'auto' | 'latest' | 'full'; rollbackTo?: number }>): Promise<EraPublicState>;
  readonly generation: {
    subscribe(listener: EraGenerationListener, options?: { stages?: readonly EraGenerationStage[] }): () => void;
  };
  readonly history: {
    atMessage(messageId: number): Promise<EraPublicState>;
  };
  readonly statusbar: Pick<EraStatusbarController, 'mount' | 'list' | 'select' | 'clearSelection'>;
}

let installedFacade: EraFacade | null = null;

/** 只回收本实例发布到宿主页面的入口；较新的热重载实例由自身管理。 */
function clearOwnedGlobalFacade(owner: EraFacade): boolean {
  const host = typeof window === 'undefined' ? globalThis : (window.top ?? window);
  const globals = host as unknown as Record<string, unknown>;
  return globals['ERA'] !== owner || Reflect.deleteProperty(globals, 'ERA');
}

/** ERA 自身 UI 直接读取同一 bundle 内已经安装的 Facade，不反向依赖跨脚本全局出口。 */
export function getInstalledEraPublicApi(): EraFacade {
  if (installedFacade === null) throw new Error('ERA_APP_SERVICE_UNAVAILABLE');
  return installedFacade;
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** 同步读取当前页面实例已经发布的 Sidecar 状态。 */
function currentState(): EraPublicState {
  const snapshot = readActiveSidecarRuntimeSnapshot();
  return projectPublicState(snapshot !== null && currentTavernIdentityMatches(snapshot) ? snapshot : null);
}

/** 将 FIFO 的结构化失败转换成公共 Promise 错误。 */
function errorForSettlement(settlement: EraSettlement): Error {
  if (settlement.status === 'failed') {
    const failure = record(settlement.error) ? settlement.error : {};
    return new Error(`${String(failure.code ?? 'ERA_API_FAILED')}: ${String(failure.message ?? 'ERA 请求失败。')}`);
  }
  if (settlement.status === 'cancelled')
    return new Error(`ERA_API_CANCELLED: ${String(settlement.reason ?? '请求已取消。')}`);
  return new Error(`ERA_API_NOT_COMPLETED: ${settlement.status}`);
}

/** 一次公共调用严格对应一个 Service FIFO 事件和一个 settlement。 */
async function submit(type: string, payload: Readonly<Record<string, unknown>>): Promise<EraSettlement> {
  const admission = requestEraService(type, [payload], 'era-api');
  if (!admission.accepted) throw new Error(`${admission.code}: ${admission.message}`);
  const settlement = await admission.done;
  if (settlement.status !== 'completed') throw errorForSettlement(settlement);
  return settlement;
}

/** 订阅只接收当前身份的已提交快照，避免 UI 用事件重放模拟状态。 */
function subscribePublicState(listener: EraStateListener): () => void {
  /** 发布时重新核对当前聊天身份，将本次保存的来源交给调用者。 */
  const publish = (_snapshot: SidecarRuntimeSnapshot | null, apiWrite: boolean) => listener(currentState(), { apiWrite });
  return subscribeSidecarRuntimeSnapshot(publish);
}

export type EraSubmit = (type: string, payload: Readonly<Record<string, unknown>>) => Promise<EraSettlement>;

function assertDenseCommitArrays(value: unknown, visited: WeakSet<object>): void {
  if (value === null || typeof value !== 'object' || visited.has(value)) return;
  visited.add(value);
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index++) {
      if (!Object.hasOwn(value, index))
        throw new TypeError('ERA_API_COMMIT_INVALID: 数组必须连续，空值请显式写为 null。');
    }
  }
  for (const child of Object.values(value)) assertDenseCommitArrays(child, visited);
}

/** 统一构造内外来源的请求与回执，必须等实际应用成功后才返回committed。 */
export function createCommit(transport: EraSubmit = submit, readState = currentState) {
  /** 将写入意图送入当前服务，向状态栏返回对应楼层的提交回执。 */
  return async (
    operations: readonly EraCommitOperation[],
    options: EraCommitOptions = {},
    sourceContext?: EraStatusbarSource,
  ): Promise<EraCommitReceipt> => {
    const { invalidateOnInputChange = false } = options;
    const scope = options.scope ?? (invalidateOnInputChange ? 'always' : 'message');
    const data = structuredClone(operations);
    assertDenseCommitArrays(data, new WeakSet());
    const settlement = await transport(ERA_FACADE_EVENT.COMMIT, {
      command: 'commit',
      scope,
      operations: data,
      invalidateOnInputChange,
      windowToken: captureEraLifecycleToken(),
      ...(sourceContext ? { sourceContext: structuredClone(sourceContext) } : {}),
    });
    if (settlement.status !== 'completed') throw errorForSettlement(settlement);
    const value = record(settlement.value) ? settlement.value : {};
    const snapshot = sourceContext ? readActiveSidecarRuntimeSnapshot() : null;
    const state =
      sourceContext && snapshot ? projectPublicStateAtMessage(snapshot, sourceContext.messageId) : readState();
    return Object.freeze({
      status: value.status === 'skipped' ? 'skipped' : 'committed',
      scope,
      messageId: Number(value.messageId ?? sourceContext?.messageId ?? state.message_id ?? -1),
      state,
    });
  };
}

/** 显式调用来源使用同一请求和回执合同；为了避免FIFO死锁，请求交给当前调用位置的块循环。 */
export function createFunctionFacade(
  transport: EraSubmit,
  assertActive: () => void,
  readWorkingSnapshot: () => SidecarRuntimeSnapshot | null,
): EraFacade {
  const facade = getInstalledEraPublicApi();
  // 作者API保留上下文错误；VibeFlow的节点位置包装留在工作流日志中。
  const assertCurrent = () => {
    try {
      assertActive();
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'VF_NODE_FAILED' && error.cause instanceof Error)
        throw error.cause;
      throw error;
    }
  };
  const readState = () => projectPublicState(readWorkingSnapshot());
  const get = () => {
    assertCurrent();
    return readState();
  };
  const commit = createCommit(transport, readState);
  return Object.freeze({
    ...facade,
    commit: async (operations: readonly EraCommitOperation[], options?: EraCommitOptions) => {
      assertCurrent();
      return commit(operations, options);
    },
    get,
    ready: async () => get(),
    sync: async () => {
      assertCurrent();
      throw new Error('ERA_FUNCTION_SYNC_UNSUPPORTED：消息内函数禁止重算或回退，请在调用结束后由外部发起。');
    },
  });
}

/**
 * 构造无兼容分支的 Facade。所有写入都进入 FIFO，浏览器对象本身只负责参数搬运
 * 与当前快照投影，避免重新形成第二套业务引擎。
 */
export function createEraFacade(createStatusbar: EraStatusbarFactory): EraFacade {
  let statusbar: EraStatusbarController | null = null;
  const commit = createCommit();
  const facade = {
    forCall: requestEraFunctionContext,
    commit,
    generation: Object.freeze({ subscribe: subscribeEraGeneration }),
    get: () => currentState(),
    async ready() {
      // 已接收的切换、编辑或新消息可能仍在收集窗口内，旧快照的dirty=false
      // 不代表这些工作已经完成。只加入当前回执范围，不发出额外同步请求。
      await waitForEraCurrentWork();
      const immediate = currentState();
      const saved = () => {
        const snapshot = readActiveSidecarRuntimeSnapshot();
        return snapshot !== null && readWorkingState(snapshot.identity)?.dirty !== true;
      };
      if (immediate.status === 'ready' && saved()) return immediate;
      return new Promise<EraPublicState>(resolve => {
        /** 等待期间不向作者暴露上一聊天快照，首个匹配身份的发布才结算。 */
        const onState = (state: EraPublicState): void => {
          if (state.status !== 'ready' || !saved()) return;
          stop();
          resolve(state);
        };
        const stop = subscribePublicState(onState);
      });
    },
    subscribe: subscribePublicState,
    async sync(options = {}) {
      await submit(ERA_FACADE_EVENT.SYNC, { command: 'sync', ...structuredClone(options) });
      return currentState();
    },
    history: Object.freeze({
      async atMessage(messageId: number) {
        const snapshot = readActiveSidecarRuntimeSnapshot();
        if (snapshot === null || !currentTavernIdentityMatches(snapshot)) throw new Error('ERA_STATE_NOT_READY');
        return projectPublicStateAtMessage(snapshot, messageId);
      },
    }),
    get statusbar() {
      if (statusbar === null) throw new Error('ERA_STATUSBAR_RUNTIME_UNAVAILABLE');
      return statusbar;
    },
  } satisfies EraFacade;
  statusbar = createStatusbar(facade, (source, operations, options) => commit(operations, options, source));
  return Object.freeze(facade);
}

/**
 * 发布唯一公共对象。stop 后必须让旧引用立即失效，否则热重载前保存的 Facade
 * 仍可能向已停止的 Service 入队，并把事务写到错误的生命周期窗口。
 */
export function installEraPublicApi(createStatusbar: EraStatusbarFactory): () => void {
  let active = true;
  const facade = createEraFacade(createStatusbar);
  const guarded: EraFacade = Object.freeze({
    forCall: (parameters: object) => {
      if (!active) throw new Error('ERA_APP_SERVICE_UNAVAILABLE');
      return facade.forCall(parameters);
    },
    generation: Object.freeze({
      /** 停止后不再接受订阅，避免旧 Facade 把回调挂到新实例。 */
      subscribe: (listener: EraGenerationListener, options?: { stages?: readonly EraGenerationStage[] }) =>
        active ? facade.generation.subscribe(listener, options) : () => undefined,
    }),
    commit: (operations: readonly EraCommitOperation[], options?: EraCommitOptions) =>
      active ? facade.commit(operations, options) : Promise.reject(new Error('ERA_APP_SERVICE_UNAVAILABLE')),
    get: (options?: EraGetOptions) => (active ? facade.get(options) : projectPublicState(null)),
    ready: (options?: EraGetOptions) =>
      active ? facade.ready(options) : Promise.reject(new Error('ERA_APP_SERVICE_UNAVAILABLE')),
    /** 停止后的订阅返回空卸载器，不能重新挂到新页面实例。 */
    subscribe: (...args: Parameters<EraFacade['subscribe']>) => (active ? facade.subscribe(...args) : () => undefined),
    sync: (options?: Readonly<{ mode?: 'auto' | 'latest' | 'full'; rollbackTo?: number }>) =>
      active ? facade.sync(options) : Promise.reject(new Error('ERA_APP_SERVICE_UNAVAILABLE')),
    history: Object.freeze({
      atMessage: (messageId: number) =>
        active ? facade.history.atMessage(messageId) : Promise.reject(new Error('ERA_APP_SERVICE_UNAVAILABLE')),
    }),
    statusbar: facade.statusbar,
  });
  installedFacade = guarded;
  initializeGlobal('ERA', guarded);
  return () => {
    active = false;
    const globalReleased = clearOwnedGlobalFacade(guarded);
    clearEraGenerationSubscriptions();
    if (installedFacade === guarded) installedFacade = null;
    (facade.statusbar as EraStatusbarController).stop();
    if (!globalReleased) throw new Error('ERA_GLOBAL_RELEASE_FAILED');
  };
}
