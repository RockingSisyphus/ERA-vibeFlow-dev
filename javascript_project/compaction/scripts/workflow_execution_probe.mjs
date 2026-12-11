import assert from "node:assert/strict";
import { runCompaction } from "./run-compaction-workflow.mjs";
import * as node from "../generated/release/node.js";
import * as browser from "../generated/release/browser.js";

const input = {
  compaction_request: {
    content:
      '<VariableEdit>{"a":{"$expr":"a+1"}}</VariableEdit><VariableEdit>{"b":{"$expr":"a*2"}}</VariableEdit>',
    initialStatData: { a: 2, b: 0 },
  },
};

const nodeResponse = runCompaction(node, input.compaction_request);
const browserResponse = runCompaction(browser, input.compaction_request);
assert.deepEqual(browserResponse, nodeResponse);
assert.deepEqual(nodeResponse.finalStatData, { a: 3, b: 6 });
assert.match(nodeResponse.content, /@a \+ 1/u);
console.log(JSON.stringify({ status: "PASS", result: nodeResponse, targets: ["node", "browser"] }));
