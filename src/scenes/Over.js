// ================================================================ GAME OVER (story)
class Over extends Phaser.Scene {
  constructor() { super('Over'); }
  create(data) {
    // night sky like the other screens (the old dimmed-snow background looked washed out / white)
    nightSky(this);
    snowfall(this, 2);
    txt(this, W / 2, 62, 'GAME', 'red', 4).dep(10);
    txt(this, W / 2, 98, 'OVER', 'red', 4).dep(10);
    this.cameras.main.shake(250, 0.01);

    // Joker knocked flat on a little snow drift
    const drift = this.add.graphics().setDepth(5);
    drift.fillStyle(hex('#c9d6ee')).fillEllipse(W / 2, 170, 92, 14);
    drift.fillStyle(hex('#eef5fd')).fillEllipse(W / 2, 168, 84, 10);
    const j = this.add.sprite(W / 2, 156, 'joker0').setScale(2).setAngle(-90).setDepth(10);
    const ha = txt(this, W / 2, 128, 'HA HA HA!', 'green', 1).dep(11);
    this.tweens.add({ targets: ha.both(), y: '-=4', duration: 300, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: j, angle: -84, duration: 300, yoyo: true, repeat: -1 });

    // result card
    const gifts = data.gifts || 0;
    const card = this.add.graphics().setDepth(8);
    card.fillStyle(hex(PAL.k), 0.92).fillRect(14, 186, W - 28, 66);
    card.fillStyle(hex(PAL.y)).fillRect(14, 186, W - 28, 1).fillRect(14, 251, W - 28, 1);
    vtxt(this, W / 2, 198, 'Toi đời rồi!', { size: 13, color: FONT_COLORS.gold }).setDepth(9);
    this.add.image(40, 218, 'gift0').setDepth(9);
    vtxt(this, 52, 218, gifts + ' / ' + NEED + ' hộp quà', { size: 11, ox: 0, stroke: null }).setDepth(9);
    card.fillStyle(hex('#3a2458')).fillRect(30, 230, W - 60, 5);
    card.fillStyle(hex(gifts >= FEVER_AT ? PAL.y : PAL.l)).fillRect(30, 230, Math.round((W - 60) * clamp(gifts / NEED, 0, 1)), 5);
    vtxt(this, W / 2, 243, gifts >= FEVER_AT ? 'Sắp được rồi, thử lại nhé!' : 'Thử lại nào, bạn làm được mà!',
      { size: 9, color: FONT_COLORS.green, stroke: null }).setDepth(9);

    const retry = button(this, W / 2, 284, 'CHƠI LẠI', () => this.scene.start('Game', { endless: false }), { w: 128, h: 30, scale: 2, fill: PAL.G });
    button(this, W / 2, 324, 'MENU', () => this.scene.start('Menu'), { w: 96, fill: PAL.p });
    muteButton(this, W - 13, 13);
    this.input.keyboard.on('keydown-ENTER', () => retry.press());
    this.input.keyboard.on('keydown-SPACE', () => retry.press());
  }
}
