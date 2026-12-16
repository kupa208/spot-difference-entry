// Five original night-market pictures for Twin Lanterns.
// Each painter receives the same scene twice. The second panel flips only the
// listed differences, so every hunt is fair, repeatable and free of assets.

import {
  INK, CREAM, GOLD, CORAL, TEAL, JADE, PLUM, seeded, rr, fillRR, circle,
  ellipse, line, poly, text, skyGradient, stars, moon, glowDot, lantern,
  starShape, lanternString, windowPane, tiledRoof, awning, signBoard, cat,
  person, plantPot, crate, fruitPile, boat, tree, clockFace, umbrella,
  waterShimmer, reflection, shade,
} from './art.js';

export const PANEL_W = 584;
export const PANEL_H = 472;

const d = (id, x, y, r, label) => ({ id, x, y, r, label });

export const LEVELS = [
  {
    name: 'Lantern Lane',
    place: 'The old quarter at blue hour',
    time: 150,
    accent: '#ff6b5e',
    paint: paintLanternLane,
    diffs: [
      d('hero-lantern', 292, 92, 38, 'The great lantern changed its silk'),
      d('sign', 76, 202, 32, 'The soup sign became a fish'),
      d('window', 510, 165, 30, 'A top window went dark'),
      d('awning', 112, 300, 42, 'The fruit awning changed stripes'),
      d('cat', 218, 426, 32, 'The lane cat slipped away'),
      d('coat', 320, 398, 36, 'The shopper changed coats'),
      d('crate', 402, 440, 30, 'A crate was carried off'),
      d('plant', 540, 404, 34, 'The doorway flowers changed colour'),
      d('moon', 516, 50, 30, 'Cloud covered the moon'),
    ],
  },
  {
    name: 'River Tea House',
    place: 'Moonrise over the slow river',
    time: 165,
    accent: '#1f8a8a',
    paint: paintRiverTeaHouse,
    diffs: [
      d('heron', 92, 232, 32, 'The heron left the bridge'),
      d('bridge-lamp', 154, 214, 28, 'A bridge lantern changed colour'),
      d('tea-sign', 408, 192, 32, 'The tea sign changed its emblem'),
      d('tea-window', 474, 240, 30, 'The private room went dark'),
      d('finial', 408, 108, 26, 'The roof star vanished'),
      d('boat-flag', 246, 330, 30, 'The boat pennant changed colour'),
      d('canopy', 172, 362, 38, 'The boat canopy changed cloth'),
      d('lotus', 72, 438, 30, 'A lotus bloom closed'),
      d('dock-cat', 332, 302, 30, 'The dock cat went fishing'),
      d('corner-lantern', 542, 154, 32, 'The corner lantern changed silk'),
    ],
  },
  {
    name: 'Rainy Book Stall',
    place: 'Paper, lamplight and a summer shower',
    time: 175,
    accent: '#e9a13b',
    paint: paintRainyBooks,
    diffs: [
      d('clock', 500, 92, 36, 'The stall clock tells another time'),
      d('book-sign', 292, 70, 34, 'The bookseller sign changed'),
      d('lamp', 92, 150, 32, 'The reading lamp changed shade'),
      d('red-book', 196, 240, 28, 'One tall book changed its spine'),
      d('globe', 432, 254, 32, 'The little globe disappeared'),
      d('book-cat', 474, 408, 32, 'The bookshop cat moved on'),
      d('umbrella', 132, 348, 44, 'The umbrella changed panels'),
      d('paper-boat', 332, 444, 28, 'The paper boat sailed away'),
      d('book-plant', 544, 386, 30, 'The shelf flowers changed colour'),
      d('book-awning', 292, 128, 42, 'The rain awning changed stripes'),
    ],
  },
  {
    name: 'Rooftop Garden',
    place: 'Dawn above the sleeping city',
    time: 185,
    accent: '#43b581',
    paint: paintRooftopGarden,
    diffs: [
      d('sun', 502, 72, 34, 'Cloud crossed the sunrise'),
      d('kite', 132, 82, 38, 'The kite changed its colours'),
      d('birds', 306, 68, 34, 'One dawn bird is missing'),
      d('greenhouse', 150, 242, 36, 'A greenhouse bloom changed'),
      d('garden-lantern', 292, 154, 32, 'The garden lantern changed silk'),
      d('watering-can', 438, 414, 32, 'The watering can changed colour'),
      d('garden-cat', 334, 424, 32, 'The garden cat hid in the herbs'),
      d('butterfly', 474, 262, 28, 'The butterfly fluttered away'),
      d('flower-bed', 92, 408, 38, 'The front flower bed changed'),
      d('shovel', 544, 356, 30, 'The shovel was put away'),
      d('garden-sign', 292, 304, 32, 'The garden sign changed emblem'),
    ],
  },
  {
    name: 'Festival Harbor',
    place: 'The last night of the lantern festival',
    time: 200,
    accent: '#ff8fab',
    paint: paintFestivalHarbor,
    diffs: [
      d('cabin', 150, 76, 30, 'The top wheel cabin changed colour'),
      d('firework', 430, 82, 42, 'The great firework changed colour'),
      d('lighthouse', 544, 164, 34, 'The lighthouse lamp went out'),
      d('harbor-moon', 318, 50, 28, 'Cloud covered the harbor moon'),
      d('harbor-sign', 352, 262, 32, 'The harbor sign changed emblem'),
      d('harbor-awning', 452, 322, 42, 'The sweet stall awning changed'),
      d('harbor-flag', 186, 366, 30, 'The festival boat flag changed'),
      d('harbor-lantern', 292, 182, 34, 'The festival lantern changed silk'),
      d('harbor-cat', 506, 432, 30, 'The harbor cat chased a gull'),
      d('harbor-coat', 332, 414, 34, 'The festival shopper changed coats'),
      d('harbor-crate', 72, 442, 30, 'A harbor crate was moved'),
      d('banner-star', 252, 122, 28, 'A banner star disappeared'),
    ],
  },
];

function shophouse(c, x, y, w, h, wall, roof, seed, darkWindow = -1) {
  fillRR(c, x, y, w, h, 3, wall);
  // Weathered plaster bands and brick freckles.
  const rnd = seeded(seed);
  c.globalAlpha = 0.16;
  for (let i = 0; i < 34; i++) {
    c.fillStyle = rnd() > 0.5 ? '#fff1d6' : '#241631';
    c.fillRect(x + rnd() * w, y + rnd() * h, 5 + rnd() * 12, 2);
  }
  c.globalAlpha = 1;
  tiledRoof(c, x - 4, y - 28, w + 8, 32, roof);
  const cols = Math.max(2, Math.floor(w / 48));
  let n = 0;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < cols; i++) {
      const wx = x + 14 + i * ((w - 28) / cols);
      const wy = y + 18 + row * 72;
      windowPane(c, wx, wy, 30, 46, n !== darkWindow, '#2d1b35', n % 3 === 0 ? '#8c2f4e' : null);
      fillRR(c, wx - 4, wy + 49, 38, 5, 2, 'rgba(36,22,49,.55)');
      n++;
    }
  }
  // Ground floor shutters.
  fillRR(c, x + 12, y + h - 62, w - 24, 62, 4, 'rgba(36,22,49,.42)');
  for (let i = 0; i < 7; i++) line(c, x + 18 + i * (w - 36) / 6, y + h - 58, x + 18 + i * (w - 36) / 6, y + h - 4, 'rgba(255,220,180,.18)', 2);
}

function marketStall(c, x, y, w, a, b, goods = 'fruit', seed = 8) {
  line(c, x + 8, y + 18, x + 8, y + 128, '#3a2618', 5);
  line(c, x + w - 8, y + 18, x + w - 8, y + 128, '#3a2618', 5);
  fillRR(c, x + 4, y + 76, w - 8, 16, 4, '#6d4429');
  fillRR(c, x + 12, y + 90, w - 24, 42, 3, '#4a2c22');
  for (let i = 0; i < 6; i++) line(c, x + 20 + i * (w - 40) / 5, y + 94, x + 20 + i * (w - 40) / 5, y + 128, 'rgba(255,220,180,.16)', 2);
  if (goods === 'fruit') {
    crate(c, x + 12, y + 58, 58, 24);
    crate(c, x + 76, y + 58, 58, 24, '#7a4b2c');
    fruitPile(c, x + 16, y + 58, 54, ['#ff9f43', '#ffc95c', '#ff7b54'], seed);
    fruitPile(c, x + 80, y + 58, 54, ['#d6455b', '#ff8fab', '#8e2f4f'], seed + 3);
    if (w > 150) fruitPile(c, x + 136, y + 62, 38, ['#7bc96f', '#cde86b', '#43b581'], seed + 7);
  } else if (goods === 'lanterns') {
    const colors = [CORAL, GOLD, TEAL, '#ff8fab', '#7bc96f'];
    for (let i = 0; i < 5; i++) lantern(c, x + 24 + i * (w - 48) / 4, y + 58, 25, 34, colors[i], GOLD, i % 2 ? 'flower' : 'dot');
  } else {
    // Steamer baskets and bowls.
    for (let i = 0; i < 3; i++) {
      const bx = x + 34 + i * 48;
      for (let j = 0; j < 3; j++) {
        ellipse(c, bx, y + 74 - j * 10, 22, 7, j % 2 ? '#c99a63' : '#dcb57e');
        c.strokeStyle = 'rgba(90,58,35,.6)'; c.lineWidth = 1.4;
        c.beginPath(); c.ellipse(bx, y + 74 - j * 10, 22, 7, 0, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 0.55;
      c.beginPath(); c.moveTo(bx - 6, y + 38); c.quadraticCurveTo(bx - 14, y + 24, bx - 4, y + 12);
      c.strokeStyle = '#fff1d6'; c.lineWidth = 3; c.stroke();
      c.globalAlpha = 1;
    }
  }
  awning(c, x, y, w, 30, a, b);
  // Hanging bulbs under the canvas.
  for (let i = 0; i < 6; i++) {
    const bx = x + 16 + i * (w - 32) / 5;
    line(c, bx, y + 28, bx, y + 36, INK, 1.4);
    glowDot(c, bx, y + 40, 13);
    circle(c, bx, y + 40, 3.4, '#ffe6a8');
  }
}

function cobbles(c, y, h, base, seed = 12) {
  c.fillStyle = base;
  c.fillRect(0, y, PANEL_W, h);
  const rnd = seeded(seed);
  for (let row = 0; row < 7; row++) {
    const yy = y + 12 + row * h / 7;
    for (let i = 0; i < 15; i++) {
      const xx = i * 42 + (row % 2) * 20 + (rnd() - 0.5) * 6;
      ellipse(c, xx, yy, 19 + rnd() * 5, 6 + row * 0.7, rnd() > 0.5 ? 'rgba(255,220,190,.10)' : 'rgba(8,5,20,.22)');
    }
  }
}

function cloud(c, x, y, s = 1, color = '#3b2b5c') {
  ellipse(c, x, y, 42 * s, 15 * s, color);
  circle(c, x - 24 * s, y + 2 * s, 17 * s, color);
  circle(c, x + 2 * s, y - 8 * s, 22 * s, color);
  circle(c, x + 28 * s, y + 1 * s, 16 * s, color);
  ellipse(c, x + 2 * s, y - 13 * s, 30 * s, 6 * s, 'rgba(255,190,170,.22)');
}

function paintLanternLane(c, b) {
  skyGradient(c, PANEL_W, PANEL_H, [[0, '#1c1747'], [0.34, '#4b2a68'], [0.58, '#b65062'], [0.72, '#e8845f'], [1, '#3a2547']]);
  stars(c, PANEL_W, 150, 70, 31, 0.8);
  moon(c, 516, 50, 24);
  if (b) cloud(c, 516, 54, 1.05, '#43305f');
  else cloud(c, 438, 42, 0.72, '#3b2b5c');
  cloud(c, 96, 48, 0.85, '#332458');

  shophouse(c, -12, 132, 122, 218, '#c96f52', '#37204a', 3);
  shophouse(c, 104, 112, 126, 238, '#e0a458', '#2d1b45', 7);
  shophouse(c, 224, 126, 138, 224, '#2f7f7b', '#37204a', 11);
  shophouse(c, 356, 108, 118, 242, '#b65062', '#2d1b45', 15);
  shophouse(c, 468, 128, 128, 222, '#d98a4e', '#37204a', 19);
  // The changed top window is painted cleanly over its facade.
  windowPane(c, 488, 138, 44, 54, !b, '#2d1b35', b ? null : '#8c2f4e');
  signBoard(c, 42, 178, 68, 48, '#2d1b35', b ? 'fish' : 'bowl');
  signBoard(c, 256, 196, 72, 48, '#173f4a', 'tea', '#9be7d8');
  signBoard(c, 382, 182, 66, 48, '#5b2138', 'star', GOLD);
  text(c, 'MÌ', 76, 240, 17, CREAM);
  text(c, 'TRÀ', 292, 258, 16, CREAM);
  text(c, 'ĐÈN', 415, 244, 16, CREAM);

  lanternString(c, -10, 58, 250, 34, 24, [[0.14, GOLD], [0.34, TEAL, 'flower'], [0.54, CORAL], [0.74, '#ff8fab'], [0.92, GOLD, 'star']], 27);
  lanternString(c, 334, 34, 594, 70, 20, [[0.1, TEAL], [0.3, '#ff8fab', 'flower'], [0.52, GOLD], [0.74, CORAL, 'star'], [0.92, TEAL]], 26);
  line(c, 292, 0, 292, 48, INK, 2.4);
  lantern(c, 292, 92, 58, 76, b ? TEAL : '#e63f4e', GOLD, b ? 'star' : 'flower');

  cobbles(c, 344, 128, '#44304f', 21);
  // Warm pools of light on the stones.
  [[110, 430, 95], [292, 452, 120], [478, 430, 95]].forEach(([x, y, r]) => {
    c.save(); c.translate(x, y); c.scale(1, 0.24); glowDot(c, 0, 0, r); c.restore();
  });
  marketStall(c, 24, 286, 176, b ? TEAL : CORAL, CREAM, 'fruit', 5);
  marketStall(c, 398, 292, 162, PLUM, '#ffd9a8', 'lanterns', 9);
  person(c, 252, 452, 0.92, '#b65062', '#e8c47c', '#c98a63', 1);
  person(c, 320, 458, 1.02, b ? PLUM : TEAL, '#e8c47c', '#a96f4e', -1);
  person(c, 370, 446, 0.78, '#e0a458', '#d9b26a', '#c98a63', 1);
  if (!b) cat(c, 218, 426, 1.05, '#2d2238', CORAL);
  if (!b) { crate(c, 378, 424, 48, 34); fruitPile(c, 382, 426, 42, ['#ff9f43', '#ffc95c'], 22); }
  plantPot(c, 540, 452, 1.05, '#2f7f7b', b ? '#ffc95c' : '#ff8fab', 7);
  plantPot(c, 38, 458, 0.82, '#b6543f', '#ff8fab', 5);
}

function heron(c, x, y) {
  line(c, x, y + 28, x - 3, y + 52, '#2d2438', 2.4);
  line(c, x + 8, y + 28, x + 14, y + 52, '#2d2438', 2.4);
  ellipse(c, x, y + 16, 27, 13, '#dfe9ef', -0.12);
  poly(c, [[x - 22, y + 10], [x - 48, y + 24], [x - 18, y + 26]], '#8fa9bd');
  c.beginPath(); c.moveTo(x + 20, y + 12); c.quadraticCurveTo(x + 38, y - 8, x + 28, y - 30);
  c.strokeStyle = '#dfe9ef'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
  circle(c, x + 30, y - 32, 8, '#eef5f7');
  poly(c, [[x + 36, y - 34], [x + 62, y - 29], [x + 36, y - 27]], '#e9a13b');
  circle(c, x + 32, y - 34, 2, INK);
  line(c, x + 24, y - 38, x + 8, y - 46, '#2d3b5c', 3);
  c.beginPath(); c.moveTo(x - 18, y + 8); c.quadraticCurveTo(x + 4, y - 2, x + 18, y + 14);
  c.strokeStyle = '#9db7c7'; c.lineWidth = 4; c.stroke();
}

function lotus(c, x, y, bloom = true, s = 1) {
  ellipse(c, x - 24 * s, y + 8 * s, 28 * s, 8 * s, '#1f6b55', -0.12);
  ellipse(c, x + 26 * s, y + 10 * s, 24 * s, 7 * s, '#27805f', 0.1);
  ellipse(c, x, y + 14 * s, 30 * s, 8 * s, '#175943');
  if (!bloom) return;
  for (let i = -2; i <= 2; i++) {
    ellipse(c, x + i * 9 * s, y - Math.abs(i) * -3 * s, 8 * s, 17 * s, i % 2 ? '#ff8fab' : '#ffc2d1', i * 0.42);
  }
  circle(c, x, y + 4 * s, 5 * s, GOLD);
}

function paintRiverTeaHouse(c, b) {
  skyGradient(c, PANEL_W, PANEL_H, [[0, '#10173d'], [0.38, '#27406e'], [0.62, '#6b5a8e'], [0.68, '#c97a72'], [1, '#12294d']]);
  stars(c, PANEL_W, 190, 95, 47);
  moon(c, 82, 62, 30);
  cloud(c, 210, 52, 0.8, '#26345f');
  cloud(c, 470, 40, 0.65, '#2b3866');
  // Layered blue hills.
  poly(c, [[0, 210], [70, 132], [145, 178], [225, 112], [330, 190], [430, 130], [584, 205], [584, 310], [0, 310]], '#24345f');
  poly(c, [[0, 246], [95, 178], [190, 226], [300, 168], [430, 232], [584, 190], [584, 320], [0, 320]], '#1b3a4d');
  for (let i = 0; i < 26; i++) {
    const x = 12 + i * 23;
    const y = 238 + Math.sin(i * 1.7) * 18;
    poly(c, [[x, y - 34], [x - 13, y], [x + 13, y]], '#14313d');
  }

  // Arched bridge.
  c.beginPath();
  c.moveTo(-10, 292); c.quadraticCurveTo(130, 206, 282, 292); c.lineTo(282, 318);
  c.quadraticCurveTo(130, 250, -10, 318); c.closePath();
  c.fillStyle = '#6d4a3a'; c.fill();
  c.beginPath(); c.moveTo(-10, 282); c.quadraticCurveTo(130, 196, 282, 282);
  c.strokeStyle = '#a97852'; c.lineWidth = 9; c.stroke();
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = -4 + t * 282;
    const y = 282 - Math.sin(t * Math.PI) * 72;
    line(c, x, y, x, y - 24, '#4a2f26', 4);
  }
  c.beginPath(); c.moveTo(-8, 258); c.quadraticCurveTo(130, 176, 282, 258);
  c.strokeStyle = '#3a2618'; c.lineWidth = 5; c.stroke();
  lantern(c, 54, 226, 24, 32, CORAL);
  lantern(c, 154, 214, 28, 38, b ? TEAL : GOLD, GOLD, 'flower');
  lantern(c, 238, 232, 24, 32, '#ff8fab');
  if (!b) heron(c, 92, 232);

  // Tea house on stilts.
  [322, 368, 448, 498].forEach((x) => line(c, x, 286, x - 6, 338, '#332016', 7));
  fillRR(c, 304, 158, 214, 132, 5, '#7a4a3a');
  fillRR(c, 316, 170, 190, 108, 3, '#a96a4a');
  for (let i = 0; i < 9; i++) line(c, 324 + i * 22, 172, 324 + i * 22, 276, 'rgba(70,38,24,.35)', 2);
  tiledRoof(c, 288, 116, 246, 48, '#24304f', '#3c4c73');
  if (!b) { line(c, 408, 116, 408, 94, GOLD, 3); starShape(c, 408, 104, 13, GOLD); }
  windowPane(c, 326, 214, 42, 54, true, '#332016', '#175943');
  windowPane(c, 452, 214, 44, 54, !b, '#332016', b ? null : '#8c2f4e');
  fillRR(c, 386, 216, 44, 74, 18, '#332016');
  fillRR(c, 392, 222, 32, 68, 14, '#5b2a3a');
  circle(c, 420, 256, 3.5, GOLD);
  signBoard(c, 372, 168, 72, 48, '#173f4a', b ? 'leaf' : 'tea', '#9be7d8');
  lanternString(c, 300, 168, 522, 168, 13, [[0.08, CORAL], [0.28, GOLD, 'flower'], [0.72, '#ff8fab'], [0.92, TEAL]], 23);
  lantern(c, 542, 154, 34, 46, b ? '#7bc96f' : '#e63f4e', GOLD, 'flower');
  tree(c, 560, 316, 0.9, '#174f45', '#ff9eb5');

  // River.
  const g = c.createLinearGradient(0, 300, 0, 472);
  g.addColorStop(0, '#27506e'); g.addColorStop(0.35, '#173d63'); g.addColorStop(1, '#0d2447');
  c.fillStyle = g; c.fillRect(0, 302, PANEL_W, 170);
  reflection(c, 82, 312, 58, '#ffe0a0', 13);
  reflection(c, 408, 318, 120, '#ff9d6c', 10);
  reflection(c, 154, 316, 42, GOLD, 8);
  waterShimmer(c, 0, 308, PANEL_W, 156, 61, ['#9be7d8', '#ffc95c', '#ff8fab', '#a9c6ff']);
  // Dock.
  fillRR(c, 292, 306, 150, 12, 3, '#5a3a2c');
  for (let i = 0; i < 8; i++) line(c, 302 + i * 19, 306, 302 + i * 19, 318, 'rgba(30,18,12,.6)', 2);
  [306, 372, 430].forEach((x) => line(c, x, 316, x, 348, '#332016', 6));
  if (!b) cat(c, 332, 302, 0.82, '#20263d', TEAL);
  boat(c, 180, 398, 1.08, '#31556e', b ? '#8c2f4e' : '#1f8a8a', b ? TEAL : CORAL, 4);
  boat(c, 478, 430, 0.72, '#6d3a3a', '#e0a458', GOLD, 3);
  lotus(c, 72, 438, !b, 1.1);
  lotus(c, 292, 452, true, 0.8);
  lotus(c, 548, 452, true, 0.75);
  person(c, 398, 306, 0.66, TEAL, '#e8c47c', '#c98a63', 1);
}

function bookShelf(c, x, y, w, rows, seed, special = null) {
  fillRR(c, x - 6, y - 8, w + 12, rows * 62 + 16, 5, '#3a2618');
  const palette = ['#b65062', '#1f8a8a', '#e0a458', '#5b2a68', '#43b581', '#31556e', '#d6455b', '#c98a3d'];
  const rnd = seeded(seed);
  for (let row = 0; row < rows; row++) {
    const base = y + row * 62 + 50;
    fillRR(c, x - 2, base, w + 4, 7, 2, '#6d4429');
    let bx = x + 4;
    let i = 0;
    while (bx < x + w - 12) {
      const bw = 9 + rnd() * 9;
      const bh = 34 + rnd() * 15;
      let color = palette[Math.floor(rnd() * palette.length)];
      if (special && row === special.row && i === special.index) color = special.color;
      const lean = rnd() > 0.9 ? 0.12 : 0;
      c.save(); c.translate(bx + bw / 2, base); c.rotate(lean);
      fillRR(c, -bw / 2, -bh, bw, bh, 2, color);
      line(c, -bw / 2 + 2, -bh + 7, bw / 2 - 2, -bh + 7, 'rgba(255,220,170,.8)', 2);
      line(c, -bw / 2 + 2, -12, bw / 2 - 2, -12, 'rgba(255,220,170,.55)', 1.6);
      circle(c, 0, -bh / 2, 2.2, 'rgba(255,220,170,.75)');
      c.restore();
      bx += bw + 2 + (rnd() > 0.88 ? 10 : 0);
      i++;
    }
  }
}

function rain(c, seed = 77) {
  const rnd = seeded(seed);
  c.lineCap = 'round';
  for (let i = 0; i < 170; i++) {
    const x = rnd() * 620 - 20;
    const y = rnd() * PANEL_H;
    const len = 9 + rnd() * 15;
    c.globalAlpha = 0.12 + rnd() * 0.38;
    line(c, x, y, x - len * 0.28, y + len, '#b9d9ee', 1.2);
  }
  c.globalAlpha = 1;
}

function paintRainyBooks(c, b) {
  skyGradient(c, PANEL_W, PANEL_H, [[0, '#26345f'], [0.42, '#3d4a73'], [0.72, '#6b5a72'], [1, '#2c2a4a']]);
  cloud(c, 90, 42, 1.25, '#2b3866');
  cloud(c, 470, 34, 1.1, '#323d6b');
  // Shopfront wall and warm interior.
  fillRR(c, 18, 76, 548, 300, 8, '#5a3a4a');
  fillRR(c, 34, 138, 516, 226, 5, '#2c1d2e');
  const warm = c.createRadialGradient(292, 230, 30, 292, 230, 340);
  warm.addColorStop(0, 'rgba(255,190,110,.42)');
  warm.addColorStop(1, 'rgba(255,190,110,0)');
  c.fillStyle = warm; c.fillRect(34, 138, 516, 226);
  tiledRoof(c, 8, 48, 568, 38, '#24304f', '#3c4c73');
  signBoard(c, 252, 46, 80, 48, '#173f4a', b ? 'star' : 'book', GOLD);
  clockFace(c, 500, 92, 34, b ? 9 : 7, b ? 42 : 18);
  text(c, 'SÁCH CŨ', 128, 104, 22, CREAM);
  text(c, 'old books · tea · maps', 128, 128, 12, '#ffd9a8', 'center', '400', 'Verdana, sans-serif');

  bookShelf(c, 48, 164, 150, 3, 101);
  bookShelf(c, 214, 164, 150, 3, 113, { row: 1, index: 0, color: b ? TEAL : '#e63f4e' });
  // Make the changed tall spine unmistakable but still part of the shelf.
  fillRR(c, 186, 214, 20, 58, 3, b ? TEAL : '#e63f4e');
  line(c, 189, 224, 203, 224, GOLD, 3);
  line(c, 189, 260, 203, 260, GOLD, 2);
  starShape(c, 196, 242, 6, GOLD);
  bookShelf(c, 386, 164, 92, 2, 127);
  // Reading table, globe and teapot.
  fillRR(c, 388, 292, 118, 12, 4, '#6d4429');
  line(c, 400, 304, 394, 360, '#3a2618', 6);
  line(c, 494, 304, 500, 360, '#3a2618', 6);
  if (!b) {
    line(c, 432, 282, 432, 296, GOLD, 4);
    circle(c, 432, 254, 28, '#2f7f9f');
    ellipse(c, 420, 242, 15, 9, '#43b581', -0.4);
    ellipse(c, 446, 264, 13, 8, '#7bc96f', 0.5);
    ellipse(c, 438, 236, 9, 6, '#cde86b', 0.2);
    c.beginPath(); c.ellipse(432, 254, 13, 28, 0.35, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,220,170,.65)'; c.lineWidth = 1.6; c.stroke();
  }
  ellipse(c, 482, 284, 18, 12, TEAL);
  poly(c, [[466, 280], [452, 272], [468, 290]], TEAL);
  c.beginPath(); c.arc(482, 272, 12, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  // Hanging reading lamp.
  line(c, 92, 138, 92, 124, INK, 2.4);
  glowDot(c, 92, 158, 48);
  poly(c, [[64, 164], [78, 126], [106, 126], [120, 164]], b ? TEAL : '#e63f4e');
  ellipse(c, 92, 164, 28, 6, '#ffe0a0');
  circle(c, 92, 166, 7, '#fff3c4');
  lantern(c, 540, 170, 30, 42, GOLD, GOLD, 'flower');

  awning(c, 142, 112, 300, 34, b ? PLUM : TEAL, CREAM);
  cobbles(c, 370, 102, '#2f3352', 83);
  // Puddles with shop-light reflections.
  [[120, 438, 92], [330, 450, 125], [500, 434, 78]].forEach(([x, y, w], i) => {
    ellipse(c, x, y, w / 2, 11, 'rgba(120,170,220,.28)');
    reflection(c, x, y - 7, w * 0.55, i === 1 ? '#ffc95c' : '#9be7d8', 4);
  });
  person(c, 132, 458, 0.95, '#b65062', '#3a2b4a', '#c98a63', 1);
  umbrella(c, 132, 348, 72, b ? PLUM : CORAL, CREAM, -0.06);
  person(c, 250, 452, 0.82, TEAL, '#e8c47c', '#a96f4e', -1);
  crate(c, 282, 410, 54, 38);
  // Books in the crate.
  for (let i = 0; i < 5; i++) fillRR(c, 290 + i * 9, 386 + (i % 2) * 5, 8, 30, 2, ['#b65062', TEAL, GOLD, PLUM, JADE][i]);
  if (!b) cat(c, 474, 408, 1.0, '#4a3040', GOLD);
  plantPot(c, 544, 438, 0.92, '#31556e', b ? '#ffc95c' : '#ff8fab', 6);
  if (!b) {
    poly(c, [[306, 448], [332, 430], [358, 448], [344, 456], [320, 456]], CREAM);
    poly(c, [[332, 430], [332, 448], [350, 448]], '#d9c9a8');
    line(c, 332, 430, 332, 456, 'rgba(90,70,50,.5)', 1.6);
  }
  rain(c);
}

function skyline(c, y, color, seed, lit = '#ffd98a') {
  const rnd = seeded(seed);
  let x = -8;
  while (x < PANEL_W + 10) {
    const w = 34 + rnd() * 48;
    const h = 62 + rnd() * 118;
    c.fillStyle = color;
    c.fillRect(x, y - h, w, h);
    if (rnd() > 0.55) c.fillRect(x + w * 0.25, y - h - 12, w * 0.4, 12);
    for (let wy = y - h + 12; wy < y - 10; wy += 17) {
      for (let wx = x + 7; wx < x + w - 7; wx += 14) {
        if (rnd() > 0.48) {
          c.globalAlpha = 0.35 + rnd() * 0.65;
          c.fillStyle = lit;
          c.fillRect(wx, wy, 5, 7);
        }
      }
    }
    c.globalAlpha = 1;
    x += w + 5;
  }
}

function raisedBed(c, x, y, w, flower, seed) {
  poly(c, [[x, y], [x + 14, y - 18], [x + w, y - 18], [x + w - 12, y]], '#3d2a20');
  fillRR(c, x, y, w - 12, 30, 3, '#6d4429');
  for (let i = 0; i < 5; i++) line(c, x + 8 + i * (w - 28) / 4, y + 3, x + 8 + i * (w - 28) / 4, y + 27, 'rgba(40,24,16,.55)', 2);
  const rnd = seeded(seed);
  for (let i = 0; i < 24; i++) {
    const px = x + 12 + rnd() * (w - 30);
    const py = y - 16 - rnd() * 28;
    line(c, px, y - 12, px + (rnd() - 0.5) * 12, py, '#27694e', 2);
    ellipse(c, px - 6, py + 8, 8, 3.5, '#2f8a5f', -0.5);
    ellipse(c, px + 7, py + 5, 8, 3.5, '#43b581', 0.5);
    if (i % 2 === 0) {
      for (let p = 0; p < 5; p++) {
        const a = p * Math.PI * 2 / 5;
        circle(c, px + Math.cos(a) * 4.5, py + Math.sin(a) * 4.5, 4, flower);
      }
      circle(c, px, py, 2.5, GOLD);
    }
  }
}

function paintRooftopGarden(c, b) {
  skyGradient(c, PANEL_W, PANEL_H, [[0, '#35507e'], [0.34, '#7d7bb0'], [0.58, '#e99a7a'], [0.72, '#ffd09a'], [1, '#4a3a52']]);
  stars(c, PANEL_W, 90, 34, 131, 0.45);
  glowDot(c, 502, 72, 82, '255,190,110');
  circle(c, 502, 72, 30, '#ffdf9e');
  circle(c, 502, 72, 24, '#ffeabd');
  if (b) cloud(c, 502, 78, 1.15, '#6b5a8e');
  cloud(c, 390, 48, 0.72, '#5d568e');
  // Dawn birds.
  const birds = b ? [[268, 76], [330, 58], [362, 84]] : [[268, 76], [306, 68], [330, 58], [362, 84]];
  birds.forEach(([x, y]) => {
    c.beginPath();
    c.moveTo(x - 15, y); c.quadraticCurveTo(x - 6, y - 9, x, y);
    c.quadraticCurveTo(x + 7, y - 10, x + 16, y - 2);
    c.strokeStyle = '#2d2a52'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke();
  });
  // Kite with a ribbon tail.
  c.beginPath(); c.moveTo(132, 112); c.quadraticCurveTo(190, 190, 250, 330);
  c.strokeStyle = 'rgba(255,241,214,.75)'; c.lineWidth = 1.6; c.stroke();
  poly(c, [[132, 38], [168, 82], [132, 92]], b ? TEAL : CORAL);
  poly(c, [[132, 38], [96, 82], [132, 92]], b ? '#7bc96f' : GOLD);
  poly(c, [[96, 82], [168, 82], [132, 126]], b ? PLUM : '#8c2f4e');
  line(c, 132, 38, 132, 126, 'rgba(36,22,49,.55)', 2);
  line(c, 96, 82, 168, 82, 'rgba(36,22,49,.55)', 2);
  for (let i = 0; i < 5; i++) {
    const x = 138 + i * 10;
    const y = 132 + i * 18;
    poly(c, [[x, y], [x - 12, y + 6], [x, y + 12]], i % 2 ? GOLD : CORAL);
    poly(c, [[x, y], [x + 12, y + 6], [x, y + 12]], i % 2 ? TEAL : '#ff8fab');
  }
  skyline(c, 318, '#3d3a66', 139);
  skyline(c, 336, '#2e2a52', 149);

  // Roof deck and parapet.
  c.fillStyle = '#5a4350'; c.fillRect(0, 330, PANEL_W, 142);
  for (let i = 0; i < 16; i++) line(c, i * 40, 472, 90 + i * 28, 330, 'rgba(30,20,38,.35)', 2);
  for (let j = 0; j < 5; j++) line(c, 0, 350 + j * 28, PANEL_W, 350 + j * 28, 'rgba(30,20,38,.28)', 2);
  fillRR(c, 0, 318, PANEL_W, 18, 2, '#7a5a52');
  for (let i = 0; i < 20; i++) fillRR(c, 8 + i * 30, 300, 7, 24, 2, '#4a3448');
  line(c, 0, 302, PANEL_W, 302, '#4a3448', 6);

  // Glass greenhouse.
  fillRR(c, 54, 196, 192, 132, 6, 'rgba(155,231,216,.28)');
  poly(c, [[46, 200], [92, 158], [150, 146], [212, 158], [254, 200]], 'rgba(185,240,225,.38)');
  c.strokeStyle = '#2d4a4a'; c.lineWidth = 4;
  c.strokeRect(54, 196, 192, 132);
  c.beginPath(); c.moveTo(46, 200); c.lineTo(92, 158); c.lineTo(150, 146); c.lineTo(212, 158); c.lineTo(254, 200); c.stroke();
  for (let i = 1; i < 5; i++) line(c, 54 + i * 38, 196, 54 + i * 38, 328, 'rgba(45,74,74,.75)', 2.4);
  line(c, 54, 262, 246, 262, 'rgba(45,74,74,.75)', 2.4);
  plantPot(c, 92, 316, 1.0, '#b6543f', '#ff8fab', 6);
  plantPot(c, 150, 318, 1.18, TEAL, b ? '#ffc95c' : '#e63f6e', 9);
  plantPot(c, 212, 316, 0.95, '#5b2a68', '#cde86b', 5);
  // Big changed bloom at the marked spot.
  for (let p = 0; p < 7; p++) {
    const a = p * Math.PI * 2 / 7;
    ellipse(c, 150 + Math.cos(a) * 13, 242 + Math.sin(a) * 13, 11, 6, b ? GOLD : '#e63f6e', a);
  }
  circle(c, 150, 242, 7, b ? '#b65062' : GOLD);

  tree(c, 520, 340, 0.92, '#1f5c4d', '#ffb3c2');
  lanternString(c, 246, 176, 520, 190, 18, [[0.12, GOLD], [0.72, TEAL, 'flower'], [0.9, CORAL]], 24);
  lantern(c, 292, 154, 36, 48, b ? TEAL : '#e63f4e', GOLD, b ? 'star' : 'flower');
  signBoard(c, 258, 280, 68, 48, '#173f35', b ? 'star' : 'leaf', '#a8e6b0');
  // Potting bench.
  fillRR(c, 356, 292, 132, 12, 4, '#6d4429');
  line(c, 368, 304, 362, 356, '#3a2618', 6);
  line(c, 476, 304, 482, 356, '#3a2618', 6);
  plantPot(c, 388, 292, 0.72, '#b6543f', '#ff8fab', 5);
  plantPot(c, 438, 292, 0.66, TEAL, GOLD, 4);
  crate(c, 452, 318, 48, 34);
  if (!b) {
    // Butterfly over the bench.
    ellipse(c, 462, 254, 15, 8, '#ff8fab', -0.6);
    ellipse(c, 486, 254, 15, 8, '#ffc95c', 0.6);
    ellipse(c, 465, 270, 11, 6, PLUM, 0.5);
    ellipse(c, 483, 270, 11, 6, TEAL, -0.5);
    line(c, 474, 248, 474, 276, INK, 4);
    line(c, 474, 250, 462, 238, INK, 1.6);
    line(c, 474, 250, 486, 238, INK, 1.6);
  }
  raisedBed(c, 28, 424, 150, b ? '#ffc95c' : '#ff6b8a', 151);
  raisedBed(c, 190, 446, 132, '#cde86b', 157);
  raisedBed(c, 452, 448, 122, '#ff8fab', 163);
  person(c, 258, 398, 0.78, JADE, '#e8c47c', '#c98a63', 1);
  if (!b) cat(c, 334, 424, 1.0, '#3a2b3d', JADE);
  // Watering can.
  const can = b ? '#e63f4e' : TEAL;
  fillRR(c, 414, 398, 48, 34, 8, can);
  poly(c, [[460, 404], [492, 386], [498, 396], [464, 420]], can);
  ellipse(c, 496, 391, 8, 12, shade(can, -25), 0.7);
  c.beginPath(); c.arc(438, 398, 20, Math.PI, 0); c.strokeStyle = can; c.lineWidth = 6; c.stroke();
  circle(c, 438, 414, 7, 'rgba(255,241,214,.8)');
  if (!b) {
    line(c, 536, 318, 552, 382, '#8a5a35', 6);
    poly(c, [[544, 380], [566, 380], [560, 414], [550, 414]], '#9db7c7');
    fillRR(c, 526, 306, 24, 10, 5, '#6d4429');
  }
}

function firework(c, x, y, r, color, inner = GOLD) {
  const rnd = seeded(Math.round(x + y));
  for (let i = 0; i < 34; i++) {
    const a = i * Math.PI * 2 / 34 + rnd() * 0.08;
    const r1 = r * (0.28 + rnd() * 0.12);
    const r2 = r * (0.78 + rnd() * 0.28);
    c.globalAlpha = 0.55 + rnd() * 0.45;
    line(c, x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * r2, y + Math.sin(a) * r2, i % 3 ? color : inner, 2.4);
    circle(c, x + Math.cos(a) * (r2 + 5), y + Math.sin(a) * (r2 + 5), 2.4, i % 3 ? color : inner);
  }
  c.globalAlpha = 1;
  glowDot(c, x, y, r * 0.55);
  circle(c, x, y, 4, CREAM);
}

function ferrisWheel(c, x, y, r, b) {
  glowDot(c, x, y, r * 1.12, '120,160,255');
  line(c, x, y, x - 72, y + r + 58, '#2d2a52', 9);
  line(c, x, y, x + 72, y + r + 58, '#2d2a52', 9);
  line(c, x - 48, y + r + 18, x + 48, y + r + 18, '#2d2a52', 6);
  [r, r * 0.78, r * 0.38].forEach((q, i) => {
    c.beginPath(); c.arc(x, y, q, 0, Math.PI * 2);
    c.strokeStyle = i === 1 ? 'rgba(155,231,216,.65)' : '#9be7d8';
    c.lineWidth = i === 1 ? 2.4 : 4;
    c.stroke();
  });
  const cabins = [CORAL, GOLD, TEAL, '#ff8fab', '#7bc96f', PLUM, '#e0a458', '#4a90d9', CORAL, GOLD, TEAL, '#ff8fab'];
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 6;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    line(c, x, y, px, py, 'rgba(155,231,216,.72)', 2.4);
    // Bulbs along each spoke.
    for (let j = 1; j < 5; j++) circle(c, x + Math.cos(a) * r * j / 5, y + Math.sin(a) * r * j / 5, 2.4, j % 2 ? GOLD : '#ff8fab');
    const color = i === 0 && b ? TEAL : cabins[i];
    line(c, px, py, px, py + 9, INK, 2.4);
    fillRR(c, px - 17, py + 8, 34, 25, 8, color);
    fillRR(c, px - 12, py + 13, 24, 12, 4, '#ffe0a0');
    line(c, px, py + 13, px, py + 25, 'rgba(36,22,49,.6)', 2);
  }
  circle(c, x, y, 17, PLUM);
  starShape(c, x, y, 12, GOLD);
}

function paintFestivalHarbor(c, b) {
  skyGradient(c, PANEL_W, PANEL_H, [[0, '#0d1238'], [0.42, '#26306b'], [0.68, '#5b2a68'], [0.78, '#8c4264'], [1, '#14264d']]);
  stars(c, PANEL_W, 220, 110, 167);
  moon(c, 318, 50, 22);
  if (b) cloud(c, 318, 55, 0.95, '#2b2a5c');
  firework(c, 430, 82, 62, b ? TEAL : '#ff6b8a', GOLD);
  firework(c, 532, 52, 34, GOLD, '#ff8fab');
  firework(c, 286, 116, 30, '#7bc96f', CREAM);
  ferrisWheel(c, 150, 180, 122, b);

  // Bunting from the wheel to the lighthouse.
  c.beginPath(); c.moveTo(238, 104); c.quadraticCurveTo(380, 154, 520, 118);
  c.strokeStyle = 'rgba(255,241,214,.8)'; c.lineWidth = 2; c.stroke();
  const flagColors = [CORAL, GOLD, TEAL, '#ff8fab', '#7bc96f'];
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = (1 - t) * (1 - t) * 238 + 2 * (1 - t) * t * 380 + t * t * 520;
    const y = (1 - t) * (1 - t) * 104 + 2 * (1 - t) * t * 154 + t * t * 118;
    poly(c, [[x - 9, y], [x + 9, y + 2], [x, y + 22]], flagColors[i % 5]);
  }
  if (!b) starShape(c, 252, 122, 14, GOLD);
  lantern(c, 292, 182, 40, 54, b ? '#7bc96f' : '#e63f4e', GOLD, b ? 'star' : 'flower');

  // Lighthouse on the point.
  poly(c, [[516, 330], [526, 190], [562, 190], [574, 330]], CREAM);
  poly(c, [[522, 286], [525, 246], [565, 246], [569, 286]], '#d6455b');
  poly(c, [[527, 216], [529, 190], [560, 190], [562, 216]], '#d6455b');
  fillRR(c, 518, 176, 52, 12, 4, '#2d2a52');
  fillRR(c, 528, 146, 32, 32, 4, b ? '#31406e' : '#ffe0a0');
  c.strokeStyle = '#2d2a52'; c.lineWidth = 3; c.strokeRect(528, 146, 32, 32);
  poly(c, [[522, 148], [544, 122], [566, 148]], '#2d2a52');
  if (!b) {
    glowDot(c, 544, 162, 52);
    c.globalAlpha = 0.2;
    poly(c, [[530, 158], [392, 196], [398, 238], [530, 170]], '#ffe0a0');
    c.globalAlpha = 1;
  }
  windowPane(c, 536, 292, 18, 26, true, '#2d2a52');

  // Quay, stalls and crowd.
  c.fillStyle = '#3a2b4e'; c.fillRect(0, 326, PANEL_W, 58);
  for (let i = 0; i < 18; i++) line(c, i * 36, 326, i * 36 - 12, 384, 'rgba(255,220,190,.12)', 2);
  signBoard(c, 316, 238, 72, 48, '#173f4a', b ? 'bowl' : 'fish', '#9be7d8');
  text(c, 'CẢNG ĐÊM', 352, 300, 15, CREAM);
  marketStall(c, 382, 306, 140, b ? TEAL : '#ff6b8a', CREAM, 'food', 173);
  marketStall(c, 238, 314, 126, PLUM, '#ffd9a8', 'lanterns', 179);
  lanternString(c, 210, 252, 520, 268, 16, [[0.08, GOLD], [0.3, CORAL, 'flower'], [0.55, TEAL], [0.8, '#ff8fab', 'star'], [0.96, GOLD]], 22);
  person(c, 332, 462, 0.94, b ? TEAL : '#b65062', '#e8c47c', '#c98a63', 1);
  person(c, 386, 456, 0.8, GOLD, '#d9b26a', '#a96f4e', -1);
  if (!b) cat(c, 506, 432, 0.95, '#20263d', CORAL);
  if (!b) { crate(c, 46, 424, 52, 38); fruitPile(c, 50, 426, 44, ['#ff9f43', '#ffc95c'], 181); }

  // Harbor water in the foreground corners.
  const g = c.createLinearGradient(0, 384, 0, 472);
  g.addColorStop(0, '#1d3d68'); g.addColorStop(1, '#0d2147');
  c.globalAlpha = 0.92;
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, 402); c.quadraticCurveTo(120, 382, 238, 404); c.lineTo(238, 472); c.lineTo(0, 472); c.closePath(); c.fill();
  c.globalAlpha = 1;
  waterShimmer(c, 0, 398, 238, 68, 191, ['#9be7d8', '#ffc95c', '#ff8fab']);
  reflection(c, 150, 404, 90, '#9be7d8', 7);
  boat(c, 132, 424, 0.82, '#31556e', '#8c2f4e', b ? GOLD : CORAL, 4);
  lotus(c, 232, 456, true, 0.65);
}

export function paintPanel(c, level, altered) {
  c.save();
  c.beginPath();
  c.rect(0, 0, PANEL_W, PANEL_H);
  c.clip();
  level.paint(c, altered);
  // A gentle illustrated vignette keeps both pictures in one storybook.
  const v = c.createRadialGradient(PANEL_W / 2, PANEL_H / 2, 190, PANEL_W / 2, PANEL_H / 2, 430);
  v.addColorStop(0, 'rgba(10,6,24,0)');
  v.addColorStop(1, 'rgba(10,6,24,.28)');
  c.fillStyle = v;
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  c.restore();
}
