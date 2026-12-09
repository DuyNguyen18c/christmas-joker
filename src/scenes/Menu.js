// ================================================================ MENU
class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    nightSky(this);
    mountains(this, 110);
    snowfall(this, 5);
    const t1 = txt(this, W / 2, 28, 'CHRISTMAS', 'gold', 2).dep(20);
    const t2 = txt(this, W / 2, 56, 'JOKER', 'red', 4).dep(20);
    txt(this, W / 2, 84, 'SNOWBOARD MAYHEM', 'green', 1).dep(20);
    this.tweens.add({ targets: t2.both(), y: '-=3', duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: t1.both(), alpha: 0.75, duration: 400, yoyo: true, repeat: -1 });

    const suf = '';
    const hero = this.add.sprite(W / 2, 166, 'joker0' + suf).setScale(2).play('ride' + suf).setDepth(10);
    this.tweens.add({ targets: hero, y: 160, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.particles(0, 0, 'flake', { speedY: { min: 10, max: 40 }, speedX: { min: -50, max: 50 }, lifespan: 500, frequency: 40, scale: { start: 1, end: 0 } })
      .startFollow(hero, 0, 24).setDepth(9);

    const g = this.add.graphics().setDepth(15);
    g.fillStyle(hex(PAL.k), 0.88).fillRect(14, 198, W - 28, 92);
    g.fillStyle(hex(PAL.y)).fillRect(14, 198, W - 28, 1).fillRect(14, 289, W - 28, 1);
    [['tree', 34], ['snowman', 58], ['rock', 82], ['bomb0', 106]].forEach(([k, x]) => this.add.image(x, 216, k).setDepth(16));
    this.add.sprite(168, 216, 'gift0').play('gift').setDepth(16);
    vtxt(this, 70, 236, 'NÉ', { size: 10, color: FONT_COLORS.red }).setDepth(16);
    vtxt(this, 168, 236, 'NHẶT ' + NEED, { size: 10, color: FONT_COLORS.gold }).setDepth(16);
    vtxt(this, W / 2, 254, 'Vuốt hoặc chạm trái / phải để đổi làn', { size: 9, stroke: null }).setDepth(16);
    vtxt(this, W / 2, 267, 'Mỗi lần vuốt = đi 1 làn', { size: 9, stroke: null, color: FONT_COLORS.ice }).setDepth(16);
    vtxt(this, W / 2, 280, 'Nhặt đủ ' + NEED + ' hộp quà để thắng!', { size: 9, stroke: null, color: FONT_COLORS.green }).setDepth(16);

    const play = button(this, W / 2, 314, 'CHƠI NGAY', () => this.scene.start('Story'), { w: 124, h: 28, scale: 2 });
    if (Prog.endless()) {
      const e = button(this, W / 2, 350, 'VÔ TẬN ∞', () => this.scene.start('Lobby'), { w: 124, h: 24, fill: PAL.p, color: 'gold' });
      this.tweens.add({ targets: e.c, y: 347, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const b = Prog.best();
      if (b.m > 0) vtxt(this, W / 2, 372, 'Kỷ lục vô tận: ' + b.m + ' m', { size: 9, color: FONT_COLORS.gold }).setDepth(16);
    } else {
      const lock = this.add.graphics().setDepth(15);
      lock.fillStyle(hex(PAL.k)).fillRect(W / 2 - 62, 339, 124, 24);
      lock.fillStyle(hex('#3a2458')).fillRect(W / 2 - 61, 340, 122, 22);
      vtxt(this, W / 2, 346, 'VÔ TẬN (đang khoá)', { size: 10, color: '#9a8ab8', stroke: null }).setDepth(16);
      vtxt(this, W / 2, 357, 'Thắng màn Joker để mở khoá', { size: 8, color: '#9a8ab8', stroke: null }).setDepth(16);
    }

    const mb = muteButton(this, W - 13, 13);
    this.input.keyboard.on('keydown-ENTER', () => play.press());
    this.input.keyboard.on('keydown-SPACE', () => play.press());
    this.input.keyboard.on('keydown-M', () => mb.toggle());
  }
}
