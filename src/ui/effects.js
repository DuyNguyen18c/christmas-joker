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
  return scene.add.image(0, 0, PX.texture(scene, 'px_night', W, H, paintNightSky)).setOrigin(0);
}

function mountains(scene, baseY, night = false) {
  const key = 'px_mtn_' + baseY + (night ? 'n' : '');
  return scene.add.image(0, 0, PX.texture(scene, key, W, H, c => paintMountains(c, baseY, night))).setOrigin(0);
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


// ---- cosmetics (shop): trail behind the board and the gift-pickup burst
function cosTrail(scene, c, depth, cfg = {}) {
  const main = scene.add.particles(0, 0, c.tex, Object.assign({
    speedY: { min: -70, max: -35 }, speedX: { min: -12, max: 12 }, lifespan: { min: 550, max: 850 },
    scale: { start: 2, end: 0.3 }, alpha: { start: 1, end: 0.2 }, frequency: 28, quantity: 1
  }, cosLook(c), cfg)).setDepth(depth);
  return { follow(t, ox, oy) { main.startFollow(t, ox, oy); }, stop() { main.stop(); }, list: [main] };
}
// the pickup burst is kept small and quick (a little flash, not a firework over the run):
// each style keeps its own motion, at about half the speed, life, size and count
function cosMini(cfg) {
  const o = Object.assign({}, cfg), mul = (v, k) => typeof v === 'number' ? v * k : Object.assign({}, v, v.min !== undefined ? { min: v.min * k, max: v.max * k } : {}, v.start !== undefined ? { start: v.start * k, end: v.end * k } : {});
  ['speed', 'speedX', 'speedY'].forEach(k => { if (o[k] !== undefined) o[k] = mul(o[k], 0.55); });
  if (o.gravityY) o.gravityY *= 0.6;
  if (o.lifespan) o.lifespan = mul(o.lifespan, 0.5);
  if (o.scale !== undefined) o.scale = mul(o.scale, 0.6);
  return o;
}
function cosBurst(scene, c, depth) {
  const make = (look, cfg) => scene.add.particles(0, 0, c.tex, Object.assign({ emitting: false }, look, cosMini(cfg))).setDepth(depth);
  const main = make(cosLook(c), c.cfg);
  const pop = c.pop ? make({ tint: c.pop.tint }, c.pop.cfg) : null;
  return {
    fire(x, y, more = 1) {
      main.explode(Math.max(3, Math.round(c.n * 0.4 * more)), x, y);
      if (pop) scene.time.delayedCall(c.pop.delay * 0.6, () => { if (pop.active) pop.explode(Math.max(3, Math.round(c.pop.n * 0.4 * more)), x, y - 4); });
    },
    list: [main, pop].filter(Boolean)
  };
}
