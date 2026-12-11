/** App 与 Service 共用的脚本设置类型、默认值和校验。 */
export interface EraSettingsV1 {
  readonly 在ai消息尾部生成特殊符号: boolean;
  readonly 特殊符号值: string;
  readonly 开启悬浮球: boolean;
  readonly 开启黑夜模式: boolean;
  readonly 历史状态栏显示范围: number;
  readonly 历史状态栏超出范围行为: "placeholder" | "empty" | "hidden";
  readonly 繁体转简体: boolean;
  readonly 调试模式: boolean;
}

export interface EraSettingsIssueV1 {
  readonly field: string;
  readonly expected: "boolean" | "number" | "string" | "object";
  readonly actual: string;
}

export type EraSettingsValidation =
  | { readonly valid: true; readonly settings: EraSettingsV1; readonly removedUnknownKeys: readonly string[] }
  | { readonly valid: false; readonly message: string; readonly issues: readonly EraSettingsIssueV1[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function actualType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

function readBoolean(
  source: Readonly<Record<string, unknown>>,
  field: string,
  fallback: boolean,
  issues: EraSettingsIssueV1[],
): boolean {
  const value = source[field];
  if (value === undefined) return fallback;
  if (typeof value === "boolean") return value;
  issues.push({ field, expected: "boolean", actual: actualType(value) });
  return fallback;
}

function readString(
  source: Readonly<Record<string, unknown>>,
  field: string,
  fallback: string,
  issues: EraSettingsIssueV1[],
): string {
  const value = source[field];
  if (value === undefined) return fallback;
  if (typeof value === "string") return value;
  issues.push({ field, expected: "string", actual: actualType(value) });
  return fallback;
}

function readOverflowBehavior(
  source: Readonly<Record<string, unknown>>,
  issues: EraSettingsIssueV1[],
): "placeholder" | "empty" | "hidden" {
  const field = "历史状态栏超出范围行为";
  const value = source[field];
  if (value === undefined) return "placeholder";
  if (value === "placeholder" || value === "empty" || value === "hidden") return value;
  issues.push({ field, expected: "string", actual: actualType(value) });
  return "placeholder";
}

function readNumber(
  source: Readonly<Record<string, unknown>>,
  field: string,
  fallback: number,
  issues: EraSettingsIssueV1[],
): number {
  const value = source[field];
  if (value === undefined) return fallback;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  issues.push({ field, expected: "number", actual: actualType(value) });
  return fallback;
}

/** 应用脚本设置的默认值，拒绝非法字段并去掉未知键。 */
export function validateEraSettings(raw: unknown): EraSettingsValidation {
  const normalized = raw ?? {};
  if (!isRecord(normalized)) {
    return {
      valid: false,
      message: "ERA 设置必须是对象。",
      issues: [{ field: "", expected: "object", actual: actualType(normalized) }],
    };
  }
  const issues: EraSettingsIssueV1[] = [];
  const settings: EraSettingsV1 = {
    在ai消息尾部生成特殊符号: readBoolean(
      normalized,
      "在ai消息尾部生成特殊符号",
      true,
      issues,
    ),
    特殊符号值: readString(
      normalized,
      "特殊符号值",
      "<StatusPlaceHolderImpl/>",
      issues,
    ),
    开启悬浮球: readBoolean(normalized, "开启悬浮球", true, issues),
    开启黑夜模式: readBoolean(normalized, "开启黑夜模式", false, issues),
    历史状态栏显示范围: readNumber(normalized, "历史状态栏显示范围", 3, issues),
    历史状态栏超出范围行为: readOverflowBehavior(normalized, issues),
    繁体转简体: readBoolean(normalized, "繁体转简体", false, issues),
    调试模式: readBoolean(normalized, "调试模式", false, issues),
  };
  if (
    typeof normalized["历史状态栏显示范围"] === "number" &&
    (!Number.isSafeInteger(normalized["历史状态栏显示范围"]) ||
      normalized["历史状态栏显示范围"] < 0)
  ) {
    issues.push({
      field: "历史状态栏显示范围",
      expected: "number",
      actual: "negative-or-non-integer-number",
    });
  }
  if (issues.length > 0) {
    return { valid: false, message: "ERA 设置字段类型无效。", issues };
  }
  const removedUnknownKeys = Object.keys(normalized).filter(key => !Object.hasOwn(settings, key));
  return { valid: true, settings, removedUnknownKeys };
}
