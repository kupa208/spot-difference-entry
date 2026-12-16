// Twin Lanterns: a five-picture spot-the-difference hunt through an original
// night market. This file owns the campaign state, input, scoring and the
// storybook frame around the two paintings in scenes.js.

import { LEVELS, PANEL_W, PANEL_H, paintPanel } from './scenes.js';
import {
  INK, CREAM, GOLD, CORAL, TEAL, JADE, PLUM, seeded, rr, fillRR, circle,
  ellipse, line, poly, text, glowDot, lantern, starShape, shade,
} from './art.js';
import {
  unlockAudio, toggleMute, isMuted, playFind, playMiss, playHint,
  playClick, playFanfare, playTick,
} from './audio.js';

const W = 1280;
const H = 720;
const PANELS = [
  { x: 28, y: 128, altered: false, label: 'FIRST PICTURE' },
  { x: 668, y: 128, altered: true, label: 'SECOND PICTURE' },
];
const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const query = new URLSearchParams(location.search);
const shotMode = query.get('shot');

const game = {
  state: 'title',
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  timeLeft: LEVELS[0].time,
  score: 0,
  scoreAtLevelStart: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  hintId: null,
  hintUntil: 0,
  message: 'Click either picture where the two scenes disagree.',
  messageUntil: 0,
  zoom: false,
  mouse: { x: -100, y: -100, inside: false },
  keyboard: { active: false, panel: 0, x: PANEL_W / 2, y: PANEL_H / 2 },
  particles: [],
  wrongMarks: [],
  shakeUntil: 0,
  unlocked: loadProgress(),
  stars: {},
  lastTickSecond: -1,
  startedAt: performance.now(),
};

function loadProgress() {
  try {
    const n = Number(localStorage.getItem('twin-lanterns-unlocked'));
    return Number.isFinite(n) ? Math.max(0, Math.min(LEVELS.length - 1, n)) : 0;
  } catch {
    return 0;
  }
}

function saveProgress() {
  try { localStorage.setItem('twin-lanterns-unlocked', String(game.unlocked)); } catch { /* private mode */ }
}

function level() { return LEVELS[game.levelIndex]; }
function remaining() { return level().diffs.length - game.found.size; }
function now() { return performance.now(); }

export function startLevel(index, keepScore = true) {
  game.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  game.state = 'play';
  game.found = new Set();
  game.foundAt = new Map();
  game.timeLeft = level().time;
  game.combo = 0;
  game.bestCombo = 0;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.hintId = null;
  game.particles = [];
  game.wrongMarks = [];
  game.zoom = false;
  game.lastTickSecond = -1;
  if (!keepScore) game.score = 0;
  game.scoreAtLevelStart = game.score;
  game.message = `${level().diffs.length} differences are hiding in ${level().name}.`;
  game.messageUntil = now() + 3600;
}

function restartLevel() {
  game.score = game.scoreAtLevelStart;
  startLevel(game.levelIndex, true);
}

function finishLevel() {
  const timeBonus = Math.round(game.timeLeft) * 8;
  const cleanBonus = game.mistakes === 0 ? 300 : game.mistakes <= 2 ? 120 : 0;
  game.score += timeBonus + cleanBonus;
  game.lastBonus = timeBonus + cleanBonus;
  const quality = game.timeLeft / level().time - game.mistakes * 0.06 - game.hintsUsed * 0.08;
  game.stars[game.levelIndex] = quality > 0.42 ? 3 : quality > 0.16 ? 2 : 1;
  game.unlocked = Math.max(game.unlocked, Math.min(LEVELS.length - 1, game.levelIndex + 1));
  saveProgress();
  game.state = game.levelIndex === LEVELS.length - 1 ? 'campaign' : 'complete';
  playFanfare();
  burst(640, 350, 70, [GOLD, CORAL, TEAL, '#ff8fab', CREAM]);
}

function burst(x, y, count, colors) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 230;
    game.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 70,
      born: now(),
      life: 650 + Math.random() * 750,
      color: colors[i % colors.length],
      size: 2 + Math.random() * 4,
      star: Math.random() > 0.72,
    });
  }
}

export function chooseDifference(panelIndex, x, y) {
  if (game.state !== 'play') return null;
  const hit = level().diffs
    .filter((diff) => !game.found.has(diff.id))
    .map((diff) => ({ diff, dist: Math.hypot(x - diff.x, y - diff.y) }))
    .filter(({ diff, dist }) => dist <= diff.r + 12)
    .sort((a, b) => a.dist - b.dist)[0];

  if (hit) {
    const diff = hit.diff;
    game.found.add(diff.id);
    game.foundAt.set(diff.id, now());
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = 120 + Math.min(game.combo - 1, 7) * 25;
    game.score += gained;
    if (game.hintId === diff.id) game.hintId = null;
    game.message = `${diff.label}.  +${gained}${game.combo > 1 ? `   combo x${game.combo}` : ''}`;
    game.messageUntil = now() + 3000;
    playFind(game.combo);
    PANELS.forEach((panel) => burst(panel.x + diff.x, panel.y + diff.y, 18, [GOLD, CREAM, level().accent]));
    if (remaining() === 0) finishLevel();
    return diff;
  }

  // Clicking an already marked difference is harmless.
  const already = level().diffs.some((diff) => game.found.has(diff.id) && Math.hypot(x - diff.x, y - diff.y) <= diff.r + 8);
  if (already) {
    game.message = 'That lantern is already lit. Keep hunting.';
    game.messageUntil = now() + 1800;
    return null;
  }

  game.mistakes += 1;
  game.combo = 0;
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  game.score = Math.max(game.scoreAtLevelStart, game.score - 30);
  game.wrongMarks.push({ panel: panelIndex, x, y, born: now() });
  game.shakeUntil = now() + 260;
  game.message = 'Not there. Five seconds drift away with the river.';
  game.messageUntil = now() + 2200;
  playMiss();
  if (game.timeLeft <= 0) game.state = 'failed';
  return null;
}

function useHint() {
  if (game.state !== 'play' || game.hintsLeft <= 0) return;
  const choices = level().diffs.filter((diff) => !game.found.has(diff.id));
  if (!choices.length) return;
  const diff = choices[Math.floor(Math.random() * choices.length)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.hintId = diff.id;
  game.hintUntil = now() + 4200;
  game.score = Math.max(game.scoreAtLevelStart, game.score - 75);
  game.message = 'A firefly circles one hidden difference.';
  game.messageUntil = now() + 2800;
  playHint();
}

function update(dt) {
  if (game.state === 'play' && !shotMode) {
    game.timeLeft -= dt;
    const second = Math.ceil(game.timeLeft);
    if (game.timeLeft <= 30 && second !== game.lastTickSecond && second > 0) {
      game.lastTickSecond = second;
      playTick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.state = 'failed';
      playMiss();
    }
  }
  const t = now();
  game.particles = game.particles.filter((p) => t - p.born < p.life);
  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.vx *= 0.985;
  }
  game.wrongMarks = game.wrongMarks.filter((m) => t - m.born < 750);
  if (game.hintId && t > game.hintUntil) game.hintId = null;
}

// ---------------------------------------------------------------------------
// The storybook frame
// ---------------------------------------------------------------------------

function paintBackdrop() {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#19102f');
  g.addColorStop(0.55, '#241631');
  g.addColorStop(1, '#120d22');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const rnd = seeded(2026);
  for (let i = 0; i < 130; i++) {
    c.globalAlpha = 0.12 + rnd() * 0.55;
    circle(c, rnd() * W, rnd() * H, 0.7 + rnd() * 1.5, '#ffe9b8');
  }
  c.globalAlpha = 1;
  // Faint paper diamonds.
  c.strokeStyle = 'rgba(255,201,92,.055)';
  c.lineWidth = 1;
  for (let x = -H; x < W; x += 54) {
    line(c, x, 0, x + H, H, 'rgba(255,201,92,.055)', 1);
    line(c, x + H, 0, x, H, 'rgba(255,201,92,.04)', 1);
  }
  glowDot(c, 640, 360, 360, '120,70,160');
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function pill(x, y, w, h, fill = 'rgba(255,241,214,.08)', stroke = 'rgba(255,201,92,.35)') {
  fillRR(c, x, y, w, h, h / 2, fill);
  c.strokeStyle = stroke;
  c.lineWidth = 1.4;
  rr(c, x, y, w, h, h / 2);
  c.stroke();
}

function paintHeader() {
  lantern(c, 58, 56, 38, 52, '#e63f4e', GOLD, 'flower');
  text(c, 'TWIN LANTERNS', 92, 42, 27, CREAM, 'left');
  text(c, 'A NIGHT-MARKET HUNT', 94, 73, 12, '#d8b8d9', 'left', '700', 'Verdana, sans-serif');

  text(c, `PICTURE ${game.levelIndex + 1} OF ${LEVELS.length}`, 640, 18, 11, GOLD, 'center', '700', 'Verdana, sans-serif');
  text(c, level().name, 640, 50, 36, CREAM);
  text(c, level().place, 640, 86, 15, '#d8b8d9', 'center', '400', 'Georgia, serif');
  line(c, 470, 104, 600, 104, 'rgba(255,201,92,.55)', 2);
  starShape(c, 640, 104, 7, GOLD);
  line(c, 680, 104, 810, 104, 'rgba(255,201,92,.55)', 2);

  const urgent = game.timeLeft <= 30 && game.state === 'play';
  const pulse = urgent ? 0.65 + Math.sin(now() / 130) * 0.35 : 1;
  pill(966, 20, 126, 76, urgent ? `rgba(230,63,78,${0.18 + pulse * 0.16})` : 'rgba(255,241,214,.07)', urgent ? CORAL : 'rgba(255,201,92,.4)');
  text(c, 'TIME', 1029, 38, 11, '#d8b8d9', 'center', '700', 'Verdana, sans-serif');
  text(c, formatTime(game.timeLeft), 1029, 70, 34, urgent ? '#ff9a8a' : CREAM, 'center', '700', 'Verdana, sans-serif');
  pill(1108, 20, 144, 76);
  text(c, 'SCORE', 1180, 38, 11, '#d8b8d9', 'center', '700', 'Verdana, sans-serif');
  text(c, game.score.toLocaleString('en-US'), 1180, 70, 29, GOLD, 'center', '700', 'Verdana, sans-serif');
}

function paintPanelFrame(panel) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,.65)';
  c.shadowBlur = 24;
  c.shadowOffsetY = 10;
  fillRR(c, panel.x - 9, panel.y - 9, PANEL_W + 18, PANEL_H + 18, 18, '#4a2c22');
  c.restore();
  fillRR(c, panel.x - 9, panel.y - 9, PANEL_W + 18, PANEL_H + 18, 18, '#5a3626');
  c.strokeStyle = GOLD;
  c.lineWidth = 2.4;
  rr(c, panel.x - 5, panel.y - 5, PANEL_W + 10, PANEL_H + 10, 14);
  c.stroke();
  // Brass corners.
  [[panel.x - 9, panel.y - 9], [panel.x + PANEL_W + 9, panel.y - 9], [panel.x - 9, panel.y + PANEL_H + 9], [panel.x + PANEL_W + 9, panel.y + PANEL_H + 9]]
    .forEach(([x, y]) => { circle(c, x, y, 7, GOLD); circle(c, x, y, 3, '#8a5a1d'); });
  c.save();
  rr(c, panel.x, panel.y, PANEL_W, PANEL_H, 10);
  c.clip();
  c.translate(panel.x, panel.y);
  paintPanel(c, level(), panel.altered);
  c.restore();
  // Picture label.
  pill(panel.x + 14, panel.y + 12, 142, 26, 'rgba(18,10,34,.78)', 'rgba(255,201,92,.65)');
  text(c, panel.label, panel.x + 85, panel.y + 26, 10.5, CREAM, 'center', '700', 'Verdana, sans-serif');
}

function paintMarkers() {
  const t = now();
  for (const panel of PANELS) {
    for (const diff of level().diffs) {
      const x = panel.x + diff.x;
      const y = panel.y + diff.y;
      if (game.found.has(diff.id)) {
        const age = t - (game.foundAt.get(diff.id) || t - 1000);
        const pop = age < 420 ? 1.55 - (age / 420) * 0.55 : 1;
        const r = (diff.r + 7) * pop;
        c.save();
        c.shadowColor = 'rgba(255,201,92,.9)';
        c.shadowBlur = 13;
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
        c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke();
        c.beginPath(); c.arc(x, y, r + 5, 0, Math.PI * 2);
        c.strokeStyle = 'rgba(255,241,214,.92)'; c.lineWidth = 2; c.stroke();
        c.restore();
        const bx = x + r * 0.72;
        const by = y - r * 0.72;
        circle(c, bx, by, 13, JADE);
        c.strokeStyle = CREAM; c.lineWidth = 2.4;
        c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.stroke();
        line(c, bx - 6, by, bx - 1.5, by + 5, CREAM, 3.4);
        line(c, bx - 1.5, by + 5, bx + 7, by - 6, CREAM, 3.4);
      } else if (game.hintId === diff.id) {
        const pulse = 1 + Math.sin(t / 180) * 0.14;
        glowDot(c, x, y, 86 * pulse, '120,255,210');
        c.save();
        c.setLineDash([8, 7]);
        c.lineDashOffset = -t / 28;
        c.beginPath(); c.arc(x, y, (diff.r + 22) * pulse, 0, Math.PI * 2);
        c.strokeStyle = '#7dffd4'; c.lineWidth = 4; c.stroke();
        c.restore();
        for (let i = 0; i < 7; i++) {
          const a = t / 420 + i * Math.PI * 2 / 7;
          circle(c, x + Math.cos(a) * (diff.r + 34), y + Math.sin(a) * (diff.r + 34), 3.2, '#b9ffe6');
        }
      }
    }
  }
  for (const mark of game.wrongMarks) {
    const panel = PANELS[mark.panel];
    const x = panel.x + mark.x;
    const y = panel.y + mark.y;
    const age = (t - mark.born) / 750;
    c.globalAlpha = 1 - age;
    circle(c, x, y, 19, 'rgba(230,63,78,.9)');
    line(c, x - 8, y - 8, x + 8, y + 8, CREAM, 4);
    line(c, x + 8, y - 8, x - 8, y + 8, CREAM, 4);
    c.globalAlpha = 1;
  }
}

function paintRemainingBadge() {
  const x = 640;
  const y = 364;
  c.save();
  c.shadowColor = 'rgba(0,0,0,.7)';
  c.shadowBlur = 18;
  circle(c, x, y, 42, '#2d1b45');
  c.restore();
  circle(c, x, y, 42, '#2d1b45');
  c.strokeStyle = GOLD; c.lineWidth = 3;
  c.beginPath(); c.arc(x, y, 42, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(255,241,214,.55)'; c.lineWidth = 1.4;
  c.beginPath(); c.arc(x, y, 35, 0, Math.PI * 2); c.stroke();
  text(c, String(remaining()), x, y - 7, 38, CREAM, 'center', '700', 'Verdana, sans-serif');
  text(c, 'LEFT', x, y + 22, 10.5, GOLD, 'center', '700', 'Verdana, sans-serif');
  lantern(c, x, 178, 27, 38, TEAL, GOLD, 'star');
  lantern(c, x, 552, 27, 38, CORAL, GOLD, 'flower');
}

const buttons = [];
function button(id, x, y, w, h, label, sub = '', active = false, disabled = false) {
  buttons.push({ id, x, y, w, h, disabled });
  const hover = !disabled && game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  fillRR(c, x, y + 4, w, h, 14, 'rgba(0,0,0,.38)');
  fillRR(c, x, y, w, h, 14, disabled ? 'rgba(255,241,214,.05)' : active ? TEAL : hover ? '#6b3a72' : '#452653');
  c.strokeStyle = disabled ? 'rgba(255,241,214,.16)' : 'rgba(255,201,92,.72)';
  c.lineWidth = 1.8;
  rr(c, x, y, w, h, 14);
  c.stroke();
  text(c, label, x + w / 2, y + (sub ? h / 2 - 9 : h / 2), 16, disabled ? 'rgba(255,241,214,.35)' : CREAM, 'center', '700', 'Verdana, sans-serif');
  if (sub) text(c, sub, x + w / 2, y + h / 2 + 14, 10.5, disabled ? 'rgba(255,241,214,.28)' : '#ffd9a8', 'center', '700', 'Verdana, sans-serif');
}

function paintBottomBar() {
  fillRR(c, 24, 616, 1232, 88, 20, 'rgba(255,241,214,.065)');
  c.strokeStyle = 'rgba(255,201,92,.28)';
  c.lineWidth = 1.4;
  rr(c, 24, 616, 1232, 88, 20);
  c.stroke();

  text(c, `FOUND ${game.found.size} OF ${level().diffs.length}`, 48, 640, 13, GOLD, 'left', '700', 'Verdana, sans-serif');
  level().diffs.forEach((diff, i) => {
    const x = 62 + i * 34;
    const found = game.found.has(diff.id);
    if (found) lantern(c, x, 676, 21, 29, i % 3 === 0 ? CORAL : i % 3 === 1 ? GOLD : TEAL, GOLD, 'dot');
    else {
      c.globalAlpha = 0.32;
      lantern(c, x, 676, 21, 29, '#6b5a7a', '#8a7a9a', 'dot');
      c.globalAlpha = 1;
    }
  });

  const showMessage = now() < game.messageUntil || shotMode;
  text(c, showMessage ? game.message : 'Click either picture. Wrong guesses cost five seconds.',
    640, 646, 16.5, CREAM, 'center', '400', 'Georgia, serif');
  text(c, game.combo > 1 ? `COMBO x${game.combo}   ·   ${game.mistakes} MISSES` : 'H HINT   ·   Z MAGNIFIER   ·   ARROWS + ENTER   ·   P PAUSE',
    640, 680, 10.5, '#bfa8cc', 'center', '700', 'Verdana, sans-serif');

  button('hint', 884, 632, 104, 56, 'HINT', `${game.hintsLeft} FIREFLIES`, false, game.hintsLeft <= 0);
  button('zoom', 1000, 632, 104, 56, 'ZOOM', game.zoom ? 'LENS ON' : 'MAGNIFIER', game.zoom);
  button('pause', 1116, 632, 104, 56, 'PAUSE', 'PICTURES', false);
}

function paintMagnifier() {
  if (!game.zoom || game.state !== 'play') return;
  const panel = PANELS.find((p) => game.mouse.x >= p.x && game.mouse.x <= p.x + PANEL_W && game.mouse.y >= p.y && game.mouse.y <= p.y + PANEL_H);
  if (!panel) return;
  const lx = game.mouse.x - panel.x;
  const ly = game.mouse.y - panel.y;
  const r = 96;
  c.save();
  c.beginPath(); c.arc(game.mouse.x, game.mouse.y, r, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#19102f';
  c.fillRect(game.mouse.x - r, game.mouse.y - r, r * 2, r * 2);
  c.translate(game.mouse.x, game.mouse.y);
  c.scale(1.9, 1.9);
  c.translate(-lx, -ly);
  paintPanel(c, level(), panel.altered);
  c.restore();
  c.save();
  c.shadowColor = 'rgba(0,0,0,.65)';
  c.shadowBlur = 16;
  c.beginPath(); c.arc(game.mouse.x, game.mouse.y, r, 0, Math.PI * 2);
  c.strokeStyle = '#c9963d'; c.lineWidth = 9; c.stroke();
  c.restore();
  c.beginPath(); c.arc(game.mouse.x, game.mouse.y, r - 6, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,241,214,.85)'; c.lineWidth = 2; c.stroke();
  line(c, game.mouse.x + r * 0.7, game.mouse.y + r * 0.7, game.mouse.x + r * 1.18, game.mouse.y + r * 1.18, '#5a3626', 17);
  line(c, game.mouse.x + r * 0.7, game.mouse.y + r * 0.7, game.mouse.x + r * 1.18, game.mouse.y + r * 1.18, '#8a5a35', 8);
  c.globalAlpha = 0.18;
  ellipse(c, game.mouse.x - 34, game.mouse.y - 48, 42, 16, '#ffffff', -0.6);
  c.globalAlpha = 1;
}

function paintKeyboardCursor() {
  if (!game.keyboard.active || game.state !== 'play') return;
  const panel = PANELS[game.keyboard.panel];
  const x = panel.x + game.keyboard.x;
  const y = panel.y + game.keyboard.y;
  c.strokeStyle = CREAM; c.lineWidth = 2.4;
  c.beginPath(); c.arc(x, y, 22, 0, Math.PI * 2); c.stroke();
  line(c, x - 30, y, x - 10, y, GOLD, 3);
  line(c, x + 10, y, x + 30, y, GOLD, 3);
  line(c, x, y - 30, x, y - 10, GOLD, 3);
  line(c, x, y + 10, x, y + 30, GOLD, 3);
  circle(c, x, y, 3.5, CORAL);
}

function paintParticles() {
  const t = now();
  for (const p of game.particles) {
    c.globalAlpha = Math.max(0, 1 - (t - p.born) / p.life);
    if (p.star) starShape(c, p.x, p.y, p.size * 1.8, p.color);
    else circle(c, p.x, p.y, p.size, p.color);
  }
  c.globalAlpha = 1;
}

function modal(w, h) {
  c.fillStyle = 'rgba(10,6,24,.62)';
  c.fillRect(0, 0, W, H);
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  c.save();
  c.shadowColor = 'rgba(0,0,0,.75)';
  c.shadowBlur = 34;
  fillRR(c, x, y, w, h, 26, '#2d1b45');
  c.restore();
  fillRR(c, x, y, w, h, 26, '#2d1b45');
  c.strokeStyle = GOLD; c.lineWidth = 2.6;
  rr(c, x, y, w, h, 26); c.stroke();
  c.strokeStyle = 'rgba(255,241,214,.35)'; c.lineWidth = 1.2;
  rr(c, x + 9, y + 9, w - 18, h - 18, 20); c.stroke();
  return { x, y };
}

function paintPause() {
  const { x, y } = modal(520, 390);
  lantern(c, 640, y + 72, 46, 64, TEAL, GOLD, 'star');
  text(c, 'The market holds its breath', 640, y + 142, 31, CREAM);
  text(c, 'Compare the twins. Click either picture where they disagree.', 640, y + 184, 16, '#d8b8d9', 'center', '400');
  text(c, 'Hints send a firefly. Zoom raises a brass magnifier.', 640, y + 212, 16, '#d8b8d9', 'center', '400');
  text(c, 'Wrong guesses cost five seconds and break the combo.', 640, y + 240, 16, '#d8b8d9', 'center', '400');
  button('resume', x + 54, y + 282, 150, 58, 'RESUME', 'P');
  button('restart', x + 220, y + 282, 150, 58, 'RESTART', 'R');
  button('levels', x + 386, y + 282, 100, 58, 'LEVELS', '');
}

function paintComplete(campaign = false) {
  const { x, y } = modal(580, 430);
  lantern(c, 640, y + 66, 52, 72, '#e63f4e', GOLD, 'flower');
  text(c, campaign ? 'Every lantern agrees' : 'Picture restored', 640, y + 138, 38, CREAM);
  text(c, campaign ? 'You crossed the whole night market.' : `${level().name} is whole again.`, 640, y + 178, 17, '#d8b8d9', 'center', '400');
  const stars = game.stars[game.levelIndex] || 1;
  for (let i = 0; i < 3; i++) {
    const sx = 570 + i * 70;
    if (i < stars) { glowDot(c, sx, y + 228, 42); starShape(c, sx, y + 228, 27, GOLD); }
    else starShape(c, sx, y + 228, 27, 'rgba(255,241,214,.16)');
  }
  text(c, `TIME ${formatTime(game.timeLeft)}    ·    BONUS +${game.lastBonus || 0}    ·    SCORE ${game.score.toLocaleString('en-US')}`,
    640, y + 282, 14, GOLD, 'center', '700', 'Verdana, sans-serif');
  text(c, `${game.mistakes} misses   ·   ${game.hintsUsed} hints   ·   best combo x${game.bestCombo}`,
    640, y + 312, 14, '#bfa8cc', 'center', '400', 'Verdana, sans-serif');
  if (campaign) {
    button('again', x + 92, y + 342, 180, 58, 'PLAY AGAIN', 'FIVE PICTURES');
    button('levels', x + 308, y + 342, 180, 58, 'LEVELS', 'CHOOSE A SCENE');
  } else {
    button('next', x + 72, y + 342, 200, 58, 'NEXT PICTURE', LEVELS[game.levelIndex + 1].name.toUpperCase());
    button('levels', x + 308, y + 342, 180, 58, 'LEVELS', 'CHOOSE A SCENE');
  }
}

function paintFailed() {
  const { x, y } = modal(540, 380);
  lantern(c, 640, y + 70, 44, 62, '#6b5a7a', '#a894b8', 'dot');
  text(c, 'The lanterns went out', 640, y + 146, 36, CREAM);
  text(c, `${remaining()} difference${remaining() === 1 ? '' : 's'} still hide in ${level().name}.`, 640, y + 190, 17, '#d8b8d9', 'center', '400');
  text(c, 'The market will happily light them again.', 640, y + 222, 16, '#bfa8cc', 'center', '400');
  button('restart', x + 72, y + 272, 180, 58, 'TRY AGAIN', 'R');
  button('levels', x + 288, y + 272, 180, 58, 'LEVELS', 'CHOOSE A SCENE');
}

function paintTitle() {
  // A painted banner behind the name, cropped from the first scene itself.
  c.save();
  rr(c, 54, 34, 1172, 238, 28);
  c.clip();
  c.translate(54, -36);
  c.scale(1172 / PANEL_W, 1172 / PANEL_W);
  paintPanel(c, LEVELS[0], false);
  c.restore();
  const shadeG = c.createLinearGradient(0, 34, 0, 272);
  shadeG.addColorStop(0, 'rgba(18,10,34,.18)');
  shadeG.addColorStop(0.62, 'rgba(18,10,34,.48)');
  shadeG.addColorStop(1, 'rgba(18,10,34,.92)');
  c.fillStyle = shadeG;
  rr(c, 54, 34, 1172, 238, 28); c.fill();
  c.strokeStyle = 'rgba(255,201,92,.75)'; c.lineWidth = 2.4;
  rr(c, 54, 34, 1172, 238, 28); c.stroke();
  lantern(c, 640, 82, 46, 64, '#e63f4e', GOLD, 'flower');
  text(c, 'TWIN LANTERNS', 640, 164, 62, CREAM);
  text(c, 'Five night-market pictures, each painted twice. One of them is lying.', 640, 214, 19, '#ffe0b8', 'center', '400');
  text(c, 'CLICK EITHER PICTURE  ·  HINTS  ·  MAGNIFIER  ·  COMBOS  ·  NO TWO HUNTS FEEL ALIKE', 640, 248, 11.5, GOLD, 'center', '700', 'Verdana, sans-serif');

  LEVELS.forEach((item, i) => {
    const x = 42 + i * 244;
    const y = 306;
    const locked = i > game.unlocked && !shotMode;
    buttons.push({ id: `level-${i}`, x, y, w: 224, h: 292, disabled: locked });
    const hover = !locked && game.mouse.x >= x && game.mouse.x <= x + 224 && game.mouse.y >= y && game.mouse.y <= y + 292;
    fillRR(c, x, y + 6, 224, 292, 20, 'rgba(0,0,0,.42)');
    fillRR(c, x, y, 224, 292, 20, hover ? '#4a2a5e' : '#2d1b45');
    c.strokeStyle = hover ? GOLD : 'rgba(255,201,92,.42)';
    c.lineWidth = hover ? 3 : 1.6;
    rr(c, x, y, 224, 292, 20); c.stroke();
    c.save();
    rr(c, x + 10, y + 10, 204, 165, 13);
    c.clip();
    c.translate(x + 10, y + 10);
    c.scale(204 / PANEL_W, 204 / PANEL_W);
    paintPanel(c, item, i % 2 === 1);
    c.restore();
    if (locked) {
      c.fillStyle = 'rgba(18,10,34,.68)';
      rr(c, x + 10, y + 10, 204, 165, 13); c.fill();
      lantern(c, x + 112, y + 88, 34, 48, '#6b5a7a', '#a894b8', 'dot');
      text(c, 'LOCKED', x + 112, y + 142, 11, CREAM, 'center', '700', 'Verdana, sans-serif');
    }
    text(c, `PICTURE ${i + 1}`, x + 112, y + 198, 10.5, item.accent, 'center', '700', 'Verdana, sans-serif');
    text(c, item.name, x + 112, y + 226, 19, CREAM);
    text(c, `${item.diffs.length} differences · ${formatTime(item.time)}`, x + 112, y + 254, 12, '#bfa8cc', 'center', '400', 'Verdana, sans-serif');
    const stars = game.stars[i] || 0;
    for (let s = 0; s < 3; s++) starShape(c, x + 82 + s * 30, y + 278, 10, s < stars ? GOLD : 'rgba(255,241,214,.16)');
  });
  text(c, 'Mouse or keyboard · sound with M · progress stays on this computer', 640, 646, 13, '#bfa8cc', 'center', '400', 'Verdana, sans-serif');
  button('continue', 540, 664, 200, 42, game.unlocked ? 'CONTINUE HUNT' : 'BEGIN THE HUNT', '');
}

function render() {
  buttons.length = 0;
  paintBackdrop();
  if (game.state === 'title') {
    paintTitle();
    paintParticles();
    return;
  }
  const shake = now() < game.shakeUntil ? Math.sin(now() / 18) * 5 : 0;
  c.save();
  c.translate(shake, 0);
  paintHeader();
  PANELS.forEach(paintPanelFrame);
  paintMarkers();
  paintRemainingBadge();
  paintBottomBar();
  c.restore();
  paintMagnifier();
  paintKeyboardCursor();
  paintParticles();
  if (game.state === 'pause') paintPause();
  if (game.state === 'complete') paintComplete(false);
  if (game.state === 'campaign') paintComplete(true);
  if (game.state === 'failed') paintFailed();
}

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * W / rect.width,
    y: (event.clientY - rect.top) * H / rect.height,
  };
}

function pressButton(id) {
  playClick();
  if (id === 'hint') useHint();
  else if (id === 'zoom') game.zoom = !game.zoom;
  else if (id === 'pause') game.state = 'pause';
  else if (id === 'resume') game.state = 'play';
  else if (id === 'restart') restartLevel();
  else if (id === 'levels') game.state = 'title';
  else if (id === 'next') startLevel(game.levelIndex + 1, true);
  else if (id === 'again') startLevel(0, false);
  else if (id === 'continue') startLevel(game.unlocked, false);
  else if (id.startsWith('level-')) startLevel(Number(id.slice(6)), false);
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPoint(event);
  game.mouse = { ...p, inside: true };
});
canvas.addEventListener('pointerleave', () => { game.mouse.inside = false; });
canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const p = canvasPoint(event);
  game.mouse = { ...p, inside: true };
  const hit = [...buttons].reverse().find((b) => !b.disabled && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { pressButton(hit.id); return; }
  if (game.state !== 'play') return;
  const index = PANELS.findIndex((panel) => p.x >= panel.x && p.x <= panel.x + PANEL_W && p.y >= panel.y && p.y <= panel.y + PANEL_H);
  if (index >= 0) chooseDifference(index, p.x - PANELS[index].x, p.y - PANELS[index].y);
});

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key === 'm') { toggleMute(); return; }
  if (game.state === 'title' && (key === 'enter' || key === ' ')) { startLevel(game.unlocked, false); return; }
  if (key === 'p' || key === 'escape') {
    if (game.state === 'play') game.state = 'pause';
    else if (game.state === 'pause') game.state = 'play';
    return;
  }
  if (key === 'r' && game.state !== 'title') { restartLevel(); return; }
  if (game.state !== 'play') {
    if (key === 'enter' && game.state === 'complete') startLevel(game.levelIndex + 1, true);
    return;
  }
  if (key === 'h') useHint();
  else if (key === 'z') game.zoom = !game.zoom;
  else if (key === 'q') { game.keyboard.panel = 0; game.keyboard.active = true; }
  else if (key === 'e') { game.keyboard.panel = 1; game.keyboard.active = true; }
  else if (key.startsWith('arrow')) {
    game.keyboard.active = true;
    const step = event.shiftKey ? 42 : 16;
    if (key === 'arrowleft') game.keyboard.x -= step;
    if (key === 'arrowright') game.keyboard.x += step;
    if (key === 'arrowup') game.keyboard.y -= step;
    if (key === 'arrowdown') game.keyboard.y += step;
    game.keyboard.x = Math.max(8, Math.min(PANEL_W - 8, game.keyboard.x));
    game.keyboard.y = Math.max(8, Math.min(PANEL_H - 8, game.keyboard.y));
  } else if ((key === 'enter' || key === ' ') && game.keyboard.active) {
    chooseDifference(game.keyboard.panel, game.keyboard.x, game.keyboard.y);
  } else if (/^[1-5]$/.test(key)) {
    const index = Number(key) - 1;
    if (index <= game.unlocked) startLevel(index, false);
  }
});

// Screenshot staging uses the real game state and real painters, never a
// composited image. Timers freeze only when a shot query is present.
function stageShot() {
  if (!shotMode) return;
  const stage = (index, foundIndexes, timeLeft, score, combo, message) => {
    startLevel(index, false);
    game.unlocked = LEVELS.length - 1;
    foundIndexes.forEach((i) => {
      const diff = level().diffs[i];
      game.found.add(diff.id);
      game.foundAt.set(diff.id, now() - 1400);
    });
    game.timeLeft = timeLeft;
    game.score = score;
    game.combo = combo;
    game.bestCombo = combo;
    game.message = message;
    game.messageUntil = now() + 999999;
  };
  if (shotMode === 'cover') {
    stage(0, [0, 1, 3, 5], 104, 1240, 3, 'The shopper changed coats.  Five differences still glow.');
  } else if (shotMode === 'river') {
    stage(1, [2, 5, 6, 9], 92, 2860, 4, 'The boat canopy changed cloth.  Six remain on the river.');
  } else if (shotMode === 'rain') {
    stage(2, [0, 3, 6], 58, 4180, 2, 'A firefly circles one hidden difference.');
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.hintId = 'globe';
    game.hintUntil = now() + 999999;
  } else if (shotMode === 'festival') {
    stage(4, [1, 4, 5, 7, 9], 76, 7920, 5, 'The great firework changed colour.  Seven still hide.');
    game.zoom = true;
    game.mouse = { x: PANELS[0].x + 150, y: PANELS[0].y + 196, inside: true };
  } else if (shotMode === 'garden') {
    stage(3, [1, 3, 4, 8], 88, 6040, 3, 'A greenhouse bloom changed.  Seven remain at dawn.');
  } else if (shotMode === 'title') {
    game.state = 'title';
    game.unlocked = LEVELS.length - 1;
    game.stars = { 0: 3, 1: 2 };
  }
}

stageShot();
window.__game = game;
window.__levels = LEVELS;
window.__startLevel = startLevel;
window.__choose = chooseDifference;

let previous = performance.now();
let firstFrame = true;
function frame(t) {
  const dt = Math.min(0.05, (t - previous) / 1000);
  previous = t;
  update(dt);
  render();
  if (firstFrame) {
    firstFrame = false;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
