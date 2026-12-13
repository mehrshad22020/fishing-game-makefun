// Game state: one dusk on the pier, the catch log, coins and owned gear.
import { DAY_SECONDS, RODS, BAITS, SPOTS } from './config.js';
import { makeRng } from './random.js';

export function newGame(seed = 7) {
  return {
    rng: makeRng(seed),
    time: 0,                 // seconds since load (animation clock)
    dayLeft: DAY_SECONDS,    // dusk countdown
    phase: 'idle',           // idle|charging|casting|waiting|bite|reeling|caught|shop|dayEnd
    phaseBeforeShop: 'idle',
    spot: 1,                 // index into SPOTS (Lantern Deep to start)
    aim: -0.72,              // rod angle, radians
    power: 0, powerDir: 1,
    bobber: null,            // {x,y,vx,vy,landed,splash}
    lineSlack: 0,
    fish: [],                // ambient underwater fish
    hooked: null,            // the fish on the line {species,kg,x,y,...}
    nibbleAt: 0, biteAt: 0, biteWindow: 0, nibbles: 0,
    tension: 0, reelDist: 1, surge: 0, surgeWarn: 0, nextSurge: 0,
    holding: false,
    coins: 40, earned: 0, spent: 0,
    log: [],                 // {speciesId,name,kg,coins,stars,at}
    best: null,
    rod: 0, bait: 0, ownedRods: [true,false,false], ownedBaits: [true,false,false],
    message: 'Hold to charge the cast — release to let it fly',
    messageAt: 0,
    catchCard: null,         // {species,kg,coins,stars,isBest,at}
    particles: [], ripples: [], floaters: [],
    shake: 0, flash: 0,
    muted: false, started: false,
    mouse: { x: 760, y: 300 },
    shot: null,
  };
}

export const rodOf = (g) => RODS[g.rod];
export const baitOf = (g) => BAITS[g.bait];
export const spotOf = (g) => SPOTS[g.spot];

export function say(g, text) { g.message = text; g.messageAt = g.time; }

export function recordCatch(g, species, kg) {
  const coins = Math.max(4, Math.round(kg * species.coins));
  const entry = { speciesId: species.id, name: species.name, kg, coins,
                  stars: species.stars, at: DAY_SECONDS - g.dayLeft };
  g.log.push(entry);
  g.coins += coins; g.earned += coins;
  const isBest = !g.best || coins > g.best.coins;
  if (isBest) g.best = entry;
  return { entry, coins, isBest };
}

export function buyGear(g, kind, index) {
  const stock = kind === 'rod' ? RODS : BAITS;
  const owned = kind === 'rod' ? g.ownedRods : g.ownedBaits;
  const item = stock[index];
  if (owned[index]) { if (kind === 'rod') g.rod = index; else g.bait = index; return 'equipped'; }
  if (g.coins < item.price) return 'poor';
  g.coins -= item.price; g.spent += item.price; owned[index] = true;
  if (kind === 'rod') g.rod = index; else g.bait = index;
  return 'bought';
}

export function daySummary(g) {
  const bySpecies = new Map();
  for (const e of g.log) bySpecies.set(e.name, (bySpecies.get(e.name) || 0) + 1);
  return {
    count: g.log.length,
    earned: g.earned, spent: g.spent, coins: g.coins,
    totalKg: g.log.reduce((s, e) => s + e.kg, 0),
    best: g.best, speciesSeen: bySpecies.size,
  };
}
