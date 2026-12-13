// The fishing loop: charge the cast, read the nibbles, hook on the dip,
// then reel against a tension meter while the fish surges.
import { SURFACE, DAY_SECONDS } from './config.js';
import { clamp, lerp } from './random.js';
import { say, recordCatch, rodOf, baitOf, spotOf } from './state.js';
import { rollSpecies, rollWeight, updateAmbient } from './fish.js';
import { rodPose } from './scenery.js';
import { sfx } from './sounds.js';

export function splash(g, x, big = false) {
  g.ripples.push({ x, t: 0 });
  const n = big ? 42 : 20;
  for (let i = 0; i < n; i++) {
    g.particles.push({
      x: x + (g.rng() - 0.5) * 26, y: SURFACE + 2,
      vx: (g.rng() - 0.5) * (big ? 190 : 120), vy: -(60 + g.rng() * (big ? 210 : 130)),
      r: 1.6 + g.rng() * 3.2, t: 0, life: 0.55 + g.rng() * 0.4,
      color: g.rng() < 0.3 ? '#ffe9a8' : '#cdeffb', seed: g.rng() * 9,
    });
  }
}
export function sparkleBurst(g, x, y, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = g.rng() * Math.PI * 2, sp = 40 + g.rng() * 150;
    g.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      r: 3 + g.rng() * 5, t: 0, life: 0.8 + g.rng() * 0.7,
      color: ['#ffc94d', '#fff3cf', '#2dd4bf', '#fb7185'][i % 4], star: true, seed: g.rng() * 9,
    });
  }
}

export function startCharge(g) {
  if (g.phase !== 'idle') return;
  g.phase = 'charging'; g.power = 0; g.powerDir = 1;
  say(g, 'Release in the golden zone to land in the marked water…');
}

export function releaseCast(g) {
  if (g.phase !== 'charging') return;
  const { hand } = rodPose(g);
  const pose = { tip: { x: hand.x + Math.cos(-0.45) * 228, y: hand.y + Math.sin(-0.45) * 228 } };
  const power = g.power / 100;
  // Aim from the mouse, strength from the charge: both shape the landing.
  const aimBoost = clamp((g.aim + 0.72) * -0.6, -0.18, 0.3);
  const speed = 205 + power * 335;
  const angle = -0.85 + aimBoost;
  g.bobber = {
    x: pose.tip.x, y: pose.tip.y,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    landed: false, dip: 0, power,
  };
  g.phase = 'casting';
  sfx.cast();
  say(g, power > 0.92 ? 'A mighty cast!' : power < 0.3 ? 'A gentle plop…' : 'Away it flies…');
}

function landBobber(g) {
  const b = g.bobber;
  b.landed = true; b.y = SURFACE + 2;
  splash(g, b.x); sfx.splash();
  const spot = spotOf(g);
  const [z0, z1] = spot.zone;
  const inZone = b.x >= z0 && b.x <= z1;
  const castQuality = inZone ? 1 - Math.abs((b.x - (z0 + z1) / 2) / ((z1 - z0) / 2)) * 0.5
                             : clamp(1 - Math.min(Math.abs(b.x - z0), Math.abs(b.x - z1)) / 260, 0, 0.55);
  g.castQuality = castQuality;
  const species = rollSpecies(g, spot, baitOf(g), castQuality);
  const kg = rollWeight(g, species);
  g.hooked = {
    species, kg, len: clamp(64 + kg * 15, 70, 168),
    x: b.x + (g.rng() < 0.5 ? -230 : 230), y: SURFACE + 92 + spot.depth * 90,
    dir: 1, approach: 0,
  };
  g.nibbles = 0;
  const wait = (2.2 + g.rng() * 3.4) * baitOf(g).wait * (inZone ? 0.8 : 1.35);
  g.biteAt = g.time + wait;
  g.nextNibble = g.time + wait * (0.35 + g.rng() * 0.3);
  g.phase = 'waiting';
  say(g, inZone
    ? `Perfect — in the ${spot.name}. Watch the bobber…`
    : 'Outside the marked water. Fish may still wander by…');
}

export function pressAction(g) {
  // One button (click / space) drives every phase, like a real fishing game.
  if (g.phase === 'idle') startCharge(g);
  else if (g.phase === 'waiting') {
    // Striking at a nibble scares the fish off.
    splash(g, g.bobber.x); sfx.escape();
    say(g, 'Too soon! That was only a nibble — the fish bolted.');
    resetCast(g);
  } else if (g.phase === 'bite') hookFish(g);
  else if (g.phase === 'caught') dismissCatch(g);
}

export function releaseAction(g) {
  if (g.phase === 'charging') releaseCast(g);
}

function hookFish(g) {
  const h = g.hooked;
  g.phase = 'reeling';
  g.tension = 42;
  g.reelDist = clamp(0.55 + spotOf(g).depth * 0.5 + h.kg * 0.03, 0.6, 1);
  g.surge = 0; g.surgeWarn = 0;
  g.nextSurge = g.time + 1.1 + g.rng() * 1.4;
  h.x = g.bobber.x; h.y = SURFACE + 16;
  splash(g, h.x, true); sfx.hook();
  g.shake = 0.35;
  say(g, `Hooked! Hold to reel — ease off when it surges!`);
}

function landFish(g) {
  const h = g.hooked;
  const { coins, isBest } = recordCatch(g, h.species, h.kg);
  g.catchCard = { species: h.species, kg: h.kg, coins, stars: h.species.stars, isBest, at: g.time };
  g.phase = 'caught';
  g.bobber = null; g.hooked = null;
  sparkleBurst(g, 430, 240, h.species.stars >= 4 ? 46 : 28);
  g.floaters.push({ x: 430, y: 196, text: `+${coins} coins`, color: '#ffc94d', t: 0 });
  sfx.catchJingle(h.species.stars >= 4);
  setTimeout(() => sfx.coin(), 420);
  say(g, isBest ? 'Your best catch of the dusk!' : 'Into the bucket it goes.');
}

function loseFish(g, snapped) {
  const h = g.hooked;
  if (h) splash(g, h.x, true);
  if (snapped) { sfx.snap(); say(g, 'The line snapped! Keep the tension out of the red.'); }
  else { sfx.escape(); say(g, 'It shook the hook and slipped away…'); }
  g.shake = 0.3;
  resetCast(g);
}

export function resetCast(g) {
  g.bobber = null; g.hooked = null; g.nibbles = 0; g.tension = 0;
  if (g.dayLeft > 0) { g.phase = 'idle'; }
}

export function dismissCatch(g) {
  g.catchCard = null;
  resetCast(g);
  if (g.phase === 'idle') say(g, 'Cast again — or press B for the tackle shop.');
}

export function updateGame(g, dt) {
  g.time += dt;
  updateAmbient(g, dt);
  // particles, ripples, floaters
  for (const pt of g.particles) {
    pt.t += dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += (pt.star ? 130 : 520) * dt;
  }
  g.particles = g.particles.filter(p => p.t < p.life);
  for (const r of g.ripples) r.t += dt * 0.9;
  g.ripples = g.ripples.filter(r => r.t < 1);
  for (const f of g.floaters) f.t += dt;
  g.floaters = g.floaters.filter(f => f.t < 1.7);
  g.shake = Math.max(0, g.shake - dt);

  if (g.shot) return; // staged screenshot scenes hold still
  if (g.phase !== 'dayEnd' && g.phase !== 'shop') {
    g.dayLeft -= dt;
    if (g.dayLeft <= 0) {
      g.dayLeft = 0; g.phase = 'dayEnd'; g.bobber = null; g.hooked = null; g.catchCard = null;
      sfx.dayEnd();
      say(g, 'The lanterns take over — dusk is done.');
      return;
    }
  }

  switch (g.phase) {
    case 'charging': {
      g.power += g.powerDir * dt * 105;
      if (g.power >= 100) { g.power = 100; g.powerDir = -1; }
      if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
      break;
    }
    case 'casting': {
      const b = g.bobber;
      b.vy += 760 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y >= SURFACE + 2 && b.vy > 0) landBobber(g);
      break;
    }
    case 'waiting': {
      const b = g.bobber, h = g.hooked;
      // the fish drifts in under the bait, circling closer
      const t = clamp(1 - (g.biteAt - g.time) / 4.5, 0, 1);
      const targetX = b.x + Math.sin(g.time * 0.8) * (1 - t) * 90;
      h.dir = targetX >= h.x ? 1 : -1;
      h.x = lerp(h.x, targetX, dt * (0.5 + t * 1.6));
      h.y = lerp(h.y, SURFACE + 66 + Math.sin(g.time * 1.3) * 9, dt * 1.2);
      b.dip = Math.max(0, (b.dip || 0) - dt * 14);
      if (g.time >= g.nextNibble && g.time < g.biteAt - 0.25) {
        g.nibbles++; b.dip = 5.5; sfx.nibble();
        g.ripples.push({ x: b.x, t: 0.25 });
        g.nextNibble = g.time + 0.55 + g.rng() * 0.8;
        if (g.nibbles === 1) say(g, 'A nibble… wait for the real dip.');
      }
      if (g.time >= g.biteAt) {
        g.phase = 'bite';
        g.biteWindow = 0.95 - Math.min(0.3, h.species.stars * 0.045);
        h.x = b.x - h.len * 0.42; h.y = SURFACE + 44; h.dir = 1;
        splash(g, b.x); sfx.bite();
        say(g, 'NOW! Click or press Space to strike!');
      }
      break;
    }
    case 'bite': {
      g.biteWindow -= dt;
      if (g.biteWindow <= 0) {
        sfx.escape(); splash(g, g.bobber.x);
        say(g, 'It spat the bait out. A heartbeat sooner next time.');
        resetCast(g);
      }
      break;
    }
    case 'reeling': {
      const h = g.hooked, rod = rodOf(g);
      const fight = h.species.fight;
      // surges are telegraphed: the fish flashes and the water churns first
      if (g.surge > 0) g.surge -= dt;
      else if (g.surgeWarn > 0) {
        g.surgeWarn -= dt;
        if (g.surgeWarn <= 0) { g.surge = 0.6 + g.rng() * 0.45; splash(g, h.x, true); }
      } else if (g.time >= g.nextSurge) {
        g.surgeWarn = 0.55;
        g.nextSurge = g.time + 2.5 + g.rng() * 2.2;
        say(g, 'It\u2019s about to surge — ease off!');
      }
      const surging = g.surge > 0;
      if (g.holding) {
        g.tension += dt * (16 + fight * 8) * (surging ? 2.1 : 1);
        const inGreen = g.tension >= 50 - rod.green / 2 && g.tension <= 50 + rod.green / 2;
        g.reelDist -= dt * 0.27 * rod.reel * (inGreen ? 1.45 : 0.8) / (0.7 + fight * 0.45);
        if (Math.random() < dt * 22) sfx.reel();
        if (Math.random() < dt * 7) splash(g, h.x + (Math.random() - 0.5) * 60);
      } else {
        g.tension -= dt * 44;
        g.reelDist += dt * 0.016 * fight * (surging ? 2.0 : 1); // it takes line back
      }
      g.tension = clamp(g.tension, 0, 112);
      // fish position: dragged toward the pier as reelDist falls
      const pierX = 486;
      const farX = g.bobber ? g.bobber.x : 820;
      h.x = lerp(pierX, farX, clamp(g.reelDist, 0, 1)) + Math.sin(g.time * 6.5) * (surging ? 17 : 8);
      h.y = SURFACE + 14 + Math.abs(Math.sin(g.time * 5.2)) * -10 + (surging ? -8 : 0);
      if (g.tension >= 106) loseFish(g, true);
      else if (g.reelDist <= 0.02) landFish(g);
      else if (g.reelDist > 1.12) loseFish(g, false);
      break;
    }
    case 'caught': {
      if (g.time - g.catchCard.at > 6) dismissCatch(g);
      break;
    }
  }
}

export function newDay(g, seed) {
  const keep = { coins: g.coins, rod: g.rod, bait: g.bait,
                 ownedRods: g.ownedRods, ownedBaits: g.ownedBaits, muted: g.muted };
  Object.assign(g, {
    dayLeft: DAY_SECONDS, phase: 'idle', bobber: null, hooked: null,
    log: [], best: null, earned: 0, spent: 0, catchCard: null,
    particles: [], ripples: [], floaters: [], tension: 0, power: 0,
  }, keep);
  say(g, 'A new dusk. Hold to charge the cast — release to let it fly');
}
