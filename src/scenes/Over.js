// ================================================================ GAME OVER (story)
class Over extends Phaser.Scene {
  constructor() { super('Over'); }
  create(data) {
    this.add.tileSprite(0, 0, W, H, 'snow').setOrigin(0);
    this.add.rectangle(0, 0, W, H, hex(PAL.k), 0.72).setOrigin(0);
    snowfall(this, 5);
    txt(this, W / 2, 62, 'GAME', 'red', 4).dep(10);
    txt(this, W / 2, 98, 'OVER', 'red', 4).dep(10);
    this.cameras.main.shake(250, 0.01);
    const j = this.add.sprite(W / 2, 158, 'joker0').setScale(2).setAngle(-90).setDepth(10);
    const ha = txt(this, W / 2, 132, 'HA HA HA!', 'green', 1).dep(11);
    this.tweens.add({ targets: ha.both(), y: '-=4', duration: 300, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: j, angle: -84, duration: 300, yoyo: true, repeat: -1 });

    const gifts = data.gifts || 0;
    vtxt(this, W / 2, 196, 'Toi đời rồi!', { size: 13, color: FONT_COLORS.gold });
    vtxt(this, W / 2, 214, 'Bạn đã nhặt được ' + gifts + '/' + NEED + ' hộp quà', { size: 10 });
    vtxt(this, W / 2, 230, gifts >= FEVER_AT ? 'Sắp được rồi, thử lại nhé!' : 'Thử lại nào, bạn làm được mà!', { size: 10, color: FONT_COLORS.green });

    const retry = button(this, W / 2, 274, 'CHƠI LẠI', () => this.scene.start('Game', { endless: false }), { w: 128, h: 30, scale: 2, fill: PAL.G });
    button(this, W / 2, 314, 'MENU', () => this.scene.start('Menu'), { w: 96, fill: PAL.p });
    muteButton(this, W - 13, 13);
    this.input.keyboard.on('keydown-ENTER', () => retry.press());
    this.input.keyboard.on('keydown-SPACE', () => retry.press());
  }
}
