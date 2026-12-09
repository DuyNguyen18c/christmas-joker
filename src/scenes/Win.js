// ================================================================ VICTORY
class Win extends Phaser.Scene {
  constructor() { super('Win'); }
  create(data) {
    nightSky(this);
    mountains(this, 150, true);
    // a few moonlit pines on the snowfield so the lower half isn't empty
    [[14, 262, 3, 1.4], [44, 300, 1, 1.6], [196, 270, 2, 1.4], [172, 318, 0, 1.7], [24, 352, 2, 1.9], [200, 364, 3, 1.9],
     [100, 250, 0, 1.1], [130, 254, 1, 1.1]].forEach(([x, y, v, sc]) =>
      this.add.image(x, y, 'env_pine' + v + 's').setOrigin(0.5, 1).setScale(sc).setTint(0xa49cd4));
    fireworks(this, 6);
    this.add.particles(0, -6, 'conf', {
      frame: ['c0', 'c1', 'c2', 'c3', 'c4'], x: { min: 0, max: W }, speedY: { min: 40, max: 90 },
      speedX: { min: -25, max: 25 }, rotate: { min: 0, max: 360 }, lifespan: 7000, frequency: 45, scale: 1.5
    }).setDepth(40);
    muteButton(this, W - 13, 13);

    const t = txt(this, W / 2, 40, 'YOU', 'gold', 4).dep(20);
    const t2 = txt(this, W / 2, 74, 'WIN!', 'gold', 4).dep(20);
    [t, t2].forEach((o, i) => this.tweens.add({ targets: o.both(), y: '-=4', duration: 380, yoyo: true, repeat: -1, delay: i * 190, ease: 'Sine.easeInOut' }));

    const suf = '';
    const j = this.add.sprite(W / 2, 134, 'joker0' + suf).setScale(2).play('ride' + suf).setDepth(20);
    this.tweens.add({ targets: j, y: 126, duration: 300, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
    const ga = this.add.sprite(W / 2 - 46, 150, 'gift0').setScale(2).play('gift').setDepth(20);
    const gb = this.add.sprite(W / 2 + 46, 150, 'giftP0').setScale(2).play('giftP').setDepth(20);
    this.tweens.add({ targets: [ga, gb], y: 144, duration: 420, yoyo: true, repeat: -1 });

    const g = this.add.graphics().setDepth(19);
    g.fillStyle(hex(PAL.k), 0.85).fillRect(24, 178, W - 48, 50);
    g.fillStyle(hex(PAL.y)).fillRect(24, 178, W - 48, 1).fillRect(24, 227, W - 48, 1);
    vtxt(this, W / 2, 191, 'Quà: ' + data.gifts + '   Mạng còn: ' + data.lives, { size: 10, stroke: null }).setDepth(20);
    txt(this, W / 2, 211, 'SCORE ' + data.score, 'gold', 2).dep(20);

    Snd.sfx('win');
    this.time.delayedCall(1700, () => {
      const hasPor = this.textures.exists('por_smug');
      if (hasPor) darkXmas(this);
      dialogue(this, WIN_LINES, () => this.scene.start('Secret'), {
        faces: hasPor ? ['smug', 'sly', 'laugh'] : null,
        onLine: () => this.tweens.add({ targets: j, scale: 2.3, duration: 120, yoyo: true })
      });
    });
  }
}
