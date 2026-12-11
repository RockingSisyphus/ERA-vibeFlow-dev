// Generated from base_lib/era_settings; do not edit.
function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}
function actualType(value) {
    if (value === null)
        return "null";
    if (Array.isArray(value))
        return "array";
    return typeof value;
}
function readBoolean(source, field, fallback, issues) {
    const value = source[field];
    if (value === undefined)
        return fallback;
    if (typeof value === "boolean")
        return value;
    issues.push({ field, expected: "boolean", actual: actualType(value) });
    return fallback;
}
function readString(source, field, fallback, issues) {
    const value = source[field];
    if (value === undefined)
        return fallback;
    if (typeof value === "string")
        return value;
    issues.push({ field, expected: "string", actual: actualType(value) });
    return fallback;
}
function readOverflowBehavior(source, issues) {
    const field = "历史状态栏超出范围行为";
    const value = source[field];
    if (value === undefined)
        return "placeholder";
    if (value === "placeholder" || value === "empty" || value === "hidden")
        return value;
    issues.push({ field, expected: "string", actual: actualType(value) });
    return "placeholder";
}
function readNumber(source, field, fallback, issues) {
    const value = source[field];
    if (value === undefined)
        return fallback;
    if (typeof value === "number" && Number.isFinite(value))
        return value;
    issues.push({ field, expected: "number", actual: actualType(value) });
    return fallback;
}
/** 应用脚本设置的默认值，拒绝非法字段并去掉未知键。 */
export function validateEraSettings(raw) {
    const normalized = raw ?? {};
    if (!isRecord(normalized)) {
        return {
            valid: false,
            message: "ERA 设置必须是对象。",
            issues: [{ field: "", expected: "object", actual: actualType(normalized) }],
        };
    }
    const issues = [];
    const settings = {
        在ai消息尾部生成特殊符号: readBoolean(normalized, "在ai消息尾部生成特殊符号", true, issues),
        特殊符号值: readString(normalized, "特殊符号值", "<StatusPlaceHolderImpl/>", issues),
        开启悬浮球: readBoolean(normalized, "开启悬浮球", true, issues),
        开启黑夜模式: readBoolean(normalized, "开启黑夜模式", false, issues),
        历史状态栏显示范围: readNumber(normalized, "历史状态栏显示范围", 3, issues),
        历史状态栏超出范围行为: readOverflowBehavior(normalized, issues),
        繁体转简体: readBoolean(normalized, "繁体转简体", false, issues),
        调试模式: readBoolean(normalized, "调试模式", false, issues),
    };
    if (typeof normalized["历史状态栏显示范围"] === "number" &&
        (!Number.isSafeInteger(normalized["历史状态栏显示范围"]) ||
            normalized["历史状态栏显示范围"] < 0)) {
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
