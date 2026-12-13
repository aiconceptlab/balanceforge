export function random01(seed, stream) {
  let x = seed ^ Math.imul(stream, 0x9e3779b9);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

// Resolve both attacks before checking for a KO. Record only for a replay.
export function duel(a, b, seed, frames) {
  let h1 = a.hp,
    h2 = b.hp;
  const phase1 = Math.floor(random01(seed, 1) * a.period),
    phase2 = Math.floor(random01(seed, 2) * b.period);
  const p1 = 0.97 - 0.0032 * b.speed,
    p2 = 0.97 - 0.0032 * a.speed;
  const s1 = a.power * (1 - b.armour / 100),
    s2 = b.power * (1 - a.armour / 100);
  for (let tick = 0; tick < 240; tick++) {
    let d1 = null,
      d2 = null;
    if ((tick - phase1) % a.period === 0) {
      const u = random01(seed, 3 + (2 * (tick - phase1)) / a.period);
      d1 = u < p1 ? s1 * (0.7 + (0.6 * u) / p1) : 0;
      h2 -= d1;
    }
    if ((tick - phase2) % b.period === 0) {
      const u = random01(seed, 4 + (2 * (tick - phase2)) / b.period);
      d2 = u < p2 ? s2 * (0.7 + (0.6 * u) / p2) : 0;
      h1 -= d2;
    }
    if (frames)
      frames.push({ hp: [Math.max(0, h1), Math.max(0, h2)], damage: [d1, d2] });
    if (h1 <= 0 || h2 <= 0) break;
  }
  return h1 > h2 || (h1 === h2 && random01(seed, 999) < 0.5) ? 0 : 1;
}
export function tournament(fleet, start, n) {
  const wins = fleet.map(() => fleet.map(() => 0));
  let worst = 0,
    seed = start;
  for (let i = 0; i < 5; i++)
    for (let j = i + 1; j < 5; j++) {
      let count = 0;
      for (let k = 0; k < n; k++) count += 1 - duel(fleet[i], fleet[j], seed++);
      wins[i][j] = count;
      wins[j][i] = n - count;
      worst = Math.max(worst, Math.abs(count / n - 0.5));
    }
  const rates = wins.map((row) => row.reduce((a, b) => a + b, 0) / (4 * n));
  return {
    start,
    n,
    rates,
    wins,
    worst,
    passed:
      worst <= 0.10000001 &&
      rates.every((r) => Math.abs(0.5 - r) <= 0.03000001),
  };
}
export function solve(fleet, base, start, progress = () => {}) {
  let history = [];
  for (let i = 0; i < 20; i++) {
    const result = tournament(fleet, start + i * 20000, 2000);
    history.push({ ...result, power: fleet.map((c) => c.power) });
    progress(i, result);
    if (result.passed || i === 19) break;
    fleet = fleet.map((c, j) => ({
      ...c,
      power: +Math.max(
        0.35 * base[j].power,
        Math.min(
          2.5 * base[j].power,
          c.power * Math.exp(0.46 * (0.5 - result.rates[j])),
        ),
      ).toFixed(3),
    }));
  }
  return { fleet, history };
}
