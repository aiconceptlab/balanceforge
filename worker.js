import { tournament, solve } from "./sim.js";
self.onmessage = ({ data: { fleet, base, start, auto } }) => {
  const training = auto
    ? solve(fleet, base, start, (step, r) => self.postMessage({ step, r }))
    : { fleet, history: [] };
  const after = tournament(training.fleet, start + 500000, 10000);
  const before = auto ? tournament(fleet, start + 500000, 10000) : after;
  self.postMessage({ ...training, original: fleet, before, after });
};
