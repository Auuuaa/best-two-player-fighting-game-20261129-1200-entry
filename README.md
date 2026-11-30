# Ember Clash — a two-player fighting game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Auuuaa/best-two-player-fighting-game-20261129-1200-entry/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Auuuaa/best-two-player-fighting-game-20261129-1200-entry/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Built for [make.fun](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?ref=j8zsssgk) — referral code `j8zsssgk`.

**Ember Clash** is a complete two-player fighting game for one keyboard and
one arena. Kira, the Ember Fox, faces Bram, the Stone Boar, in a dusk-lit
arena: best of three rounds, a 60-second timer, health and ember meters,
and a round that ends with a winner.

## How to play

| | P1 — Kira | P2 — Bram |
| --- | --- | --- |
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Punch (fast, short) | F | K |
| Kick (slow, long) | G | L |
| Ember Bolt (needs meter) | H | ; |

Punch is quick with short reach; kick is slower, reaches further and hits
harder; the Ember Bolt flies across the arena but costs meter and has a
long start-up. Blocking soaks most of a hit. Meter builds when you land
hits and when you take them. First to two rounds takes the match — press
Enter or click for a rematch.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files (`game/`), no libraries and no network
requests. `main.ts` copies `game/` and `screenshots/` to `/output` and
writes `dossier.json` for the judge.
