// Visual-novel style dialogue with typewriter text, drawn with the owner's dialogue asset pack
// (dl_* frames). Tap / Space / Enter advances; ▶▶ turns on auto-advance.
const FACE_BUBBLE = { angry: 'b_excl', smug: 'b_dots', sly: 'b_exq', sad: 'b_dots', laugh: 'b_excl' };

function dialogue(scene, lines, onDone, opts = {}) {
  const depth = opts.depth || 300;
  // the box: 208 px wide, sitting at the bottom; the frame itself starts ~18 px below the image top
  const BW = 208, bs = BW / 695, top = H - 6 - Math.round(321 * bs), frameTop = top + Math.round(60 * bs);
  const box = scene.add.image(W / 2, top, 'dl_box').setOrigin(0.5, 0).setScale(bs).setDepth(depth);
  const bx = W / 2 - BW / 2;
  let por = null, bubble = null;
  const faceOf = i => opts.faces && opts.faces[Math.min(i, opts.faces.length - 1)];
  const faceKey = i => 'por_' + faceOf(i);
  const PX0 = W - 4;
  if (opts.faces && scene.textures.exists(faceKey(0))) {
    por = scene.add.image(PX0 + 4, frameTop + 2, faceKey(0)).setOrigin(1, 1).setDepth(depth - 1).setAlpha(0);
    scene.tweens.add({ targets: por, alpha: 1, x: PX0, duration: 400, ease: 'Quad.easeOut' });
  }
  const name = vtxt(scene, bx + 160 * bs, top + 47 * bs, opts.name || 'JOKER', { px: 10, color: FONT_COLORS.gold, stroke: null }).setDepth(depth + 1);
  const t = vtxt(scene, bx + 40 * bs, top + 100 * bs, '', { size: 11, ox: 0, oy: 0, wrap: 600 * bs, align: 'left', stroke: null, ls: 3 }).setDepth(depth + 1);
  // ▶▶ auto-advance toggle (top-right, left of the sound button)
  let auto = false, autoEv = null;
  const autoBtn = scene.add.image(W - 40, 13, 'dl_btn_auto').setDepth(depth + 3).setInteractive({ useHandCursor: true });
  autoBtn.setScale(24 / autoBtn.width).setAlpha(0.75);
  const zone = scene.add.zone(0, 0, W, H).setOrigin(0).setInteractive().setDepth(depth + 2);
  let i = -1, full = '', shown = 0, typing = false, ev = null, done = false;
  const queueAuto = () => { if (autoEv) autoEv.remove(); autoEv = auto && !typing ? scene.time.delayedCall(1500, () => { autoEv = null; if (auto && !done) next(); }) : null; };
  autoBtn.on('pointerdown', (p, lx, ly, e) => {
    if (e) e.stopPropagation();
    auto = !auto; Snd.sfx('click');
    autoBtn.setAlpha(auto ? 1 : 0.75).setTint(auto ? 0xfff3a0 : 0xffffff);
    queueAuto();
  });
  const showBubble = i => {
    if (bubble) { bubble.destroy(); bubble = null; }
    const k = FACE_BUBBLE[faceOf(i)];
    if (!por || !k) return;
    bubble = scene.add.image(W - 108, frameTop - 70, 'dl_' + k).setDepth(depth - 1);
    const s = 24 / bubble.width;
    bubble.setScale(0);
    scene.tweens.add({ targets: bubble, scale: s, duration: 220, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: bubble, y: bubble.y - 2, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 220 });
  };
  const cleanup = () => {
    done = true; if (ev) ev.remove(); if (autoEv) autoEv.remove();
    [box, name, t, zone, autoBtn].forEach(o => o.destroy());
    if (bubble) bubble.destroy();
    if (por) { scene.tweens.killTweensOf(por); por.destroy(); }
    scene.input.keyboard.off('keydown-SPACE', advance); scene.input.keyboard.off('keydown-ENTER', advance);
  };
  const next = () => {
    i++;
    if (i >= lines.length) { cleanup(); if (onDone) onDone(); return; }
    full = lines[i]; shown = 0; typing = true; t.setText('');
    if (opts.onLine) opts.onLine(i);
    if (por) {
      if (scene.textures.exists(faceKey(i))) por.setTexture(faceKey(i));
      // one short, gentle reaction per line, then the portrait stays still while waiting
      if (i > 0) { scene.tweens.killTweensOf(por); por.setPosition(PX0, frameTop + 2).setAngle(0).setAlpha(1); }
      if (/Mẹ kiếp/.test(full) && i > 0) scene.tweens.add({ targets: por, x: { from: PX0 - 2, to: PX0 + 2 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => { por.x = PX0; } });
      else if (/Ha-Ha/i.test(full)) scene.tweens.add({ targets: por, angle: { from: -2, to: 2 }, duration: 220, yoyo: true, repeat: 2, ease: 'Sine.easeInOut', onComplete: () => { por.angle = 0; } });
      else scene.tweens.add({ targets: por, y: frameTop - 1, duration: 220, yoyo: true, ease: 'Sine.easeOut' });
    }
    showBubble(i);
    ev = scene.time.addEvent({
      delay: 32, loop: true, callback: () => {
        shown++; t.setText(full.slice(0, shown));
        if (shown % 2 === 0 && full[shown - 1] !== ' ') Snd.sfx('blip');
        if (shown >= full.length) { typing = false; ev.remove(); queueAuto(); }
      }
    });
  };
  function advance() {
    if (done) return;
    if (typing) { ev.remove(); t.setText(full); typing = false; queueAuto(); } else next();
  }
  zone.on('pointerdown', advance);
  scene.input.keyboard.on('keydown-SPACE', advance);
  scene.input.keyboard.on('keydown-ENTER', advance);
  next();
  return { advance };
}
