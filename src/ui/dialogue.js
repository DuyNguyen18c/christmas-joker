// Visual-novel style dialogue box with typewriter text. Tap / Space / Enter advances.
function dialogue(scene, lines, onDone, opts = {}) {
  const depth = opts.depth || 300, top = H - 112;
  let por = null;
  const faceKey = i => 'por_' + (opts.faces[Math.min(i, opts.faces.length - 1)]);
  if (opts.faces && scene.textures.exists(faceKey(0))) {
    por = scene.add.image(W - 4, top + 3, faceKey(0)).setOrigin(1, 1).setDepth(depth - 1).setAlpha(0);
    scene.tweens.add({ targets: por, alpha: 1, x: W - 2, duration: 400, ease: 'Quad.easeOut' });
  }
  const g = scene.add.graphics().setDepth(depth);
  g.fillStyle(hex(PAL.k)).fillRect(6, top - 2, W - 12, 102);
  g.fillStyle(hex(PAL.y)).fillRect(7, top - 1, W - 14, 100);
  g.fillStyle(hex('#24143f')).fillRect(9, top + 1, W - 18, 96);
  g.fillStyle(hex(PAL.k)).fillRect(11, top - 14, 50, 15);
  g.fillStyle(hex(PAL.y)).fillRect(12, top - 13, 48, 13);
  g.fillStyle(hex(PAL.p)).fillRect(13, top - 12, 46, 11);
  const name = txt(scene, 36, top - 6, opts.name || 'JOKER', 'green').dep(depth + 1);
  const t = vtxt(scene, 16, top + 8, '', { size: 11, ox: 0, oy: 0, wrap: W - 34, align: 'left', stroke: null, ls: 3 }).setDepth(depth + 1);
  const hint = txt(scene, W - 16, top + 88, '>', 'gold', 1, 1).dep(depth + 1);
  hint.both().forEach(o => o.setVisible(false));
  const blink = scene.tweens.add({ targets: hint.both(), alpha: 0.2, duration: 350, yoyo: true, repeat: -1 });
  const zone = scene.add.zone(0, 0, W, H).setOrigin(0).setInteractive().setDepth(depth + 2);
  let i = -1, full = '', shown = 0, typing = false, ev = null, done = false;
  const showHint = v => hint.both().forEach(o => o.setVisible(v));
  const cleanup = () => {
    done = true; if (ev) ev.remove();
    blink.stop(); g.destroy(); name.kill(); t.destroy(); hint.kill(); zone.destroy();
    if (por) { scene.tweens.killTweensOf(por); por.destroy(); }
    scene.input.keyboard.off('keydown-SPACE', advance); scene.input.keyboard.off('keydown-ENTER', advance);
  };
  const next = () => {
    i++;
    if (i >= lines.length) { cleanup(); if (onDone) onDone(); return; }
    full = lines[i]; shown = 0; typing = true; showHint(false); t.setText('');
    if (opts.onLine) opts.onLine(i);
    if (por) {
      if (scene.textures.exists(faceKey(i))) por.setTexture(faceKey(i));
      // one short, gentle reaction per line, then the portrait stays still while waiting for a tap
      // (the old looping 1-px "breathing" bob read as jitter on the low-res canvas)
      if (i > 0) { scene.tweens.killTweensOf(por); por.setPosition(W - 2, top + 3).setAngle(0).setAlpha(1); }
      if (/Mẹ kiếp/.test(full) && i > 0) scene.tweens.add({ targets: por, x: { from: W - 4, to: W }, duration: 90, yoyo: true, repeat: 2, onComplete: () => { por.x = W - 2; } });
      else if (/Ha-Ha/i.test(full)) scene.tweens.add({ targets: por, angle: { from: -2, to: 2 }, duration: 220, yoyo: true, repeat: 2, ease: 'Sine.easeInOut', onComplete: () => { por.angle = 0; } });
      else scene.tweens.add({ targets: por, y: top, duration: 220, yoyo: true, ease: 'Sine.easeOut' });
    }
    ev = scene.time.addEvent({
      delay: 32, loop: true, callback: () => {
        shown++; t.setText(full.slice(0, shown));
        if (shown % 2 === 0 && full[shown - 1] !== ' ') Snd.sfx('blip');
        if (shown >= full.length) { typing = false; ev.remove(); showHint(true); }
      }
    });
  };
  function advance() {
    if (done) return;
    if (typing) { ev.remove(); t.setText(full); typing = false; showHint(true); } else next();
  }
  zone.on('pointerdown', advance);
  scene.input.keyboard.on('keydown-SPACE', advance);
  scene.input.keyboard.on('keydown-ENTER', advance);
  next();
  return { advance };
}
