// ================================================================ SECRET: the scroll
class Secret extends Phaser.Scene {
  constructor() { super('Secret'); }
  preload() { loadReveal(this); }
  create() {
    nightSky(this);
    snowfall(this, 3);
    muteButton(this, W - 13, 13);

    const cx = W / 2, cy = 148, PW = 168, OPEN_H = 212;

    const content = this.add.container(0, 0).setDepth(12);
    const photoW = 140, photoH = 120, photoY = cy - 42;
    this.photoRect = { x: cx - photoW / 2, y: photoY - photoH / 2, w: photoW, h: photoH };
    const frame = this.add.graphics();
    frame.fillStyle(hex('#5a3a1a')).fillRect(cx - photoW / 2 - 3, photoY - photoH / 2 - 3, photoW + 6, photoH + 6);
    frame.fillStyle(hex('#2a1a0a')).fillRect(cx - photoW / 2, photoY - photoH / 2, photoW, photoH);
    content.add(frame);
    if (this.textures.exists('reveal')) {
      const img = this.add.image(cx, photoY, 'reveal');
      const sc = Math.max(photoW / img.width, photoH / img.height);
      img.setScale(sc);
      img.setCrop((img.width - photoW / sc) / 2, (img.height - photoH / sc) / 2, photoW / sc, photoH / sc);
      content.add(img);
    } else {
      content.add(vtxt(this, cx, photoY, '?', { size: 60, color: '#ffffff' }));
    }
    const name = vtxt(this, cx, cy + 50, SECRET_NAME, { size: 20, color: FONT_COLORS.red, sw: 4 });
    content.add(name);
    content.add(vtxt(this, cx, cy + 82, 'Kẻ gây ra mọi rắc rối ở Gotham!', { size: 10, color: '#5a2410', stroke: null }));

    const maskG = this.make.graphics({ add: false });
    content.setMask(maskG.createGeometryMask());
    content.setVisible(false);

    const paper = this.add.graphics().setDepth(11);
    const rods = this.add.graphics().setDepth(13);
    const st = { h: 8, y: -260 };
    const draw = () => {
      const top = cy - st.h / 2 + st.y, bot = cy + st.h / 2 + st.y;
      paper.clear();
      paper.fillStyle(hex('#c9a66b')).fillRect(cx - PW / 2, top, PW, st.h);
      paper.fillStyle(hex('#f3e4bd')).fillRect(cx - PW / 2 + 3, top, PW - 6, st.h);
      paper.fillStyle(hex('#e6d19c'));
      for (let yy = top + 6; yy < bot - 4; yy += 14) paper.fillRect(cx - PW / 2 + 6, yy, PW - 12, 1);
      rods.clear();
      [top - 5, bot + 5].forEach(ry => {
        rods.fillStyle(hex(PAL.k)).fillRect(cx - PW / 2 - 10, ry - 5, PW + 20, 10);
        rods.fillStyle(hex('#8a4b22')).fillRect(cx - PW / 2 - 9, ry - 4, PW + 18, 8);
        rods.fillStyle(hex('#b8733a')).fillRect(cx - PW / 2 - 9, ry - 4, PW + 18, 2);
        rods.fillStyle(hex(PAL.y)).fillRect(cx - PW / 2 - 14, ry - 6, 6, 12).fillRect(cx + PW / 2 + 8, ry - 6, 6, 12);
      });
      maskG.clear();
      maskG.fillStyle(0xffffff).fillRect(cx - PW / 2, top, PW, Math.max(0, st.h));
    };
    draw();

    const seal = this.add.container(cx, cy - 260).setDepth(14);
    const sg = this.add.graphics();
    sg.fillStyle(hex(PAL.k)).fillCircle(0, 0, 12);
    sg.fillStyle(hex(PAL.r)).fillCircle(0, 0, 11);
    sg.fillStyle(hex(PAL.R)).fillCircle(-3, -3, 4);
    seal.add([sg, this.add.bitmapText(0, 0, 'f_gold', 'J').setOrigin(0.5).setScale(2)]);

    this.tweens.add({
      targets: st, y: 0, duration: 900, ease: 'Bounce.easeOut',
      onUpdate: () => { draw(); seal.y = cy + st.y; }
    });

    const hint = vtxt(this, cx, cy + 62, 'Chạm vào cuộn giấy để mở', { size: 12, color: FONT_COLORS.gold }).setDepth(20).setAlpha(0);
    this.tweens.add({ targets: hint, alpha: 1, delay: 900, duration: 300 });
    this.tweens.add({ targets: hint, scale: 1.08, delay: 1200, duration: 450, yoyo: true, repeat: -1 });
    const wiggle = this.tweens.add({ targets: seal, angle: { from: -10, to: 10 }, delay: 1000, duration: 140, yoyo: true, repeat: -1, repeatDelay: 900 });

    const sealBurst = this.add.particles(0, 0, 'conf', { frame: ['c0', 'c1', 'c4'], speed: { min: 50, max: 150 }, lifespan: 700, scale: { start: 2, end: 0 }, emitting: false }).setDepth(30);
    const zone = this.add.zone(cx, cy, PW + 40, 120).setInteractive({ useHandCursor: true }).setDepth(40);
    let opened = false;
    const open = () => {
      if (opened || st.y !== 0) return;
      opened = true;
      zone.destroy(); hint.destroy(); wiggle.stop();
      Snd.sfx('pop');
      sealBurst.explode(30, cx, cy);
      seal.destroy();
      content.setVisible(true);
      this.time.delayedCall(150, () => Snd.sfx('unroll'));
      this.tweens.add({
        targets: st, h: OPEN_H, duration: 1100, delay: 150, ease: 'Cubic.easeOut',
        onUpdate: draw, onComplete: () => this.revealed()
      });
    };
    zone.on('pointerdown', open);
    this.input.keyboard.on('keydown-SPACE', open);
    this.input.keyboard.on('keydown-ENTER', open);
    this.nameTxt = name;
  }

  // The canvas is low-res pixel art, so once the scroll is open we lay the real photo
  // over the frame as a crisp HTML image, kept aligned with the canvas on resize.
  sharpPhoto() {
    if (!this.textures.exists('reveal')) return;
    const el = document.createElement('img');
    el.src = REVEAL_URL(); el.alt = '';
    el.style.cssText = 'position:fixed;object-fit:cover;opacity:0;transition:opacity .7s;pointer-events:none;z-index:5;';
    document.body.appendChild(el);
    const r0 = this.photoRect;
    const place = () => {
      const r = this.game.canvas.getBoundingClientRect(), k = r.width / W;
      el.style.left = (r.left + r0.x * k) + 'px'; el.style.top = (r.top + r0.y * k) + 'px';
      el.style.width = (r0.w * k) + 'px'; el.style.height = (r0.h * k) + 'px';
    };
    place();
    requestAnimationFrame(() => { el.style.opacity = '1'; });
    this.scale.on('resize', place);
    window.addEventListener('resize', place);
    this.events.once('shutdown', () => { el.remove(); this.scale.off('resize', place); window.removeEventListener('resize', place); });
  }

  revealed() {
    this.time.delayedCall(260, () => this.sharpPhoto());
    Snd.sfx('reveal');
    this.cameras.main.flash(350, 255, 255, 255);
    this.cameras.main.shake(250, 0.01);
    fireworks(this, 2);
    this.tweens.add({ targets: this.nameTxt, y: '-=3', duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.time.delayedCall(1000, () => {
      const m = txt(this, W / 2, 284, 'MERRY CHRISTMAS!', 'gold', 2).dep(20);
      this.tweens.add({ targets: m.both(), y: '-=3', duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    this.time.delayedCall(1700, () => {
      const u = vtxt(this, W / 2, 310, 'ĐÃ MỞ KHOÁ CHẾ ĐỘ VÔ TẬN!', { size: 12, color: FONT_COLORS.green, sw: 3 }).setDepth(20).setScale(0.3);
      this.tweens.add({ targets: u, scale: 1, duration: 300, ease: 'Back.easeOut' });
      Snd.sfx('mission');
      const e = button(this, W / 2 - 54, 344, 'VÔ TẬN ∞', () => this.scene.start('Lobby'), { w: 100, h: 26, fill: PAL.p, color: 'gold' });
      this.tweens.add({ targets: e.c, y: 341, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      button(this, W / 2 + 54, 344, 'MENU', () => this.scene.start('Menu'), { w: 100, h: 26, fill: PAL.G });
    });
  }
}
