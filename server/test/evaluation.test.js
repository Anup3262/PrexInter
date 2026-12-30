const test = require("node:test");
const assert = require("node:assert/strict");
const { parseEvaluation } = require("../services/parseEvaluation");

const first = { questionIndex: 0, score: 0, feedback: " Missing ", idealAnswer: "Example" };
const second = { ...first, questionIndex: 1, score: 9, feedback: "Good" };
const parse = (...results) => parseEvaluation(JSON.stringify({ results }), 2);

test("matches feedback by index and derives the percentage including zero scores", () => {
  const evaluation = parse(second, first);
  assert.deepEqual(evaluation.results.map(r => r.feedback), ["Missing", "Good"]);
  assert.equal(evaluation.overallScore, 45);
});

test("rejects malformed or partial batches", () => {
  assert.throws(() => parseEvaluation("{", 2), /JSON/);
  assert.throws(() => parse(first), /incomplete/);
  assert.throws(() => parse(first, null), /index/);
});

test("requires a unique index for each question", () => {
  for (const questionIndex of [0, -1, 2, "1", 0.5]) {
    assert.throws(() => parse(first, { ...second, questionIndex }), /index/);
  }
});

test("rejects invalid scores and missing written guidance", () => {
  for (const score of [-1, 11, null, "9", 2.5]) {
    assert.throws(() => parse(first, { ...second, score }), /score/);
  }
  for (const field of ["feedback", "idealAnswer"]) {
    assert.throws(() => parse(first, { ...second, [field]: " " }), /Missing/);
  }
});
