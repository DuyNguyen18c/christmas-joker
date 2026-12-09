// ---------------------------------------------------------------- texture builders
function makeTex(scene, key, rows, outline) {
  if (rows.some(r => r.length !== rows[0].length)) console.error('bad sprite row length: ' + key);
  const pad = outline ? 1 : 0;
  const h = rows.length, w = rows[0].length;
  const tex = scene.textures.createCanvas(key, w + pad * 2, h + pad * 2);
  const ctx = tex.getContext();
  const filled = (x, y) => y >= 0 && y < h && x >= 0 && x < w && rows[y][x] !== '.' && rows[y][x] !== 's' && rows[y][x] !== 'b';
  if (outline) {
    ctx.fillStyle = PAL.k;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      const inside = y >= 0 && y < h && x >= 0 && x < w && rows[y][x] !== '.';
      if (!inside && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)))
        ctx.fillRect(x + pad, y + pad, 1, 1);
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[y][x];
    if (c === '.') continue;
    ctx.fillStyle = PAL[c]; ctx.fillRect(x + pad, y + pad, 1, 1);
  }
  tex.refresh();
}

function buildFont(scene, key, color) {
  const cpr = 16, rows = Math.ceil(FONT_CHARS.length / cpr);
  const tex = scene.textures.createCanvas(key, cpr * 6, rows * 8);
  const ctx = tex.getContext();
  ctx.fillStyle = color;
  for (let i = 0; i < FONT_CHARS.length; i++) {
    const g = FONT[FONT_CHARS[i]];
    const ox = (i % cpr) * 6, oy = Math.floor(i / cpr) * 8;
    for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (g[y] & (16 >> x)) ctx.fillRect(ox + x, oy + y, 1, 1);
  }
  tex.refresh();
  scene.cache.bitmapFont.add(key, Phaser.GameObjects.RetroFont.Parse(scene, {
    image: key, width: 6, height: 8, chars: FONT_CHARS, charsPerRow: cpr,
    spacing: { x: 0, y: 0 }, offset: { x: 0, y: 0 }, lineSpacing: 3
  }));
}

function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function buildWorldTextures(scene) {
  // snow tile
  let r = seeded(7);
  let t = scene.textures.createCanvas('snow', 64, 64), c = t.getContext();
  c.fillStyle = '#eef5fd'; c.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 70; i++) { c.fillStyle = r() < 0.6 ? '#dde9f6' : '#d0e0f2'; c.fillRect((r() * 64) | 0, (r() * 64) | 0, r() < 0.5 ? 2 : 1, 1); }
  for (let i = 0; i < 18; i++) { c.fillStyle = '#ffffff'; c.fillRect((r() * 64) | 0, (r() * 64) | 0, 1, 1); }
  t.refresh();
  // track overlay: snow banks + lane dashes
  r = seeded(3);
  t = scene.textures.createCanvas('track', W, 64); c = t.getContext();
  c.fillStyle = 'rgba(150,180,220,0.55)';
  for (let y = 0; y < 64; y += 16) { c.fillRect(86, y, 1, 8); c.fillRect(130, y, 1, 8); }
  t.refresh();
  // particles
  t = scene.textures.createCanvas('flake', 2, 2); c = t.getContext(); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 2, 2); t.refresh();
  t = scene.textures.createCanvas('conf', 10, 3); c = t.getContext();
  ['#ff3b4e', '#f6c945', '#7be08f', '#c38bff', '#ffffff'].forEach((col, i) => { c.fillStyle = col; c.fillRect(i * 2, 0, 2, 3); t.add('c' + i, 0, i * 2, 0, 2, 3); });
  t.refresh();
  // cosmetic particles (white, so they can be tinted): a plus-shaped star and a tiny heart
  t = scene.textures.createCanvas('px_star', 5, 5); c = t.getContext(); c.fillStyle = '#ffffff';
  c.fillRect(2, 0, 1, 5); c.fillRect(0, 2, 5, 1); c.fillRect(1, 1, 3, 3); t.refresh();
  t = scene.textures.createCanvas('px_heart', 5, 4); c = t.getContext(); c.fillStyle = '#ffffff';
  c.fillRect(0, 0, 2, 2); c.fillRect(3, 0, 2, 2); c.fillRect(0, 1, 5, 1); c.fillRect(1, 2, 3, 1); c.fillRect(2, 3, 1, 1); t.refresh();
  // shadow
  t = scene.textures.createCanvas('shadow', 16, 4); c = t.getContext();
  c.fillStyle = 'rgba(110,140,190,0.45)'; c.fillRect(2, 0, 12, 4); c.fillRect(0, 1, 16, 2); t.refresh();
  // shield bubble
  t = scene.textures.createCanvas('ring', 30, 34); c = t.getContext();
  c.fillStyle = 'rgba(191,239,255,0.18)'; c.beginPath(); c.ellipse(15, 17, 14, 16, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#bfefff'; c.lineWidth = 2; c.beginPath(); c.ellipse(15, 17, 13, 15, 0, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#ffffff'; c.fillRect(7, 8, 3, 2); c.fillRect(6, 10, 2, 3); t.refresh();
  // square icon button
  t = scene.textures.createCanvas('btnsq', 16, 16); c = t.getContext();
  c.fillStyle = PAL.y; c.fillRect(0, 0, 16, 16); c.fillStyle = PAL.p; c.fillRect(1, 1, 14, 14);
  c.fillStyle = PAL.P; c.fillRect(1, 1, 14, 2); c.fillStyle = PAL.k; c.fillRect(0, 15, 16, 1); t.refresh();
}
