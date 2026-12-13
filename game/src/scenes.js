// Staged screenshot scenes (?shot=cast|bite|catch|shop): the real game,
// set up at a reachable moment of the dusk with a seeded log and gear.
import { SURFACE, speciesById } from './config.js';
import { say } from './state.js';
import { sparkleBurst, splash } from './gameplay.js';

function seedLog(g, rows) {
  g.log = rows.map(([id, kg], i) => {
    const sp = speciesById(id);
    return { speciesId: id, name: sp.name, kg, stars: sp.stars,
             coins: Math.round(kg * sp.coins), at: 20 + i * 18 };
  });
  g.earned = g.log.reduce((s, e) => s + e.coins, 0);
  g.coins = 40 + g.earned;
  g.best = [...g.log].sort((a, b) => b.coins - a.coins)[0] || null;
}

export function stageShot(g, name) {
  g.shot = name; g.started = true;
  g.time = 14.6; // a fixed, flattering moment for waves, beams and lanterns
  if (name === 'cast') {
    // Cover: line out over glowing water, bobber ringed, fish below, log filling.
    g.dayLeft = 104; g.spot = 1; g.rod = 1; g.bait = 1;
    g.ownedRods = [true, true, false]; g.ownedBaits = [true, true, false];
    seedLog(g, [['perch', 0.82], ['trout', 1.64], ['perch', 1.15], ['koi', 2.38]]);
    g.coins -= 90; // the glow shrimp already bought
    g.phase = 'waiting';
    g.bobber = { x: 806, y: SURFACE + 2, vx: 0, vy: 0, landed: true, dip: 0 };
    const koi = speciesById('koi');
    g.hooked = { species: koi, kg: 2.9, len: 108, x: 716, y: SURFACE + 78, dir: 1 };
    g.nibbles = 1; g.biteAt = g.time + 3; g.nextNibble = g.time + 9;
    say(g, 'A nibble… wait for the real dip.');
  } else if (name === 'bite') {
    // The strike: rod bent double, fish breaking the surface, tension live.
    g.dayLeft = 76; g.spot = 2; g.rod = 1; g.bait = 1;
    g.ownedRods = [true, true, false]; g.ownedBaits = [true, true, false];
    seedLog(g, [['perch', 0.82], ['trout', 1.64], ['koi', 2.38], ['pike', 3.12], ['trout', 0.94]]);
    g.coins -= 90;
    g.phase = 'reeling';
    g.bobber = { x: 918, y: SURFACE + 2, vx: 0, vy: 0, landed: true, dip: 0 };
    const cat = speciesById('catfish');
    g.hooked = { species: cat, kg: 5.84, len: 152, x: 782, y: SURFACE - 6, dir: -1 };
    g.tension = 58; g.reelDist = 0.62; g.holding = true;
    g.surgeWarn = 0.4; g.surge = 0;
    splash(g, 782, true); splash(g, 726); splash(g, 838);
    say(g, 'It\u2019s about to surge — ease off!');
  } else if (name === 'catch') {
    // The reveal: golden fish held high, card up, log updated, sparkles.
    g.dayLeft = 52; g.spot = 2; g.rod = 2; g.bait = 2;
    g.ownedRods = [true, true, true]; g.ownedBaits = [true, true, true];
    seedLog(g, [['perch', 0.82], ['trout', 1.64], ['koi', 2.38], ['pike', 3.12],
                ['catfish', 4.66], ['golden', 2.74]]);
    g.coins = 218;
    const golden = speciesById('golden');
    const coins = Math.round(2.74 * golden.coins);
    g.phase = 'caught';
    g.catchCard = { species: golden, kg: 2.74, coins, stars: 5, isBest: true, at: g.time - 0.5 };
    sparkleBurst(g, 430, 220, 30); sparkleBurst(g, 750, 230, 22);
    g.floaters.push({ x: 438, y: 214, text: `+${coins} coins`, color: '#ffc94d', t: 0.25 });
    say(g, 'Your best catch of the dusk!');
  } else if (name === 'shop') {
    // The tackle shop over the cove, log and day's worth beside it.
    g.dayLeft = 38; g.spot = 1; g.rod = 1; g.bait = 1;
    g.ownedRods = [true, true, false]; g.ownedBaits = [true, true, false];
    seedLog(g, [['perch', 0.82], ['trout', 1.64], ['koi', 2.38], ['pike', 3.12],
                ['catfish', 4.66], ['trout', 1.92]]);
    g.coins = 386;
    g.phase = 'shop'; g.phaseBeforeShop = 'idle';
    say(g, 'Gear changes the cast.');
  }
}
