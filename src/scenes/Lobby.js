// ================================================================ LOBBY (endless hub: record, wallet, missions, characters)
class Lobby extends Phaser.Scene {
  constructor() { super('Lobby'); }
  create() {
    nightSky(this);
    snowfall(this, 2);
    muteButton(this, W - 13, 13);
    vtxt(this, W / 2, 17, 'CHẾ ĐỘ VÔ TẬN', { size: 17, color: FONT_COLORS.gold, sw: 4 });
    vtxt(this, W / 2, 35, 'Kỷ lục: ' + Prog.best().m + ' m', { size: 11, color: FONT_COLORS.ice });
    this.add.image(W / 2 - 26, 50, 'gift0');
    this.walletTxt = txt(this, W / 2 - 17, 51, String(Prog.wallet()), 'gold', 1, 0).dep(5);
    vtxt(this, W / 2 + 24, 50, 'quà', { size: 9, color: FONT_COLORS.gold, stroke: null, ox: 0 });

    // missions
    const st = Prog.state();
    const g = this.add.graphics();
    g.fillStyle(hex(PAL.k), 0.9).fillRect(8, 60, W - 16, 64);
    g.fillStyle(hex(PAL.y)).fillRect(8, 60, W - 16, 1).fillRect(8, 123, W - 16, 1);
    vtxt(this, 14, 70, 'NHIỆM VỤ', { size: 10, color: FONT_COLORS.gold, ox: 0 });
    vtxt(this, W - 14, 70, 'thưởng', { size: 8, color: '#9a8ab8', ox: 1, stroke: null });
    st.active.forEach((idx, i) => {
      const m = mission(idx), y = 86 + i * 13;
      vtxt(this, 14, y, '• ' + m.text, { size: 8, ox: 0, stroke: null });
      vtxt(this, W - 14, y, '+' + m.reward, { size: 8, ox: 1, color: FONT_COLORS.gold, stroke: null });
    });

    // character grid
    g.fillStyle(hex(PAL.k), 0.9).fillRect(8, 129, W - 16, 179);
    g.fillStyle(hex(PAL.y)).fillRect(8, 129, W - 16, 1).fillRect(8, 307, W - 16, 1);
    vtxt(this, 14, 139, 'NHÂN VẬT', { size: 10, color: FONT_COLORS.gold, ox: 0 });
    this.sel = this.add.graphics().setDepth(1);
    this.cells = CHARS.map((ch, i) => {
      const x = 28 + (i % 5) * 40, y = 168 + Math.floor(i / 5) * 50;
      const suf = charSuf(ch);
      const spr = (isHero(ch) ? this.add.sprite(x, y + 19, 'hero', 0).setOrigin(0.5, 1).setScale(0.75) : this.add.sprite(x, y - 2, 'joker0' + suf).setScale(1.5)).setDepth(3);
      if (isHero(ch) && HERO_TINT[ch.id]) spr.setTint(HERO_TINT[ch.id]);
      const lab = vtxt(this, x, y + 23, '', { size: 8, stroke: null }).setDepth(3);
      const z = this.add.zone(x, y, 38, 50).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => { Snd.sfx('click'); this.view(i); });
      return { ch, x, y, spr, lab, suf };
    });
    this.nameT = vtxt(this, 14, 264, '', { size: 11, ox: 0, color: FONT_COLORS.white });
    this.abT = vtxt(this, 14, 286, '', { px: 8, ox: 0, oy: 0, wrap: W - 30, align: 'left', stroke: null, color: FONT_COLORS.ice });
    this.abT.y = 274;
    this.btns = [];
    this.refresh();
    this.view(Math.max(0, CHARS.indexOf(Prog.char())));

    this.input.keyboard.on('keydown-ENTER', () => this.run());
    this.input.keyboard.on('keydown-SPACE', () => this.run());
  }

  refresh() {
    const own = Prog.owned(), eq = Prog.char().id;
    this.cells.forEach(c => {
      const has = own.indexOf(c.ch.id) >= 0;
      const hero = isHero(c.ch);
      c.spr.anims.stop(); if (hero) c.spr.setTexture('hero', 0); else c.spr.setTexture('joker0' + c.suf);
      if (has) {
        c.spr.clearTint().setAlpha(1);
        if (hero && HERO_TINT[c.ch.id]) c.spr.setTint(HERO_TINT[c.ch.id]);
        if (c.ch.id === eq) c.spr.play(hero ? 'h_ride' : 'ride' + c.suf);
      } else c.spr.setTint(0x403050).setAlpha(0.85);
      c.lab.setText(c.ch.id === eq ? '✓ Dùng' : has ? 'Có rồi' : c.ch.price + ' quà');
      c.lab.setColor(c.ch.id === eq ? FONT_COLORS.green : has ? FONT_COLORS.white : (Prog.wallet() >= c.ch.price ? FONT_COLORS.gold : '#9a8ab8'));
    });
    this.walletTxt.set(String(Prog.wallet()));
  }

  view(i) {
    this.cur = i;
    const c = this.cells[i], ch = c.ch, own = Prog.owned().indexOf(ch.id) >= 0;
    this.sel.clear();
    this.sel.fillStyle(hex(PAL.y)).fillRect(c.x - 19, c.y - 26, 38, 48);
    this.sel.fillStyle(hex('#3a2458')).fillRect(c.x - 18, c.y - 25, 36, 46);
    this.nameT.setText(ch.name);
    this.abT.setText(ch.ab);
    if (own) { Prog.setChar(ch.id); this.refresh(); }
    this.btns.forEach(b => { b.c.destroy(); b.z.destroy(); });
    this.btns = [];
    if (!own) {
      const can = Prog.wallet() >= ch.price;
      this.btns.push(button(this, W - 54, 263, 'MUA ' + ch.price, () => this.buy(ch), { w: 84, h: 16, fill: can ? PAL.G : PAL.x, depth: 50 }));
    }
    const run = button(this, 165, 328, 'CHẠY!', () => this.run(), { w: 88, h: 30, scale: 2, fill: own ? PAL.G : PAL.x });
    this.btns.push(run);
    this.btns.push(button(this, 23, 328, 'MENU', () => this.scene.start('Menu'), { w: 36, h: 22, fill: PAL.x }));
    this.btns.push(button(this, 81, 328, 'NÂNG CẤP', () => this.scene.start('Shop', { tab: 'char', char: ch.id }),
      { w: 68, h: 22, fill: PAL.p, color: 'gold' }));
    if (!own && Prog.trialAvailable(ch.id)) {
      this.btns.push(button(this, W / 2, 362, 'THỬ ' + ch.name.toUpperCase() + ' 1 LƯỢT', () => {
        Prog.useTrial(ch.id);
        this.scene.start('Game', { endless: true, trial: ch.id });
      }, { w: 190, h: 22, fill: PAL.p, color: 'gold' }));
    } else if (!own) {
      this.btns.push({ c: vtxt(this, W / 2, 362, 'Đã dùng lượt thử của nhân vật này', { size: 8, color: '#9a8ab8', stroke: null }), z: { destroy() {} } });
    }
  }

  buy(ch) {
    if (Prog.wallet() < ch.price) {
      Snd.sfx('bump');
      popText(this, W / 2, 248, 'Còn thiếu ' + (ch.price - Prog.wallet()) + ' quà', { size: 12, color: FONT_COLORS.red, hold: 700 });
      return;
    }
    if (Prog.buy(ch.id)) {
      Snd.sfx('buy');
      softFlash(this, [246, 201, 69], 0.22);
      popText(this, W / 2, 248, 'ĐÃ MỞ ' + ch.name.toUpperCase() + '!', { size: 14, color: FONT_COLORS.green, sw: 4, hold: 900 });
      Prog.setChar(ch.id);
      this.view(this.cur);
    }
  }

  run() {
    // only an owned character can run (a locked one can use its one free trial instead)
    if (Prog.owned().indexOf(this.cells[this.cur].ch.id) < 0) {
      Snd.sfx('bump');
      popText(this, W / 2, 248, 'Mua nhân vật này trước đã!', { size: 12, color: FONT_COLORS.red, hold: 800 });
      return;
    }
    this.scene.start('Game', { endless: true });
  }
}
