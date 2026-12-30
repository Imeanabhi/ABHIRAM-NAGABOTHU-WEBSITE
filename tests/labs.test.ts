import assert from "node:assert/strict";
import { test } from "node:test";
import { evolve, sampleAt, steadyEnergy } from "../lib/quantum.ts";
import { tokenize, windowCount } from "../lib/tokens.ts";

const rates = { gain: 0.3, loss: 0.9 };

test("every starting state reaches the same steady state", () => {
  for (const start of [0, 0.2, 0.5, 1]) {
    assert.ok(Math.abs(sampleAt(start, rates, 60).energy - 0.25) < 1e-9);
    assert.ok(Math.abs(sampleAt(start, rates, 60).entropy - 0.811278) < 1e-5);
  }
  assert.equal(steadyEnergy(rates), 0.25);
});

test("pure states start with zero entropy", () => {
  for (const start of [0, 0.37, 1]) assert.ok(sampleAt(start, rates, 0).entropy < 1e-9);
});

test("the closed form satisfies the rate equation", () => {
  const h = 1e-5;
  const { energy } = sampleAt(0.8, rates, 1);
  const slope = (sampleAt(0.8, rates, 1 + h).energy - sampleAt(0.8, rates, 1 - h).energy) / (2 * h);
  assert.ok(Math.abs(slope - (rates.gain * (1 - energy) - rates.loss * energy)) < 1e-6);
  assert.equal(evolve(0.8, rates, 6).at(-1)?.t, 6);
});

test("tokenizer keeps punctuation and reuses ids", () => {
  const tokens = tokenize("the cat, the hat. don't");
  assert.deepEqual(tokens.map((t) => t.text), ["the", "cat", ",", "the", "hat", ".", "don't"]);
  assert.equal(tokens[0].id, tokens[3].id);
  assert.deepEqual(tokenize("  "), []);
  assert.equal(windowCount(7, 4), 3);
  assert.equal(windowCount(2, 4), 0);
});
