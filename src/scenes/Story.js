// ================================================================ STORY (intro dialogue)
class Story extends Phaser.Scene {
  constructor() { super('Story'); }
  create() {
    nightSky(this);
    mountains(this, 150);
    snowfall(this, 5);
    muteButton(this, W - 13, 13);
    const suf = '';
    const j = this.add.sprite(W / 2, 150, 'joker0' + suf).setScale(4).play('ride' + suf).setDepth(10);
    const bob = this.tweens.add({ targets: j, y: 144, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const go = () => { store.set('cj_story', '1'); this.scene.start('Game', { endless: false }); };

    if (store.get('cj_story', '0') === '1') {
      const skip = vtxt(this, 8, 13, 'Bỏ qua >>', { size: 10, ox: 0, color: FONT_COLORS.ice }).setDepth(400).setInteractive({ useHandCursor: true });
      skip.on('pointerdown', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); Snd.sfx('click'); go(); });
    }

    const hasPor = this.textures.exists('por_angry');
    if (hasPor) darkXmas(this);
    dialogue(this, STORY_LINES, () => {
      bob.stop();
      j.setDepth(310);
      this.tweens.add({ targets: j, y: 140, duration: 500, ease: 'Sine.easeInOut' });
      vtxt(this, W / 2, 238, 'Nhiệm vụ: nhặt ' + NEED + ' hộp quà', { size: 12, color: FONT_COLORS.gold }).setDepth(320);
      vtxt(this, W / 2, 256, 'Né cây, người tuyết, đá băng và bom', { size: 9, color: FONT_COLORS.white }).setDepth(320);
      const ok = button(this, W / 2, 300, 'ĐỒNG Ý!', go, { w: 132, h: 34, scale: 3, fill: PAL.G, depth: 330 });
      this.tweens.add({ targets: ok.c, y: 296, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.input.keyboard.on('keydown-ENTER', () => ok.press());
      this.input.keyboard.on('keydown-SPACE', () => ok.press());
    }, {
      faces: hasPor ? ['angry', 'smug', 'sly'] : null,
      onLine: i => {
        if (i === 0) {
          Snd.sfx('angry');
          this.cameras.main.shake(300, 0.01);
          this.tweens.add({ targets: j, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 4, onComplete: () => j.setAngle(0) });
        } else {
          this.tweens.add({ targets: j, scale: 4.25, duration: 120, yoyo: true });
        }
      }
    });
  }
}
