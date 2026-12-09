// ================================================================ SHOP (endless: spend gifts)
// Three tabs: NHÂN VẬT (10-level upgrade of one owned character), CHUNG (shared upgrades and
// one-run items) and TRANG TRÍ (cosmetic trail and gift-pickup effect).
class Shop extends Phaser.Scene {
  constructor() { super('Shop'); }
  create(data) {
    data = data || {};
    nightSky(this);
    snowfall(this, 2);
    muteButton(this, W - 13, 13);
    vtxt(this, W / 2, 17, 'NÂNG CẤP', { size: 17, color: FONT_COLORS.gold, sw: 4 });
    this.add.image(W / 2 - 26, 36, 'gift0');
    this.walletTxt = vtxt(this, W / 2 - 17, 36, '', { size: 11, color: FONT_COLORS.gold, ox: 0 });
    this.chars = CHARS.slice();                 // every character can be upgraded, bought or not
    this.ci = Math.max(0, this.chars.findIndex(c => c.id === (data.char || Prog.char().id)));
    this.tab = data.tab || 'char';
    this.rows = [];
    this.build();
    button(this, W / 2, 360, 'QUAY LẠI', () => this.scene.start('Lobby'), { w: 110, h: 22, fill: PAL.x });
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('Lobby'));
  }

  keep(o) { this.rows.push(o); return o; }

  build() {
    this.rows.forEach(o => { if (o instanceof Phaser.Time.TimerEvent) o.remove(); else if (o.destroy) o.destroy(); else { o.c.destroy(); o.z.destroy(); } });
    this.rows = [];
    this.walletTxt.setText(Prog.wallet() + ' quà');
    [['char', 'NHÂN VẬT', 38], ['all', 'CHUNG', 108], ['cos', 'TRANG TRÍ', 178]].forEach(([id, label, x]) => {
      const on = this.tab === id;
      this.keep(button(this, x, 54, label, () => { if (this.tab !== id) { this.tab = id; this.build(); } },
        { w: 66, h: 14, size: 9, fill: on ? PAL.p : PAL.x, color: on ? 'gold' : 'white', depth: 50 }));
    });
    this['tab_' + this.tab]();
  }

  short(n) { Snd.sfx('bump'); popText(this, W / 2, 300, 'Còn thiếu ' + (n - Prog.wallet()) + ' quà', { size: 12, color: FONT_COLORS.red, hold: 700 }); }
  bought(msg) { Snd.sfx('buy'); popText(this, W / 2, 300, msg, { size: 13, color: FONT_COLORS.green, sw: 4, hold: 800 }); this.build(); }

  // ---- one character, 10 levels
  tab_char() {
    const g = this.keep(this.add.graphics());
    pixelPanel(g, 6, 66, W - 12, 276);
    const ch = this.chars[this.ci], up = CHAR_UP[ch.id], L = Prog.clv(ch.id), full = L >= CHAR_MAX;
    const suf = charSuf(ch);
    this.keep(this.add.sprite(W / 2, 104, 'joker0' + suf).setScale(3).play('ride' + suf).setDepth(3));
    if (this.chars.length > 1) {
      const step = d => { this.ci = (this.ci + d + this.chars.length) % this.chars.length; this.build(); };
      this.keep(button(this, 22, 108, '<', () => step(-1), { w: 20, h: 22, fill: PAL.x, depth: 50 }));
      this.keep(button(this, W - 22, 108, '>', () => step(1), { w: 20, h: 22, fill: PAL.x, depth: 50 }));
    }
    this.keep(vtxt(this, W / 2, 150, ch.name, { size: 13, color: FONT_COLORS.gold }));
    if (Prog.owned().indexOf(ch.id) < 0) this.keep(vtxt(this, W / 2, 80, 'chưa mua', { size: 8, color: '#9a8ab8', stroke: null }));
    this.keep(vtxt(this, W / 2, 163, 'CẤP ' + L + ' / ' + CHAR_MAX, { size: 9, color: FONT_COLORS.white, stroke: null }));
    for (let k = 0; k < CHAR_MAX; k++) this.keep(this.add.rectangle(29 + k * 16, 174, 14, 4, k < L ? hex(PAL.y) : hex('#3a2458')).setOrigin(0, 0.5));
    this.keep(vtxt(this, 14, 186, 'Hiện tại', { size: 8, ox: 0, stroke: null, color: '#9a8ab8' }));
    this.keep(vtxt(this, 14, 198, L ? up.fx(L) : 'Chưa nâng cấp', { size: 9, ox: 0, stroke: null, color: FONT_COLORS.white }));
    if (!full) {
      this.keep(vtxt(this, 14, 216, 'Cấp tiếp theo', { size: 8, ox: 0, stroke: null, color: '#9a8ab8' }));
      this.keep(vtxt(this, 14, 228, up.fx(L + 1), { size: 9, ox: 0, stroke: null, color: FONT_COLORS.green }));
    }
    const ab = this.keep(vtxt(this, 14, 246, ch.ab, { px: 8, ox: 0, oy: 0, wrap: W - 30, align: 'left', stroke: null, color: FONT_COLORS.ice }));
    ab.y = 242;
    if (full) this.keep(vtxt(this, W / 2, 322, 'ĐÃ TỐI ĐA!', { size: 14, color: FONT_COLORS.green, sw: 4 }));
    else {
      const cost = charUpCost(ch.id, L + 1);
      this.keep(button(this, W / 2, 322, 'LÊN CẤP · ' + cost, () => {
        if (!Prog.charUp(ch.id)) { this.short(cost); return; }
        this.bought(ch.name.toUpperCase() + ' CẤP ' + Prog.clv(ch.id) + '!');
      }, { w: 150, h: 22, fill: Prog.wallet() >= cost ? PAL.G : PAL.x, depth: 50 }));
    }
  }

  // ---- shared upgrades + one-run items
  tab_all() {
    const wallet = Prog.wallet();
    const g = this.keep(this.add.graphics());
    pixelPanel(g, 6, 64, W - 12, 166);
    pixelPanel(g, 6, 234, W - 12, 110);
    this.keep(vtxt(this, 12, 73, 'DÙNG CHUNG', { size: 10, color: FONT_COLORS.gold, ox: 0 }));
    this.keep(vtxt(this, W - 12, 73, 'mọi nhân vật', { size: 8, color: '#9a8ab8', ox: 1, stroke: null }));
    this.keep(vtxt(this, 12, 243, 'DÙNG 1 LƯỢT', { size: 10, color: FONT_COLORS.gold, ox: 0 }));
    this.keep(vtxt(this, W - 12, 243, 'tự dùng ở lượt sau', { size: 8, color: '#9a8ab8', ox: 1, stroke: null }));
    UPGRADES.forEach((u, i) => {
      const y = 90 + i * 35, l = Prog.lv(u.id), max = u.costs.length, full = l >= max;
      this.keep(this.add.image(20, y + 4, u.icon).setDepth(3));
      this.keep(vtxt(this, 32, y - 2, u.name, { size: 10, ox: 0, color: FONT_COLORS.white }));
      this.keep(vtxt(this, 32, y + 10, full ? u.fx(l) : '→ ' + u.fx(l + 1), { size: 8, ox: 0, stroke: null, color: FONT_COLORS.ice }));
      for (let k = 0; k < max; k++) this.keep(this.add.rectangle(32 + k * 7, y + 19, 5, 3, k < l ? hex(PAL.y) : hex('#3a2458')).setOrigin(0, 0.5));
      if (full) this.keep(vtxt(this, W - 34, y + 4, 'TỐI ĐA', { size: 9, color: FONT_COLORS.green, stroke: null }));
      else {
        const cost = u.costs[l];
        this.keep(button(this, W - 34, y + 4, String(cost), () => {
          if (!Prog.upgrade(u.id)) { this.short(cost); return; }
          this.bought(u.name.toUpperCase() + ' CẤP ' + Prog.lv(u.id) + '!');
        }, { w: 46, h: 16, fill: wallet >= cost ? PAL.G : PAL.x, depth: 50 }));
      }
    });
    ITEMS.forEach((it, i) => {
      const y = 262 + i * 27, n = Prog.stock(it.id), full = n >= ITEM_MAX;
      this.keep(this.add.image(20, y + 4, it.icon).setDepth(3));
      this.keep(vtxt(this, 32, y - 1, it.name, { size: 10, ox: 0, color: FONT_COLORS.white }));
      this.keep(vtxt(this, 32, y + 10, it.desc, { size: 8, ox: 0, stroke: null, color: FONT_COLORS.ice }));
      this.keep(vtxt(this, W - 34, y + 16, 'đang có ' + n, { size: 7, stroke: null, color: n ? FONT_COLORS.green : '#9a8ab8' }));
      if (full) this.keep(vtxt(this, W - 34, y + 3, 'ĐẦY', { size: 9, color: FONT_COLORS.green, stroke: null }));
      else this.keep(button(this, W - 34, y + 3, String(it.price), () => {
        if (!Prog.buyItem(it.id)) { this.short(it.price); return; }
        this.bought('+1 ' + it.name.toUpperCase());
      }, { w: 46, h: 14, fill: wallet >= it.price ? PAL.G : PAL.x, depth: 50 }));
    });
  }

  // ---- cosmetics: trail + pickup burst, each tile shows a live preview
  tab_cos() {
    const g = this.keep(this.add.graphics());
    pixelPanel(g, 6, 64, W - 12, 138);
    pixelPanel(g, 6, 206, W - 12, 138);
    this.keep(vtxt(this, 12, 73, 'VỆT TRƯỢT', { size: 10, color: FONT_COLORS.gold, ox: 0 }));
    this.keep(vtxt(this, 12, 215, 'HIỆU ỨNG NHẶT QUÀ', { size: 10, color: FONT_COLORS.gold, ox: 0 }));
    const tiles = (kind, list, y0) => {
      const eq = Prog.equipped(kind).id;
      list.forEach((c, i) => {
        const x = 12 + (i % 3) * 65, y = y0 + Math.floor(i / 3) * 56, has = Prog.hasCos(kind, c.id), on = c.id === eq;
        const tg = this.keep(this.add.graphics().setDepth(2));
        tg.fillStyle(hex(on ? PAL.y : '#4b2d78')).fillRect(x, y, 62, 52);
        tg.fillStyle(hex(on ? '#3a2458' : '#1d1233')).fillRect(x + 1, y + 1, 60, 50);
        const cx = x + 31, cy = y + 20;
        if (kind === 'trail') {
          this.keep(this.add.particles(cx, cy + 8, c.tex, Object.assign({ speedY: { min: -40, max: -15 }, speedX: { min: -14, max: 14 },
            lifespan: 700, frequency: 45, scale: { start: 1.6, end: 0 } }, cosLook(c))).setDepth(3));
        } else {
          const e = this.keep(this.add.particles(cx, cy, c.tex, Object.assign({ speed: { min: 12, max: 34 }, lifespan: 600, scale: { start: 1.4, end: 0 }, emitting: false }, cosLook(c))).setDepth(3));
          this.keep(this.add.image(cx, cy, 'gift0').setDepth(3));
          this.keep(this.time.addEvent({ delay: 900, loop: true, startAt: 600 + i * 150, callback: () => e.explode(10) }));
        }
        this.keep(vtxt(this, cx, y + 36, c.name, { size: 8, stroke: null, color: FONT_COLORS.white }).setDepth(3));
        this.keep(vtxt(this, cx, y + 46, on ? '✓ ĐANG DÙNG' : has ? 'chạm để dùng' : c.price + ' quà',
          { size: 7, stroke: null, color: on ? FONT_COLORS.green : has ? FONT_COLORS.ice : (Prog.wallet() >= c.price ? FONT_COLORS.gold : '#9a8ab8') }).setDepth(3));
        const z = this.keep(this.add.zone(x, y, 62, 52).setOrigin(0).setInteractive({ useHandCursor: true }).setDepth(4));
        z.on('pointerdown', () => {
          if (on) return;
          if (has) { Snd.sfx('click'); Prog.equip(kind, c.id); this.build(); return; }
          if (!Prog.buyCos(kind, c.id)) { this.short(c.price); return; }
          Prog.equip(kind, c.id);
          this.bought('ĐÃ MUA ' + c.name.toUpperCase() + '!');
        });
      });
    };
    tiles('trail', TRAILS, 82);
    tiles('burst', BURSTS, 224);
  }
}
