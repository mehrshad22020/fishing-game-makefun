// Boot: canvas sizing, the render loop, and screenshot staging.
import { W, H } from './config.js';
import { newGame } from './state.js';
import { spawnAmbient } from './fish.js';
import { drawWorld } from './scenery.js';
import { drawHud } from './hud.js';
import { updateGame } from './gameplay.js';
import { attachControls } from './controls.js';
import { stageShot } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const g = newGame(seed);
spawnAmbient(g);
const shot = params.get('shot');
if (shot) stageShot(g, shot);
attachControls(canvas, g);
window.__game = g; // handy for play-testing in the console

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now(), frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updateGame(g, g.shot ? (frames < 26 ? 1 / 60 : 0) : dt); // pre-roll staged particles, then hold
  const sx = canvas.width / W, sy = canvas.height / H;
  const s = Math.min(sx, sy);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#14102b'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const ox = (canvas.width - W * s) / 2, oy = (canvas.height - H * s) / 2;
  const shakeX = g.shake > 0 ? (Math.random() - 0.5) * g.shake * 14 : 0;
  const shakeY = g.shake > 0 ? (Math.random() - 0.5) * g.shake * 10 : 0;
  ctx.setTransform(s, 0, 0, s, ox + shakeX * s, oy + shakeY * s);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  drawWorld(ctx, g);
  drawHud(ctx, g);
  ctx.restore();
  frames++;
  if (g.shot && frames >= 30) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
