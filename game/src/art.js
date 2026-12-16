// Painting kit for Twin Lanterns. Every picture is drawn from these small
// brushes at run time, so the two panels can share one scene description and
// differ only where a level deliberately changes an object.

export const INK = '#241631';
export const CREAM = '#fff1d6';
export const GOLD = '#ffc95c';
export const CORAL = '#ff6b5e';
export const TEAL = '#1f8a8a';
export const JADE = '#43b581';
export const PLUM = '#5b2a68';

// Deterministic scatter: the same seed always lays the same stars or stones.
export function seeded(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(c, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}

export function fillRR(c, x, y, w, h, r, color) {
  rr(c, x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}

export function circle(c, x, y, r, color) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

export function ellipse(c, x, y, rx, ry, color, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

export function line(c, x1, y1, x2, y2, color, width = 2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}

export function poly(c, points, color) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

export function text(c, value, x, y, size, color, align = 'center', weight = '700', font = 'Georgia, serif') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(value, x, y);
}

export function skyGradient(c, w, h, stops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

export function stars(c, w, h, count, seed, alpha = 0.9) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.7 + rnd() * 1.7;
    c.globalAlpha = alpha * (0.35 + rnd() * 0.65);
    circle(c, x, y, r, '#fff7dd');
    if (rnd() > 0.82) {
      line(c, x - r * 3, y, x + r * 3, y, '#fff7dd', 0.7);
      line(c, x, y - r * 3, x, y + r * 3, '#fff7dd', 0.7);
    }
  }
  c.globalAlpha = 1;
}

export function moon(c, x, y, r, crescent = false) {
  const glow = c.createRadialGradient(x, y, r * 0.4, x, y, r * 2.6);
  glow.addColorStop(0, 'rgba(255,232,170,.55)');
  glow.addColorStop(1, 'rgba(255,232,170,0)');
  c.fillStyle = glow;
  c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  circle(c, x, y, r, '#ffe9b8');
  circle(c, x - r * 0.32, y - r * 0.12, r * 0.16, '#f2d494');
  circle(c, x + r * 0.25, y + r * 0.35, r * 0.12, '#f2d494');
  circle(c, x + r * 0.42, y - r * 0.38, r * 0.09, '#f6dc9f');
  if (crescent) {
    c.globalCompositeOperation = 'destination-out';
    circle(c, x + r * 0.52, y - r * 0.18, r * 0.92, '#000');
    c.globalCompositeOperation = 'source-over';
  }
}

export function glowDot(c, x, y, r, color = '255,201,92') {
  const g = c.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${color},.85)`);
  g.addColorStop(0.45, `rgba(${color},.28)`);
  g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

// A ribbed silk lantern with caps, tassel and a soft halo.
export function lantern(c, x, y, w, h, body, trim = GOLD, motif = 'dot') {
  glowDot(c, x, y, w * 1.15);
  line(c, x, y - h / 2 - 14, x, y - h / 2, INK, 2);
  const g = c.createLinearGradient(x - w / 2, y, x + w / 2, y);
  g.addColorStop(0, shade(body, -38));
  g.addColorStop(0.38, body);
  g.addColorStop(0.58, shade(body, 42));
  g.addColorStop(1, shade(body, -30));
  c.beginPath();
  c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = 'rgba(36,22,49,.55)';
  c.lineWidth = 1.4;
  c.stroke();
  c.save();
  c.beginPath();
  c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  c.clip();
  c.strokeStyle = 'rgba(80,25,35,.38)';
  c.lineWidth = 1.2;
  for (let i = -3; i <= 3; i++) {
    c.beginPath();
    c.ellipse(x, y, Math.abs(i) * w / 7 + 2, h / 2, 0, 0, Math.PI * 2);
    c.stroke();
  }
  if (motif === 'flower') {
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 - Math.PI / 2;
      ellipse(c, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, 3.4, 'rgba(255,241,214,.92)', a);
    }
    circle(c, x, y, 3.4, GOLD);
  } else if (motif === 'star') {
    starShape(c, x, y, Math.min(w, h) * 0.2, 'rgba(255,241,214,.95)');
  } else if (motif === 'band') {
    c.fillStyle = 'rgba(255,241,214,.75)';
    c.fillRect(x - w / 2, y - 4, w, 8);
  }
  c.restore();
  fillRR(c, x - w * 0.2, y - h / 2 - 5, w * 0.4, 7, 2, '#3a2430');
  fillRR(c, x - w * 0.2, y + h / 2 - 2, w * 0.4, 7, 2, '#3a2430');
  line(c, x, y + h / 2 + 5, x, y + h / 2 + 13, trim, 2);
  for (let i = -2; i <= 2; i++) line(c, x, y + h / 2 + 12, x + i * 3, y + h / 2 + 27, trim, 1.5);
}

export function starShape(c, x, y, r, color, points = 5) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / points;
    const q = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * q;
    const py = y + Math.sin(a) * q;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

// A sagging festival wire. Items are [position 0..1, colour, motif].
export function lanternString(c, x1, y1, x2, y2, sag, items, size = 30) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  c.strokeStyle = 'rgba(24,14,38,.85)';
  c.lineWidth = 2.2;
  c.stroke();
  for (const [t, color, motif] of items) {
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const cy = Math.max(y1, y2) + sag * 2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    lantern(c, x, y + size * 0.72, size * 0.82, size * 1.05, color, GOLD, motif || 'dot');
  }
}

export function windowPane(c, x, y, w, h, lit = true, frame = '#2d1b35', curtain = null) {
  fillRR(c, x - 3, y - 3, w + 6, h + 6, 3, frame);
  const g = c.createLinearGradient(x, y, x, y + h);
  if (lit) { g.addColorStop(0, '#ffe0a0'); g.addColorStop(1, '#f2a95c'); }
  else { g.addColorStop(0, '#31406e'); g.addColorStop(1, '#1d2447'); }
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  if (curtain) {
    poly(c, [[x, y], [x + w * 0.42, y], [x + w * 0.18, y + h], [x, y + h]], curtain);
    poly(c, [[x + w, y], [x + w * 0.58, y], [x + w * 0.82, y + h], [x + w, y + h]], curtain);
  }
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 2.4);
  if (!lit) {
    c.globalAlpha = 0.35;
    poly(c, [[x + 4, y + h], [x + w * 0.45, y], [x + w * 0.68, y], [x + w * 0.3, y + h]], '#a9c6ff');
    c.globalAlpha = 1;
  }
}

export function tiledRoof(c, x, y, w, h, color = '#37204a', ridge = '#55305f') {
  poly(c, [[x - 8, y + h], [x + 14, y], [x + w - 14, y], [x + w + 8, y + h]], color);
  c.save();
  c.beginPath();
  c.moveTo(x - 8, y + h); c.lineTo(x + 14, y); c.lineTo(x + w - 14, y); c.lineTo(x + w + 8, y + h);
  c.closePath(); c.clip();
  c.strokeStyle = 'rgba(255,220,190,.18)';
  c.lineWidth = 1.4;
  for (let i = 0; i < w / 13; i++) {
    c.beginPath();
    c.moveTo(x + i * 13, y - 2);
    c.quadraticCurveTo(x + i * 13 + 6, y + h / 2, x + i * 13 - 3, y + h + 2);
    c.stroke();
  }
  for (let j = 1; j < 4; j++) line(c, x - 10, y + j * h / 4, x + w + 10, y + j * h / 4, 'rgba(10,6,20,.35)', 2);
  c.restore();
  fillRR(c, x + 10, y - 5, w - 20, 8, 4, ridge);
  circle(c, x + 8, y - 3, 6, ridge);
  circle(c, x + w - 8, y - 3, 6, ridge);
}

export function awning(c, x, y, w, h, a, b) {
  const stripes = Math.max(5, Math.round(w / 18));
  for (let i = 0; i < stripes; i++) {
    const sx = x + i * w / stripes;
    const sw = w / stripes + 1;
    c.fillStyle = i % 2 ? b : a;
    c.beginPath();
    c.moveTo(sx + 5, y);
    c.lineTo(sx + sw - 3, y);
    c.lineTo(sx + sw, y + h);
    c.arc(sx + sw / 2, y + h, sw / 2, 0, Math.PI, false);
    c.closePath();
    c.fill();
  }
  line(c, x + 3, y, x + w - 3, y, 'rgba(36,22,49,.65)', 3);
}

export function signBoard(c, x, y, w, h, board, symbol, symbolColor = GOLD) {
  fillRR(c, x + 3, y + 4, w, h, 7, 'rgba(15,8,28,.45)');
  fillRR(c, x, y, w, h, 7, board);
  c.strokeStyle = symbolColor;
  c.lineWidth = 2;
  rr(c, x + 4, y + 4, w - 8, h - 8, 5);
  c.stroke();
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (symbol === 'bowl') {
    c.beginPath(); c.arc(cx, cy - 2, 15, 0, Math.PI); c.closePath();
    c.fillStyle = symbolColor; c.fill();
    line(c, cx - 17, cy - 3, cx + 17, cy - 3, symbolColor, 3);
    line(c, cx + 4, cy - 18, cx + 17, cy - 27, symbolColor, 2.4);
    line(c, cx + 10, cy - 15, cx + 22, cy - 22, symbolColor, 2.4);
  } else if (symbol === 'fish') {
    ellipse(c, cx - 3, cy, 17, 8, symbolColor);
    poly(c, [[cx + 12, cy], [cx + 25, cy - 10], [cx + 25, cy + 10]], symbolColor);
    circle(c, cx - 11, cy - 2, 2.2, board);
  } else if (symbol === 'book') {
    poly(c, [[cx, cy - 12], [cx - 19, cy - 17], [cx - 19, cy + 13], [cx, cy + 17]], symbolColor);
    poly(c, [[cx, cy - 12], [cx + 19, cy - 17], [cx + 19, cy + 13], [cx, cy + 17]], shade(symbolColor, -25));
    line(c, cx, cy - 12, cx, cy + 17, board, 2);
  } else if (symbol === 'tea') {
    fillRR(c, cx - 13, cy - 4, 26, 17, 5, symbolColor);
    c.beginPath(); c.arc(cx + 16, cy + 4, 7, -1.2, 1.2); c.strokeStyle = symbolColor; c.lineWidth = 3; c.stroke();
    line(c, cx - 6, cy - 10, cx - 2, cy - 19, symbolColor, 2);
    line(c, cx + 5, cy - 10, cx + 9, cy - 19, symbolColor, 2);
  } else if (symbol === 'leaf') {
    ellipse(c, cx, cy, 9, 18, symbolColor, 0.7);
    line(c, cx - 10, cy + 14, cx + 11, cy - 15, board, 2);
  } else {
    starShape(c, cx, cy, 15, symbolColor);
  }
}

export function cat(c, x, y, s = 1, fur = '#2d2238', collar = CORAL, sitting = true) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  ellipse(c, 2, 18, 24, 5, 'rgba(12,7,24,.35)');
  // Tail curls around the paws.
  c.beginPath();
  c.moveTo(16, 12);
  c.quadraticCurveTo(38, 10, 34, -12);
  c.strokeStyle = fur; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
  if (sitting) ellipse(c, 0, 4, 17, 18, fur);
  else ellipse(c, 0, 2, 24, 12, fur);
  circle(c, -8, -18, 13, fur);
  poly(c, [[-19, -25], [-17, -38], [-8, -29]], fur);
  poly(c, [[-2, -29], [3, -39], [5, -25]], fur);
  poly(c, [[-16.5, -28], [-15.5, -34], [-11, -29]], '#e99a9a');
  poly(c, [[0, -29], [2.5, -35], [3.5, -27]], '#e99a9a');
  ellipse(c, -12, -18, 2.2, 3.2, '#ffd76e');
  ellipse(c, -3, -18, 2.2, 3.2, '#ffd76e');
  line(c, -12, -20, -12, -16, INK, 1.2);
  line(c, -3, -20, -3, -16, INK, 1.2);
  poly(c, [[-9, -12], [-6, -12], [-7.5, -9.5]], '#e98a94');
  c.strokeStyle = 'rgba(255,241,214,.75)'; c.lineWidth = 1;
  [[-20, -11], [-20, -8], [5, -11], [5, -8]].forEach(([wx, wy]) => {
    c.beginPath(); c.moveTo(wx < 0 ? -11 : -4, -10); c.lineTo(wx, wy); c.stroke();
  });
  c.beginPath(); c.arc(-7, -7, 10, 0.25, Math.PI - 0.25);
  c.strokeStyle = collar; c.lineWidth = 4; c.stroke();
  circle(c, -7, 3, 3.6, GOLD);
  ellipse(c, -10, 19, 8, 4, fur);
  ellipse(c, 7, 19, 8, 4, fur);
  c.restore();
}

export function person(c, x, y, s, coat, hat = '#e8c47c', skin = '#c98a63', flip = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s * flip, s);
  ellipse(c, 0, 2, 18, 4, 'rgba(12,7,24,.32)');
  // Legs and shoes.
  line(c, -4, -34, -8, -2, '#2b213d', 7);
  line(c, 5, -34, 11, -2, '#352747', 7);
  ellipse(c, -9, 0, 7, 3, '#1c1429');
  ellipse(c, 13, 0, 7, 3, '#1c1429');
  // Coat with a sash.
  poly(c, [[-13, -30], [-10, -72], [0, -78], [12, -72], [15, -30], [5, -25], [-5, -25]], coat);
  poly(c, [[-11, -48], [13, -55], [14, -46], [-10, -39]], GOLD);
  line(c, 1, -76, 2, -28, 'rgba(36,22,49,.4)', 2);
  // Arms.
  c.beginPath(); c.moveTo(-9, -70); c.quadraticCurveTo(-22, -52, -17, -36);
  c.strokeStyle = shade(coat, -22); c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
  c.beginPath(); c.moveTo(11, -70); c.quadraticCurveTo(24, -58, 20, -42);
  c.strokeStyle = coat; c.stroke();
  circle(c, -17, -34, 4.5, skin);
  circle(c, 20, -40, 4.5, skin);
  circle(c, 1, -86, 10, skin);
  // Conical market hat.
  poly(c, [[-22, -90], [1, -108], [25, -90]], hat);
  c.strokeStyle = 'rgba(120,78,35,.45)'; c.lineWidth = 1;
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(1, -107); c.lineTo(1 + i * 7, -90); c.stroke(); }
  ellipse(c, 1, -90, 24, 4, shade(hat, -28));
  c.restore();
}

export function plantPot(c, x, y, s = 1, pot = '#b6543f', flowers = '#ff8fab', count = 5) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const rnd = seeded(Math.round(x * 7 + y));
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.22;
    const len = 28 + rnd() * 18;
    const ex = Math.cos(a) * len;
    const ey = -18 + Math.sin(a) * len;
    c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(ex * 0.4, -34, ex, ey);
    c.strokeStyle = '#27694e'; c.lineWidth = 2.4; c.stroke();
    ellipse(c, ex, ey, 9, 4, i % 2 ? '#2f8a5f' : '#43b581', a + 0.5);
  }
  for (let i = 0; i < count; i++) {
    const fx = (rnd() - 0.5) * 54;
    const fy = -38 - rnd() * 24;
    for (let p = 0; p < 5; p++) {
      const a = p * Math.PI * 2 / 5;
      circle(c, fx + Math.cos(a) * 4.5, fy + Math.sin(a) * 4.5, 4, flowers);
    }
    circle(c, fx, fy, 2.6, GOLD);
  }
  poly(c, [[-17, -18], [17, -18], [12, 12], [-12, 12]], pot);
  fillRR(c, -20, -23, 40, 8, 3, shade(pot, 18));
  line(c, -13, -4, 13, -4, 'rgba(255,220,180,.5)', 2);
  c.restore();
}

export function crate(c, x, y, w, h, wood = '#8a5a35') {
  fillRR(c, x, y, w, h, 3, wood);
  c.strokeStyle = 'rgba(52,30,18,.7)'; c.lineWidth = 2;
  c.strokeRect(x + 2, y + 2, w - 4, h - 4);
  line(c, x, y + h / 3, x + w, y + h / 3, 'rgba(52,30,18,.55)', 2);
  line(c, x, y + h * 2 / 3, x + w, y + h * 2 / 3, 'rgba(52,30,18,.55)', 2);
  line(c, x + 5, y + h - 4, x + w - 5, y + 4, 'rgba(52,30,18,.35)', 3);
}

export function fruitPile(c, x, y, w, colors, seed = 4) {
  const rnd = seeded(seed);
  for (let row = 0; row < 3; row++) {
    const n = Math.floor(w / 15) - row;
    for (let i = 0; i < n; i++) {
      const fx = x + 9 + i * 15 + row * 7 + (rnd() - 0.5) * 3;
      const fy = y - row * 11;
      circle(c, fx, fy, 8, colors[(i + row) % colors.length]);
      circle(c, fx - 2.5, fy - 2.5, 2.4, 'rgba(255,255,255,.55)');
      line(c, fx, fy - 7, fx + 3, fy - 11, '#27694e', 1.6);
    }
  }
}

export function boat(c, x, y, s, hull, canopy, flag = CORAL, lanterns = 3) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 24, 82, 7, 'rgba(8,12,38,.35)');
  // Hull with painted eyes at the bow.
  poly(c, [[-78, 2], [-58, 22], [52, 22], [82, -4], [66, 2], [-62, 8]], hull);
  poly(c, [[-78, 2], [82, -4], [74, 3], [-66, 9]], shade(hull, 35));
  line(c, -58, 16, 54, 16, 'rgba(255,220,180,.45)', 2);
  ellipse(c, 62, 7, 8, 5, CREAM, -0.15);
  circle(c, 64, 7, 3, INK);
  // Cabin and curved canopy.
  fillRR(c, -38, -28, 66, 34, 4, '#5a3a2c');
  windowPane(c, -30, -22, 18, 20, true, '#332016');
  windowPane(c, 2, -22, 18, 20, true, '#332016');
  c.beginPath();
  c.moveTo(-50, -27);
  c.quadraticCurveTo(-5, -58, 42, -27);
  c.quadraticCurveTo(-5, -38, -50, -27);
  c.fillStyle = canopy; c.fill();
  c.strokeStyle = 'rgba(36,22,49,.35)'; c.lineWidth = 1.2;
  for (let i = -4; i <= 4; i++) {
    c.beginPath(); c.moveTo(-5 + i * 10, -30 - Math.cos(i / 4) * 12); c.lineTo(-5 + i * 11, -27); c.stroke();
  }
  // Mast, pennant and string of lamps.
  line(c, 48, 4, 48, -78, '#3a2618', 4);
  if (flag) {
    poly(c, [[48, -78], [82, -70], [48, -60]], flag);
    circle(c, 59, -69, 4, GOLD);
  }
  line(c, 48, -74, -62, -34, 'rgba(20,12,34,.8)', 1.6);
  for (let i = 0; i < lanterns; i++) {
    const t = (i + 1) / (lanterns + 1);
    const lx = 48 + (-62 - 48) * t;
    const ly = -74 + 40 * t + Math.sin(t * Math.PI) * 7;
    lantern(c, lx, ly + 10, 15, 19, [CORAL, GOLD, TEAL, '#ff8fab'][i % 4]);
  }
  c.restore();
}

export function tree(c, x, y, s = 1, leaf = '#1f5c4d', blossom = null) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath();
  c.moveTo(0, 0); c.quadraticCurveTo(-6, -55, -18, -92);
  c.moveTo(0, 0); c.quadraticCurveTo(4, -60, 22, -98);
  c.moveTo(0, -35); c.quadraticCurveTo(-28, -62, -48, -72);
  c.moveTo(2, -48); c.quadraticCurveTo(34, -70, 52, -76);
  c.strokeStyle = '#3b2730'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
  const blobs = [[-48, -86, 34], [-14, -112, 42], [24, -108, 40], [54, -84, 32], [2, -82, 38], [-34, -66, 27], [38, -64, 27]];
  blobs.forEach(([bx, by, r], i) => circle(c, bx, by, r, i % 2 ? shade(leaf, 14) : leaf));
  const rnd = seeded(Math.round(x + y * 3));
  for (let i = 0; i < 46; i++) {
    const bx = (rnd() - 0.5) * 135;
    const by = -58 - rnd() * 82;
    ellipse(c, bx, by, 5, 2.4, rnd() > 0.5 ? 'rgba(110,220,170,.5)' : 'rgba(10,45,38,.55)', rnd() * 3);
  }
  if (blossom) {
    for (let i = 0; i < 26; i++) {
      const bx = (rnd() - 0.5) * 128;
      const by = -62 - rnd() * 78;
      circle(c, bx, by, 3.2, blossom);
      circle(c, bx + 3, by + 2, 2.2, '#ffd3df');
    }
  }
  c.restore();
}

export function clockFace(c, x, y, r, hour, minute) {
  circle(c, x + 3, y + 4, r, 'rgba(12,7,24,.4)');
  circle(c, x, y, r, '#3a2430');
  circle(c, x, y, r - 5, CREAM);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const inner = i % 3 ? r - 12 : r - 16;
    line(c, x + Math.sin(a) * inner, y - Math.cos(a) * inner, x + Math.sin(a) * (r - 8), y - Math.cos(a) * (r - 8), INK, i % 3 ? 1.6 : 3);
  }
  const ha = ((hour % 12) + minute / 60) * Math.PI / 6;
  const ma = minute * Math.PI / 30;
  line(c, x, y, x + Math.sin(ha) * r * 0.48, y - Math.cos(ha) * r * 0.48, INK, 4.5);
  line(c, x, y, x + Math.sin(ma) * r * 0.72, y - Math.cos(ma) * r * 0.72, '#8c2f3e', 3);
  circle(c, x, y, 4, GOLD);
}

export function umbrella(c, x, y, r, a, b, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  for (let i = 0; i < 8; i++) {
    const a1 = Math.PI + i * Math.PI / 8;
    const a2 = Math.PI + (i + 1) * Math.PI / 8;
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, a1, a2);
    c.closePath();
    c.fillStyle = i % 2 ? b : a;
    c.fill();
  }
  c.strokeStyle = 'rgba(36,22,49,.45)'; c.lineWidth = 1.4;
  for (let i = 0; i <= 8; i++) {
    const q = Math.PI + i * Math.PI / 8;
    line(c, 0, 0, Math.cos(q) * r, Math.sin(q) * r, 'rgba(36,22,49,.35)', 1.2);
  }
  line(c, 0, -r - 8, 0, 58, '#3a2618', 3.4);
  c.beginPath(); c.arc(8, 58, 8, Math.PI, Math.PI * 0.1, true);
  c.strokeStyle = '#3a2618'; c.lineWidth = 3.4; c.stroke();
  c.restore();
}

export function waterShimmer(c, x, y, w, h, seed, colors) {
  const rnd = seeded(seed);
  for (let i = 0; i < 90; i++) {
    const sx = x + rnd() * w;
    const sy = y + Math.pow(rnd(), 0.75) * h;
    const len = 6 + rnd() * 30 * (0.4 + (sy - y) / h);
    c.globalAlpha = 0.14 + rnd() * 0.5;
    line(c, sx, sy, sx + len, sy, colors[i % colors.length], 1.4 + rnd() * 1.6);
  }
  c.globalAlpha = 1;
}

export function reflection(c, x, y, w, color, rows = 9) {
  const rnd = seeded(Math.round(x * 3 + y));
  for (let i = 0; i < rows; i++) {
    const yy = y + i * 7;
    const ww = w * (1 - i / (rows * 1.6)) * (0.65 + rnd() * 0.5);
    c.globalAlpha = 0.5 - i * 0.04;
    line(c, x - ww / 2 + (rnd() - 0.5) * 8, yy, x + ww / 2, yy, color, 3);
  }
  c.globalAlpha = 1;
}

export function shade(hex, amount) {
  if (!hex.startsWith('#') || hex.length < 7) return hex;
  const n = parseInt(hex.slice(1, 7), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 255) + amount);
  const b = clamp((n & 255) + amount);
  return `rgb(${r},${g},${b})`;
}
