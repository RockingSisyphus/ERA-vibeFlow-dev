// Generated from base_lib/era_settings; do not edit.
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
export type EraSettingsValidation = {
    readonly valid: true;
    readonly settings: EraSettingsV1;
    readonly removedUnknownKeys: readonly string[];
} | {
    readonly valid: false;
    readonly message: string;
    readonly issues: readonly EraSettingsIssueV1[];
};
/** 应用脚本设置的默认值，拒绝非法字段并去掉未知键。 */
export declare function validateEraSettings(raw: unknown): EraSettingsValidation;
