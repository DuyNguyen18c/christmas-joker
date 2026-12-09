// ---------------------------------------------------------------- pixel-art backdrops
// Backdrops are painted into small canvases at the game's real pixel grid (216×384) and shown
// with nearest-neighbour scaling, so they look like true pixel art (no smooth circles, gradients
// or soft alpha). Each texture is painted once and cached.
const PX = {
  P(c, col, x, y, w = 1, h = 1) { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); },
  // horizontal colour bands joined by a 2-row checkerboard dither
  bands(c, cols, y0, h) {
    const bh = Math.ceil(h / cols.length);
    cols.forEach((col, i) => {
      PX.P(c, col, 0, y0 + i * bh, W, bh);
      if (i > 0) for (let x = 0; x < W; x++) for (let d = 0; d < 2; d++) if ((x + d) % 2) PX.P(c, cols[i - 1], x, y0 + i * bh + d);
    });
  },
  disc(c, col, cx, cy, r) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) PX.P(c, col, cx + x, cy + y);
  },
  moon(c, cx, cy, r, sky) {
    PX.disc(c, '#fff3c4', cx, cy, r);
    PX.disc(c, sky, cx + Math.round(r * 0.5), cy - Math.round(r * 0.35), r - 1);
    PX.P(c, '#ffffff', cx - r + 2, cy - 1, 1, 2);
  },
  stars(c, n, yMax, seed) {
    const r = seeded(seed);
    for (let i = 0; i < n; i++) {
      const x = (r() * W) | 0, y = (r() * yMax) | 0, b = r();
      PX.P(c, b > 0.8 ? '#ffffff' : b > 0.45 ? '#d8d0f0' : '#8c80b8', x, y);
      if (b > 0.93) { PX.P(c, '#a99cd6', x - 1, y); PX.P(c, '#a99cd6', x + 1, y); PX.P(c, '#a99cd6', x, y - 1); PX.P(c, '#a99cd6', x, y + 1); }
    }
  },
  // mountain ridge through points, with stepped slopes, snow caps and dithered lower shading
  ridge(c, pts, body, shade, cap, bottom) {
    const yAt = x => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0)); } return pts[pts.length - 1][1]; };
    for (let x = 0; x < W; x++) {
      const y = yAt(x);
      PX.P(c, body, x, y, 1, bottom - y);
      for (let k = 12; k < bottom - y; k++) if (k >= 18 || (x + k) % 2 === 0) PX.P(c, shade, x, y + k);
      if (cap) { const peakDist = Math.min(...pts.map(p => Math.abs(p[0] - x) + Math.abs(p[1] - y) * 0.2)); if (peakDist < 7) PX.P(c, cap, x, y, 1, 3 - Math.floor(peakDist / 3)); }
    }
  },
  // a range of pixel peaks: each peak is [x, topY, slope]; moonlight from the right gives a lit
  // right face and a shaded left face split by a jagged ridge line, snow caps with ragged edges
  peaks(c, list, col, bottom, seed) {
    const r = seeded(seed), jag = [];
    for (let x = 0; x < W + 1; x++) jag.push(x % 3 === 0 ? ((r() * 3) | 0) - 1 : null);
    for (let x = 0; x < W; x++) if (jag[x] === null) jag[x] = jag[x - 1];
    for (let x = 0; x < W; x++) {
      let top = bottom, own = null;
      list.forEach(m => { const y = Math.round(m[1] + Math.abs(x - m[0]) * m[2]) + jag[x]; if (y < top) { top = y; own = m; } });
      if (!own) continue;
      const snowLine = own[1] + Math.round((bottom - own[1]) * 0.28) + ((x * 7 + seed) % 5 === 0 ? 2 : (x * 3) % 4 === 0 ? -1 : 0);
      for (let y = Math.max(0, top); y < bottom; y++) {
        const ridge = own[0] + Math.round(Math.sin(y * 0.45 + own[0]) * 1.5) + ((y - own[1]) >> 3);
        const lit = x >= ridge;
        let c2 = lit ? col.lit : col.dark;
        if (y < snowLine) c2 = lit ? col.snow : col.snowDark;
        else if (y < snowLine + 3 && (x + y) % 2 === 0) c2 = lit ? col.snowDark : col.dark;   // dithered snow edge
        else if (y > bottom - 10 && (x + y) % 2 === 0) c2 = col.fog;                         // haze at the foot
        PX.P(c, c2, x, y);
      }
      PX.P(c, col.edge, x, top);                                                             // crisp silhouette
    }
  },
  pine(c, x, y, h, dk, lt, snow) {
    for (let row = 0; row < h; row++) {
      const w = 1 + Math.floor(row * 9 / h) * 2 + (row % 4 === 3 ? -2 : 0);
      PX.P(c, row % 4 < 2 ? dk : lt, x - (w >> 1), y + row, w, 1);
      if (snow && row % 4 === 0) PX.P(c, snow, x - (w >> 1), y + row, Math.max(1, w >> 1), 1);
    }
    PX.P(c, '#2a1610', x - 1, y + h, 2, 2);
  },
  texture(scene, key, w, h, paint) {
    if (!scene.textures.exists(key)) { const t = scene.textures.createCanvas(key, w, h); paint(t.getContext()); t.refresh(); }
    return key;
  }
};

// night sky used by most menus (bands + stars + moon)
function paintNightSky(c) {
  PX.bands(c, ['#120a24', '#1a0f2e', '#22143c', '#2b1a4a', '#352058', '#402766'], 0, 216);
  PX.P(c, '#402766', 0, 216, W, H - 216);
  PX.stars(c, 60, 190, 11);
  PX.moon(c, 176, 34, 11, '#1a0f2e');
}

// mountains + snow field; night = moonlit lavender snow instead of white
function paintMountains(c, baseY, night) {
  const b = baseY;
  PX.peaks(c, [[22, b - 2, 0.9], [74, b + 14, 1.1], [128, b - 14, 0.85], [190, b + 2, 0.95], [236, b + 18, 1]],
    { lit: '#7a6fb8', dark: '#5f5499', snow: '#d9d4f4', snowDark: '#a9a2da', fog: '#8f86c4', edge: '#4e4588' }, b + 60, 3);
  PX.peaks(c, [[-6, b + 24, 0.8], [52, b + 30, 0.9], [102, b + 22, 1.05], [160, b + 34, 0.9], [214, b + 20, 0.85]],
    { lit: '#5a3f96', dark: '#3f2a72', snow: night ? '#c9c2ea' : '#f4f6ff', snowDark: night ? '#9a92cc' : '#bdb8ea', fog: '#4c3484', edge: '#2a1b52' }, b + 78, 8);
  // pine silhouettes on the green ridge
  const r = seeded(5);
  for (let i = 0; i < 14; i++) { const x = 4 + i * 16 + ((r() * 8) | 0); PX.pine(c, x, b + 64 + ((r() * 6) | 0), 12 + ((r() * 6) | 0), night ? '#0f2a22' : '#173a30', night ? '#173a30' : '#1f4a3e', night ? '#a99cd6' : '#dfe8f5'); }
  const top = b + 82;
  if (!night) {
    PX.bands(c, ['#dfe8f5', '#eaf1fa', '#f2f7fd', '#eef5fd'], top, H - top);
    for (let i = 0; i < 50; i++) PX.P(c, '#d0ddef', (r() * W) | 0, top + 4 + ((r() * (H - top - 6)) | 0), 2, 1);
  } else {
    PX.bands(c, ['#9f97d0', '#857cbd', '#6c63a6', '#564d8f', '#443c78', '#352e63'], top, H - top);
    for (let i = 0; i < 26; i++) PX.P(c, '#ffffff', (r() * W) | 0, top + 4 + ((r() * (H - top - 8)) | 0));
  }
}

// the night Christmas village behind the dialogues (everything static is in one texture)
function paintVillage(c) {
  PX.bands(c, ['#0b0718', '#100a22', '#160e2e', '#1d123a', '#241646', '#2c1b52'], 0, 200);
  PX.stars(c, 80, 150, 21);
  PX.moon(c, 40, 40, 10, '#100a22');
  // distant mountains
  PX.peaks(c, [[14, 132, 0.9], [70, 146, 1.1], [120, 118, 0.85], [182, 136, 0.95]],
    { lit: '#4a3a82', dark: '#33266a', snow: '#cfd6f2', snowDark: '#8f96cc', fog: '#2c2060', edge: '#1d1442' }, 205, 5);
  // back pines (cool, moonlit)
  const r = seeded(9);
  for (let i = 0; i < 10; i++) PX.pine(c, 6 + i * 22 + ((r() * 8) | 0), 160 + ((r() * 14) | 0), 18 + ((r() * 10) | 0), '#1c3640', '#244652', '#9aa4d8');
  // snow ground with dithered drifts
  PX.bands(c, ['#8c95cc', '#a3abd9', '#b4bce4', '#c2c9ec'], 198, H - 198);
  for (let i = 0; i < 70; i++) PX.P(c, r() < 0.5 ? '#d6dcf4' : '#9aa3d4', (r() * W) | 0, 202 + ((r() * (H - 204)) | 0), r() < 0.5 ? 3 : 2, 1);
  // cabin
  const cx = 64, cy = 172;
  PX.P(c, '#1a0f2e', cx - 1, cy - 1, 60, 36);
  for (let y = 0; y < 34; y++) PX.P(c, y % 5 === 4 ? '#3a2014' : y % 5 < 2 ? '#5e3622' : '#4a2a1c', cx, cy + y, 58, 1);   // logs
  for (let row = 0; row < 24; row++) {                                                                       // snowy roof
    const w = 4 + row * 3, x = cx + 29 - (w >> 1);
    PX.P(c, '#1a0f2e', x - 1, cy - 24 + row, w + 2, 1);
    PX.P(c, row < 3 ? '#ffffff' : row % 3 === 0 ? '#c9d0f0' : '#eef2ff', x, cy - 24 + row, w, 1);
  }
  PX.P(c, '#a9b2e0', cx - 7, cy - 1, 72, 2); for (let x = cx - 6; x < cx + 66; x += 4) PX.P(c, '#bfefff', x, cy + 1, 1, 2 + ((x >> 2) % 2));   // icicles
  PX.P(c, '#1a0f2e', cx + 43, cy - 22, 9, 13); PX.P(c, '#3a2014', cx + 44, cy - 21, 7, 11); PX.P(c, '#ffffff', cx + 43, cy - 23, 9, 2);   // chimney
  for (const wx of [cx + 6, cx + 40]) {                                                                      // warm windows + dithered glow
    for (let y = -4; y < 14; y++) for (let x = -4; x < 16; x++) if ((x + y) % 2 === 0 && (x < 0 || x > 11 || y < 0 || y > 9)) PX.P(c, '#7a4a3a', wx + x, cy + 10 + y);
    PX.P(c, '#1a0f2e', wx - 1, cy + 9, 14, 12); PX.P(c, '#ffd27a', wx, cy + 10, 12, 10); PX.P(c, '#fff3c4', wx + 1, cy + 11, 4, 3);
    PX.P(c, '#4a2a1c', wx + 5, cy + 10, 2, 10); PX.P(c, '#4a2a1c', wx, cy + 14, 12, 2);
  }
  PX.P(c, '#1a0f2e', cx + 23, cy + 13, 12, 21); PX.P(c, '#2a1610', cx + 24, cy + 14, 10, 20); PX.P(c, '#f6c945', cx + 31, cy + 24, 1, 2);   // door
  PX.disc(c, '#2f8f46', cx + 29, cy + 9, 3); PX.P(c, '#2a1610', cx + 29, cy + 9); PX.P(c, '#ff3b4e', cx + 27, cy + 11, 2, 2);            // wreath
  // fence
  for (let x = 128; x < 200; x += 7) { PX.P(c, '#1a0f2e', x - 1, 206, 4, 16); PX.P(c, '#6b3e1e', x, 207, 2, 14); PX.P(c, '#ffffff', x - 1, 205, 4, 2); }
  PX.P(c, '#6b3e1e', 126, 211, 76, 2); PX.P(c, '#6b3e1e', 126, 217, 76, 2);
  // front pines with ornaments
  const bigPine = (x, y, h) => {
    PX.pine(c, x, y, h, '#173a30', '#1f4a3e', '#e8eefc');
    const rr = seeded(x * 7 + y);
    for (let i = 0; i < 6; i++) { const row = 4 + ((rr() * (h - 6)) | 0), w = 1 + Math.floor(row * 9 / h) * 2; PX.P(c, ['#ff3b4e', '#f6c945', '#62b6e0'][i % 3], x - (w >> 1) + 1 + ((rr() * Math.max(1, w - 2)) | 0), y + row); }
    PX.P(c, '#f6c945', x - 1, y - 3, 3, 3); PX.P(c, '#fff3c4', x, y - 2);
  };
  bigPine(20, 196, 40); bigPine(150, 178, 30); bigPine(196, 188, 36);
  // candy cane + lamp post
  for (let y = 0; y < 22; y++) PX.P(c, (y >> 2) % 2 ? '#ffffff' : '#ff3b4e', 130, 214 + y, 2, 1);
  PX.P(c, '#ff3b4e', 131, 212, 3, 2); PX.P(c, '#ffffff', 133, 214, 2, 2);
  PX.P(c, '#2a1d14', 51, 210, 2, 30); PX.P(c, '#1a0f2e', 47, 203, 10, 8); PX.P(c, '#f6c945', 48, 204, 8, 6); PX.P(c, '#fff3c4', 50, 205, 4, 3);
  for (let y = -6; y < 16; y++) for (let x = -8; x < 18; x++) if ((x + y) % 2 === 0 && (x < -1 || x > 9 || y < -1 || y > 7) && x * x / 2 + y * y < 120) PX.P(c, '#7a6a8a', 47 + x, 205 + y);
  // pixel vignette: dithered dark border keeps the eye on the dialogue
  for (let d = 0; d < 6; d++) for (let y = 0; y < H; y++) if ((y + d) % 2 === 0 || d < 2) { PX.P(c, '#05030a', d, y); PX.P(c, '#05030a', W - 1 - d, y); }
}

// pixel aurora ribbons (drawn every few frames with whole-pixel rects only)
function pixelAurora(scene, depth, yBase) {
  const g = scene.add.graphics().setDepth(depth);
  const cols = [[0x3fd0a0, 0x2a9a7a], [0x8e4fd1, 0x6a3aa0], [0x3fd0c8, 0x2a96a0]];
  let t = 0;
  const draw = () => {
    g.clear();
    cols.forEach(([a, b], k) => {
      for (let x = 0; x < W; x += 2) {
        const y = Math.round(yBase + k * 18 + Math.sin(x * 0.035 + t * 0.6 + k) * 8 + Math.sin(x * 0.011 - t * 0.3) * 6);
        const h = 6 + Math.round(3 + Math.sin(x * 0.05 + t) * 3);
        g.fillStyle(a, 0.28).fillRect(x, y, 2, h);
        g.fillStyle(b, 0.18).fillRect(x, y + h, 2, 3);
      }
    });
  };
  draw();
  scene.time.addEvent({ delay: 120, loop: true, callback: () => { t += 0.12; draw(); } });
  return g;
}

// a pixel UI panel: dark body, notched gold frame, light top edge
function pixelPanel(g, x, y, w, h, opts = {}) {
  const frame = hex(opts.frame || PAL.y), body = hex(opts.body || PAL.k);
  g.fillStyle(body, opts.alpha === undefined ? 0.92 : opts.alpha).fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle(frame).fillRect(x + 2, y, w - 4, 1).fillRect(x + 2, y + h - 1, w - 4, 1).fillRect(x, y + 2, 1, h - 4).fillRect(x + w - 1, y + 2, 1, h - 4);
  g.fillStyle(frame).fillRect(x + 1, y + 1, 1, 1).fillRect(x + w - 2, y + 1, 1, 1).fillRect(x + 1, y + h - 2, 1, 1).fillRect(x + w - 2, y + h - 2, 1, 1);
  g.fillStyle(hex('#4b2d78')).fillRect(x + 2, y + 1, w - 4, 1);
  g.fillStyle(0x000000, 0.35).fillRect(x + 2, y + h, w - 2, 1).fillRect(x + w, y + 2, 1, h - 2);
  return g;
}

// title screen: moonlit valley with a Christmas village, a ski run winding down towards the
// viewer between pine forests, lanterns and flags along the run, Santa's sleigh across the moon
function paintMenuScene(c) {
  const r = seeded(77);
  // sky + stars + big moon with craters
  PX.bands(c, ['#0b0718', '#110a24', '#181032', '#20153f', '#2a1b4e', '#35225c'], 0, 150);
  PX.stars(c, 90, 130, 31);
  const mx = 172, my = 108;                                                       // moon rising behind the mountains
  for (let y = -24; y <= 24; y++) for (let x = -24; x <= 24; x++) { const d = x * x + y * y; if (d > 320 && d < 576 && (x + y) % 2 === 0) PX.P(c, '#3a2a5e', mx + x, my + y); }   // dithered halo
  PX.disc(c, '#fff3c4', mx, my, 18);
  PX.disc(c, '#f0e2a8', mx + 6, my + 5, 5); PX.disc(c, '#f0e2a8', mx - 8, my - 6, 3); PX.disc(c, '#f0e2a8', mx + 2, my - 11, 2);
  // Santa's sleigh + reindeer silhouette crossing the moon
  const sil = '#120a24', sx = mx - 26, sy = my - 4;
  PX.P(c, sil, sx, sy, 10, 3); PX.P(c, sil, sx + 1, sy - 3, 3, 3); PX.P(c, sil, sx - 1, sy + 3, 13, 1); PX.P(c, sil, sx + 11, sy + 2, 1, 1);
  for (let k = 0; k < 3; k++) { const x = sx + 16 + k * 8, y = sy - 3 - k * 2; PX.P(c, sil, x, y, 5, 2); PX.P(c, sil, x + 4, y - 2, 1, 2); PX.P(c, sil, x + 5, y - 3, 1, 1); PX.P(c, sil, x, y + 2, 1, 2); PX.P(c, sil, x + 4, y + 2, 1, 2); }
  PX.P(c, '#ff3b4e', sx + 37, sy - 10);                                             // Rudolph's nose
  for (let x = sx + 10; x < sx + 17; x++) PX.P(c, sil, x, sy - ((x - sx - 10) >> 2));   // reins
  // far mountains
  PX.ridge(c, [[0, 128], [26, 104], [52, 122], [88, 96], [118, 120], [150, 100], [184, 118], [216, 104]], '#3a2a66', '#33245c', '#d8dcf4', 170);
  // valley floor + village
  PX.bands(c, ['#7d84bf', '#8f96cc'], 136, 20);
  const house = (x, y, w, h, roof, lit) => {
    PX.P(c, '#1a0f2e', x - 1, y - 1, w + 2, h + 2); PX.P(c, roof === 'church' ? '#6b6f9c' : '#5e3622', x, y, w, h);
    for (let row = 0; row < (w >> 1) + 1; row++) PX.P(c, row < 2 ? '#ffffff' : '#e6ebfa', x + (w >> 1) - row, y - (w >> 1) - 1 + row, row * 2 + 1, 1);
    if (lit) { PX.P(c, '#ffd27a', x + 1, y + 2, 2, 2); if (w > 6) PX.P(c, '#ffd27a', x + w - 3, y + 2, 2, 2); }
  };
  house(70, 136, 8, 6, 0, 1); house(82, 138, 6, 5, 0, 1); house(124, 137, 8, 6, 0, 1); house(138, 139, 6, 4, 0, 0); house(60, 140, 6, 4, 0, 1);
  PX.P(c, '#1a0f2e', 109, 120, 3, 18); PX.P(c, '#6b6f9c', 110, 121, 1, 16); house(104, 132, 12, 8, 'church', 1); PX.P(c, '#f6c945', 109, 118, 3, 1); PX.P(c, '#f6c945', 110, 117, 1, 3);
  // village Christmas tree with a star
  PX.pine(c, 96, 126, 16, '#173a30', '#1f4a3e', null);
  for (const [x, y, col] of [[95, 131, '#ff3b4e'], [98, 134, '#f6c945'], [93, 137, '#62b6e0'], [99, 139, '#ff3b4e']]) PX.P(c, col, x, y);
  PX.P(c, '#f6c945', 95, 123, 3, 3); PX.P(c, '#fff3c4', 96, 124);
  for (let i = 0; i < 18; i++) { const x = 56 + ((r() * 100) | 0), y = 133 + ((r() * 10) | 0); if ((x + y) % 2 === 0) PX.P(c, '#c8b06a', x, y); }   // warm glow dither
  // pine forests on both sides, sloping down into the valley
  const forest = (x0, x1, yTop, yBot, flip) => {
    for (let x = x0; x < x1; x++) { const t = (x - x0) / (x1 - x0), y = Math.round(flip ? yBot + (yTop - yBot) * t : yTop + (yBot - yTop) * t); PX.P(c, '#132c28', x, y, 1, 200); }
    for (let k = 0; k < 14; k++) {
      const t = r(), x = Math.round(x0 + (x1 - x0) * t), yb = Math.round(flip ? yBot + (yTop - yBot) * t : yTop + (yBot - yTop) * t);
      PX.pine(c, x, yb - 14 - ((r() * 6) | 0), 16 + ((r() * 8) | 0), '#0f2622', '#173a30', '#b9c3e8');
    }
  };
  forest(0, 64, 118, 150, false); forest(152, 216, 118, 150, true);
  // the ski run: a snowy band widening towards the viewer
  for (let y = 142; y < H; y++) {
    const t = (y - 142) / (H - 142), half = Math.round(10 + t * 120), cx = 108 + Math.round(Math.sin(t * 3.2) * 18 * (1 - t));
    const x0 = Math.max(0, cx - half), x1 = Math.min(W, cx + half);
    PX.P(c, '#e9eefa', x0, y, x1 - x0, 1);
    PX.P(c, '#c2cbe8', x0, y, 2, 1); PX.P(c, '#c2cbe8', x1 - 2, y, 2, 1);                       // run edges
    if (y % 3 === 0 && t > 0.08) { PX.P(c, '#d2daf0', cx - Math.round(half * 0.3), y); PX.P(c, '#d2daf0', cx + Math.round(half * 0.3), y); }   // ski tracks
    if (y > 150) { PX.P(c, '#9fa8d6', 0, y, x0, 1); PX.P(c, '#9fa8d6', x1, y, W - x1, 1); }          // snow beside the run (moonlit)
  }
  for (let i = 0; i < 60; i++) PX.P(c, '#b3bbe2', (r() * W) | 0, 160 + ((r() * (H - 162)) | 0), 2, 1);
  // lanterns and flags along the run
  for (const [x, y, s] of [[86, 160, 1], [132, 160, 1], [66, 190, 2], [152, 190, 2]]) {
    PX.P(c, '#2a1d14', x, y - 7 * s, s, 7 * s); PX.P(c, '#1a0f2e', x - s, y - 10 * s, 3 * s, 3 * s); PX.P(c, '#f6c945', x - s + 1, y - 10 * s + 1, 3 * s - 2, 3 * s - 2);
  }
  for (const [x, y, col] of [[96, 152, '#ff3b4e'], [122, 152, '#2f8f46']]) { PX.P(c, '#2a1d14', x, y - 8, 1, 8); PX.P(c, col, x + 1, y - 8, 4, 3); }
  // big foreground pines framing the screen
  const big = (x, y, h) => {
    PX.pine(c, x, y, h, '#0d211d', '#132c28', '#dfe6fa');
    const rr = seeded(x + y * 3);
    for (let i = 0; i < 7; i++) { const row = 6 + ((rr() * (h - 8)) | 0), w = 1 + Math.floor(row * 9 / h) * 2; PX.P(c, ['#ff3b4e', '#f6c945', '#62b6e0', '#7be08f'][i % 4], x - (w >> 1) + 1 + ((rr() * Math.max(1, w - 2)) | 0), y + row); }
  };
  big(10, 150, 62); big(206, 156, 58); big(30, 214, 40); big(190, 222, 36);
  // snow ground at the very bottom, dithered into the run
  for (let y = 330; y < H; y++) for (let x = 0; x < W; x++) if ((x + y) % 2 === 0 || y > 340) PX.P(c, y > 360 ? '#7d84bf' : '#8c94c8', x, y);
}
