'use strict';

/** 酒馆监听的注册名称、顺序和等待方式。事件收集与组合由主 Service 执行。 */
export const INPUT_EVENT = {
  APP_READY: 'app_ready',
  MESSAGE_SWIPED: 'message_swiped',
  MESSAGE_SENT: 'message_sent',
  MESSAGE_RECEIVED: 'message_received',
  MESSAGE_EDITED: 'message_edited',
  MESSAGE_DELETED: 'message_deleted',
  MESSAGE_UPDATED: 'message_updated',
  CHAT_CHANGED: 'chat_id_changed',
  GENERATION_STARTED: 'generation_started',
  GENERATION_ENDED: 'generation_ended',
  GENERATION_STOPPED: 'generation_stopped',
  MANUAL_WRITE: 'manual_write',
  MANUAL_SYNC: 'manual_sync',
  MANUAL_FULL_SYNC: 'manual_full_sync',
} as const;

export type ListenerOrder = 'first' | 'normal' | 'last';
export type AwaitMode = 'detached' | 'generation-barrier';

export interface EventDefinition {
  type: string;
  /** 宿主监听名；省略时与 ERA 输入类型相同。 */
  nativeType?: (typeof tavern_events)[keyof typeof tavern_events];
  listenerOrder: ListenerOrder;
  awaitMode: AwaitMode;
  closesCollectionWindow?: boolean;
}

const EVENT_DEFINITIONS: EventDefinition[] = [
  {
    type: INPUT_EVENT.GENERATION_ENDED,
    listenerOrder: 'normal',
    awaitMode: 'detached',
    closesCollectionWindow: true,
  },
  {
    type: INPUT_EVENT.APP_READY,
    listenerOrder: 'normal',
    awaitMode: 'detached',
  },
  ...[
    INPUT_EVENT.MANUAL_WRITE,
    INPUT_EVENT.MESSAGE_RECEIVED,
    INPUT_EVENT.MESSAGE_DELETED,
    INPUT_EVENT.MESSAGE_SWIPED,
    INPUT_EVENT.CHAT_CHANGED,
    INPUT_EVENT.MANUAL_SYNC,
    INPUT_EVENT.MANUAL_FULL_SYNC,
  ].map(
    type =>
      ({
        type,
        listenerOrder: 'normal',
        awaitMode: 'detached',
      }) satisfies EventDefinition,
  ),
  {
    type: INPUT_EVENT.MESSAGE_SENT,
    listenerOrder: 'first',
    awaitMode: 'generation-barrier',
    closesCollectionWindow: true,
  },
  {
    type: INPUT_EVENT.GENERATION_STARTED,
    // 酒馆 generation_started 在斜杠命令执行前就发出；命令可直接返回而没有
    // 回复或结束事件。只有通过命令阶段才进入原有候选生命周期和生成屏障。
    nativeType: 'GENERATION_AFTER_COMMANDS',
    listenerOrder: 'first',
    awaitMode: 'generation-barrier',
    closesCollectionWindow: true,
  },
  {
    type: INPUT_EVENT.GENERATION_STOPPED,
    listenerOrder: 'normal',
    awaitMode: 'detached',
  },
  {
    type: INPUT_EVENT.MESSAGE_UPDATED,
    listenerOrder: 'normal',
    awaitMode: 'detached',
  },
  {
    type: INPUT_EVENT.MESSAGE_EDITED,
    listenerOrder: 'normal',
    awaitMode: 'detached',
  },
];

export const EVENT_CATALOG: ReadonlyMap<string, EventDefinition> = new Map(
  EVENT_DEFINITIONS.map(definition => [definition.type, Object.freeze(definition)]),
);
