/** 在调试脚本的控制台输出中保留脚本、模块和函数名称。 */
export class DiagnosticLogger {
  constructor(private readonly moduleName: string) {}

  private formatMessage(funcName: string, message: unknown): string {
    return `《ERA-${this.moduleName}》「${this.moduleName}」【${funcName}】${String(message)}`;
  }

  log(funcName: string, message: unknown, ...details: unknown[]) {
    console.log(`%c${this.formatMessage(funcName, message)}`, 'color: #3498db;', ...details);
  }

  warn(funcName: string, message: unknown, ...details: unknown[]) {
    console.warn(`%c${this.formatMessage(funcName, message)}`, 'color: #f39c12;', ...details);
  }

  error(funcName: string, message: unknown, ...details: unknown[]) {
    console.error(`%c${this.formatMessage(funcName, message)}`, 'color: #e74c3c; font-weight: bold;', ...details);
  }
}
