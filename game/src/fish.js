// Fish: painted canvas shapes per species, ambient swimmers and the hooked fight.
import { SPECIES, SURFACE, W } from './config.js';
import { clamp, lerp, pickWeighted } from './random.js';

function mix(hex, other, t) {
  const a = parseInt(hex.slice(1), 16), b = parseInt(other.slice(1), 16);
  const r = Math.round(lerp(a >> 16, b >> 16, t));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t));
  const bl = Math.round(lerp(a & 255, b & 255, t));
  return `rgb(${r},${g},${bl})`;
}

// Body outline in local space: nose at (+0.5,0), tail joint at (-0.38,0), length 1.
function bodyPath(ctx, shape) {
  const deep = { perch:0.34, trout:0.24, koi:0.30, pike:0.17, catfish:0.27 }[shape] || 0.26;
  const nose = shape === 'pike' ? 0.56 : shape === 'catfish' ? 0.47 : 0.5;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.bezierCurveTo(0.34, -deep, 0.02, -deep * 1.08, -0.22, -deep * 0.72);
  ctx.bezierCurveTo(-0.32, -deep * 0.45, -0.37, -0.07, -0.38, 0);
  ctx.bezierCurveTo(-0.37, 0.07, -0.32, deep * 0.45, -0.22, deep * 0.72);
  ctx.bezierCurveTo(0.02, deep * 1.08, 0.34, deep, nose, 0);
  ctx.closePath();
  return deep;
}

function tailPath(ctx, shape, wag) {
  const spread = { perch:0.30, trout:0.27, koi:0.235, pike:0.24, catfish:0.26 }[shape] || 0.28;
  const sway = wag * 0.10;
  ctx.beginPath();
  ctx.moveTo(-0.36, 0);
  ctx.quadraticCurveTo(-0.52, -spread * 0.7 + sway, -0.62, -spread + sway);
  ctx.quadraticCurveTo(-0.52, sway * 0.6, -0.55, sway);
  ctx.quadraticCurveTo(-0.52, sway * 0.6, -0.62, spread + sway);
  ctx.quadraticCurveTo(-0.52, spread * 0.7 + sway, -0.36, 0);
  ctx.closePath();
}

// Draw one fish. len in px, dir +1 faces right, wag -1..1 tail beat.
// opts: {shadow: underwater silhouette tint, glow: legendary halo, alpha}
export function drawFish(ctx, species, x, y, len, dir, wag, opts = {}) {
  const sh = opts.shadow ? 0.48 : 0;
  const body = mix(species.body, '#0a2c46', sh);
  const belly = mix(species.belly, '#0a2c46', sh * 0.8);
  const fin = mix(species.fin, '#0a2c46', sh);
  const mark = mix(species.stripe, '#0a2c46', sh * 0.7);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * len, len);
  ctx.globalAlpha = opts.alpha ?? 1;
  if (opts.glow || species.pattern === 'glow') {
    const g = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 0.85);
    g.addColorStop(0, 'rgba(255,217,77,0.55)'); g.addColorStop(1, 'rgba(255,217,77,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 0.85, 0, 7); ctx.fill();
  }
  // tail + dorsal + anal fins behind the body
  ctx.fillStyle = fin;
  tailPath(ctx, species.shape, wag); ctx.fill();
  const deep = { perch:0.34, trout:0.24, koi:0.30, pike:0.17, catfish:0.27 }[species.shape];
  ctx.beginPath(); // dorsal fin
  ctx.moveTo(0.16, -deep * 0.92);
  ctx.quadraticCurveTo(-0.02, -deep - 0.115, -0.24, -deep * 0.78);
  ctx.quadraticCurveTo(-0.04, -deep * 0.72, 0.16, -deep * 0.92);
  ctx.fill();
  ctx.beginPath(); // anal fin
  ctx.moveTo(-0.05, deep * 0.9);
  ctx.quadraticCurveTo(-0.18, deep + 0.11, -0.30, deep * 0.66);
  ctx.quadraticCurveTo(-0.16, deep * 0.66, -0.05, deep * 0.9);
  ctx.fill();
  if (species.shape === 'koi') { // flowing veil fins
    ctx.globalAlpha = (opts.alpha ?? 1) * 0.75;
    ctx.beginPath();
    ctx.moveTo(0.22, deep * 0.55);
    ctx.quadraticCurveTo(0.02, deep + 0.30, -0.30, deep + 0.22 + wag * 0.05);
    ctx.quadraticCurveTo(-0.05, deep * 0.75, 0.22, deep * 0.55);
    ctx.fill();
    ctx.globalAlpha = opts.alpha ?? 1;
  }
  // body with a painted gradient (dark back, pale belly)
  bodyPath(ctx, species.shape);
  const grad = ctx.createLinearGradient(0, -deep, 0, deep);
  grad.addColorStop(0, mix(species.body, '#1c1430', 0.35 + sh * 0.4));
  grad.addColorStop(0.45, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad; ctx.fill();
  // pattern, clipped to the body
  ctx.save(); bodyPath(ctx, species.shape); ctx.clip();
  ctx.fillStyle = mark; ctx.strokeStyle = mark;
  if (species.pattern === 'bars') {
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 5; i++) {
      const bx = 0.28 - i * 0.14;
      ctx.beginPath();
      ctx.moveTo(bx, -deep); ctx.quadraticCurveTo(bx - 0.05, 0, bx, deep);
      ctx.lineTo(bx + 0.055, deep); ctx.quadraticCurveTo(bx + 0.01, 0, bx + 0.055, -deep);
      ctx.fill();
    }
  } else if (species.pattern === 'spots' || species.pattern === 'moons') {
    const pts = [[0.3,-0.08],[0.18,0.05],[0.06,-0.1],[-0.06,0.06],[-0.18,-0.06],[-0.28,0.03],[0.24,0.1],[-0.12,-0.13]];
    ctx.globalAlpha *= species.pattern === 'moons' ? 0.8 : 0.75;
    for (const [px, py] of pts) {
      ctx.beginPath(); ctx.arc(px, py * (deep / 0.24), species.pattern === 'moons' ? 0.035 : 0.028, 0, 7); ctx.fill();
    }
    if (species.pattern === 'spots') { // trout's rose flank stripe
      ctx.globalAlpha *= 0.5; ctx.fillRect(-0.38, -0.035, 0.85, 0.07);
    }
  } else if (species.pattern === 'patches') {
    ctx.globalAlpha *= 0.9;
    const blobs = [[0.3,-0.1,0.13],[0.05,0.08,0.16],[-0.2,-0.08,0.12],[-0.32,0.06,0.08]];
    for (const [px, py, r] of blobs) {
      ctx.beginPath();
      ctx.ellipse(px, py, r, r * 0.72, 0.5, 0, 7); ctx.fill();
    }
  } else if (species.pattern === 'mottle') {
    ctx.globalAlpha *= 0.45;
    const blobs = [[0.25,-0.06,0.1],[0.0,0.09,0.13],[-0.24,-0.04,0.1],[0.12,-0.14,0.08]];
    for (const [px, py, r] of blobs) { ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.6, -0.4, 0, 7); ctx.fill(); }
  } else if (species.pattern === 'glow') {
    ctx.globalAlpha *= 0.85; ctx.fillStyle = '#fff7cc';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0.34 - i * 0.13, Math.sin(i * 2.1) * 0.07, 0.03, 0, 7); ctx.fill(); }
  }
  // scale sheen arcs
  ctx.globalAlpha = (opts.alpha ?? 1) * 0.16;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.012;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    ctx.beginPath();
    ctx.arc(0.26 - c * 0.13, -deep * 0.5 + r * deep * 0.5, 0.075, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  // gill curve + pectoral fin (animated)
  ctx.strokeStyle = mix(species.body, '#1c1430', 0.45 + sh * 0.4);
  ctx.lineWidth = 0.018; ctx.globalAlpha = (opts.alpha ?? 1) * 0.7;
  ctx.beginPath(); ctx.arc(0.30, 0, deep * 0.78, -1.15, 1.15); ctx.stroke();
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.fillStyle = fin;
  ctx.save(); ctx.translate(0.24, deep * 0.42); ctx.rotate(0.7 + wag * 0.35);
  ctx.beginPath(); ctx.ellipse(-0.07, 0.05, 0.11, 0.045, 0.5, 0, 7); ctx.fill(); ctx.restore();
  // catfish whiskers
  if (species.shape === 'catfish') {
    ctx.strokeStyle = belly; ctx.lineWidth = 0.016; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0.46, 0.03 * s);
      ctx.quadraticCurveTo(0.62, 0.10 * s + wag * 0.02, 0.70, 0.20 * s + wag * 0.03); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.45, 0.07 * s);
      ctx.quadraticCurveTo(0.58, 0.16 * s, 0.62, 0.28 * s); ctx.stroke();
    }
  }
  // eye + mouth
  const ex = species.shape === 'pike' ? 0.40 : 0.36, ey = -deep * 0.34;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 0.045, 0, 7); ctx.fill();
  ctx.fillStyle = '#18102c'; ctx.beginPath(); ctx.arc(ex + 0.012, ey, 0.027, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 0.022, ey - 0.012, 0.010, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(24,16,44,0.75)'; ctx.lineWidth = 0.016; ctx.lineCap = 'round';
  ctx.beginPath();
  if (species.shape === 'pike') { ctx.moveTo(0.56, 0.01); ctx.quadraticCurveTo(0.46, 0.045, 0.38, 0.03); }
  else { ctx.moveTo(0.50, 0.015); ctx.quadraticCurveTo(0.44, 0.05, 0.40, 0.035); }
  ctx.stroke();
  ctx.restore();
}

// ---- ambient swimmers -------------------------------------------------------
export function spawnAmbient(g) {
  g.fish = [];
  const kinds = ['perch','trout','koi','pike','catfish','perch','trout','koi'];
  for (let i = 0; i < kinds.length; i++) {
    const sp = SPECIES.find(s => s.id === kinds[i]);
    g.fish.push({
      species: sp,
      x: 480 + g.rng() * 500, y: SURFACE + 70 + g.rng() * 210,
      len: 56 + g.rng() * 52, dir: g.rng() < 0.5 ? -1 : 1,
      speed: 14 + g.rng() * 22, phase: g.rng() * 9, depth: g.rng(),
    });
  }
}

export function updateAmbient(g, dt) {
  for (const f of g.fish) {
    f.x += f.dir * f.speed * dt;
    f.y += Math.sin(g.time * 0.7 + f.phase) * 6 * dt;
    if (f.x > 1010) f.dir = -1;
    if (f.x < 430) f.dir = 1;
    f.y = clamp(f.y, SURFACE + 46, 664);
  }
}

// Which species bites, given spot rarity, bait and how far the cast landed.
export function rollSpecies(g, spot, bait, castQuality) {
  const rareBoost = spot.rare + bait.rare + castQuality * 0.35;
  const weights = { perch: 34, trout: 26, koi: 15, pike: 12, catfish: 8, golden: 1.2 };
  return pickWeighted(g.rng, SPECIES, (s) =>
    weights[s.id] * (s.stars >= 3 ? 0.35 + rareBoost * 1.5 : 1.15 - rareBoost * 0.45));
}

export function rollWeight(g, species) {
  const [lo, hi] = species.kg;
  const t = Math.pow(g.rng(), 1.6); // big ones are rare
  return Math.round((lo + (hi - lo) * t) * 100) / 100;
}
