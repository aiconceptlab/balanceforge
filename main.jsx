import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LineChart,
  Line,
  ReferenceLine,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  Swords,
  ChartNoAxesCombined,
  Shuffle,
  Download,
  ChevronDown,
  FlaskConical,
  RotateCcw,
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  Dices,
  Link2,
  Play,
  FastForward,
  Activity,
} from "lucide-react";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
const Arena = React.lazy(() => import("./Arena"));
import report from "./report.json";
import { duel } from "./sim";
const initial = report.original,
  patched = report.fleet;
const pct = (x) => (Math.round(x * 1000 + 1e-8) / 10).toFixed(1) + "%";
const paint = (c) => ({ "--car": c.color });
const modes = ["Original", "Balanced", "Custom"];
const url = new URLSearchParams(location.search);
function number(name, min, max, base) {
  const n = Number(url.get(name));
  return url.has(name) && Number.isInteger(n) && n >= min && n <= max
    ? n
    : base;
}
const a = number("a", 0, 4, 0),
  b = number("b", 0, 4, 1);
const custom = patched.map((v, i) => ({
  ...v,
  power:
    number(
      "p" + i,
      Math.round(initial[i].power * 350),
      initial[i].power * 2500,
      Math.round(v.power * 1000),
    ) / 1000,
}));
function download(file, data) {
  const el = document.createElement("a");
  el.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  el.download = file + ".json";
  el.click();
  setTimeout(() => URL.revokeObjectURL(el.href), 1000);
}
function testStart() {
  return (
    20000000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 3000) * 1000000
  );
}
function Matrix({ r, choose }) {
  return (
    <div className="matrix">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <React.Fragment key={i}>
          <strong style={i ? paint(initial[i - 1]) : {}}>
            {i ? initial[i - 1].name : "vs"}
          </strong>
          {initial.map((v, j) => {
            if (!i)
              return (
                <strong style={paint(v)} key={j}>
                  {v.name}
                </strong>
              );
            if (i - 1 === j) return <span key={j}>—</span>;
            const x = r.wins[i - 1][j] / r.n;
            return (
              <button
                key={j}
                onClick={() => choose(i - 1, j)}
                title={
                  initial[i - 1].name +
                  " vs " +
                  v.name +
                  " • " +
                  r.wins[i - 1][j] +
                  " wins"
                }
                style={{
                  background:
                    "rgba(" +
                    (x >= 0.5 ? "57,237,192" : "255,108,66") +
                    "," +
                    (0.075 + Math.abs(x - 0.5) * 1.3) +
                    ")",
                }}
              >
                {pct(x)}
              </button>
            );
          })}
        </React.Fragment>
      ))}
    </div>
  );
}
function Evidence({ data, choose, reset, before, setBefore }) {
  const r = before ? data.before : data.after;
  const history = data.history.map((h, k) =>
    Object.fromEntries([
      ["round", k],
      ...initial.map((v, i) => [v.name, +(100 * h.rates[i]).toFixed(2)]),
    ]),
  );
  const n =
    history.length * 20000 + (data.before === data.after ? 100000 : 200000);
  return (
    <section className="evidence" id="results">
      <div className="row heading">
        <div>
          <div className="tag">
            <Activity />{" "}
            {data === report
              ? "Published experiment"
              : history.length
                ? "Your optimisation"
                : "Your test"}{" "}
            / {n.toLocaleString("en-US")} battles
          </div>
          <h2>{r.passed ? "All targets met." : "Outside targets."}</h2>
        </div>
        <div className="row">
          {data !== report && (
            <button className="small" onClick={reset}>
              Published run
            </button>
          )}
          <button
            className="small"
            onClick={() => download("balanceforge-evidence", data)}
          >
            <Download /> Full report
          </button>
        </div>
      </div>
      <div className="results">
        <article>
          <div className="row">
            <h3>Matchup win rates</h3>
            {data.before !== data.after && (
              <div className="tabs">
                {["Before", "After"].map((s, i) => (
                  <button
                    key={s}
                    className={+before !== i ? "on" : ""}
                    onClick={() => setBefore(!i)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p>
            Each row faces every column {r.n.toLocaleString("en-US")} times.
            Select a cell to race that pair.
          </p>
          <Matrix r={r} choose={(i, j) => choose(i, j, before)} />
          <div className="note">
            Target 40–60% per pairing • widest gap from 50% is{" "}
            {(r.worst * 100).toFixed(2)} pts
          </div>
        </article>
        <article>
          <h3>
            {history.length ? "Win rates during tuning" : "Overall win rates"}
          </h3>
          {history.length ? (
            <>
              <p>
                Each round uses 20,000 new battles. Only pulse power changes
                between rounds.
              </p>
              <div style={{ height: 210 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={history}
                    margin={{ left: -19, right: 18, top: 8 }}
                  >
                    <CartesianGrid vertical={false} stroke="#273344" />
                    <XAxis
                      dataKey="round"
                      stroke="#90a0b6"
                      fontSize={12}
                      tickFormatter={(x) => "R" + x}
                    />
                    <YAxis
                      unit="%"
                      domain={[0, 100]}
                      stroke="#90a0b6"
                      fontSize={12}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#101924",
                        border: "1px solid #48515e",
                      }}
                      labelFormatter={(x) => "Round " + x}
                      formatter={(v) => v + "%"}
                    />
                    <ReferenceLine y={50} stroke="#fff" strokeDasharray="4 4" />
                    {initial.map((v) => (
                      <Line
                        key={v.name}
                        dataKey={v.name}
                        stroke={v.color}
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                        isAnimationActive={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <p>One test on new seeds. Run Auto-balance to tune the fleet.</p>
          )}
          <div className="legend">
            {initial.map((v, i) => (
              <span key={i} style={paint(v)}>
                {v.name} <b>{pct(r.rates[i])}</b>
              </span>
            ))}
          </div>
          <div className="note">
            {before ? "Before" : "Final test"} • target 47–53% per car across
            all opponents
          </div>
        </article>
      </div>
      <article className="challenge">
        <h3>
          <Swords /> Beat the patch
        </h3>
        <p>
          Get the widest gap from 50% below 1.54 percentage points. Your current
          gap is <b>{(100 * r.worst).toFixed(2)} points</b>.{" "}
          {Math.round(r.worst * 10000) < 154
            ? "You beat the published run on this sample! Test again to see if it holds."
            : "Try a small power change, then run Test 100k. Results vary with the seeds."}
        </p>
        <a href="#arena">Tune a car ↑</a>
      </article>
      {data.history.length > 0 && (
        <details>
          <summary>Experiment log • {data.history.length} rounds</summary>
          <p>
            Each row shows the leader and the underdog against the rest of the
            fleet. Powers are the inputs for that round.
          </p>
          <div className="table">
            <table>
              <thead>
                <tr>
                  {[
                    "Round",
                    "Leader",
                    "Underdog",
                    "Worst gap",
                    ...initial.map((v) => v.name),
                  ].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.history.map((h, k) => {
                  const rank = h.rates
                    .map((rate, i) => ({ name: initial[i].name, rate }))
                    .sort((a, b) => b.rate - a.rate);
                  return (
                    <tr key={k}>
                      <td>R{k}</td>
                      <td>
                        {rank[0].name} {pct(rank[0].rate)}
                      </td>
                      <td>
                        {rank[4].name} {pct(rank[4].rate)}
                      </td>
                      <td>{(h.worst * 100).toFixed(2)} pts</td>
                      {h.power.map((power, i) => (
                        <td key={i}>{power}</td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </details>
      )}
      <details>
        <summary>How the experiment works</summary>
        <p>
          Codex wrote and ran a deterministic optimiser. It checks all ten
          pairings, lowers the power of winners and boosts underdogs, then
          repeats until both targets pass or 20 rounds finish. Health, speed,
          armour and pulse timing stay fixed. A browser worker can repeat this
          process on your own patch.
        </p>
        <p>
          Final evidence uses seeds {data.after.start}–
          {data.after.start + 99999}.{" "}
          {history.length
            ? "Both versions face the same 100,000 seeds, excluded from tuning."
            : ""}{" "}
          At a 50% win rate the approximate 95% margin is ±1 percentage point
          per pairing. These are arcade bots. Driving paths are illustrative and
          human player skill is outside the model.
        </p>
      </details>
    </section>
  );
}
function App() {
  const [pairIds, pairSet] = useState([a, b === a ? (b + 1) % 5 : b]),
    [version, versionSet] = useState(number("v", 0, 2, 0)),
    [seed, seedSet] = useState(number("seed", 1, 4294967295, 9000006)),
    [draft, draftSet] = useState(custom);
  const [run, setRun] = useState({ mode: "ready", frames: [], time: 0 }),
    [score, setScore] = useState([0, 0]),
    [seen, setSeen] = useState(new Set()),
    [message, setMessage] = useState(""),
    [job, setJob] = useState(""),
    [info, setInfo] = useState(report),
    [result, setResult] = useState(null),
    [lastTest, setLastTest] = useState(null);
  const fleet = [initial, patched, draft][version],
    pair = pairIds.map((i) => fleet[i]),
    live = run.mode === "live",
    done = run.mode === "done",
    locked = live || !!job;
  const tested =
    version === 0 ? report.before : version === 1 ? report.after : result;
  const frame = run.frames[Math.floor(run.time) - 1],
    handle = useRef(),
    worker = useRef();
  const key = pairIds + "-" + seed + "-" + fleet.map((x) => x.power);
  useEffect(
    () => () => {
      cancelAnimationFrame(handle.current);
      worker.current?.terminate();
    },
    [],
  );
  function reset() {
    cancelAnimationFrame(handle.current);
    setRun({ mode: "ready", frames: [], time: 0 });
    setMessage("");
  }
  const [before, setBefore] = useState(false);
  function switchTo(i) {
    setBefore(
      i === 0 ||
        (i === 2 &&
          lastTest?.before === result &&
          lastTest?.before !== lastTest?.after),
    );
    reset();
    versionSet(i);
    setInfo(i === 2 && lastTest ? lastTest : report);
  }
  function pick(i, j) {
    reset();
    pairSet(
      j === pairIds[1 - i]
        ? [pairIds[1], pairIds[0]]
        : pairIds.map((v, k) => (i === k ? j : v)),
    );
  }
  function roll(shuffle = false) {
    reset();
    seedSet(1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 4294967295));
    if (shuffle) {
      let first = Math.floor(Math.random() * 5);
      pairSet([first, (first + 1 + Math.floor(Math.random() * 4)) % 5]);
    }
  }
  function finish(battle) {
    cancelAnimationFrame(handle.current);
    setRun({ ...battle, mode: "done", time: battle.frames.length });
    if (!seen.has(key)) {
      setSeen((prev) => new Set([...prev, key]));
      setScore(([w, n]) => [w + Number(battle.winner === battle.pick), n + 1]);
    }
  }
  function play(choice) {
    const frames = [],
      win = duel(pair[0], pair[1], seed, frames),
      battle = { mode: "live", pick: choice, winner: win, frames, time: 0 };
    setRun(battle);
    const start = performance.now(),
      duration = Math.max(3200, Math.min(6900, frames.length * 144));
    function step(now) {
      const time = Math.max(0, ((now - start) / duration) * frames.length);
      if (time >= frames.length) {
        finish(battle);
        return;
      }
      setRun({ ...battle, time });
      handle.current = requestAnimationFrame(step);
    }
    handle.current = requestAnimationFrame(step);
  }
  function update(i, power) {
    reset();
    draftSet(fleet.map((v, k) => (i === k ? { ...v, power } : v)));
    versionSet(2);
    setResult(null);
  }
  function test(auto) {
    reset();
    setJob("Simulating…");
    const w = new Worker(new URL("./worker.js", import.meta.url), {
      type: "module",
    });
    worker.current = w;
    w.onmessage = ({ data }) => {
      if ("step" in data) {
        setJob("Round " + (data.step + 1) + " · testing…");
        return;
      }
      setInfo(data);
      setBefore(false);
      setLastTest(data);
      draftSet(data.fleet);
      setResult(data.after);
      versionSet(2);
      setJob("");
      w.terminate();
    };
    w.onerror = () => {
      setJob("");
      setMessage("Test failed. Please reload and try again.");
      w.terminate();
    };
    w.postMessage({ auto, base: initial, fleet, start: testStart() });
  }
  async function share() {
    const q = new URLSearchParams({
      a: pairIds[0],
      b: pairIds[1],
      seed,
      v: version,
    });
    if (version === 2)
      fleet.forEach((v, i) => q.set("p" + i, Math.round(1000 * v.power)));
    const link = location.origin + location.pathname + "?" + q;
    try {
      await navigator.clipboard.writeText(link);
      setMessage("Challenge link copied");
    } catch {
      window.prompt("Copy your challenge link", link);
    }
  }
  function choose(i, j, before) {
    if (locked) return;
    reset();
    pairSet([i, j]);
    if (info === report) versionSet(before ? 0 : 1);
    else {
      versionSet(2);
      draftSet(before ? info.original : info.fleet);
      setResult(before ? info.before : info.after);
      setLastTest(info);
    }
    document.querySelector("#arena").scrollIntoView();
  }
  return (
    <>
      <header>
        <nav>
          <a href="#arena" className="brand">
            <i />
            Balance<span>Forge</span>
          </a>
          <div className="links">
            <a href="#arena">
              <Swords /> Arena
            </a>
            <a href="#results">
              <ChartNoAxesCombined /> Experiment
            </a>
          </div>
          <a
            className="source"
            href="https://github.com/aiconceptlab/balanceforge"
            target="_blank"
            rel="noreferrer"
          >
            Source <ArrowUpRight />
          </a>
        </nav>
      </header>
      <main id="arena">
        <div className="row heading">
          <div>
            <div className="tag">
              <span className="dot" /> AI Concept Lab &nbsp;/&nbsp; Combat
              simulator
            </div>
            <h1>
              Pick the winner<span>.</span>
            </h1>
          </div>
          <div className="tabs switch">
            {modes.map((v, i) => (
              <button
                key={v}
                disabled={locked}
                onClick={() => switchTo(i)}
                className={version === i ? "on" : ""}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="layout">
          <div className="left">
            <section className="stage">
              <React.Suspense
                fallback={
                  <div className="canvas">
                    <p>Loading arena…</p>
                  </div>
                }
              >
                <Arena pair={pair} state={run} />
              </React.Suspense>
              <div className="hud">
                {pair.map((v, i) => (
                  <div className="driver" key={i} style={paint(v)}>
                    <div>
                      <label>
                        {v.name}
                        <ChevronDown />
                        <select
                          aria-label={"Car " + (i + 1)}
                          value={pairIds[i]}
                          disabled={locked}
                          onChange={(e) => pick(i, +e.target.value)}
                        >
                          {fleet.map((c, k) => (
                            <option value={k} key={k}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <span>{Math.ceil(frame?.hp[i] ?? v.hp)} HP</span>
                    </div>
                    <div className="bar">
                      <i
                        style={{
                          width: ((frame?.hp[i] ?? v.hp) / v.hp) * 100 + "%",
                        }}
                      />
                    </div>
                    <small>
                      {v.role} / {v.ability}
                    </small>
                  </div>
                ))}
                <em>VS</em>
              </div>
              <div className="camera">
                <span>SEED {seed}</span>
                <span>{live ? "DUEL IN PROGRESS" : "DRAG TO ORBIT"}</span>
              </div>
              {done && (
                <div className="victory" style={paint(pair[run.winner])}>
                  <small>
                    {run.pick === run.winner ? "Correct pick" : "Missed pick"}
                  </small>
                  <b>{pair[run.winner].name} wins</b>
                </div>
              )}
            </section>
            <div className="actions" key={run.mode}>
              {done ? (
                <>
                  <button
                    disabled={locked}
                    onClick={() => {
                      switchTo(version === 0 ? 1 : 0);
                    }}
                  >
                    <RotateCcw />{" "}
                    {version === 0
                      ? "Same seed · Balanced"
                      : "Same seed · Original"}
                  </button>
                  <button
                    className="accent"
                    disabled={locked}
                    onClick={() => roll()}
                  >
                    <Dices /> Next duel
                  </button>
                </>
              ) : live ? (
                <>
                  <div className="live">Backing {pair[run.pick].name}</div>
                  <button onClick={() => finish(run)}>
                    <FastForward /> Skip replay
                  </button>
                </>
              ) : (
                pair.map((v, i) => (
                  <button
                    disabled={locked}
                    key={v.name}
                    style={paint(v)}
                    className="predict"
                    onClick={() => play(i)}
                  >
                    <Play fill="currentColor" />
                    {seen.has(key) ? "Replay" : "Back"} {v.name}
                  </button>
                ))
              )}
            </div>
            <div className="tools row">
              <span>
                Score{" "}
                <b>
                  {score[0]} / {score[1]}
                </b>
              </span>
              <button disabled={locked} onClick={() => roll(true)}>
                <Shuffle /> Shuffle
              </button>
              <button disabled={locked} onClick={share}>
                <Link2 /> Share duel
              </button>
            </div>
            <div className="hint" role="status">
              {done && (
                <button
                  className="export"
                  onClick={() =>
                    download("balanceforge-duel-" + seed, {
                      seed,
                      pair,
                      winner: pair[run.winner].name,
                      frames: run.frames,
                    })
                  }
                >
                  Save replay JSON
                </button>
              )}
              {message ||
                (done
                  ? "Switch versions to replay the same luck with different stats."
                  : live
                    ? "Each pulse uses the same combat rules as the full tournament."
                    : "Choose a car to start the duel. Each unique challenge scores once.")}
            </div>
          </div>
          <aside>
            <div className="row">
              <h3>
                <SlidersHorizontal /> Patch bench
              </h3>
              <button
                title="Download fleet JSON"
                aria-label="Download fleet JSON"
                className="icon"
                onClick={() =>
                  download(
                    "balanceforge-" + modes[version].toLowerCase(),
                    fleet,
                  )
                }
              >
                <Download />
              </button>
            </div>
            <p>
              Can you get all five cars to 47–53% wins? Tune pulse power. Keep
              each pairing within 40–60%.
            </p>
            <div className="row labels">
              <span>Car / power</span>
              <span>Overall wins</span>
            </div>
            {fleet.map((v, i) => (
              <div className="slider" key={i} style={paint(v)}>
                <div className="row">
                  <label htmlFor={"power" + i}>
                    {v.name} <small>{Number(v.power.toFixed(3))}</small>
                  </label>
                  <b>{tested ? pct(tested.rates[i]) : "—"}</b>
                </div>
                <input
                  id={"power" + i}
                  disabled={locked}
                  type="range"
                  min={initial[i].power * 0.35}
                  max={initial[i].power * 2.5}
                  step=".001"
                  value={v.power}
                  style={{
                    "--value":
                      ((v.power / initial[i].power - 0.35) / 2.15) * 100 + "%",
                  }}
                  onChange={(e) => update(i, +e.target.value)}
                />
              </div>
            ))}
            <div className="benchButtons">
              <button disabled={locked} onClick={() => test(false)}>
                <FlaskConical />
                Test 100k
              </button>
              <button
                disabled={locked}
                className="accent"
                onClick={() => test(true)}
              >
                <Activity />
                Auto-balance
              </button>
            </div>
            <a
              className="status"
              onClick={() => {
                if (!job && tested) {
                  setInfo(version === 2 && lastTest ? lastTest : report);
                  setBefore(
                    version === 0 ||
                      (version === 2 &&
                        lastTest?.before === result &&
                        lastTest?.before !== lastTest?.after),
                  );
                }
              }}
              href={tested && !job ? "#results" : undefined}
            >
              {job ||
                (tested
                  ? (tested.passed ? "Targets met" : "Outside targets") +
                    " · " +
                    (version === 2 ? "Your run" : "View evidence")
                  : "Untested · run 100k duels")}
              <ArrowRight />
            </a>
          </aside>
        </div>
        <details className="garage">
          <summary>Garage • Compare all five vehicles</summary>
          <div className="table">
            <table>
              <thead>
                <tr>
                  {[
                    "Car",
                    "HP",
                    "Speed",
                    "Armour",
                    "Pulse",
                    "Interval",
                    "Power",
                  ].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {fleet.map((v) => (
                  <tr key={v.name} style={paint(v)}>
                    {[
                      v.name,
                      v.hp,
                      v.speed,
                      v.armour + "%",
                      v.ability,
                      v.period + " ticks",
                      v.power,
                    ].map((t, j) => (
                      <td key={j}>{t}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        <Evidence
          key={info.after.start}
          data={info}
          before={before}
          setBefore={setBefore}
          choose={choose}
          reset={() => {
            setInfo(report);
            setBefore(false);
          }}
        />
        <footer>
          AI Concept Lab / BalanceForge <a href="#arena">Back to arena ↑</a>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
