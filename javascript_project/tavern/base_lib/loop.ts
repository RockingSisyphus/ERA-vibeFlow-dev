/** 保留一次酒馆操作交回的状态，供同一职责继续执行。 */
export function frameLoopOptions() {
  return {
    max_iterations: null,
    stop_when: { from: "done", equals: true },
    carry: [{ from: "frame", as: "frame", update: "frame" }],
  };
}

/** 事件与回信每轮接回新状态，资源仍由原酒馆实例持有。 */
export function ownedFrameLoopOptions() {
  return {
    max_iterations: null,
    stop_when: { from: "done", equals: true },
    carry: [
      { from: "frame", as: "frame", update: "next_frame" },
      { from: "host_resources", as: "host_resources", update: "retained_host_resources" },
    ],
  };
}
