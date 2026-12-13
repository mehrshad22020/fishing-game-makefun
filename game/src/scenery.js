// Painting the cove: dusk sky, hills, lighthouse, cutaway water, pier, angler, line.
import { W, H, SURFACE, DECK, ANGLER_X, DAY_SECONDS, SPOTS } from './config.js';
import { clamp, lerp } from './random.js';
import { drawFish } from './fish.js';
import { spotOf } from './state.js';

const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function rgbLerp(a, b, t) {
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}
export const dayProgress = (g) => clamp(1 - g.dayLeft / DAY_SECONDS, 0, 1);

function drawSky(ctx, g) {
  const p = dayProgress(g); // 0 = sunset, 1 = full lantern night
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE);
  grad.addColorStop(0, rgbLerp([43, 32, 92], [10, 12, 44], p));
  grad.addColorStop(0.42, rgbLerp([122, 52, 110], [38, 30, 84], p));
  grad.addColorStop(0.72, rgbLerp([232, 106, 84], [104, 54, 96], p));
  grad.addColorStop(1, rgbLerp([255, 176, 92], [196, 96, 84], p));
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, SURFACE + 2);
  // stars fade in as dusk deepens
  ctx.fillStyle = '#fff6e3';
  for (let i = 0; i < 110; i++) {
    const x = hash(i) * W, y = hash(i + 500) * 230;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(g.time * 0.8 + i));
    ctx.globalAlpha = clamp(p * 1.6 - 0.15, 0, 1) * tw * (1 - y / 300);
    ctx.beginPath(); ctx.arc(x, y, hash(i + 900) * 1.5 + 0.5, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // the sun, sinking through the dusk; a crescent moon rises opposite
  const sunX = 700, sunY = lerp(316, 424, p), sunR = 54;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  glow.addColorStop(0, `rgba(255,190,90,${0.75 - p * 0.45})`);
  glow.addColorStop(0.35, `rgba(255,140,80,${0.35 - p * 0.2})`);
  glow.addColorStop(1, 'rgba(255,120,80,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  const sunGrad = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
  sunGrad.addColorStop(0, '#ffe9a8'); sunGrad.addColorStop(0.6, '#ffb35c'); sunGrad.addColorStop(1, '#ff7e5f');
  ctx.fillStyle = sunGrad;
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, 7); ctx.fill();
  // banded dusk clouds
  for (let i = 0; i < 9; i++) {
    const cy = 66 + i * 34 + hash(i + 40) * 14;
    const cx = ((hash(i + 80) * 1400 + g.time * (3 + i)) % 1500) - 120;
    const cw = 150 + hash(i + 120) * 230;
    ctx.fillStyle = i % 2 ? 'rgba(58,34,92,0.55)' : 'rgba(255,150,110,0.35)';
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(cx + (k - 1.5) * cw * 0.22, cy + Math.sin(k * 2 + i) * 4, cw * (0.30 - k * 0.035), 9 - k, 0, 0, 7);
      ctx.fill();
    }
  }
  // crescent moon
  const mx = 606, my = lerp(132, 92, p);
  ctx.save();
  ctx.globalAlpha = 0.35 + p * 0.65;
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath();
  ctx.arc(mx, my, 24, Math.PI * 0.32, Math.PI * 1.68);
  ctx.arc(mx + 13, my - 5, 19, Math.PI * 1.55, Math.PI * 0.45, true);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // distant birds heading home
  ctx.strokeStyle = 'rgba(28,20,48,0.8)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const bx = ((hash(i + 200) * 1300 - g.time * 14) % 1400 + 1400) % 1400 - 60;
    const by = 92 + hash(i + 240) * 90 + Math.sin(g.time + i * 2) * 4;
    const flap = Math.sin(g.time * 6 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap); ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 3, bx + 9, by + flap);
    ctx.stroke();
  }
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - 34 * s); ctx.lineTo(x - 11 * s, y - 8 * s); ctx.lineTo(x - 4 * s, y - 8 * s);
  ctx.lineTo(x - 13 * s, y + 8 * s); ctx.lineTo(x + 13 * s, y + 8 * s); ctx.lineTo(x + 4 * s, y - 8 * s);
  ctx.lineTo(x + 11 * s, y - 8 * s); ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 1.6 * s, y + 8 * s, 3.2 * s, 7 * s);
}

function drawHills(ctx, g) {
  const p = dayProgress(g);
  // far headland, right
  ctx.fillStyle = rgbLerp([96, 54, 104], [30, 28, 70], p);
  ctx.beginPath();
  ctx.moveTo(560, SURFACE); ctx.quadraticCurveTo(760, 300, 940, 336);
  ctx.quadraticCurveTo(1100, 366, 1280, 348); ctx.lineTo(1280, SURFACE); ctx.closePath(); ctx.fill();
  // near hill, left, behind the pier
  ctx.fillStyle = rgbLerp([52, 36, 84], [18, 20, 54], p);
  ctx.beginPath();
  ctx.moveTo(0, SURFACE); ctx.lineTo(0, 238);
  ctx.quadraticCurveTo(150, 196, 300, 262);
  ctx.quadraticCurveTo(430, 318, 540, SURFACE); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 16; i++) {
    const x = 14 + i * 30 + hash(i + 300) * 16;
    const y = 252 + Math.sin(i * 0.55) * 26 + i * 4.5;
    pine(ctx, x, y, 0.8 + hash(i + 340) * 0.7, rgbLerp([36, 30, 72], [12, 16, 44], p));
  }
  // cottage windows waking up on the hill
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 74 + hash(i + 400) * 22, y = 300 + hash(i + 440) * 34;
    ctx.fillStyle = rgbLerp([40, 30, 70], [14, 16, 42], p);
    ctx.fillRect(x, y, 26, 18);
    ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 13, y - 11); ctx.lineTo(x + 29, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,201,77,${0.35 + p * 0.65})`;
    ctx.fillRect(x + 5, y + 6, 6, 7); ctx.fillRect(x + 15, y + 6, 6, 7);
  }
}

function drawLighthouse(ctx, g) {
  const x = 952, base = SURFACE + 4;
  // rocks
  ctx.fillStyle = '#2c2450';
  ctx.beginPath();
  ctx.moveTo(x - 52, base + 16); ctx.quadraticCurveTo(x - 30, base - 14, x - 6, base - 8);
  ctx.quadraticCurveTo(x + 26, base - 18, x + 50, base + 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a3166';
  ctx.beginPath(); ctx.ellipse(x - 16, base - 4, 26, 10, -0.2, 0, 7); ctx.fill();
  // striped tower
  const top = base - 138;
  for (let i = 0; i < 5; i++) {
    const y0 = base - 8 - i * 26, w0 = 17 - i * 1.6;
    ctx.fillStyle = i % 2 ? '#e2543a' : '#f6ead2';
    ctx.beginPath();
    ctx.moveTo(x - w0, y0); ctx.lineTo(x + w0, y0);
    ctx.lineTo(x + w0 - 1.6, y0 - 26); ctx.lineTo(x - w0 + 1.6, y0 - 26);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#241c44'; ctx.fillRect(x - 13, top - 4, 26, 8); // gallery
  // lamp room + rotating beam
  const lampY = top - 16;
  const beamA = Math.sin(g.time * 0.35) * 0.5 - 0.12;
  ctx.save(); ctx.translate(x, lampY); ctx.rotate(beamA);
  const beam = ctx.createLinearGradient(0, 0, -430, 0);
  beam.addColorStop(0, 'rgba(255,233,168,0.5)'); beam.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-430, -46); ctx.lineTo(-430, 40); ctx.closePath(); ctx.fill();
  ctx.restore();
  const lg = ctx.createRadialGradient(x, lampY, 2, x, lampY, 54);
  lg.addColorStop(0, 'rgba(255,240,190,0.95)'); lg.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x, lampY, 54, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 8, lampY - 9, 16, 18);
  ctx.strokeStyle = '#241c44'; ctx.lineWidth = 2.5; ctx.strokeRect(x - 8, lampY - 9, 16, 18);
  ctx.fillStyle = '#241c44';
  ctx.beginPath(); ctx.moveTo(x - 13, lampY - 10); ctx.lineTo(x, lampY - 26); ctx.lineTo(x + 13, lampY - 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,201,77,0.9)'; ctx.fillRect(x - 3, base - 58, 6, 9); // door window
}

function drawWater(ctx, g) {
  const p = dayProgress(g);
  // underwater cutaway
  const grad = ctx.createLinearGradient(0, SURFACE, 0, H);
  grad.addColorStop(0, rgbLerp([38, 116, 140], [22, 74, 110], p));
  grad.addColorStop(0.35, rgbLerp([22, 82, 116], [14, 52, 88], p));
  grad.addColorStop(1, rgbLerp([10, 38, 72], [6, 24, 54], p));
  ctx.fillStyle = grad; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  // sun glitter path on the surface
  for (let i = 0; i < 46; i++) {
    const y = SURFACE + 4 + hash(i + 600) * 90;
    const spread = 26 + (y - SURFACE) * 1.5;
    const x = 700 + (hash(i + 640) - 0.5) * spread * 2 + Math.sin(g.time * 1.6 + i * 2.4) * 7;
    const w = 12 + hash(i + 680) * 34 * (1 - (y - SURFACE) / 130);
    ctx.fillStyle = `rgba(255,${170 + Math.floor(hash(i) * 50)},92,${(0.5 - p * 0.28) * (1 - (y - SURFACE) / 110)})`;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, 2.1, 0, 0, 7); ctx.fill();
  }
  // god rays slanting down
  ctx.save(); ctx.beginPath(); ctx.rect(0, SURFACE, W, H - SURFACE); ctx.clip();
  for (let i = 0; i < 6; i++) {
    const x = 520 + i * 92 + Math.sin(g.time * 0.3 + i) * 12;
    const rg = ctx.createLinearGradient(x, SURFACE, x - 90, H);
    rg.addColorStop(0, `rgba(255,214,140,${0.13 - p * 0.06})`); rg.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE); ctx.lineTo(x + 44, SURFACE); ctx.lineTo(x - 46, H); ctx.lineTo(x - 130, H);
    ctx.closePath(); ctx.fill();
  }
  // plankton motes + rising bubbles
  ctx.fillStyle = 'rgba(190,242,255,0.5)';
  for (let i = 0; i < 40; i++) {
    const x = hash(i + 700) * W, y = SURFACE + 16 + hash(i + 740) * 280;
    ctx.globalAlpha = 0.14 + 0.3 * Math.abs(Math.sin(g.time * 0.9 + i * 1.3));
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(205,245,255,0.65)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 14; i++) {
    const bx = 470 + hash(i + 800) * 520;
    const by = H - 26 - ((g.time * (16 + hash(i + 840) * 18) + hash(i + 880) * 300) % 290);
    ctx.beginPath(); ctx.arc(bx + Math.sin(g.time * 2 + i) * 3, by, 2 + hash(i + 920) * 3.4, 0, 7); ctx.stroke();
  }
  ctx.restore();
  // sandy floor, rocks, seaweed
  ctx.fillStyle = rgbLerp([24, 52, 74], [12, 34, 58], p);
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, H - 34 - hash(x) * 20, x + 80, H - 22 - hash(x + 9) * 14);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) {
    const x = 430 + i * 62 + hash(i + 1000) * 30, y = H - 24 - hash(i + 1040) * 12;
    ctx.fillStyle = i % 2 ? '#1d3d5c' : '#26506e';
    ctx.beginPath(); ctx.ellipse(x, y, 26 + hash(i + 1080) * 22, 13 + hash(i + 1120) * 8, hash(i) * 0.4, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 17; i++) {
    const x = 448 + i * 34 + hash(i + 1200) * 18, tall = 52 + hash(i + 1240) * 78;
    ctx.strokeStyle = i % 3 ? 'rgba(45,160,130,0.75)' : 'rgba(64,190,150,0.8)';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, H - 16);
    ctx.quadraticCurveTo(x + Math.sin(g.time * 0.9 + i) * 12, H - 16 - tall * 0.55,
                         x + Math.sin(g.time * 0.9 + i + 0.8) * 20, H - 16 - tall);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 7, H - 14);
    ctx.quadraticCurveTo(x + 7 + Math.cos(g.time * 0.8 + i) * 9, H - 14 - tall * 0.4,
                         x + 7 + Math.cos(g.time * 0.8 + i + 0.7) * 15, H - 14 - tall * 0.72);
    ctx.stroke();
  }
  // surface line: bright crest with travelling wavelets
  ctx.strokeStyle = 'rgba(255,214,150,0.85)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + Math.sin(x * 0.028 + g.time * 2.1) * 2.2;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(160,230,240,0.35)'; ctx.lineWidth = 1.6;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    for (let x = 430; x <= W; x += 22) {
      const y = SURFACE + 13 + r * 17 + Math.sin(x * 0.02 + g.time * 1.5 + r * 2) * 2.6;
      x === 430 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawSpotZone(ctx, g) {
  if (!['idle', 'charging'].includes(g.phase)) return;
  const spot = spotOf(g);
  const [x0, x1] = spot.zone;
  const pulse = 0.55 + 0.3 * Math.sin(g.time * 3);
  ctx.save();
  ctx.fillStyle = `rgba(255,201,77,${0.10 * pulse + 0.05})`;
  ctx.fillRect(x0, SURFACE - 3, x1 - x0, 64);
  ctx.strokeStyle = `rgba(255,201,77,${pulse})`; ctx.lineWidth = 2.4; ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.moveTo(x0, SURFACE + 2); ctx.lineTo(x1, SURFACE + 2); ctx.stroke();
  ctx.setLineDash([]);
  for (const bx of [x0, x1]) { // marker buoys
    ctx.fillStyle = '#e2543a';
    ctx.beginPath(); ctx.ellipse(bx, SURFACE + 3, 10, 6.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff6e3'; ctx.fillRect(bx - 10, SURFACE + 1, 20, 3.4);
    ctx.strokeStyle = '#8a4d1d'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(bx, SURFACE); ctx.lineTo(bx, SURFACE - 22); ctx.stroke();
    ctx.fillStyle = '#ffc94d';
    ctx.beginPath(); ctx.moveTo(bx, SURFACE - 22); ctx.lineTo(bx + 15, SURFACE - 17); ctx.lineTo(bx, SURFACE - 12); ctx.closePath(); ctx.fill();
  }
  ctx.font = '700 15px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = `${spot.name} — land the bobber here`;
  const tw = ctx.measureText(label).width + 26;
  ctx.fillStyle = 'rgba(24,17,48,0.78)';
  ctx.beginPath(); ctx.roundRect((x0 + x1) / 2 - tw / 2, SURFACE + 66, tw, 28, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,201,77,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.fillText(label, (x0 + x1) / 2, SURFACE + 85);
  ctx.restore();
}

function lantern(ctx, x, y, g, scale = 1) {
  const flicker = 0.9 + 0.1 * Math.sin(g.time * 9 + x);
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 66 * scale);
  glow.addColorStop(0, `rgba(255,205,100,${0.55 * flicker})`); glow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 66 * scale, 0, 7); ctx.fill();
  ctx.fillStyle = '#2c2148';
  ctx.fillRect(x - 9 * scale, y - 15 * scale, 18 * scale, 4 * scale);
  ctx.fillRect(x - 9 * scale, y + 11 * scale, 18 * scale, 4 * scale);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 6.5 * scale, y - 11 * scale, 13 * scale, 22 * scale);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.ellipse(x, y + 2 * scale, 3.4 * scale, 6.5 * scale, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2c2148'; ctx.lineWidth = 1.8 * scale;
  ctx.strokeRect(x - 6.5 * scale, y - 11 * scale, 13 * scale, 22 * scale);
  ctx.beginPath(); ctx.moveTo(x, y - 15 * scale); ctx.lineTo(x, y - 22 * scale); ctx.stroke();
}

function drawPier(ctx, g) {
  const deckEnd = 472;
  // posts down through the water, with cross braces
  for (const px of [36, 150, 264, 378, 456]) {
    ctx.fillStyle = '#3d2a20'; ctx.fillRect(px - 9, DECK + 8, 18, H - DECK - 30);
    ctx.fillStyle = 'rgba(90,180,190,0.25)'; ctx.fillRect(px - 9, SURFACE, 18, 26); // waterline stain
    ctx.fillStyle = '#54402c'; ctx.fillRect(px - 9, DECK + 8, 5, H - DECK - 30);
  }
  ctx.strokeStyle = '#463322'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const [a, b] of [[36, 150], [150, 264], [264, 378], [378, 456]]) {
    ctx.beginPath(); ctx.moveTo(a, DECK + 70); ctx.lineTo(b, DECK + 170); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a, DECK + 170); ctx.lineTo(b, DECK + 70); ctx.stroke();
  }
  // barnacles + a rope hanging into the water
  ctx.fillStyle = 'rgba(220,235,230,0.7)';
  for (let i = 0; i < 26; i++) {
    const px = [36, 150, 264, 378, 456][i % 5] + (hash(i + 1300) - 0.5) * 14;
    ctx.beginPath(); ctx.arc(px, SURFACE + 8 + hash(i + 1340) * 60, 2.2, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#a8845c'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(452, DECK + 14);
  ctx.quadraticCurveTo(466 + Math.sin(g.time) * 4, DECK + 90, 458, DECK + 150); ctx.stroke();
  // deck planks
  ctx.fillStyle = '#6b4a30'; ctx.fillRect(0, DECK, deckEnd, 15);
  for (let x = 0; x < deckEnd; x += 34) {
    ctx.fillStyle = (x / 34) % 2 ? '#755434' : '#64452c';
    ctx.fillRect(x, DECK, 32, 15);
    ctx.fillStyle = 'rgba(255,190,120,0.20)'; ctx.fillRect(x, DECK, 32, 3);
    ctx.fillStyle = '#3d2a20';
    ctx.beginPath(); ctx.arc(x + 6, DECK + 8, 1.8, 0, 7); ctx.arc(x + 26, DECK + 8, 1.8, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#4c3524'; ctx.fillRect(0, DECK + 15, deckEnd, 7);
  // railing with sagging rope, behind the angler
  for (const px of [24, 128, 232]) {
    ctx.fillStyle = '#54402c'; ctx.fillRect(px - 4, DECK - 64, 8, 64);
    ctx.beginPath(); ctx.arc(px, DECK - 66, 6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 3.6;
  for (const [a, b] of [[24, 128], [128, 232]]) {
    ctx.beginPath(); ctx.moveTo(a, DECK - 58);
    ctx.quadraticCurveTo((a + b) / 2, DECK - 38, b, DECK - 58); ctx.stroke();
  }
  // lantern posts
  for (const px of [86, 428]) {
    ctx.fillStyle = '#3d2a20'; ctx.fillRect(px - 4, DECK - 118, 8, 118);
    ctx.fillRect(px - 4, DECK - 118, px < 200 ? 34 : -26, 6);
    lantern(ctx, px + (px < 200 ? 26 : -22), DECK - 92, g, 1.05);
  }
  // crates, bucket, tackle box, coiled rope
  ctx.fillStyle = '#7a5a38'; ctx.fillRect(128, DECK - 42, 52, 42);
  ctx.strokeStyle = '#543e26'; ctx.lineWidth = 3; ctx.strokeRect(128, DECK - 42, 52, 42);
  ctx.beginPath(); ctx.moveTo(128, DECK - 42); ctx.lineTo(180, DECK); ctx.moveTo(180, DECK - 42); ctx.lineTo(128, DECK); ctx.stroke();
  ctx.fillStyle = '#8a683f'; ctx.fillRect(140, DECK - 74, 42, 32);
  ctx.strokeRect(140, DECK - 74, 42, 32);
  // the pier cat, asleep on the crate, tail twitching
  ctx.fillStyle = '#2e2748';
  ctx.beginPath(); ctx.ellipse(161, DECK - 82, 21, 10, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(180, DECK - 88, 9, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(174, DECK - 95); ctx.lineTo(176, DECK - 104); ctx.lineTo(180, DECK - 96);
  ctx.moveTo(182, DECK - 96); ctx.lineTo(186, DECK - 104); ctx.lineTo(188, DECK - 94);
  ctx.fill();
  ctx.strokeStyle = '#2e2748'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(141, DECK - 80);
  ctx.quadraticCurveTo(128, DECK - 66 + Math.sin(g.time * 1.8) * 4, 134, DECK - 54); ctx.stroke();
  // bucket with the day's catch peeking out
  ctx.fillStyle = '#38618c';
  ctx.beginPath(); ctx.moveTo(196, DECK - 34); ctx.lineTo(232, DECK - 34); ctx.lineTo(227, DECK); ctx.lineTo(201, DECK); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4d7fae'; ctx.fillRect(194, DECK - 38, 40, 7);
  if (g.log.length) {
    const last = g.log[g.log.length - 1];
    ctx.save(); ctx.translate(214, DECK - 40); ctx.rotate(-0.9 + Math.sin(g.time * 7) * 0.08);
    drawFish(ctx, { ...last, shape:'perch', body:'#e8a13c', belly:'#f7d98b', fin:'#c96a2b', stripe:'#8a4d1d', pattern:'bars' },
             0, 0, 40, 1, Math.sin(g.time * 7));
    ctx.restore();
  }
  // tackle box + rope coil near the angler's feet
  ctx.fillStyle = '#a63d40'; ctx.beginPath(); ctx.roundRect(238, DECK - 24, 46, 24, 5); ctx.fill();
  ctx.fillStyle = '#c25457'; ctx.fillRect(238, DECK - 24, 46, 8);
  ctx.strokeStyle = '#7c2d30'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(261, DECK - 24, 11, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(404, DECK - 4 - i * 4, 24 - i * 4, 7 - i, 0, 0, 7); ctx.stroke(); }
  // hanging sign
  ctx.save(); ctx.translate(86, DECK - 118); ctx.rotate(Math.sin(g.time * 0.9) * 0.03);
  ctx.strokeStyle = '#a8845c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-38, 26); ctx.lineTo(-30, 44); ctx.moveTo(38, 26); ctx.lineTo(30, 44); ctx.stroke();
  ctx.fillStyle = '#4c3524'; ctx.beginPath(); ctx.roundRect(-64, 44, 128, 34, 7); ctx.fill();
  ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '800 16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LANTERN COVE', 0, 67);
  ctx.restore();
}

// Rod pose per phase; returns handle, tip and bend so line + angler agree.
export function rodPose(g) {
  const hand = { x: ANGLER_X + 34, y: DECK - 96 };
  let angle = g.aim, bend = 0.06;
  if (g.phase === 'charging') { angle = lerp(-0.55, -1.85, g.power / 100); bend = 0.1 + g.power / 100 * 0.35; }
  else if (g.phase === 'casting') { angle = -0.35; bend = 0.22; }
  else if (g.phase === 'waiting' || g.phase === 'bite') { angle = -0.78 + Math.sin(g.time * 1.4) * 0.02; bend = 0.1; }
  else if (g.phase === 'reeling') { angle = -0.62 - g.tension / 100 * 0.34; bend = 0.25 + g.tension / 100 * 0.85; }
  else if (g.phase === 'caught') { angle = -0.25; bend = 0.05; }
  const len = 228;
  const tip = { x: hand.x + Math.cos(angle) * len, y: hand.y + Math.sin(angle) * len + bend * 54 };
  return { hand, angle, bend, len, tip };
}

function drawAngler(ctx, g) {
  const x = ANGLER_X, feet = DECK;
  const pose = rodPose(g);
  const lean = g.phase === 'charging' ? -g.power / 100 * 0.16
             : g.phase === 'reeling' ? -0.10 - g.tension / 100 * 0.10
             : g.phase === 'caught' ? 0.05 : Math.sin(g.time * 1.1) * 0.015;
  ctx.save(); ctx.translate(x, feet); ctx.rotate(lean);
  // soft shadow on the deck
  ctx.fillStyle = 'rgba(20,12,30,0.35)';
  ctx.beginPath(); ctx.ellipse(6, 3, 42, 7, 0, 0, 7); ctx.fill();
  // legs: waders + boots, braced stance
  ctx.strokeStyle = '#33415e'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -74); ctx.lineTo(-17, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -74); ctx.lineTo(20, -8); ctx.stroke();
  ctx.fillStyle = '#22283f';
  ctx.beginPath(); ctx.roundRect(-30, -13, 30, 13, 5); ctx.fill();
  ctx.beginPath(); ctx.roundRect(8, -13, 32, 13, 5); ctx.fill();
  ctx.fillStyle = '#ffc94d'; ctx.fillRect(-30, -13, 30, 3.4); ctx.fillRect(8, -13, 32, 3.4);
  // torso: mustard sweater with a knitted band
  const torso = ctx.createLinearGradient(0, -140, 0, -66);
  torso.addColorStop(0, '#e8a13c'); torso.addColorStop(1, '#c97a26');
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-19, -68); ctx.quadraticCurveTo(-24, -112, -14, -134);
  ctx.quadraticCurveTo(2, -144, 17, -134);
  ctx.quadraticCurveTo(25, -108, 20, -68);
  ctx.quadraticCurveTo(0, -60, -19, -68); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a63d40'; ctx.fillRect(-20, -84, 41, 9);
  ctx.fillStyle = '#fff6e3';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-13 + i * 8.5, -79.5, 1.9, 0, 7); ctx.fill(); }
  // teal scarf, tail fluttering in the sea breeze
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath(); ctx.ellipse(3, -136, 17, 8, 0.15, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, -132);
  ctx.quadraticCurveTo(-28 - Math.sin(g.time * 3.2) * 4, -120, -32 - Math.sin(g.time * 3.2 + 1) * 6, -102);
  ctx.quadraticCurveTo(-26, -104, -8, -120); ctx.closePath(); ctx.fill();
  // head: warm skin, beard, beanie with a pompom
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(5, -156, 17.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3a28'; // beard
  ctx.beginPath(); ctx.arc(9, -146, 13, 0.15 * Math.PI, 0.95 * Math.PI); ctx.fill();
  ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.ellipse(13, -150, 7.5, 5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a9d8f'; // beanie
  ctx.beginPath(); ctx.arc(3, -162, 18.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-15.5, -168, 37, 9);
  ctx.fillStyle = '#ffc94d'; ctx.beginPath(); ctx.arc(0, -183, 6.5, 0, 7); ctx.fill();
  // face: eye, brow, nose, grin (bigger when a fish is up)
  ctx.fillStyle = '#241c44'; ctx.beginPath(); ctx.arc(15, -158, 2.3, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5a3a28'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(10, -164); ctx.lineTo(19, -163); ctx.stroke();
  ctx.strokeStyle = '#c98a5e'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(21, -156); ctx.quadraticCurveTo(24.5, -152, 20.5, -150); ctx.stroke();
  ctx.strokeStyle = '#7c3f2a'; ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (g.phase === 'caught' || g.phase === 'bite') ctx.arc(14, -146, 5.5, 0.1 * Math.PI, 0.8 * Math.PI);
  else ctx.arc(14, -148, 4.5, 0.15 * Math.PI, 0.7 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240,130,110,0.55)';
  ctx.beginPath(); ctx.ellipse(9, -150, 4.6, 3, 0, 0, 7); ctx.fill();
  ctx.restore();

  // arms + rod (drawn unrotated so the line geometry stays exact)
  const shoulder = { x: x + 12 + lean * -60, y: feet - 128 };
  ctx.strokeStyle = '#d98e30'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(shoulder.x, shoulder.y);
  ctx.quadraticCurveTo(shoulder.x + 22, shoulder.y + 26, pose.hand.x - 6, pose.hand.y + 4); ctx.stroke();
  ctx.strokeStyle = '#c97a26';
  ctx.beginPath(); ctx.moveTo(shoulder.x - 4, shoulder.y + 6);
  ctx.quadraticCurveTo(shoulder.x + 14, shoulder.y + 38, pose.hand.x - 20, pose.hand.y + 16); ctx.stroke();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(pose.hand.x - 6, pose.hand.y + 4, 7.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(pose.hand.x - 20, pose.hand.y + 16, 7, 0, 7); ctx.fill();
  if (g.phase === 'caught' && g.catchCard) {
    // free arm raised, holding the catch up by the lip
    const hx = x + 78, hy = feet - 168;
    ctx.strokeStyle = '#d98e30'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(shoulder.x, shoulder.y);
    ctx.quadraticCurveTo(shoulder.x + 44, shoulder.y - 34, hx, hy + 6); ctx.stroke();
    ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.arc(hx, hy + 4, 7.5, 0, 7); ctx.fill();
    const sp = g.catchCard.species;
    const len = clamp(80 + g.catchCard.kg * 13, 92, 152);
    ctx.save(); ctx.translate(hx + 30, hy + len * 0.34);
    ctx.rotate(1.25 + Math.sin(g.time * 9) * 0.13);
    drawFish(ctx, sp, 0, 0, len, 1, Math.sin(g.time * 11));
    ctx.restore();
  }
  // the rod: cork handle, tapered blank bending under load, guides, reel
  const butt = { x: pose.hand.x - Math.cos(pose.angle) * 34, y: pose.hand.y - Math.sin(pose.angle) * 34 + 6 };
  const mid = { x: pose.hand.x + Math.cos(pose.angle) * pose.len * 0.55,
                y: pose.hand.y + Math.sin(pose.angle) * pose.len * 0.55 + pose.bend * 12 };
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y); ctx.lineTo(pose.hand.x + Math.cos(pose.angle) * 26, pose.hand.y + Math.sin(pose.angle) * 26); ctx.stroke();
  const rodGrad = ctx.createLinearGradient(pose.hand.x, pose.hand.y, pose.tip.x, pose.tip.y);
  rodGrad.addColorStop(0, '#7c3f2a'); rodGrad.addColorStop(1, '#e2543a');
  ctx.strokeStyle = rodGrad; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(pose.hand.x, pose.hand.y);
  ctx.quadraticCurveTo(mid.x, mid.y, pose.tip.x, pose.tip.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,227,0.85)'; ctx.lineWidth = 1.6;
  for (const t of [0.3, 0.55, 0.78, 0.94]) {
    const gx = lerp(lerp(pose.hand.x, mid.x, t), lerp(mid.x, pose.tip.x, t), t);
    const gy = lerp(lerp(pose.hand.y, mid.y, t), lerp(mid.y, pose.tip.y, t), t);
    ctx.beginPath(); ctx.arc(gx, gy + 3.4, 3.2 - t * 1.4, 0, 7); ctx.stroke();
  }
  // spinning reel under the handle
  const rx = pose.hand.x - 2, ry = pose.hand.y + 17;
  ctx.fillStyle = '#38618c'; ctx.beginPath(); ctx.arc(rx, ry, 10.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#9fc6e8'; ctx.beginPath(); ctx.arc(rx, ry, 6.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#241c44'; ctx.beginPath(); ctx.arc(rx, ry, 2.6, 0, 7); ctx.fill();
  const crankA = g.phase === 'reeling' && g.holding ? g.time * 14 : 0.8;
  ctx.strokeStyle = '#241c44'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + Math.cos(crankA) * 14, ry + Math.sin(crankA) * 14); ctx.stroke();
  ctx.fillStyle = '#e2543a';
  ctx.beginPath(); ctx.arc(rx + Math.cos(crankA) * 15, ry + Math.sin(crankA) * 15, 4, 0, 7); ctx.fill();
  return pose;
}

function drawLineAndBobber(ctx, g, pose) {
  const b = g.bobber;
  if (!b && g.phase !== 'reeling') return;
  let target = null, sag = 46;
  if (g.phase === 'reeling' && g.hooked) { target = { x: g.hooked.x - g.hooked.len * 0.44, y: g.hooked.y - 4 }; sag = 6 + (100 - g.tension) * 0.12; }
  else if (b) { target = { x: b.x, y: b.y }; sag = b.landed ? 52 : 14; }
  if (!target) return;
  ctx.strokeStyle = 'rgba(255,250,235,0.92)'; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(pose.tip.x, pose.tip.y);
  ctx.quadraticCurveTo((pose.tip.x + target.x) / 2, Math.max(pose.tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (b && g.phase !== 'reeling') {
    const dip = g.phase === 'bite' ? 9 + Math.sin(g.time * 22) * 2.5 : b.dip || 0;
    const bobY = b.y + dip + (b.landed ? Math.sin(g.time * 2.4 + b.x) * 2.2 : 0);
    // ripples around a landed bobber
    if (b.landed) {
      for (let i = 0; i < 3; i++) {
        const r = ((g.time * 26 + i * 17) % 52) + 6;
        ctx.strokeStyle = `rgba(190,242,255,${0.55 * (1 - r / 58)})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(b.x, SURFACE + 5, r, r * 0.26, 0, 0, 7); ctx.stroke();
      }
      // the hook and bait hanging below, where the fish can see it
      ctx.strokeStyle = 'rgba(255,250,235,0.55)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(b.x, bobY + 6); ctx.lineTo(b.x + Math.sin(g.time * 1.7) * 5, bobY + 58); ctx.stroke();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath(); ctx.ellipse(b.x + Math.sin(g.time * 1.7) * 5, bobY + 62, 5, 8, 0.4, 0, 7); ctx.fill();
    }
    // bobber: red top, white belly, stem with a glowing tip
    ctx.save(); ctx.translate(b.x, bobY); ctx.rotate(b.landed ? Math.sin(g.time * 2.4) * 0.14 : b.vx * 0.001);
    ctx.strokeStyle = '#8a4d1d'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -17); ctx.stroke();
    ctx.fillStyle = '#ffc94d'; ctx.beginPath(); ctx.arc(0, -19, 3.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff6e3'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#e2543a'; ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-3.4, -4.6, 3, 2, -0.6, 0, 7); ctx.fill();
    ctx.restore();
    if (g.phase === 'bite') {
      const pop = 1 + Math.sin(g.time * 16) * 0.12;
      ctx.save(); ctx.translate(b.x + 26, bobY - 52); ctx.scale(pop, pop);
      ctx.fillStyle = '#ffc94d';
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, 17); ctx.lineTo(-16, 32); ctx.lineTo(4, 19); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a4d1d'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.stroke();
      ctx.fillStyle = '#a63d40'; ctx.font = '900 30px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('!', 0, 11);
      ctx.restore();
    } else if (g.phase === 'waiting' && g.nibbles > 0) {
      ctx.fillStyle = 'rgba(255,246,227,0.92)';
      ctx.font = '900 22px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('· · ·', b.x + 24, bobY - 34 + Math.sin(g.time * 5) * 2);
    }
  }
}

function drawParticles(ctx, g) {
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(190,242,255,${0.6 * (1 - r.t)})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, SURFACE + 5, 8 + r.t * 74, (8 + r.t * 74) * 0.26, 0, 0, 7); ctx.stroke();
  }
  for (const pt of g.particles) {
    ctx.globalAlpha = clamp(1 - pt.t / pt.life, 0, 1);
    ctx.fillStyle = pt.color;
    if (pt.star) {
      ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.t * 6 + pt.seed);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rr = i % 2 ? pt.r * 0.42 : pt.r;
        const a = (i / 8) * Math.PI * 2;
        i === 0 ? ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    } else {
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 7); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.font = '800 21px "Trebuchet MS", system-ui, sans-serif'; ctx.textAlign = 'center';
  for (const f of g.floaters) {
    ctx.globalAlpha = clamp(1 - f.t / 1.6, 0, 1);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(24,17,48,0.85)';
    ctx.strokeText(f.text, f.x, f.y - f.t * 44);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - f.t * 44);
  }
  ctx.globalAlpha = 1;
}

export function drawWorld(ctx, g) {
  drawSky(ctx, g);
  drawHills(ctx, g);
  drawLighthouse(ctx, g);
  drawWater(ctx, g);
  // ambient fish, deeper ones darker and smaller
  const sorted = [...g.fish].sort((a, b) => a.depth - b.depth);
  for (const f of sorted) {
    const wag = Math.sin(g.time * (5 + f.speed * 0.08) + f.phase);
    drawFish(ctx, f.species, f.x, f.y + Math.sin(g.time * 0.9 + f.phase) * 5,
             f.len, f.dir, wag, { shadow: true, alpha: 0.55 + f.depth * 0.45 });
  }
  // the fish eyeing the bait swims up to the hook
  if ((g.phase === 'waiting' || g.phase === 'bite') && g.hooked) {
    const h = g.hooked;
    drawFish(ctx, h.species, h.x, h.y, h.len, h.dir, Math.sin(g.time * 7), { shadow: true, alpha: 0.96 });
  }
  drawSpotZone(ctx, g);
  drawPier(ctx, g);
  const pose = drawAngler(ctx, g);
  // hooked fish thrashing at the surface while reeling
  if (g.phase === 'reeling' && g.hooked) {
    const h = g.hooked;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(Math.sin(g.time * 10) * 0.35 - 0.25);
    drawFish(ctx, h.species, 0, 0, h.len, -1, Math.sin(g.time * 16));
    ctx.restore();
  }
  if (g.phase === 'reeling' && g.hooked && g.surgeWarn > 0) {
    const h = g.hooked, pop = 1 + Math.sin(g.time * 18) * 0.13;
    ctx.save(); ctx.translate(h.x + 44, h.y - 58); ctx.scale(pop, pop);
    ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(0, 0, 19, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-5, 15); ctx.lineTo(-14, 30); ctx.lineTo(4, 17); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7c2d3e'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 19, 0, 7); ctx.stroke();
    ctx.fillStyle = '#fff6e3'; ctx.font = '900 27px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('!', 0, 10);
    ctx.restore();
  }
  drawLineAndBobber(ctx, g, pose);
  drawParticles(ctx, g);
  // dusk vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(10,6,28,0)'); v.addColorStop(1, 'rgba(10,6,28,0.34)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
