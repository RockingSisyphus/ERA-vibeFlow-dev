/**
 * @file ERA 变量框架 - 读取 Sidecar 快照及应用当前脚本设置
 */

'use strict';

import { type EraSettingsV1, validateEraSettings } from '@era/vibeflow-contracts/settings';
import { ref, readonly, DeepReadonly, Ref } from 'vue';
import { readSidecarRuntimeSnapshot } from '../service/sidecar-runtime-snapshot';

declare function getScriptId(): string;

/** 应用共享设置规则，并把无效字段转换为面板可显示的错误。 */
export function parseEraSettings(raw: unknown): EraSettingsV1 {
  const result = validateEraSettings(raw);
  if (result.valid) return result.settings;
  const fields = result.issues.flatMap(issue => (issue.field ? [issue.field] : []));
  throw new Error(fields.length ? `${result.message} 请检查 ${[...new Set(fields)].join('、')}` : result.message);
}

// --- 响应式配置中心 ---

/**
 * @description 存储全局脚本设置的响应式引用。
 * @internal
 */
const scriptSettingsRef: Ref<EraSettingsV1> = ref(parseEraSettings({}));

/**
 * @description 供外部模块使用的只读的脚本设置。
 * @example
 * import { settings } from './utils/era_data';
 * if (settings.value.调试模式) { ... }
 */
export const settings: DeepReadonly<Ref<EraSettingsV1>> = readonly(scriptSettingsRef);

/**
 * @description 初始化脚本设置，从酒馆变量中读取并填充到响应式引用中。
 * 应在脚本启动时调用一次。
 */
export function initEraSettings() {
  const rawSettings = getVariables({ type: 'script', script_id: getScriptId() });
  scriptSettingsRef.value = parseEraSettings(rawSettings);
}

/**
 * 获取并确保 ERA 的元数据和状态数据对象的存在。
 * @returns {{meta: object, stat: object}} 包含元数据和状态数据的对象。
 */
export function getEraData(): { meta: any; stat: any } {
  const helper = globalThis as typeof globalThis & {
    getCurrentCharacterId?: () => string | null;
    SillyTavern?: { groupId?: string | null; getCurrentChatId?: () => string };
  };
  if (
    typeof helper.getCurrentCharacterId !== 'function' ||
    typeof helper.SillyTavern?.getCurrentChatId !== 'function'
  ) {
    return { meta: {}, stat: {} };
  }
  const snapshot = readSidecarRuntimeSnapshot({
    characterId: helper.getCurrentCharacterId(),
    groupId: helper.SillyTavern.groupId || null,
    chatId: helper.SillyTavern.getCurrentChatId(),
  });
  // 宏与旧兼容读取必须同步且不可回退到聊天变量；缺快照时使用空对象。
  return snapshot === null
    ? { meta: {}, stat: {} }
    : { meta: structuredClone(snapshot.eraMeta), stat: structuredClone(snapshot.statData) };
}
