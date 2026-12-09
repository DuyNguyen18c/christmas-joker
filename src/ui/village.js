// Night-time Christmas village backdrop for dialogue scenes (built from the environment pack).
function darkXmas(scene) {
  const D = 250;
  const g = scene.add.graphics().setDepth(D);
  // night sky gradient
  const sky = ['#0b0718', '#120a26', '#1a1036', '#221546', '#2a1a52', '#30205a'];
  sky.forEach((c, i) => g.fillStyle(hex(c)).fillRect(0, i * 36, W, 37));
  g.fillStyle(hex('#30205a')).fillRect(0, 216, W, H - 216);
  const r0 = seeded(21);
  for (let i = 0; i < 70; i++) g.fillStyle(0xffffff, 0.2 + r0() * 0.6).fillRect((r0() * W) | 0, (r0() * 170) | 0, 1, 1);
  // moon
  g.fillStyle(hex('#fff3c4')).fillCircle(40, 40, 11); g.fillStyle(hex('#120a26')).fillCircle(46, 36, 10);
  // aurora ribbons (gently breathing)
  const au = scene.add.graphics().setDepth(D + 1);
  const drawAurora = t => {
    au.clear();
    [[0x3fd0a0, 70, 0.16], [0x8e4fd1, 92, 0.14], [0x3fd0c8, 112, 0.10]].forEach(([col, base, a], k) => {
      au.fillStyle(col, a);
      for (let x = 0; x < W; x += 2) {
        const y = base + Math.sin(x * 0.035 + t * 0.6 + k) * 10 + Math.sin(x * 0.011 - t * 0.3) * 8;
        au.fillRect(x, y - 14, 2, 22 + Math.sin(x * 0.05 + t) * 5);
      }
    });
  };
  let tt = 0; drawAurora(0);
  scene.time.addEvent({ delay: 80, loop: true, callback: () => { tt += 0.08; drawAurora(tt); } });
  // distant mountains and snowy hills
  const hills = scene.add.graphics().setDepth(D + 2);
  hills.fillStyle(hex('#3a2a66'));
  hills.beginPath(); hills.moveTo(0, 200); [[0, 176], [30, 150], [62, 172], [104, 138], [150, 170], [186, 146], [216, 168], [216, 200]].forEach(([x, y]) => hills.lineTo(x, y)); hills.closePath(); hills.fillPath();
  hills.fillStyle(hex('#cfd6f2')).fillTriangle(104, 138, 94, 150, 114, 150).fillTriangle(30, 150, 22, 160, 38, 160).fillTriangle(186, 146, 178, 156, 194, 156);
  hills.fillStyle(hex('#a9b2e0')).fillRect(0, 198, W, H - 198);
  hills.fillStyle(hex('#bfc8ec')).fillEllipse(60, 204, 180, 20).fillEllipse(180, 210, 160, 22);
  // wooden cabin with warm windows
  const cab = scene.add.graphics().setDepth(D + 3);
  const cx = 62, cy = 176;
  cab.fillStyle(hex('#4a2a1c')).fillRect(cx, cy, 58, 34);
  for (let y = cy + 4; y < cy + 34; y += 5) cab.fillStyle(hex('#5e3622')).fillRect(cx, y, 58, 2);
  cab.fillStyle(hex('#2a1610')).fillTriangle(cx - 6, cy + 2, cx + 29, cy - 22, cx + 64, cy + 2);
  cab.fillStyle(hex('#eef2ff')).fillTriangle(cx - 6, cy + 1, cx + 29, cy - 23, cx + 64, cy + 1);
  cab.fillStyle(hex('#cfd6f2')).fillRect(cx - 6, cy, 70, 3);
  cab.fillStyle(hex('#3a2014')).fillRect(cx + 44, cy - 20, 7, 12);           // chimney
  cab.fillStyle(hex('#eef2ff')).fillRect(cx + 43, cy - 21, 9, 2);
  const win = scene.add.graphics().setDepth(D + 3);
  [[cx + 6, cy + 10], [cx + 40, cy + 10]].forEach(([x, y]) => {
    win.fillStyle(0xffc860, 0.25).fillCircle(x + 6, y + 5, 11);
    win.fillStyle(hex('#ffd27a')).fillRect(x, y, 12, 10);
    win.fillStyle(hex('#4a2a1c')).fillRect(x + 5, y, 2, 10).fillRect(x, y + 4, 12, 2);
  });
  cab.fillStyle(hex('#2a1610')).fillRect(cx + 24, cy + 14, 10, 20);           // door
  cab.fillStyle(hex('#c8203a')).fillCircle(cx + 29, cy + 10, 4);              // wreath
  cab.fillStyle(hex('#2f8f46')).fillCircle(cx + 29, cy + 10, 3);
  scene.tweens.add({ targets: win, alpha: 0.75, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  // chimney smoke
  scene.add.particles(cx + 47, cy - 22, 'flake', { speedY: { min: -14, max: -8 }, speedX: { min: 2, max: 6 }, lifespan: 2400,
    frequency: 260, scale: { start: 1, end: 3 }, alpha: { start: 0.45, end: 0 }, tint: 0xb8b0d8 }).setDepth(D + 2);
  // props from the environment pack
  const prop = (key, x, y, depth, tint) => {
    if (!scene.textures.exists(key)) return null;
    const o = scene.add.image(x, y, key).setOrigin(0.5, 1).setDepth(D + depth);
    if (tint) o.setTint(tint);
    return o;
  };
  prop('env_pine3', 18, 236, 6, 0xb8b4dc);
  prop('env_pine1', 140, 214, 4, 0x9a96c8);
  prop('env_pine0', 182, 220, 4, 0x9a96c8);
  prop('env_pine2', 44, 206, 2, 0x8a86bc);
  prop('env_fence0', 92, 224, 5, 0xc8c4e8);
  prop('env_cane', 128, 236, 6, 0xd8d4f0);
  prop('env_flag1', 4, 248, 7, 0xc8c4e8);
  const lamp = prop('env_lamp1', 52, 248, 7, 0xe8e4ff);
  if (lamp) {
    const glow = scene.add.graphics().setDepth(D + 6);
    glow.fillStyle(0xffc860, 0.16).fillCircle(52, 222, 18); glow.fillStyle(0xffc860, 0.12).fillCircle(52, 222, 10);
    scene.tweens.add({ targets: glow, alpha: 0.5, duration: 160, yoyo: true, repeat: -1, repeatDelay: 1800 });
  }
  // fairy lights across the top
  const lg = scene.add.graphics().setDepth(D + 8);
  lg.fillStyle(0x1e1828);
  for (let x = 0; x < W; x++) lg.fillRect(x, 8 + Math.round(10 * (1 - ((x - 108) / 108) ** 2)), 1, 1);
  const cols = [0xff3b4e, 0x3fd0c8, 0xf6c945, 0x7be08f];
  const bulbs = [];
  for (let i = 0, x = 10; x < W; x += 18, i++) {
    const y = 8 + Math.round(10 * (1 - ((x - 108) / 108) ** 2));
    bulbs.push(scene.add.rectangle(x, y + 4, 3, 4, cols[i % 4]).setDepth(D + 9));
  }
  scene.time.addEvent({ delay: 500, loop: true, callback: () => { const b = pick(bulbs); b.setAlpha(b.alpha < 1 ? 1 : 0.3); } });
  // soft vignette to keep focus on the dialogue
  const vg = scene.add.graphics().setDepth(D + 10);
  for (let i = 0; i < 8; i++) { vg.fillStyle(0x05030a, 0.05); vg.fillRect(0, 0, W, 10 + i * 3); vg.fillRect(0, 0, 6 + i * 2, H); vg.fillRect(W - 6 - i * 2, 0, 6 + i * 2, H); }
  return snowfall(scene, D + 11);
}
