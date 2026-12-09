// ================================================================ MENU (title screen)
// Built from the owner's title-screen asset pack (art/menu → assets/menu.png, frames mn_*).
class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }

  // place an asset by its centre and target width (keeps the aspect ratio)
  art(key, x, y, w, depth = 1) {
    const im = this.add.image(x, y, 'mn_' + key).setDepth(depth);
    im.setScale(w / im.width);
    return im;
  }

  // an image button: presses down a little, then runs cb
  artButton(key, x, y, w, cb, depth = 20) {
    const im = this.art(key, x, y, w, depth);
    const s = im.scale;
    im.setInteractive({ useHandCursor: true });
    let busy = false;
    im.on('pointerdown', (p, lx, ly, ev) => {
      if (ev) ev.stopPropagation();
      if (busy || this.helpOpen) return; busy = true;
      Snd.unlock(); Snd.sfx('click');
      this.tweens.add({ targets: im, scale: s * 0.93, duration: 70, yoyo: true, onComplete: () => { busy = false; cb(); } });
    });
    return im;
  }

  create() {
    this.helpOpen = false;
    const unlocked = Prog.endless();

    // ---- scenery (back to front)
    this.add.image(W / 2, H / 2, 'menu_bg').setDisplaySize(W, H).setDepth(0);
    // chimney smoke over the cabin
    this.add.particles(188, 150, 'flake', { speedY: { min: -12, max: -7 }, speedX: { min: -3, max: 2 }, lifespan: 2400,
      frequency: 320, scale: { start: 1.2, end: 3 }, alpha: { start: 0.6, end: 0 }, tint: 0xe8e6f6 }).setDepth(1);
    snowfall(this, 7);

    // ---- the rider carving down the slope, with snow spray
    const rider = this.art('ride1', 100, 204, 78, 10);
    const ry = rider.y;
    this.tweens.add({ targets: rider, y: ry - 4, angle: { from: -2, to: 2 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.time.addEvent({ delay: 1400, loop: true, callback: () => rider.setTexture(rider.texture.key === 'mn_ride1' ? 'mn_ride2' : 'mn_ride1') });
    this.add.particles(70, 232, 'flake', {
      speedX: { min: -60, max: -20 }, speedY: { min: -40, max: 0 }, lifespan: 700, frequency: 45,
      scale: { start: 2, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0xffffff, 0xe6ebfa]
    }).setDepth(9);

    // ---- logo
    const logo = this.art('logo', W / 2, 92, 150, 15);
    this.tweens.add({ targets: logo, y: 90, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // ---- top bar: wallet, record, sound
    this.art('chip_gift', 30, 18, 44, 20);
    vtxt(this, 42, 18, String(Prog.wallet()), { size: 12, color: FONT_COLORS.gold, stroke: null }).setDepth(21);
    this.art('chip_record', 104, 18, 84, 20);
    vtxt(this, 113, 18, 'KỶ LỤC ' + Prog.best().m.toLocaleString('vi-VN') + ' M', { size: 9, color: FONT_COLORS.green, stroke: null }).setDepth(21);
    const slash = this.add.graphics().setDepth(22);
    const drawMute = () => { slash.clear(); if (Snd.muted) { slash.fillStyle(hex(PAL.R)); for (let i = -7; i <= 7; i++) slash.fillRect(196 + i, 18 + i, 2, 2); } };
    this.artButton('btn_music', 196, 18, 21, () => { Snd.setMuted(!Snd.muted); drawMute(); });
    drawMute();

    // ---- buttons
    const play = this.artButton('btn_play', W / 2, 270, 150, () => fadeTo(this, 'Story'));
    this.tweens.add({ targets: play, y: 268, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const locked = () => popText(this, W / 2, 232, 'Thắng màn Joker để mở khoá!', { size: 11, color: FONT_COLORS.gold, sw: 4, hold: 1100, depth: 60 });
    const bEnd = this.artButton('btn_endless', 49, 320, 56, () => unlocked ? this.scene.start('Lobby') : locked());
    const bChr = this.artButton('btn_chars', 108, 320, 56, () => unlocked ? this.scene.start('Lobby') : locked());
    this.artButton('btn_help', 167, 320, 56, () => this.showHelp());
    if (!unlocked) [bEnd, bChr].forEach(b => {
      b.setTint(0x8a86a8);
      const g = this.add.graphics().setDepth(21);                      // small pixel padlock
      const x = b.x + 18, y = b.y - 12;
      g.fillStyle(hex(PAL.k)).fillRect(x - 5, y - 2, 10, 9);
      g.fillStyle(hex(PAL.y)).fillRect(x - 4, y - 1, 8, 7);
      g.fillStyle(hex(PAL.k)).fillRect(x - 3, y - 6, 6, 1).fillRect(x - 3, y - 6, 1, 4).fillRect(x + 2, y - 6, 1, 4).fillRect(x, y + 1, 1, 3);
    });

    this.art('hint', W / 2, 357, 158, 20);

    this.input.keyboard.on('keydown-ENTER', () => { if (!this.helpOpen) fadeTo(this, 'Story'); });
    this.input.keyboard.on('keydown-SPACE', () => { if (!this.helpOpen) fadeTo(this, 'Story'); });
    this.input.keyboard.on('keydown-M', () => { Snd.setMuted(!Snd.muted); drawMute(); });
  }

  // "Cách chơi": a pixel panel over the title screen
  showHelp() {
    this.helpOpen = true;
    const D = 100, items = [];
    const dim = this.add.rectangle(0, 0, W, H, 0x05030a, 0.65).setOrigin(0).setDepth(D).setInteractive();
    const g = pixelPanel(this.add.graphics().setDepth(D + 1), 14, 92, W - 28, 196);
    items.push(dim, g);
    const t = (x, y, s, o) => { const v = vtxt(this, x, y, s, o).setDepth(D + 2); items.push(v); return v; };
    t(W / 2, 108, 'CÁCH CHƠI', { size: 16, color: FONT_COLORS.gold, sw: 4 });
    [['tree', 40], ['snowman', 66], ['rock', 92], ['bomb0', 118]].forEach(([k, x]) => items.push(this.add.image(x, 134, k).setDepth(D + 2)));
    items.push(this.add.sprite(176, 134, 'gift0').play('gift').setDepth(D + 2));
    t(79, 154, 'NÉ', { size: 10, color: FONT_COLORS.red });
    t(176, 154, 'NHẶT', { size: 10, color: FONT_COLORS.gold });
    t(W / 2, 178, 'Vuốt hoặc chạm trái / phải để đổi làn', { size: 9, stroke: null });
    t(W / 2, 192, 'Mỗi lần vuốt = đi 1 làn', { size: 9, stroke: null, color: FONT_COLORS.ice });
    t(W / 2, 206, 'Nhặt đủ ' + NEED + ' hộp quà để thắng', { size: 9, stroke: null, color: FONT_COLORS.green });
    t(W / 2, 220, '3 mạng · đụng chướng ngại mất 1 mạng', { size: 9, stroke: null, color: '#c9c2ea' });
    t(W / 2, 234, 'Thắng rồi sẽ mở khoá chế độ VÔ TẬN', { size: 9, stroke: null, color: FONT_COLORS.gold });
    const ok = button(this, W / 2, 264, 'ĐÃ HIỂU', () => { items.forEach(o => o.destroy()); ok.c.destroy(); ok.z.destroy(); this.time.delayedCall(50, () => { this.helpOpen = false; }); },
      { w: 96, h: 24, fill: PAL.G, depth: D + 3 });
  }
}
