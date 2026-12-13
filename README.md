# BalanceForge

[Play the browser challenge](https://aiconceptlab.github.io/balanceforge/) · [Balanced fleet](balanced.json) · [Results by matchup](matchups.csv) · [Full experiment](report.json)

**Atlas won 9,805 of its first 10,000 test duels against Flux. Could you fix the game while keeping Atlas heavy and Flux fast?**

![BalanceForge's 3D arena with Atlas, Flux and the power controls](release/arena.png)

## Try it in a minute

1. Back either car. Your first prediction for each matchup, seed and fleet counts toward your score.
2. Select **Same seed · Balanced** and predict again. The opening challenge uses seed 9000006, chosen to show a reversal. The experiment below includes every test seed.
3. Pick new cars from the names above the health bars, drag to orbit, or shuffle. **Share duel** copies a link with the pair, seed and settings. After a match, download the tick-by-tick replay.
4. Tune any slider and hit **Test 100k**. Can you get every matchup within 1.54 percentage points of 50%? Try a second sample before declaring victory.
5. Run **Auto-balance** on your patch. Inspect the before and after matrices, round log and overall win rates. Download the fleet or full run as JSON. Custom edits and score are local to the tab. Copy a challenge link before refreshing to preserve settings.

## Run locally

Use Node.js 24 and npm. No API key, account or backend is needed. The checked-in report powers the first run.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. WebGL 2 enables the 3D view. The battle engine, results and exports also run without accelerated graphics. To serve a production build, run `npm run build` then `npm run preview`. Deploy the contents of `dist/` on a static HTTPS host.

## Reproduce the experiment

Python 3.12 and NumPy are only needed to regenerate the published data. From the repository root, use a virtual environment and activate it with your shell's usual command.

```sh
python -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell alternative
# .\.venv\Scripts\Activate.ps1

python -m pip install -r requirements.txt
python experiment.py
npm test
```

The Python driver reads [fleet.json](fleet.json) and writes [balanced.json](balanced.json), [matchups.csv](matchups.csv) and [report.json](report.json). Rebuild the UI after regenerating. See [BUILD.md](BUILD.md) for seed ranges, rules, tests and adaptation notes.

### Results on unseen seeds

| Car | Role | Original overall | Patched overall | Pulse power |
|---|---|---:|---:|---:|
| Atlas | Heavy | 92.56% | 49.83% | 36 → 23.884 |
| Flux | Sprinter | 8.64% | 49.57% | 9 → 13.338 |
| Vega | All-rounder | 49.14% | 49.78% | 20 → 20.117 |
| Bolt | Skirmisher | 41.04% | 50.23% | 16 → 17.350 |
| Rift | Bruiser | 58.63% | 50.60% | 24 → 22.378 |

**Five rounds of 20,000 training battles** produced four adjustments. Then both fleets played the same 100,000 previously unseen seeds each. That makes 300,000 simulated duels in the published experiment. No holdout result feeds back into the optimiser.

The targets were 47–53% per car and 40–60% in every pairing. All ten patched pairings passed. Atlas won 5,006 against Flux's 4,994. The furthest pairing from even was Vega vs Rift at 48.46% vs 51.54%. A 95% Wilson interval for Atlas against Flux is 49.08–51.04%. Small differences can be noise.

### What the AI did

Codex wrote and ran the experiment, examined the results and cross-checked the browser implementation. A deterministic feedback rule makes each numerical adjustment. The app runs this rule locally, including for your own patches. It does not call an AI model during play.

These are stylised, simultaneous arcade duels with fictional energy pulses. Speed affects evasion. Position, driving visuals, manual skill, collisions and map tactics do not enter the calculation. A fair bot matchup does not establish that people will enjoy the game. Use real playtests before applying these numbers in another game.

## Reuse

For a Unity prototype, read the fleet as a five-element JSON array, map each name to a car prefab, and adapt the abstract tick rate and ability rules to your game. Unity's built-in JsonUtility expects an object wrapper for a top-level array. Use the paired-seed test again after changing the rules.

Original code and assets are provided under [MIT](LICENSE). Fonts and packages retain their upstream licences. The [carousel](release/carousel) labels its AI-generated cover art separately from real app captures.

AI Concept Lab · [Instagram](https://www.instagram.com/labaiconcept/)
