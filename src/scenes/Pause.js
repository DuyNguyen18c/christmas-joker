// ================================================================ PAUSE
class Pause extends Phaser.Scene {
  constructor() { super('Pause'); }
  create(data) {
    const endless = !!(data && data.endless);
    this.add.rectangle(0, 0, W, H, hex(PAL.k), 0.78).setOrigin(0).setInteractive();
    const g = this.add.graphics();
    g.fillStyle(hex(PAL.y)).fillRect(28, 110, W - 56, 170);
    g.fillStyle(hex(PAL.p)).fillRect(30, 112, W - 60, 166);
    vtxt(this, W / 2, 138, 'TẠM DỪNG', { size: 22, color: FONT_COLORS.gold, sw: 4 });
    const resume = () => { this.scene.resume('Game'); this.scene.stop(); };
    button(this, W / 2, 180, 'TIẾP TỤC', resume, { w: 120, fill: PAL.G });
    button(this, W / 2, 216, 'CHƠI LẠI', () => { this.scene.stop('Game'); this.scene.start('Game', { endless, quick: endless }); }, { w: 120 });
    button(this, W / 2, 252, 'MENU', () => { this.scene.stop('Game'); this.scene.start(endless ? 'Lobby' : 'Menu'); }, { w: 120, fill: PAL.x });
    const mb = muteButton(this, W - 13, 13);
    ['P', 'ESC', 'SPACE', 'ENTER'].forEach(k => this.input.keyboard.on('keydown-' + k, resume));
    this.input.keyboard.on('keydown-M', () => mb.toggle());
  }
}
