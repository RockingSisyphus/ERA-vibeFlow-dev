/** 取出节点输入承载的业务值，兼容直接提供值的既有入口。 */
export type NodeInputs = Readonly<Record<string, unknown>>;

export function nodeInput<T>(inputs: NodeInputs, key: string): T {
  const item = inputs[key];
  return item !== null && typeof item === "object" && "value" in item
    ? ((item as { value: unknown }).value as T)
    : (item as T);
}
