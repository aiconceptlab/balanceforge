# BalanceForge

- Slug • balanceforge
- Series and number • Unnumbered lab
- Category • Spatial experiments

[Source code](https://github.com/aiconceptlab/balanceforge) · [Interactive arena](https://aiconceptlab.github.io/balanceforge/)

## Introduction

One car won 9,805 of 10,000 duels. Can you rebalance the game without taking away what makes each vehicle different?

## Overview

BalanceForge turns five arcade cars into a game design experiment. A simulator built with Codex tests each pair, measures the advantage and adjusts pulse power. After four adjustments, a new set of test scenarios brought the most uneven original matchup to 5,006 wins against 4,994. The full experiment ran 300,000 simulated battles.

## Workflow

1. Back a car and watch the 3D replay.
2. Switch from Original to Balanced and run the same seed again.
3. Adjust power for any of the five cars. Test the patch in 100,000 simulated battles or run Auto-balance.
4. Explore all ten matchups and the experiment log. Export the fleet, replay or evidence, or share a challenge link.

## Scope

The model simulates duels between bots. Movement is illustrative. Human skill, collisions and map tactics need separate testing. The browser runs locally with no paid API. The 3D view needs WebGL 2.

## Stack

Codex, Python, NumPy, React, Three.js, Recharts and Web Workers.

## Media

[Cover](https://raw.githubusercontent.com/aiconceptlab/balanceforge/main/release/carousel/01-cover.png) • Concept art of an orange heavyweight and a turquoise sprinter facing off on a floodlit track.

Gallery in order • [01](carousel/01-cover.png), [02](carousel/02-duel.png), [03](carousel/03-tuning.png), [04](carousel/04-rematch.png), [05](carousel/05-challenge.png).
