/** 逐项接收酒馆操作的结果，将当前状态和实例资源传给下一轮。 */
export function resourceLoopOptions() {
  return {
    max_iterations: null,
    stop_when: { from: "done", equals: true },
    carry: [
      { from: "state", as: "state", update: "next_state" },
      { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
    ],
  };
}

export function resourceLoopInputs(inputs: Readonly<Record<string, { readonly value: unknown }>>, stateType: string) {
  return { state: inputs[stateType].value, host_resources: inputs["era.workflow.host_resources"].value };
}
