import test from "node:test";
import assert from "node:assert/strict";
import { duel, tournament, solve } from "./sim.js";
import report from "./report.json" with { type: "json" };
import base from "./fleet.json" with { type: "json" };
test("all 200,000 validation outcomes aggregate to the NumPy counts", () => {
  assert.deepEqual(base, report.original);
  for (const [fleet, r] of [
    [base, report.before],
    [report.fleet, report.after],
  ]) {
    assert.deepEqual(tournament(fleet, r.start, r.n), r);
  }
});
test("repeat the training history and preserve identity", () => {
  const { fleet, history } = solve(base, base, 100000);
  assert.deepEqual(history, report.history);
  assert.deepEqual(fleet, report.fleet);
  assert.deepEqual(
    fleet.map((v, i) => ({ ...v, power: base[i].power })),
    base,
  );
  assert.ok(report.after.passed && !report.before.passed);
  assert.ok(history.at(-1).start + 20000 <= report.after.start);
});
test("replays are reproducible, non-negative and terminate", () => {
  const frames = [],
    copy = [];
  const winner = duel(base[0], base[1], 402, frames);
  assert.equal(duel(base[0], base[1], 402, copy), winner);
  assert.deepEqual(copy, frames);
  assert.equal(frames.at(-1).hp[1 - winner], 0);
  assert.ok(frames.every((f) => f.hp.every((h) => h >= 0)));
});
test("recover from a custom imbalance on other seeds", () => {
  const broken = base.map((v, i) => ({
    ...v,
    power: v.power * (i === 0 ? 1.5 : 0.65),
  }));
  const { fleet } = solve(broken, base, 27000000);
  assert.ok(tournament(fleet, 27500000, 10000).passed);
});
