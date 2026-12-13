// Keyboard + mouse: one hold/release button fishes, keys pick spots and shop.
import { W, H, SPOTS } from './config.js';
import { clamp } from './random.js';
import { say } from './state.js';
import { pressAction, releaseAction, newDay, dismissCatch } from './gameplay.js';
import { handleHudClick } from './hud.js';
import { ensureAudio, setMuted } from './sounds.js';

export function attachControls(canvas, g) {
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  };
  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    g.mouse = p;
    // mouse height aims the cast: higher mouse, higher arc
    g.aim = clamp(-0.35 - (430 - p.y) / 620, -1.18, -0.35);
  });
  canvas.addEventListener('pointerdown', (e) => {
    ensureAudio();
    const p = toGame(e);
    if (!g.started) { g.started = true; return; }
    if (handleHudClick(g, p.x, p.y)) { afterHud(g); return; }
    if (g.phase === 'shop' || g.phase === 'dayEnd') return;
    g.holding = true;
    pressAction(g);
  });
  const release = () => { g.holding = false; releaseAction(g); };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointerleave', release);

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    ensureAudio();
    const k = e.key.toLowerCase();
    if (!g.started) { g.started = true; return; }
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      if (g.phase === 'dayEnd') { newDay(g); return; }
      if (g.phase === 'shop') return;
      g.holding = true; pressAction(g);
    } else if (k >= '1' && k <= '3') {
      const i = Number(k) - 1;
      if (['idle', 'charging'].includes(g.phase)) {
        g.spot = i; say(g, `${SPOTS[i].name}: ${SPOTS[i].note}.`);
      }
    } else if (k === 'b') {
      if (g.phase === 'shop') g.phase = g.phaseBeforeShop;
      else if (g.phase !== 'dayEnd') { g.phaseBeforeShop = g.phase; g.phase = 'shop'; }
    } else if (k === 'm') { g.muted = !g.muted; setMuted(g.muted); }
    else if (k === 'r') { newDay(g); }
    else if (k === 'escape' && g.phase === 'shop') g.phase = g.phaseBeforeShop;
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') { g.holding = false; releaseAction(g); }
  });

  function afterHud(g) {
    setMuted(g.muted);
    if (g.wantNewDay) { g.wantNewDay = false; newDay(g); }
    if (g.wantDismiss) { g.wantDismiss = false; dismissCatch(g); }
  }
}
