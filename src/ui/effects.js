// popup text that scales in, holds, then floats away
function popText(scene, x, y, str, o = {}) {
  const t = vtxt(scene, x, y, str, o).setDepth(o.depth || 130).setScale(0.3);
  scene.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: t, alpha: 0, y: y - 18, delay: o.hold || 700, duration: 450, onComplete: () => t.destroy() });
  return t;
}

function iconButton(scene, x, y, key, cb) {
  const bg = scene.add.image(x, y, 'btnsq').setDepth(150);
  const ic = scene.add.image(x, y, key).setDepth(151);
  const z = scene.add.zone(x, y, 28, 28).setInteractive({ useHandCursor: true }).setDepth(152);
  z.on('pointerdown', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); Snd.unlock(); cb(); });
  return { bg, ic, z };
}

function muteButton(scene, x, y) {
  const b = iconButton(scene, x, y, Snd.muted ? 'i_mute' : 'i_snd', () => toggle());
  const toggle = () => { Snd.setMuted(!Snd.muted); b.ic.setTexture(Snd.muted ? 'i_mute' : 'i_snd'); if (!Snd.muted) Snd.sfx('click'); };
  b.toggle = toggle;
  return b;
}

function snowfall(scene, depth = 5, up = false) {
  return scene.add.particles(0, up ? H + 4 : -4, 'flake', up ? {
    x: { min: 0, max: W }, speedY: { min: -170, max: -90 }, speedX: { min: -10, max: 10 },
    lifespan: 4000, frequency: 90, alpha: { min: 0.5, max: 0.95 }, scale: { min: 0.5, max: 1 }
  } : {
    x: { min: 0, max: W }, speedY: { min: 14, max: 34 }, speedX: { min: -10, max: 10 },
    lifespan: 16000, frequency: 160, alpha: { min: 0.4, max: 1 }, scale: { min: 0.5, max: 1 }
  }).setDepth(depth);
}

function nightSky(scene) {
  const g = scene.add.graphics();
  const bands = ['#1a0f2e', '#22143c', '#2b1a4a', '#352058', '#402766'];
  bands.forEach((c, i) => g.fillStyle(hex(c)).fillRect(0, i * 40, W, 40));
  g.fillStyle(hex('#402766')).fillRect(0, 200, W, H - 200);
  const r = seeded(11);
  for (let i = 0; i < 40; i++) { g.fillStyle(0xffffff, r() * 0.6 + 0.3).fillRect((r() * W) | 0, (r() * 190) | 0, 1, 1); }
  // moon
  g.fillStyle(hex('#fff3c4')).fillCircle(176, 34, 12);
  g.fillStyle(hex('#1e1236')).fillCircle(182, 30, 11);
  return g;
}

function mountains(scene, baseY, night = false) {
  // night = moonlit colours (no bright white snow field), used behind the victory screen
  const g = scene.add.graphics();
  const layer = (col, cap, pts) => {
    g.fillStyle(hex(col));
    g.beginPath(); g.moveTo(0, H);
    pts.forEach(([x, y]) => g.lineTo(x, baseY + y));
    g.lineTo(W, H); g.closePath(); g.fillPath();
    if (cap) {
      g.fillStyle(hex(cap));
      for (let i = 1; i < pts.length - 1; i++) {
        const [x, y] = pts[i];
        if (pts[i - 1][1] > y && pts[i + 1][1] > y) {
          g.fillTriangle(x, baseY + y, x - 10, baseY + y + 12, x + 10, baseY + y + 12);
        }
      }
    }
  };
  layer('#4b2d78', night ? '#a99cd6' : '#d9c8f0', [[0, 40], [30, 10], [60, 34], [100, -4], [140, 30], [178, 6], [216, 36]]);
  layer(night ? '#1f4a3e' : '#2c5a4a', night ? '#c9c2ea' : '#eef5fd', [[0, 70], [40, 44], [80, 74], [120, 46], [170, 76], [200, 54], [216, 64]]);
  if (!night) { g.fillStyle(hex('#eef5fd')).fillRect(0, baseY + 82, W, H); return g; }
  // moonlit snowfield: soft lavender bands that darken towards the bottom, with a few glints
  const bands = ['#9f97d0', '#857cbd', '#6c63a6', '#564d8f', '#443c78', '#352e63'];
  const top = baseY + 82, step = Math.ceil((H - top) / bands.length);
  bands.forEach((c, i) => g.fillStyle(hex(c)).fillRect(0, top + i * step, W, step + 1));
  const r = seeded(7);
  for (let i = 0; i < 26; i++) g.fillStyle(0xffffff, 0.35 + r() * 0.5).fillRect((r() * W) | 0, (top + 4 + r() * (H - top - 8)) | 0, 1, 1);
  return g;
}

function fireworks(scene, depth = 30) {
  const em = scene.add.particles(0, 0, 'conf', {
    frame: ['c0', 'c1', 'c2', 'c3', 'c4'], speed: { min: 40, max: 120 }, lifespan: 1000,
    gravityY: 70, scale: { start: 1.5, end: 0 }, emitting: false
  }).setDepth(depth);
  scene.time.addEvent({
    delay: 450, repeat: 7, callback: () => {      // ~3.5 s of fireworks, then quiet
      em.explode(36, rnd(30, W - 30), rnd(40, 200));
      Snd.sfx('firework');
    }
  });
  return em;
}

// Soft scene change: fade the current scene to the night colour, then start the next one
// (which fades itself in with fadeIn). Repeated taps during the fade are ignored.
function fadeTo(scene, key, data, ms = 350) {
  if (scene._leaving) return;
  scene._leaving = true;
  scene.input.enabled = false;
  // scene objects are reused when a scene starts again: undo the lock once this one shuts down
  scene.events.once('shutdown', () => { scene._leaving = false; scene.input.enabled = true; });
  scene.cameras.main.fadeOut(ms, 26, 15, 46);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}
function fadeIn(scene, ms = 450) { scene._leaving = false; scene.cameras.main.fadeIn(ms, 26, 15, 46); }

// Gentle replacement for camera flash/shake: a thin coloured veil that fades out.
// (Full-screen white/red flashes and screen shakes were hard on the eyes on a phone.)
function softFlash(scene, rgb, alpha = 0.22, ms = 380) {
  const c = Phaser.Display.Color.GetColor(rgb[0], rgb[1], rgb[2]);
  const r = scene.add.rectangle(0, 0, W, H, c, alpha).setOrigin(0).setDepth(900);
  scene.tweens.add({ targets: r, alpha: 0, duration: ms, ease: 'Sine.easeOut', onComplete: () => r.destroy() });
}
