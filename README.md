# Lantern Cove — dusk pier fishing



One dusk, one lantern-lit pier, every fish counts. Cast into the marked
water as the sun sinks, read the nibbles, strike on the big dip, then reel
against the tension meter while the fish surges. Every catch goes in the
log with its species, weight and coin value; spend the day's earnings in
the tackle shop on rods and bait that change the cast, and when the
lanterns take over, see what the day was worth.

## How to play

| Input | What it does |
| --- | --- |
| Hold & release (mouse or Space) | Charge the cast — release in the golden zone to land in the marked water |
| Mouse height | Aims the cast arc |
| Click / Space on the dip | Strike! Nibbles (`· · ·`) are a tease; the `!` is the bite |
| Hold / release while reeling | Reel in / ease off — keep the tension needle in the green, and let go when the fish telegraphs a surge |
| `1` / `2` / `3` | Pick a spot: Pier Shallows, Lantern Deep, Lighthouse Rocks |
| `B` | Tackle shop: rods widen the green zone, bait brings sooner, rarer bites |
| `M` / `R` | Mute / fish another dusk (gear and coins carry over) |

Six species swim the cove — Sun Perch, Brook Trout, Ember Koi, Moon Pike,
Whisker Catfish, and the five-star Golden Lanternfish that only shows
itself near the lighthouse rocks. Farther spots and better bait pull rarer
fish; bigger fish fight harder and pay more per kilo. A dusk lasts
150 seconds, sunset to lantern-light, and the sky, sun and cottage
windows all keep time with it.

## What is inside

- **game/src/** — the game itself, plain JavaScript modules, no
  dependencies and no network: `config.js` (species, spots, gear, prices),
  `random.js` (seeded random), `state.js` (the day, log, coins, shop
  logic), `fish.js` (painted species shapes and ambient swimmers),
  `scenery.js` (dusk sky, lighthouse, cutaway water, pier, angler, line),
  `gameplay.js` (cast, nibble, bite, tension fight), `hud.js` (top bar,
  catch log, meters, catch card, shop, day's end), `controls.js`
  (keyboard and mouse), `sounds.js` (synthesized water, splashes, bite
  bell and catch jingle), `scenes.js` (staged screenshot scenes),
  `boot.js` (the loop).
- **game/index.html** — the page that loads it.
- **main.ts** — the submission entry point: copies `game/` and
  `screenshots/` into `/output` and writes `dossier.json` through the
  kit's `buildDossier`.
- **serve.ts** — a tiny local static server for play-testing
  (`node serve.ts`, then open http://127.0.0.1:8080/).
- **shots.json** — the four staged screenshots and their URLs.

## Play it locally

```sh
node serve.ts
# open http://127.0.0.1:8080/ in a browser
```

Screenshots are staged with `?shot=cast|bite|catch|shop&seed=7` — each one
is the game running for real, set up at a reachable moment of the dusk.

## License

MIT — see `LICENSE`.
[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

![rank](https://make.fun/badge/best-fishing-game-20261213-1200/mehrshad22020/fishing-game-makefun/rank.svg)

![reward](https://make.fun/badge/best-fishing-game-20261213-1200/mehrshad22020/fishing-game-makefun/reward.svg)
