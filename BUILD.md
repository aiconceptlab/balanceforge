# BalanceForge experiment and verification

## Components

- Python 3.12.10, NumPy 2.5.5. Vectorised duels in `experiment.py`.
- Node 24.10.0, Vite 8.4.2, React 19.3.1, Three.js 0.187.0 and Recharts 3.11.3. Dependencies are locked in package-lock.json.
- `sim.js` mirrors the Python rules. A Web Worker runs interactive batches. `Arena.jsx` builds the stadium and five car variants procedurally. The rendered energy pulses and HP are driven by simulation events.
- All inputs and results are local. Optional `DEMO_URL` directs Playwright to a running instance. No secrets or environment file are necessary.

## Protocol

Sort pairs in fleet order (0,1), (0,2), …, (3,4). Training uses 2,000 independent seed IDs per pair per round from 100000 onward. A round gets 20,000 consecutive IDs, disjoint from other rounds. A maximum of 20 rounds can consume IDs through 499999. Stop on the first round with all overall rates within 47–53% and every pairing within 40–60%, or report the cap. The published run stopped at R4 (five evaluations).

Only power can change. For each car, multiply current power by exp(0.46 × (0.5 − overall win fraction)), bound to 35–250% of base and round to three decimals. The factor reduces the adjustment near the target. The original heavy kept 165 HP and its six-tick interval while Flux kept 92 HP and its two-tick interval.

Freeze both lineups and test on IDs 9000000–9099999. Each of the ten pairs receives 10,000 consecutive seeds in both versions. Overall rate sums the car's four win counts and divides by 40,000. The CSV gives marginal 95% Wilson intervals per patched pair, without correction for multiple comparisons. Before and after share the same random streams. Do not treat them as independent observations when analysing the change. Browser experiments draw a new starting block and reserve a disjoint test block at offset 500000 for that run. Repeated tests can vary. The published challenge score is a reference on one sample.

## Duel semantics

Each fighter starts on a random tick within its pulse period. Both pulses due in a tick resolve before checking health. Chance to connect is 0.97 − 0.0032 × opponent speed. When a uniform draw u is below that chance p, damage is power × (1 − opponent armour / 100) × (0.7 + 0.6 × u / p). Both implementations mix the seed and per-side event index with the same 32-bit operations. They resolve a simultaneous KO or a 240-tick timeout by greater remaining raw HP, then a seeded coin flip. Replay HP is clamped at zero, so both bars can read zero in a double KO.

The JS replay export lists the pair in left/right order, seed, winner and frames. Frame HP is post-tick. Damage is indexed by sender. A null means no pulse that tick and zero means a miss. The arena score is for predictions, never used to adjust vehicle strength.

## Checks

```sh
npm ci
python -m pip install -r requirements.txt
python experiment.py
npm test
npm run build
npx playwright install chromium --only-shell
npm run ui
```

Node tests compare the full training history, configuration and aggregate test matrices with Python, check seed separation, replay determinism, identity preservation and recovery from an altered starting fleet. Playwright starts a preview server on port 4194 and exercises the prediction reversal, selections, challenge link, patch controls, worker, report tabs and downloads at 1440 and 390 CSS pixels. Browser viewport checks do not establish physical-device compatibility. The tests use Chromium's software WebGL support where needed.

If adapting the simulator, keep five cars, unique names, positive health and power, speed 0–100, armour 0–99 and integer pulse periods dividing 240. Regenerate the data and update example-specific expectations when changing the roster. Treat repository JSON as trusted source code. Public URL inputs only select bounded settings.

## Release

The GitHub Pages branch contains a static Vite build with relative assets. The source branch includes the unnumbered media pack and portfolio copy. The published screenshot and chart come from this app. The cover is illustrative concept art.
