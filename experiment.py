"""Deterministic arcade duels. Run from any directory with Python 3.12+."""
import csv
import itertools
import json
from pathlib import Path
import numpy as np

ROOT = Path(__file__).parent
FLEET = json.loads((ROOT / "fleet.json").read_text())
PAIRS = list(itertools.combinations(range(5), 2))
TRAIN, HOLDOUT = 100000, 9000000
TRAIN_N, TEST_N = 2000, 10000


def random01(seed, stream):
    # Identical unsigned 32-bit mixer in sim.js. Each side has its own stream.
    x = seed ^ np.uint32((stream * 0x9E3779B9) & 0xFFFFFFFF)
    x = (x ^ (x >> 16)) * np.uint32(0x7FEB352D)
    x = (x ^ (x >> 15)) * np.uint32(0x846CA68B)
    return (x ^ (x >> 16)) / 4294967296.0


def duel(a, b, seeds):
    # First lethal tick per side. In a simultaneous KO, compare overshoot.
    def finish(car, opponent, side):
        remaining = np.full(len(seeds), float(opponent["hp"]))
        end = np.full(len(seeds), 240)
        phase = np.floor(random01(seeds, side+1) * car["period"]).astype(int)
        chance = .97 - .0032 * opponent["speed"]
        scale = car["power"] * (1 - opponent["armour"] / 100)
        for k in range(240 // car["period"]):
            active = remaining > 0
            if not active.any():
                break
            u = random01(seeds, 3 + 2*k + side)
            remaining -= active * (u < chance) * scale * (.7 + .6*u/chance)
            end[active & (remaining <= 0)] = (phase + k*car["period"])[active & (remaining <= 0)]
        return end, remaining

    t1, hp_b = finish(a, b, 0)
    t2, hp_a = finish(b, a, 1)
    return (t1 < t2) | ((t1 == t2) & ((hp_a > hp_b) |
            ((hp_a == hp_b) & (random01(seeds, 999) < .5))))


def tournament(fleet, start, n):
    counts = np.zeros((5, 5), dtype=int)
    for k, (i, j) in enumerate(PAIRS):
        seeds = np.arange(n, dtype=np.uint32) + start + k*n
        counts[i, j] = duel(fleet[i], fleet[j], seeds).sum()
        counts[j, i] = n - counts[i, j]
    rates = counts.sum(axis=1) / (4*n)
    worst = max(abs(counts[i, j]/n - .5) for i, j in PAIRS)
    return dict(start=start, n=n, wins=counts.tolist(), rates=rates.tolist(),
                worst=float(worst), passed=bool(max(abs(rates-.5)) <= .03000001 and worst <= .10000001))


def propose(fleet, rates):
    # Gain-limited negative feedback in log power. Never change identity stats.
    return [dict(car, power=round(float(np.clip(car["power"] * np.exp(.46*(.5-rate)),
                base["power"]*.35, base["power"]*2.5)), 3))
            for car, rate, base in zip(fleet, rates, FLEET)]


def train():
    fleet, history = FLEET, []
    for step in range(20):
        trial = tournament(fleet, TRAIN + step*TRAIN_N*10, TRAIN_N)
        history.append(dict(**trial, power=[c["power"] for c in fleet]))
        print(step, np.round(np.array(trial["rates"])*100, 2), history[-1]["power"])
        if trial["passed"]:
            break
        if step < 19:
            fleet = propose(fleet, trial["rates"])
    return fleet, history


def main():
    fleet, history = train()
    before = tournament(FLEET, HOLDOUT, TEST_N)
    after = tournament(fleet, HOLDOUT, TEST_N)
    report = dict(history=history, before=before, after=after, fleet=fleet, original=FLEET)
    print("Holdout:", before, after)
    (ROOT / "report.json").write_text(json.dumps(report, indent=2)+"\n", encoding="utf-8")
    (ROOT / "balanced.json").write_text(json.dumps(fleet, indent=2)+"\n", encoding="utf-8")
    with (ROOT / "matchups.csv").open("w", newline="", encoding="utf-8") as file:
        rows = csv.writer(file)
        rows.writerow(["left", "right", "seed_start", "duels_per_version",
                       "left_wins_before", "left_wins_after", "after_pct", "wilson_low_pct", "wilson_high_pct"])
        z = 1.96
        for k, (i, j) in enumerate(PAIRS):
            wins = after["wins"][i][j]
            p = wins / TEST_N
            denom = 1 + z*z/TEST_N
            centre = (p + z*z/(2*TEST_N)) / denom
            half = z*np.sqrt(p*(1-p)/TEST_N + z*z/(4*TEST_N**2)) / denom
            rows.writerow([fleet[i]["name"], fleet[j]["name"], HOLDOUT + k*TEST_N,
                           TEST_N, before["wins"][i][j], wins, round(p*100, 2),
                           round((centre-half)*100, 2), round((centre+half)*100, 2)])


if __name__ == "__main__":
    main()
