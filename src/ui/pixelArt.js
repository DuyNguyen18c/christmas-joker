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
  PX.ridge(c, [[0, b + 40], [30, b + 10], [60, b + 34], [100, b - 4], [140, b + 30], [178, b + 6], [216, b + 36]], '#4b2d78', '#40266a', night ? '#a99cd6' : '#e6dcf6', H);
  PX.ridge(c, [[0, b + 70], [40, b + 46], [80, b + 74], [120, b + 48], [170, b + 76], [200, b + 56], [216, b + 64]], night ? '#1f4a3e' : '#2c5a4a', night ? '#173a30' : '#244e40', night ? '#c9c2ea' : '#eef5fd', H);
  // pine silhouettes on the green ridge
  const r = seeded(5);
  for (let i = 0; i < 9; i++) { const x = 8 + i * 25 + ((r() * 8) | 0); PX.pine(c, x, b + 62 + ((r() * 8) | 0), 12 + ((r() * 6) | 0), night ? '#0f2a22' : '#173a30', night ? '#173a30' : '#1f4a3e', night ? '#a99cd6' : '#dfe8f5'); }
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
  PX.ridge(c, [[0, 176], [30, 150], [62, 170], [104, 136], [150, 168], [186, 146], [216, 166]], '#3a2a66', '#33245c', '#cfd6f2', 205);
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
