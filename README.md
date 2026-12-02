[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kazutor/word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kazutor/word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WORDCHAIN — The Last-Letter Run

A complete word game in plain static files: **every word must start with the last letter of the one before it** — PLANET → TIGER → RIVER → ROSE — chained against a 90-second clock. Long words and rare letters score more (Scrabble-style letter values), words ending on Q, X, Z or J pay a WILD +25 bonus, every 6 words levels up and refills the clock by 6 seconds, and an unbroken streak builds a multiplier up to x5. A 2,093-word dictionary written for this game accepts the words and explains every rejection ("must start with T", "not in the dictionary", "already in the chain"). Score, level, clock bar, streak and best word on screen, a how-to-play panel on the title screen, and an end screen with words chained, best streak and best word — instant restart (Space or click), no network, no build step, all original art, names, words and sounds made in code.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

- **Type:** letters build the word. **Chain it:** ENTER. **Fix it:** BACKSPACE. **Pause:** P or Esc. **Restart:** Space or click.
- A word must be 3+ letters, start with the last letter of the previous word, be in the dictionary, and not repeat. A wrong word breaks the streak but costs no points.

## Files

- `game/index.html` — the page; `game/src/main.js` — bootstrap and loop; `game/src/config.js` — tuning, palette and levels; `game/src/game.js` — state and rules (chain, clock, score, streak, wild letters); `game/src/render.js` — paper-and-ink tiles, HUD and screens; `game/src/audio.js` — synthesised SFX; `game/src/words.js` — the 2,093-word dictionary; `game/src/random.js` — seeded RNG; `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|end&seed=N`).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.
- `screenshots/` — 3 real renders of the game (cover first): mid-chain play at 230 points and level 2, the title screen with the rules, the game-over screen after a 58-word, 3,453-point chain.

## Duel test

Three original word games were built in one session and played head to head: WORDCHAIN (last-letter chain), VOWEL VAULT (crack 10 safes by restoring stolen vowels) and ANAGRAM ALCHEMY (brew words from a 7-letter rack). WORDCHAIN won: its twist is the most readable at a glance (the chain of letter tiles *is* the game), every word's ending shapes the next word so each choice is strategic, and its arcade loop — 90 seconds, streaks, wild-letter gambles — is the most replayable. The two runners-up are kept under `~/workspace/makefun/word-game-candidates/` for a possible v2.

Built for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

---

## Verification

A live play session chained a real word (BRIDGE → ESTATE, +14 points), rejected a bad word with a clear reason, and paused/resumed with P, while the browser reported no console errors, no exceptions and no failed requests. The hand-in program was also run twice in a row, and the two dossiers it produced were byte-for-byte identical.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
