import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { buildSandboxEntries } from "../build-sandbox-entries.mjs";

const caseFiles = ["valid.json", "random.json", "compaction.json", "invalid.json"];

async function loadCases() {
  const loaded = await Promise.all(
    caseFiles.map(async (name) => {
      const text = await readFile(new URL(`cases/${name}`, import.meta.url), "utf8");
      return JSON.parse(text);
    })
  );
  return loaded.flat();
}

function comparable(value) {
  return JSON.parse(JSON.stringify(value));
}

function assertApprox(actual, expected, tolerance, label) {
  if (typeof expected === "number") {
    assert.equal(typeof actual, "number", `${label} should be numeric`);
    assert.ok(
      Math.abs(actual - expected) <= tolerance,
      `${label}: expected ${expected}, received ${actual}, tolerance ${tolerance}`
    );
    return;
  }
  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual), `${label} should be an array`);
    assert.equal(actual.length, expected.length, `${label} length`);
    for (const [index, item] of expected.entries())
      assertApprox(actual[index], item, tolerance, `${label}[${index}]`);
    return;
  }
  if (expected !== null && typeof expected === "object") {
    assert.ok(actual !== null && typeof actual === "object", `${label} should be an object`);
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort(), `${label} keys`);
    for (const [key, value] of Object.entries(expected))
      assertApprox(actual[key], value, tolerance, `${label}.${key}`);
    return;
  }
  assert.equal(actual, expected, label);
}

function setPath(rootValue, dottedPath, value) {
  const result = structuredClone(rootValue);
  const pathParts = dottedPath.split(".");
  let cursor = result;
  for (const segment of pathParts.slice(0, -1)) {
    if (cursor[segment] === null || typeof cursor[segment] !== "object") cursor[segment] = {};
    cursor = cursor[segment];
  }
  cursor[pathParts.at(-1)] = value;
  return result;
}

function replayCompaction(engine, request, response) {
  const normalized = engine.normaliseRequest(request);
  const parsedFunctions = engine.parseFunctionDefinitions(normalized);
  const dependencies = engine.extractFunctionDependencies(parsedFunctions);
  const diagnostics = [
    ...engine.validateFunctionPurity(parsedFunctions),
    ...engine.rejectRecursiveFunctions(dependencies)
  ];
  const compiled = engine.compileCallableFunctions(parsedFunctions, diagnostics);
  assert.equal(compiled.valid, true, "valid compaction fixture must compile");
  const sequence = {
    startState: structuredClone(normalized.initialState),
    currentState: structuredClone(normalized.initialState),
    compiled,
    snapshotCompiled: compiled,
    operations: [],
    cursor: 0,
    randomContext: normalized.randomContext,
    randomDrawsConsumed: 0,
    diagnostics: []
  };
  let replayed = structuredClone(normalized.initialState);
  for (const operation of response.compactedOperations) {
    const parsed = engine.parseExpression(operation.value.$expr, true);
    assert.ok(parsed.ast, `compressed ${operation.path} must parse with internal @path support`);
    assert.deepEqual(parsed.diagnostics, [], `compressed ${operation.path} diagnostics`);
    let frame = engine.createAstFrameState(sequence, parsed.ast);
    while (!frame.done) frame = engine.advanceAstFrame(frame);
    assert.equal(frame.result === null, false, `compressed ${operation.path} must evaluate`);
    assert.deepEqual(frame.diagnostics, [], `compressed ${operation.path} evaluation diagnostics`);
    replayed = setPath(replayed, operation.path, frame.result);
  }
  return replayed;
}

function assertExpected(testCase, result, engine) {
  const { expect } = testCase;
  const tolerance = expect.tolerance ?? 0;
  assert.equal(result.status, expect.status, `${testCase.id}: status`);
  assertApprox(result.finalState, expect.finalState, tolerance, `${testCase.id}: finalState`);
  assert.deepEqual(
    result.diagnostics.map((item) => item.code),
    expect.diagnostics,
    `${testCase.id}: diagnostics`
  );
  if ("compressed" in expect)
    assert.deepEqual(result.compressed, expect.compressed, `${testCase.id}: compressed`);
  for (const key of ["randomDrawsConsumed", "nextDrawOffset", "containsAutomaticRandom"])
    if (key in expect) assert.equal(result[key], expect[key], `${testCase.id}: ${key}`);
  if (expect.replayCompression) {
    const replayed = replayCompaction(engine, testCase.request, result);
    assertApprox(replayed, expect.finalState, tolerance, `${testCase.id}: compressed replay`);
  }
}

const cases = await loadCases();
const { engine, node: nodeWorkflow, browser: browserWorkflow } = await buildSandboxEntries(
  new URL("../../javascript_project/expression/", import.meta.url),
);
for (const testCase of cases) {
  const direct = engine.executeExpressionLayer(testCase.request);
  const node = nodeWorkflow.runWorkflow({ expression_request: testCase.request }).expressionResponse;
  const browser = browserWorkflow.runWorkflow({ expression_request: testCase.request }).expressionResponse;
  assert.deepEqual(comparable(node), comparable(direct), `${testCase.id}: Node AOT parity`);
  assert.deepEqual(comparable(browser), comparable(direct), `${testCase.id}: Browser AOT parity`);
  assertExpected(testCase, direct, engine);
  console.log(`PASS ${testCase.id}`);
}
console.log(JSON.stringify({ status: "PASS", cases: cases.length }));
