// Interface: top bar, catch log, cast/tension meters, catch card, shop, day's end.
import { W, H, SPOTS, RODS, BAITS, PALETTE, speciesById } from './config.js';
import { clamp, lerp } from './random.js';
import { rodOf, baitOf, spotOf, buyGear, daySummary, say } from './state.js';
import { drawFish } from './fish.js';
import { sfx } from './sounds.js';

const FONT = '"Trebuchet MS", system-ui, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

function panel(ctx, x, y, w, h, r = 16) {
  ctx.save();
  ctx.shadowColor = 'rgba(8,4,24,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.restore();
  const sheen = ctx.createLinearGradient(x, y, x, y + h);
  sheen.addColorStop(0, 'rgba(255,220,160,0.13)'); sheen.addColorStop(0.4, 'rgba(255,220,160,0)');
  ctx.fillStyle = sheen; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
}
function coinIcon(ctx, x, y, r = 11) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 1, x, y, r);
  g.addColorStop(0, '#ffeeb0'); g.addColorStop(0.7, '#ffc94d'); g.addColorStop(1, '#d98e1e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a86a12'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#a86a12'; ctx.font = `900 ${r * 1.15}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('¢', x, y + 1);
  ctx.textBaseline = 'alphabetic';
}
function stars(ctx, x, y, n, size = 15, align = 'center') {
  ctx.save(); ctx.translate(x, y);
  const total = 5 * (size + 3);
  let sx = align === 'center' ? -total / 2 + size / 2 : size / 2;
  for (let i = 0; i < 5; i++, sx += size + 3) {
    ctx.fillStyle = i < n ? '#ffc94d' : 'rgba(255,246,227,0.22)';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 ? size * 0.44 : size * 0.95;
      const a = -Math.PI / 2 + (k / 10) * Math.PI * 2;
      k === 0 ? ctx.moveTo(sx + Math.cos(a) * rr, Math.sin(a) * rr)
              : ctx.lineTo(sx + Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function pill(ctx, x, y, w, h, fill = 'rgba(255,246,227,0.10)') {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,201,77,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
}

// Clickable regions, shared by drawing and input so they never disagree.
export function hudButtons(g) {
  const btns = [
    { id:'shop', x: 1136, y: 10, w: 128, h: 38 },
    { id:'mute', x: 1088, y: 10, w: 40, h: 38 },
  ];
  SPOTS.forEach((s, i) => btns.push({ id:`spot${i}`, x: 16 + i * 172, y: 656, w: 162, h: 50 }));
  if (g.phase === 'shop') {
    btns.push({ id:'closeShop', x: 918, y: 96, w: 44, h: 44 });
    RODS.forEach((r, i) => btns.push({ id:`rod${i}`, x: 356, y: 196 + i * 118, w: 272, h: 104 }));
    BAITS.forEach((b, i) => btns.push({ id:`bait${i}`, x: 652, y: 196 + i * 118, w: 272, h: 104 }));
  }
  if (g.phase === 'dayEnd') btns.push({ id:'again', x: 520, y: 548, w: 240, h: 54 });
  if (g.phase === 'caught') btns.push({ id:'dismiss', x: 520, y: 120, w: 460, h: 330 });
  return btns;
}

export function handleHudClick(g, x, y) {
  const btn = hudButtons(g).find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (!btn) return false;
  if (btn.id === 'shop') {
    if (g.phase !== 'shop' && g.phase !== 'dayEnd') { g.phaseBeforeShop = g.phase; g.phase = 'shop'; }
    else if (g.phase === 'shop') g.phase = g.phaseBeforeShop === 'shop' ? 'idle' : g.phaseBeforeShop;
  } else if (btn.id === 'closeShop') g.phase = g.phaseBeforeShop;
  else if (btn.id === 'mute') { g.muted = !g.muted; }
  else if (btn.id.startsWith('spot')) {
    const i = Number(btn.id.slice(4));
    if (['idle', 'charging'].includes(g.phase)) {
      g.spot = i; say(g, `${SPOTS[i].name}: ${SPOTS[i].note}.`);
    }
  } else if (btn.id.startsWith('rod') || btn.id.startsWith('bait')) {
    const kind = btn.id.startsWith('rod') ? 'rod' : 'bait';
    const idx = Number(btn.id.slice(kind.length));
    const res = buyGear(g, kind, idx);
    if (res === 'bought') { sfx.buy(); say(g, `${(kind === 'rod' ? RODS : BAITS)[idx].name} — yours, and equipped.`); }
    else if (res === 'equipped') sfx.coin();
    else { sfx.denied(); say(g, 'Not enough coins yet — the cove provides.'); }
  } else if (btn.id === 'again') { g.wantNewDay = true; }
  else if (btn.id === 'dismiss') { g.wantDismiss = true; }
  return true;
}

function drawTopBar(ctx, g) {
  ctx.fillStyle = 'rgba(18,12,40,0.88)'; ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = 'rgba(255,201,77,0.55)'; ctx.fillRect(0, 58, W, 2);
  // title with a little lantern
  ctx.save(); ctx.translate(30, 29);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
  glow.addColorStop(0, 'rgba(255,205,100,0.8)'); glow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(-6, -10, 12, 20);
  ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 2; ctx.strokeRect(-6, -10, 12, 20);
  ctx.fillStyle = '#2c2148'; ctx.fillRect(-8, -14, 16, 4); ctx.fillRect(-8, 10, 16, 4);
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 27px ${SERIF}`;
  ctx.fillText('Lantern Cove', 52, 30);
  ctx.fillStyle = 'rgba(255,233,168,0.85)'; ctx.font = `600 12.5px ${FONT}`;
  ctx.fillText('ONE DUSK · ONE PIER · EVERY FISH COUNTS', 53, 49);
  // coins + catch count + gear
  pill(ctx, 336, 10, 138, 38);
  coinIcon(ctx, 360, 29, 12);
  ctx.fillStyle = '#ffe9a8'; ctx.font = `800 21px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillText(String(g.coins), 380, 37);
  pill(ctx, 486, 10, 152, 38);
  drawFish(ctx, speciesById('perch'), 518, 29, 44, 1, 0.3);
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 20px ${FONT}`;
  ctx.fillText(`${g.log.length} caught`, 544, 37);
  pill(ctx, 646, 10, 272, 38);
  ctx.fillStyle = 'rgba(255,246,227,0.92)'; ctx.font = `700 15.5px ${FONT}`;
  ctx.fillText(`${rodOf(g).name} · ${baitOf(g).name}`, 662, 35);
  // dusk timer: a sun sliding along its arc
  const mins = Math.floor(g.dayLeft / 60), secs = Math.floor(g.dayLeft % 60);
  pill(ctx, 930, 10, 146, 38, g.dayLeft < 20 ? 'rgba(251,113,133,0.30)' : 'rgba(255,246,227,0.10)');
  const p = 1 - g.dayLeft / 150;
  ctx.strokeStyle = 'rgba(255,201,77,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(962, 40, 17, Math.PI, 0); ctx.stroke();
  const sa = Math.PI + p * Math.PI;
  ctx.fillStyle = '#ffb35c';
  ctx.beginPath(); ctx.arc(962 + Math.cos(sa) * 17, 40 + Math.sin(sa) * 17, 5.5, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 20px ${FONT}`;
  ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}`, 990, 37);
  // mute + shop buttons
  pill(ctx, 1088, 10, 40, 38);
  ctx.fillStyle = PALETTE.cream; ctx.font = `700 17px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(g.muted ? '✕' : '♪', 1108, 36);
  const shopHot = g.phase === 'shop';
  pill(ctx, 1136, 10, 128, 38, shopHot ? 'rgba(255,201,77,0.85)' : 'rgba(255,201,77,0.20)');
  ctx.fillStyle = shopHot ? '#3a2a10' : '#ffe9a8'; ctx.font = `800 18px ${FONT}`;
  ctx.fillText('⚓ Shop  B', 1200, 36);
}

function drawLog(ctx, g) {
  const x = 1008, y = 72, w = 258;
  const h = g.log.length ? 128 + Math.min(g.log.length, 7) * 41 : 300;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 20px ${SERIF}`;
  ctx.fillText('Catch Log', x + 18, y + 34);
  pill(ctx, x + w - 76, y + 12, 58, 28, 'rgba(255,201,77,0.22)');
  ctx.fillStyle = '#ffe9a8'; ctx.font = `800 16px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(`× ${g.log.length}`, x + w - 47, y + 32);
  ctx.strokeStyle = 'rgba(255,201,77,0.4)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x + 16, y + 48); ctx.lineTo(x + w - 16, y + 48); ctx.stroke();
  const rows = g.log.slice(-7).reverse();
  if (!rows.length) {
    ctx.fillStyle = 'rgba(255,246,227,0.65)'; ctx.font = `600 15px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('No fish yet.', x + w / 2, y + 110);
    ctx.fillText('The cove is waiting…', x + w / 2, y + 134);
    drawFish(ctx, speciesById('koi'), x + w / 2, y + 182, 94, 1, Math.sin(g.time * 4), { alpha: 0.5 });
  }
  rows.forEach((e, i) => {
    const ry = y + 62 + i * 41;
    if (i === 0 && g.log.length) {
      ctx.fillStyle = 'rgba(255,201,77,0.13)';
      ctx.beginPath(); ctx.roundRect(x + 8, ry - 4, w - 16, 38, 9); ctx.fill();
    }
    drawFish(ctx, speciesById(e.speciesId), x + 40, ry + 15, 52, 1, 0.25);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.cream; ctx.font = `700 ${e.name.length > 14 ? 13.5 : 15}px ${FONT}`;
    ctx.fillText(e.name, x + 74, ry + 13);
    ctx.fillStyle = 'rgba(255,246,227,0.7)'; ctx.font = `600 13px ${FONT}`;
    ctx.fillText(`${e.kg.toFixed(2)} kg`, x + 74, ry + 30);
    stars(ctx, x + 145, ry + 24, e.stars, 6.5, 'left');
    coinIcon(ctx, x + w - 52, ry + 15, 9);
    ctx.fillStyle = '#ffe9a8'; ctx.font = `800 15px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(String(e.coins), x + w - 38, ry + 20);
  });
  // what the day was worth, pinned to the foot of the log
  const fy = y + h - 58;
  ctx.strokeStyle = 'rgba(255,201,77,0.4)';
  ctx.beginPath(); ctx.moveTo(x + 16, fy); ctx.lineTo(x + w - 16, fy); ctx.stroke();
  const totalKg = g.log.reduce((s, e) => s + e.kg, 0);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,246,227,0.8)'; ctx.font = `700 14px ${FONT}`;
  ctx.fillText('DAY\u2019S WORTH', x + 18, fy + 24);
  ctx.fillStyle = 'rgba(255,246,227,0.65)'; ctx.font = `600 13px ${FONT}`;
  ctx.fillText(`${totalKg.toFixed(1)} kg of fish`, x + 18, fy + 44);
  ctx.fillStyle = '#ffe9a8'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(String(g.earned), x + w - 16, fy + 37);
  coinIcon(ctx, x + w - 46 - ctx.measureText(String(g.earned)).width, fy + 28, 12);
  ctx.textAlign = 'left';
}

function drawSpotChips(ctx, g) {
  if (g.phase === 'reeling') return;
  SPOTS.forEach((s, i) => {
    const x = 16 + i * 172, y = 656, w = 162, h = 50;
    const active = g.spot === i;
    ctx.fillStyle = active ? 'rgba(255,201,77,0.92)' : 'rgba(24,17,48,0.80)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 13); ctx.fill();
    ctx.strokeStyle = active ? '#ffe9a8' : 'rgba(255,201,77,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? '#3a2a10' : PALETTE.cream; ctx.font = `800 15.5px ${FONT}`;
    ctx.fillText(`${s.key}  ${s.name}`, x + 13, y + 22);
    ctx.fillStyle = active ? 'rgba(58,42,16,0.8)' : 'rgba(255,246,227,0.66)';
    ctx.font = `600 11.5px ${FONT}`;
    ctx.fillText(s.note, x + 13, y + 40);
  });
}

function drawMeters(ctx, g) {
  if (g.phase === 'charging') {
    const x = 360, y = 636, w = 560, h = 30;
    panel(ctx, x - 18, y - 44, w + 36, 96, 16);
    ctx.fillStyle = PALETTE.cream; ctx.font = `800 16px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText('CAST POWER', x, y - 18);
    ctx.fillStyle = 'rgba(255,233,168,0.9)'; ctx.textAlign = 'right';
    ctx.fillText(`release in the gold for ${spotOf(g).name}`, x + w, y - 18);
    ctx.fillStyle = 'rgba(255,246,227,0.14)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 15); ctx.fill();
    const [p0, p1] = spotOf(g).power;
    ctx.fillStyle = 'rgba(255,201,77,0.55)';
    ctx.beginPath(); ctx.roundRect(x + w * p0 / 100, y, w * (p1 - p0) / 100, h, 8); ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#2dd4bf'); grad.addColorStop(0.6, '#ffc94d'); grad.addColorStop(1, '#fb7185');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(x, y, Math.max(16, w * g.power / 100), h, 15); ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,227,0.7)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 15); ctx.stroke();
  }
  if (g.phase === 'reeling' && g.hooked) {
    const x = 360, w = 560;
    panel(ctx, x - 18, 552, w + 36, 140, 16);
    // line remaining
    ctx.fillStyle = PALETTE.cream; ctx.font = `800 15px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(`${g.hooked.species.name} · ${g.hooked.kg.toFixed(2)} kg`, x, 578);
    ctx.textAlign = 'right';
    ctx.fillStyle = g.surgeWarn > 0 ? '#fb7185' : 'rgba(255,233,168,0.9)';
    ctx.fillText(g.surge > 0 ? 'SURGING — EASE OFF!' : g.surgeWarn > 0 ? '⚠ about to surge…' : 'hold to reel · release to ease', x + w, 578);
    ctx.fillStyle = 'rgba(255,246,227,0.14)';
    ctx.beginPath(); ctx.roundRect(x, 588, w, 14, 7); ctx.fill();
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath(); ctx.roundRect(x, 588, w * (1 - clamp(g.reelDist, 0, 1)), 14, 7); ctx.fill();
    drawFish(ctx, g.hooked.species, x + w * clamp(g.reelDist, 0, 1), 595, 42, -1, Math.sin(g.time * 14));
    ctx.fillStyle = 'rgba(255,246,227,0.75)'; ctx.font = `700 12px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText('PIER', x, 618); ctx.textAlign = 'right'; ctx.fillText('OPEN WATER', x + w, 618);
    // tension bar with the rod's green zone
    const ty = 630, th = 26, green = rodOf(g).green;
    const zx = x + w * (50 - green / 2) / 100, zw = w * green / 100;
    ctx.fillStyle = 'rgba(251,113,133,0.35)';
    ctx.beginPath(); ctx.roundRect(x, ty, w, th, 13); ctx.fill();
    ctx.fillStyle = 'rgba(74,222,128,0.75)';
    ctx.beginPath(); ctx.roundRect(zx, ty, zw, th, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,201,77,0.5)';
    ctx.fillRect(x + w * 0.82, ty, w * 0.18, th);
    const nx = x + w * clamp(g.tension, 0, 100) / 100;
    const inGreen = g.tension >= 50 - green / 2 && g.tension <= 50 + green / 2;
    ctx.fillStyle = g.tension > 82 ? '#fb7185' : inGreen ? '#4ade80' : '#ffc94d';
    ctx.beginPath(); ctx.roundRect(nx - 7, ty - 5, 14, th + 10, 6); ctx.fill();
    ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = PALETTE.cream; ctx.font = `800 13px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('LINE TENSION — keep the needle in the green', x + w / 2, ty + th + 24);
  }
}

function drawMessage(ctx, g) {
  if (!g.message || ['shop', 'dayEnd', 'caught'].includes(g.phase)) return;
  const age = g.time - g.messageAt;
  ctx.font = `700 17px ${FONT}`;
  const w = ctx.measureText(g.message).width + 44;
  const x = 640 - w / 2, y = g.phase === 'reeling' ? 500 : 596;
  ctx.globalAlpha = clamp(1.4 - Math.max(0, age - 4) / 2, 0.55, 1);
  panel(ctx, x, y, w, 40, 20);
  ctx.fillStyle = PALETTE.cream; ctx.textAlign = 'center';
  ctx.fillText(g.message, 640, y + 26);
  ctx.globalAlpha = 1;
}

function drawCatchCard(ctx, g) {
  if (g.phase !== 'caught' || !g.catchCard) return;
  const c = g.catchCard;
  const pop = clamp((g.time - c.at) * 3.2, 0, 1);
  const scale = 0.82 + 0.18 * (1 - Math.pow(1 - pop, 3));
  ctx.save(); ctx.translate(750, 285); ctx.scale(scale, scale); ctx.translate(-750, -285);
  panel(ctx, 520, 120, 460, 330, 22);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = `800 17px ${FONT}`;
  ctx.fillText(c.isBest ? '★ BEST CATCH OF THE DUSK ★' : 'CAUGHT!', 750, 156);
  // spotlight behind the fish
  const spot = ctx.createRadialGradient(750, 238, 8, 750, 238, 168);
  spot.addColorStop(0, 'rgba(255,220,150,0.4)'); spot.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = spot; ctx.beginPath(); ctx.arc(750, 238, 168, 0, 7); ctx.fill();
  const len = clamp(176 + c.kg * 20, 196, 262);
  drawFish(ctx, c.species, 750, 234 + Math.sin(g.time * 3) * 4, len, 1, Math.sin(g.time * 8), { glow: c.stars >= 5 });
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 34px ${SERIF}`;
  ctx.fillText(c.species.name, 750, 348);
  stars(ctx, 750, 374, c.stars, 13);
  ctx.font = `700 19px ${FONT}`; ctx.fillStyle = 'rgba(255,246,227,0.92)';
  ctx.fillText(`${c.kg.toFixed(2)} kg`, 668, 416);
  coinIcon(ctx, 742, 409, 12);
  ctx.fillStyle = '#ffe9a8'; ctx.font = `900 23px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillText(`+${c.coins}`, 760, 417);
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,246,227,0.65)';
  ctx.font = `600 14px ${FONT}`;
  ctx.fillText(`catch #${g.log.length} in the log · click to cast again`, 750, 440);
  ctx.restore();
}

function drawGearCard(ctx, g, item, kind, i, x, y) {
  const w = 272, h = 104;
  const owned = (kind === 'rod' ? g.ownedRods : g.ownedBaits)[i];
  const equipped = (kind === 'rod' ? g.rod : g.bait) === i;
  const afford = g.coins >= item.price;
  ctx.fillStyle = equipped ? 'rgba(255,201,77,0.20)' : 'rgba(255,246,227,0.07)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 15); ctx.fill();
  ctx.strokeStyle = equipped ? '#ffc94d' : 'rgba(255,246,227,0.22)';
  ctx.lineWidth = equipped ? 2.4 : 1.4; ctx.stroke();
  // little icon: a rod leaning, or a bait jar
  ctx.save(); ctx.translate(x + 44, y + 52);
  if (kind === 'rod') {
    ctx.strokeStyle = ['#a8845c', '#38618c', '#e8a13c'][i]; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, 34); ctx.quadraticCurveTo(2, -6, 30, -38); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,235,0.8)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(30, -38); ctx.quadraticCurveTo(36, -12, 32, 8); ctx.stroke();
    ctx.fillStyle = '#e2543a'; ctx.beginPath(); ctx.arc(32, 12, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#9fc6e8'; ctx.beginPath(); ctx.arc(-14, 22, 7, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(159,198,232,0.35)';
    ctx.beginPath(); ctx.roundRect(-19, -22, 38, 52, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#a63d40'; ctx.fillRect(-21, -30, 42, 10);
    if (i === 0) { ctx.strokeStyle = '#e8a0a8'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 8, 11, 0.4, 4.6); ctx.stroke(); }
    else if (i === 1) { ctx.fillStyle = '#7ef0d4';
      for (const [dx, dy] of [[-7, 2], [7, 12], [0, -8]]) { ctx.beginPath(); ctx.arc(dx, dy, 5.5, 0, 7); ctx.fill(); } }
    else { ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.ellipse(0, 4, 13, 6.5, -0.5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#d98e1e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(12, 12, 7, 0, 4); ctx.stroke(); }
  }
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 18px ${FONT}`;
  ctx.fillText(item.name, x + 84, y + 32);
  ctx.fillStyle = 'rgba(255,246,227,0.72)'; ctx.font = `600 13.5px ${FONT}`;
  ctx.fillText(item.note, x + 84, y + 54);
  // price / state button
  const bx = x + 84, by = y + 66, bw = 168, bh = 28;
  ctx.fillStyle = equipped ? '#4ade80' : owned ? 'rgba(255,246,227,0.18)' : afford ? '#ffc94d' : 'rgba(251,113,133,0.35)';
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill();
  ctx.textAlign = 'center'; ctx.font = `800 15px ${FONT}`;
  if (equipped) { ctx.fillStyle = '#173a22'; ctx.fillText('✓ EQUIPPED', bx + bw / 2, by + 19); }
  else if (owned) { ctx.fillStyle = PALETTE.cream; ctx.fillText('Equip', bx + bw / 2, by + 19); }
  else {
    ctx.fillStyle = afford ? '#3a2a10' : '#ffd7de';
    ctx.fillText(`Buy · ${item.price} coins`, bx + bw / 2, by + 19);
  }
}

function drawShop(ctx, g) {
  if (g.phase !== 'shop') return;
  ctx.fillStyle = 'rgba(10,6,28,0.45)'; ctx.fillRect(0, 58, 1000, H - 58);
  panel(ctx, 316, 84, 664, 496, 22);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 31px ${SERIF}`;
  ctx.fillText('⚓  Tackle Shop', 348, 132);
  ctx.fillStyle = 'rgba(255,246,227,0.75)'; ctx.font = `600 15px ${FONT}`;
  ctx.fillText('Gear changes the cast: wider green zones, sooner bites, rarer fish.', 348, 158);
  ctx.fillStyle = '#ffe9a8'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(String(g.coins), 906, 129);
  coinIcon(ctx, 878 - ctx.measureText(String(g.coins)).width, 120, 13);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,246,227,0.25)';
  ctx.beginPath(); ctx.arc(940, 118, 20, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 19px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText('✕', 940, 125);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9a8'; ctx.font = `800 16px ${FONT}`;
  ctx.fillText('RODS — tension & reel', 356, 186);
  ctx.fillText('BAIT — bites & rarity', 652, 186);
  RODS.forEach((r, i) => drawGearCard(ctx, g, r, 'rod', i, 356, 196 + i * 118));
  BAITS.forEach((b, i) => drawGearCard(ctx, g, b, 'bait', i, 652, 196 + i * 118));
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,246,227,0.7)';
  ctx.font = `600 14.5px ${FONT}`;
  ctx.fillText(`Day's earnings so far: ${g.earned} coins from ${g.log.length} fish · press B or ✕ to return to the pier`, 648, 566);
}

function drawDayEnd(ctx, g) {
  if (g.phase !== 'dayEnd') return;
  const s = daySummary(g);
  ctx.fillStyle = 'rgba(10,6,28,0.5)'; ctx.fillRect(0, 58, 1000, H - 58);
  panel(ctx, 316, 84, 664, 540, 22);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = `800 17px ${FONT}`;
  ctx.fillText('✦  THE LANTERNS TAKE OVER  ✦', 648, 126);
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 40px ${SERIF}`;
  ctx.fillText('What the day was worth', 648, 168);
  if (s.best) {
    const sp = speciesById(s.best.speciesId);
    const glow = ctx.createRadialGradient(648, 248, 8, 648, 248, 170);
    glow.addColorStop(0, 'rgba(255,220,150,0.38)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(648, 248, 170, 0, 7); ctx.fill();
    drawFish(ctx, sp, 648, 248, clamp(200 + s.best.kg * 24, 220, 350), 1, Math.sin(g.time * 6), { glow: sp.stars >= 5 });
    ctx.fillStyle = PALETTE.cream; ctx.font = `700 19px ${FONT}`;
    ctx.fillText(`Best catch: ${s.best.name} · ${s.best.kg.toFixed(2)} kg · ${s.best.coins} coins`, 648, 330);
    stars(ctx, 648, 356, s.best.stars, 11);
  } else {
    ctx.fillStyle = 'rgba(255,246,227,0.8)'; ctx.font = `700 20px ${FONT}`;
    ctx.fillText('An empty bucket tonight — the cove keeps its secrets.', 648, 270);
  }
  const stats = [
    ['Fish caught', String(s.count)],
    ['Total weight', `${s.totalKg.toFixed(1)} kg`],
    ['Species seen', `${s.speciesSeen} / 6`],
    ['Coins earned', String(s.earned)],
  ];
  stats.forEach(([label, value], i) => {
    const x = 356 + i * 152, y = 392;
    ctx.fillStyle = 'rgba(255,246,227,0.08)';
    ctx.beginPath(); ctx.roundRect(x, y, 140, 84, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,201,77,0.35)'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = `900 30px ${FONT}`;
    ctx.fillText(value, x + 70, y + 42);
    ctx.fillStyle = 'rgba(255,246,227,0.75)'; ctx.font = `700 13.5px ${FONT}`;
    ctx.fillText(label.toUpperCase(), x + 70, y + 66);
  });
  ctx.fillStyle = 'rgba(255,246,227,0.85)'; ctx.font = `600 15.5px ${FONT}`;
  ctx.fillText(`Spent on gear: ${s.spent} · coins in pocket: ${s.coins} · full log on the right →`, 648, 516);
  ctx.fillStyle = '#ffc94d';
  ctx.beginPath(); ctx.roundRect(520, 548, 256, 54, 27); ctx.fill();
  ctx.fillStyle = '#3a2a10'; ctx.font = `900 20px ${FONT}`;
  ctx.fillText('↻  Fish another dusk', 648, 582);
}

function drawIntro(ctx, g) {
  if (g.started || g.shot) return;
  ctx.fillStyle = 'rgba(10,6,28,0.42)'; ctx.fillRect(0, 58, 1000, H - 58);
  panel(ctx, 400, 118, 560, 400, 24);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = `800 16px ${FONT}`;
  ctx.fillText('✦  A DUSK FISHING GAME  ✦', 680, 162);
  ctx.fillStyle = PALETTE.cream; ctx.font = `800 52px ${SERIF}`;
  ctx.fillText('Lantern Cove', 680, 216);
  ctx.font = `600 17px ${FONT}`; ctx.fillStyle = 'rgba(255,246,227,0.9)';
  const lines = [
    'Hold & release to cast into the marked water.',
    'Nibbles tease — strike only on the big dip!',
    'Hold to reel, ease off when the fish surges.',
    'Log every catch, spend coins on rods & bait,',
    'and see what the day was worth by dark.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 680, 258 + i * 27));
  ctx.fillStyle = '#ffc94d';
  ctx.beginPath(); ctx.roundRect(560, 412, 240, 56, 28); ctx.fill();
  ctx.fillStyle = '#3a2a10'; ctx.font = `900 21px ${FONT}`;
  ctx.fillText('🎣  Start fishing', 680, 448);
  ctx.fillStyle = 'rgba(255,246,227,0.65)'; ctx.font = `600 13.5px ${FONT}`;
  ctx.fillText('Mouse or Space · 1/2/3 spots · B shop · M mute', 680, 496);
}

export function drawHud(ctx, g) {
  drawSpotChips(ctx, g);
  drawLog(ctx, g);
  drawMeters(ctx, g);
  drawMessage(ctx, g);
  drawCatchCard(ctx, g);
  drawShop(ctx, g);
  drawDayEnd(ctx, g);
  drawIntro(ctx, g);
  drawTopBar(ctx, g);
  // controls hint, bottom right under the log
  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,246,227,0.62)';
  ctx.font = `600 13px ${FONT}`;
  ctx.fillText('Hold/release: cast & reel · Click: strike', 1266, 690);
  ctx.fillText('1/2/3 spots · B shop · R new dusk', 1266, 710);
}
