// ================================================================ GAME: endless-mode events
// Mixed into the Game scene. Adds variety to endless runs:
//  - gift patterns (line / zigzag / dodge) with a small "HOÀN HẢO" bonus for taking every gift
//  - a gift tunnel (heart of gifts, no obstacles) right after each stage gate
//  - chasms across the whole slope: hit a ramp to fly over, otherwise fall (lose a life)
//  - the star: 6 s where every obstacle turns into gifts and only gifts come
//  - giant gifts (25) tucked between two obstacles
//  - icicle rain: a shadow grows on a lane, then an icicle drops there (from ~1000 m)
//  - a reindeer herd: two deer gallop in from the bank and settle in two lanes
//  - the Joker boss every 1500 m: he rides ahead throwing bombs and dropping purple gifts;
//    grab 10 of them before he gets away to beat him (+50)
const STAR_TIME = 6;

Object.assign(Game.prototype, {
  evTextures() {
    if (this.textures.exists('ev_ramp')) return;
    // ramp (kicker): rises toward the chasm, i.e. down the screen; yellow chevrons point the way
    let t = this.textures.createCanvas('ev_ramp', 26, 20), c = t.getContext();
    const P = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    for (let y = 0; y < 15; y++) {
      const inset = Math.max(0, 4 - Math.floor(y / 3)), w = 26 - inset * 2;
      P('#1a0f2e', inset, y, w, 1);
      P(y < 2 ? '#8a5a2b' : y < 8 ? '#b5793b' : '#d39a55', inset + 1, y, w - 2, 1);
    }
    for (let x = 4; x < 22; x += 5) P('#9a6630', x, 2, 1, 12);               // plank seams
    [3, 8].forEach(y0 => {                                                   // two chevrons ▼
      for (let i = 0; i < 4; i++) { P('#f6c945', 9 + i, y0 + i, 1, 2); P('#f6c945', 16 - i, y0 + i, 1, 2); }
    });
    P('#1a0f2e', 0, 15, 26, 5);                                              // front face
    for (let x = 1; x < 25; x += 4) { P('#e8344a', x, 16, 2, 3); P('#f6c945', x + 2, 16, 2, 3); }
    t.refresh();
    // the chasm: icy ragged lips, a deep dark crevasse in between (full screen width)
    t = this.textures.createCanvas('ev_chasm', W, 34); c = t.getContext();
    const r = seeded(9);
    for (let x = 0; x < W; x++) {
      const top = 3 + ((r() * 3) | 0), bot = 30 - ((r() * 3) | 0);
      P('#0b0717', x, top, 1, bot - top);
      P('#1d1442', x, top + 2, 1, 6); P('#140d2e', x, top + 8, 1, 4);
      P('#1d1442', x, bot - 6, 1, 4);
      P('#cfe0f2', x, top - 2, 1, 2); P('#8f96cc', x, top, 1, 2);       // icy upper lip
      P('#ffffff', x, bot, 1, 2); P('#9db8d9', x, bot - 1, 1, 1);       // lit lower lip
      if (x % 7 === 0) P('#62b6e0', x, top + 1, 1, 3);                 // icicles
    }
    t.refresh();
    // icicle (points down) and the shadow that warns where it will land
    t = this.textures.createCanvas('ev_icicle', 9, 18); c = t.getContext();
    const ice = ['..kkkkk..', '.kwwbbbk.', '.kwbbbbk.', '..kwbbk..', '..kwbbk..', '..kwbk...', '..kwbk...', '...kbk...',
      '...kbk...', '...kbk...', '...kbk...', '....k....', '....k....'];
    const icol = { k: '#1a0f2e', w: '#ffffff', b: '#9fd8ff' };
    ice.forEach((row, y) => [...row].forEach((ch, x) => { if (icol[ch]) P(icol[ch], x, y + 2); }));
    t.refresh();
    t = this.textures.createCanvas('ev_shade', 16, 6); c = t.getContext();
    P('rgba(26,15,46,0.45)', 3, 0, 10, 6); P('rgba(26,15,46,0.45)', 0, 1, 16, 4); P('rgba(26,15,46,0.35)', 5, 1, 6, 4);
    t.refresh();
    // galloping reindeer, two frames (legs together / apart), facing right
    const deer = f => {
      const tt = this.textures.createCanvas('ev_deer' + f, 18, 15), cc = tt.getContext();
      const Q = (col, x, y, w = 1, h = 1) => { cc.fillStyle = col; cc.fillRect(x, y, w, h); };
      const legs = f ? [[4, 11], [6, 12], [11, 12], [13, 11]] : [[5, 11], [6, 11], [12, 11], [13, 11]];
      Q('#1a0f2e', 2, 5, 13, 7); Q('#1a0f2e', 13, 1, 5, 6);              // outline body + head
      Q('#9a6630', 3, 6, 11, 5); Q('#c8955a', 4, 9, 9, 2);              // body, belly
      Q('#9a6630', 14, 2, 3, 4); Q('#e8344a', 17, 4, 1, 2);             // head, red nose
      Q('#ffffff', 15, 3, 1, 1);                                          // eye
      Q('#c8955a', 13, 0, 1, 2); Q('#c8955a', 15, 0, 1, 2); Q('#c8955a', 12, 0, 2, 1); Q('#c8955a', 15, 0, 2, 1);   // antlers
      Q('#ffffff', 2, 6, 2, 2);                                           // tail
      legs.forEach(([x, h]) => { Q('#1a0f2e', x, h, 1, 15 - h); Q('#6b4420', x, h, 1, 14 - h); });
      tt.refresh();
    };
    deer(0); deer(1);
    if (!this.anims.exists('deerRun')) this.anims.create({ key: 'deerRun', frames: [{ key: 'ev_deer0' }, { key: 'ev_deer1' }], frameRate: 10, repeat: -1 });
    // the star pickup: chunky 5-point pixel star
    t = this.textures.createCanvas('ev_star', 13, 13); c = t.getContext();
    const rows = ['.....k.......', '....kyk......', '....kyk......', 'kkkkkywkkkkk.', 'kyyyywwyyyyk.',
      '.kyyywyyyyk..', '..kyyyyyyk...', '..kyyykyyk...', '.kyyk.kyyk...', '.kyk...kyk...', 'kkk.....kkk..'];
    const col = { k: '#1a0f2e', y: '#f6c945', w: '#ffffff' };
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (col[ch]) P(col[ch], x, y + 1); }));
    t.refresh();
  },

  evInit() {
    this.starT = 0; this.starCd = 0; this.onFire = false;
    this.tunnelPending = false;
    this.nextChasmM = 550 + rnd(0, 150);
    this.nextBossM = 1500;
    this.boss = null;
    this.drops = [];
    this.rainbow = 0;
    this.starTrail = this.add.particles(0, 0, 'px_star', { speedY: { min: -70, max: -30 }, speedX: { min: -20, max: 20 }, lifespan: 600,
      frequency: 30, scale: { start: 1.8, end: 0 }, tint: [0xff3b4e, 0xffb13b, 0xf6c945, 0x7be08f, 0x62b6e0, 0xc38bff] }).setDepth(47);
    this.starTrail.startFollow(this.player, 0, 8); this.starTrail.stop();
  },

  // music goes fast while on fire, in story fever or under the star
  musicMood() {
    if (this.started && !this.over && !this.paused) Snd.startMusic(!!(this.fever || this.onFire || this.starT > 0));
  },

  // ---------------------------------------------------- spawning (endless only)
  // returns true when it placed a special segment instead of a normal row
  spawnSegment(y) {
    if (!this.endless || this.goal) return false;
    const m = this.meters(), inStage = m % 500;
    if (this.tunnelPending) { this.tunnelPending = false; this.spawnTunnel(y); return true; }
    if (this.starT > 0) { this.spawnPattern(y, true); return true; }
    if (this.boss) { this.nextRow += 60; return true; }                       // the boss fills the slope himself
    if (m >= this.nextChasmM && inStage > 60 && inStage < 400) { this.spawnChasm(y); return true; }
    if (m >= this.nextBossM && inStage > 80 && inStage < 300) { this.startBoss(); this.nextRow += 60; return true; }
    if (m >= 1000 && Math.random() < 0.08) { this.spawnIcicles(y); return true; }
    if (m >= 500 && Math.random() < 0.07) { this.spawnHerd(y); return true; }
    if (this.elapsed > 8 && Math.random() < 0.22) { this.spawnPattern(y, false); return true; }
    return false;
  },

  plainGift(lane, y, pat) {
    const g = this.getObj('gift', LANES[lane], y);
    g.play(pick(['gift', 'giftP', 'giftG']));
    g.pat = pat || null;
    return g;
  },

  // line / zigzag / dodge; giftsOnly = during the star (no obstacles, back-to-back patterns)
  spawnPattern(y, giftsOnly) {
    const d = this.diff, v = Math.max(120, this.speed);
    const kind = giftsOnly ? pick(['line', 'zig', 'zig']) : (Math.random() < 0.55 - 0.3 * d ? 'line' : pick(['zig', 'dodge']));
    const pat = giftsOnly ? null : { n: 0, got: 0 };
    let lanes, sp, block = null;
    if (kind === 'line') {
      const L = (Math.random() * 3) | 0;
      lanes = [L, L, L, L, L, L]; sp = Math.max(24, v * 0.11);
      if (!giftsOnly) block = { lane: pick([0, 1, 2].filter(l => l !== L)), at: 2.5 };
    } else if (kind === 'zig') {
      const s = Math.random() < 0.5 ? 0 : 2, o = 2 - s;
      lanes = [s, 1, o, 1, s, 1]; sp = clamp(v * 0.3, 40, 80);
    } else {
      const L = (Math.random() * 3) | 0, S = L === 1 ? pick([0, 2]) : 1;
      lanes = [L, L, S, S, L, L]; sp = clamp(v * 0.24, 32, 64);
      block = { lane: L, at: 2.5 };
    }
    lanes.forEach((l, i) => { this.plainGift(l, y + i * sp, pat); if (pat) pat.n++; });
    if (block) this.getObj(pick(['tree', 'rock', 'snowman']), LANES[block.lane], y + block.at * sp);
    this.lastGiftLane = lanes[lanes.length - 1];
    this.prevFree = [0, 1, 2];
    this.nextRow += (lanes.length - 1) * sp + (giftsOnly ? sp : 90);
  },

  // right after a stage gate: a heart of gifts, then a short line, no obstacles
  spawnTunnel(y) {
    const shape = [[0, 2], [0, 1, 2], [0, 1, 2], [1], [1], [1]];
    shape.forEach((row, i) => row.forEach(l => this.plainGift(l, y + i * 26)));
    this.prevFree = [0, 1, 2];
    this.nextRow += (shape.length - 1) * 26 + 100;
  },

  // ramp(s) in 1-2 lanes, then a chasm across the whole slope, with a gift arc over it
  spawnChasm(y) {
    const m = this.meters();
    this.nextChasmM = m + 500 + rnd(0, 200);
    const two = this.diff < 0.5;
    const first = (Math.random() * 3) | 0;
    const ramps = two ? [first, first === 1 ? pick([0, 2]) : 1] : [first];
    const yc = y + 140;
    const ch = this.getObj('chasm', W / 2, yc).setDepth(39);
    ch.setScale(1, this.diff > 0.6 ? 1.25 : 1);
    ramps.forEach(l => { const r = this.getObj('ramp', LANES[l], y + 60); r.chasm = ch; });
    ramps.forEach(l => [-22, 0, 22].forEach((dy, i) => this.plainGift(l, yc + dy - (i === 1 ? 0 : 0))));
    this.notice('VỰC THẲM! Lướt lên ván!', FONT_COLORS.gold);
    Snd.sfx('tick');
    this.prevFree = [0, 1, 2];
    this.nextRow += 140 + 120;
  },

  // icicle rain: 4-5 drops on alternating lanes; each shows its shadow first
  spawnIcicles(y) {
    const n = 4 + (Math.random() < 0.5 ? 1 : 0), sp = clamp(this.speed * 0.45, 60, 110);
    let l = (Math.random() * 3) | 0;
    for (let i = 0; i < n; i++) {
      const s = this.getObj('icemark', LANES[l], y + i * sp).setDepth(39).setAlpha(0.5).setScale(0.9);
      s.dropped = false;
      if (Math.random() < 0.5) this.plainGift(pick([0, 1, 2].filter(x => x !== l)), y + i * sp);
      l = pick([0, 1, 2].filter(x => x !== l));
    }
    if (!this.iceWarned) { this.iceWarned = true; this.notice('MƯA BĂNG! Né bóng đen trên tuyết', FONT_COLORS.ice); }
    this.prevFree = [0, 1, 2];
    this.nextRow += (n - 1) * sp + 100;
  },

  // two deer gallop in from one bank and settle in two lanes, the third lane is free (with a gift)
  spawnHerd(y) {
    const free = (Math.random() * 3) | 0, fromLeft = Math.random() < 0.5;
    [0, 1, 2].filter(l => l !== free).forEach((l, i) => {
      const d = this.getObj('deer', fromLeft ? 14 : W - 14, y + i * 14);
      d.target = l; d.setFlipX(!fromLeft); d.play('deerRun');
    });
    this.plainGift(free, y + 7);
    if (!this.herdWarned) { this.herdWarned = true; this.notice('Đàn tuần lộc chạy ngang!', FONT_COLORS.gold); }
    this.prevFree = [free];
    this.nextRow += 130;
  },

  // ---------------------------------------------------- the Joker boss
  startBoss() {
    this.nextBossM = this.meters() + 1500;
    // the villain from the story, his portrait rising from the bottom edge (not the player's sprite)
    const spr = this.add.image(W / 2, H + 50, 'por_laugh').setOrigin(0.5, 1).setScale(0.5).setDepth(60);
    const label = vtxt(this, W / 2, H - 50, '0/10', { size: 10, color: FONT_COLORS.gold, sw: 3 }).setDepth(61);
    this.boss = { spr, label, t: 16, got: 0, need: 10, throwT: 1.6, dropT: 0.9, lane: 1, moveT: 0, leaving: false };
    this.tweens.add({ targets: spr, y: H + 4, duration: 700, ease: 'Back.easeOut' });
    this.notice('TRÙM JOKER! Nhặt 10 quà tím của hắn', FONT_COLORS.red, true);
    Snd.sfx('v_laugh');
    this.musicMood();
  },

  bossUpdate(dt) {
    const b = this.boss;
    if (!b || b.leaving) return;
    b.t -= dt;
    b.label.setPosition(b.spr.x, b.spr.y - 50).setText(b.got + '/' + b.need);
    b.spr.angle = Math.sin(this.time.now / 260) * 3;
    // drift between lanes
    b.moveT -= dt;
    if (b.moveT <= 0) {
      b.moveT = rnd(0.8, 1.4);
      b.lane = pick([0, 1, 2].filter(l => l !== b.lane));
      this.tweens.add({ targets: b.spr, x: LANES[b.lane], duration: 380, ease: 'Sine.easeInOut' });
    }
    // throw a bomb into a lane (often yours): a red marker first, then the bomb lands there
    b.throwT -= dt;
    if (b.throwT <= 0) {
      b.throwT = Phaser.Math.Linear(1.5, 0.95, this.diff);
      const l = Math.random() < 0.6 ? this.lane : (Math.random() * 3) | 0;
      const bomb = this.getObj('bomb', b.spr.x, b.spr.y - 30);
      b.spr.setTexture('por_smug'); this.time.delayedCall(300, () => { if (b.spr.active && !b.leaving) b.spr.setTexture('por_laugh'); });
      bomb.flying = true;
      this.tweens.add({ targets: bomb, x: LANES[l], y: H - 80, duration: 420, ease: 'Quad.easeOut', onComplete: () => { bomb.flying = false; } });
      Snd.sfx('tick');
    }
    // drop a purple boss gift
    b.dropT -= dt;
    if (b.dropT <= 0) {
      b.dropT = rnd(0.7, 1.1);
      const g = this.getObj('gift', b.spr.x, b.spr.y - 30); g.play('giftP'); g.bossGift = true;
      g.flying = true;
      const l = pick([0, 1, 2]);
      this.tweens.add({ targets: g, x: LANES[l], y: H - 90, duration: 380, ease: 'Quad.easeOut', onComplete: () => { g.flying = false; } });
    }
    if (b.got >= b.need) this.endBoss(true);
    else if (b.t <= 0) this.endBoss(false);
  },

  bossGiftTaken() {
    if (!this.boss || this.boss.leaving) return;
    this.boss.got++;
    this.tweens.add({ targets: this.boss.label, scale: 1.5, duration: 100, yoyo: true });
  },

  endBoss(won) {
    const b = this.boss; b.leaving = true;
    b.spr.setTexture(won ? 'por_sad' : 'por_sly');
    if (won) {
      Snd.sfx('win');
      for (let i = 0; i < 3; i++) this.time.delayedCall(i * 160, () => this.confetti.explode(26, rnd(40, W - 40), H - 60));
      this.earn(50, this.player.x, PY - 24);
      this.notice('ĐÁNH BẠI JOKER! +50 quà', FONT_COLORS.green, true);
    } else this.notice('Joker chạy mất rồi...', FONT_COLORS.white, true);
    this.tweens.add({ targets: [b.spr, b.label], y: '+=90', alpha: 0, duration: 700, ease: 'Quad.easeIn',
      onComplete: () => { b.spr.destroy(); b.label.destroy(); if (this.boss === b) this.boss = null; this.musicMood(); } });
    this.nextRow = this.dist + 60;
  },

  // ---------------------------------------------------- touching ramps / chasms
  evTouch(o, px, pyc) {
    if (o.kind === 'ramp') {
      if (!o.hit && Math.abs(o.x - px) < 14 && Math.abs(o.y - pyc) < 10) {
        o.hit = true;
        if (this.jumpT <= 0) this.launch((o.chasm ? o.chasm.y + 24 - o.y : 90) / Math.max(80, this.speed) + 0.12, true);
      }
      return;
    }
    // chasm
    if (o.hit || Math.abs(o.y - pyc) > 11 * o.scaleY) return;
    o.hit = true;
    if (this.jumpT > 0) { this.bonusM += 15; popText(this, this.player.x, PY - 30, '+15 m', { size: 9, color: FONT_COLORS.green, hold: 400, depth: 120 }); return; }
    const hop = () => this.launch((26 * o.scaleY) / Math.max(80, this.speed) + 0.15, false);
    if ((this.ab && (this.ab.type === 'ghost' || this.ab.type === 'snowball')) || this.starT > 0 || this.invuln > 0 || this.devGod) { hop(); return; }
    if (this.shields > 0) {                       // the shield pops and bounces you over
      this.puff.explode(14, px, PY); Snd.sfx('shieldbreak');
      this.shieldBreakFx(); this.shields--; this.updateShields();
      hop(); return;
    }
    // fall: lose a life, drop down the crevasse and pop back up on the far lip
    Snd.sfx('fall');
    this.tweens.killTweensOf(this.player);
    this.tweens.add({ targets: this.player, scale: 0.2, duration: 220, ease: 'Quad.easeIn', yoyo: true, hold: 260 });
    this.hit({ kind: 'chasm', x: px, y: PY, hit: false, angle: 0, setVisible() {} });
  },

  // fly: up and bigger, shadow shrinks; jumpT makes everything below pass harmlessly
  launch(air, fromRamp) {
    this.jumpT = Math.max(this.jumpT, air);
    Snd.sfx(fromRamp ? 'jump' : 'near');
    const half = air * 500;
    this.tweens.add({ targets: this.player, y: this.baseY - 18, scale: 1.35, duration: half, yoyo: true, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: this.shadow, scale: 0.55, duration: half, yoyo: true });
    if (fromRamp) this.sparkle.explode(10, this.player.x, PY + 8);
  },

  // ---------------------------------------------------- the star
  startStar() {
    this.starT = STAR_TIME; this.starCd = 400;
    Snd.sfx('win');
    this.notice('NGÔI SAO! ' + STAR_TIME + ' giây toàn quà', FONT_COLORS.gold, true);
    this.starTrail.start();
    // everything still ahead turns into gifts
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      if (!o || o.hit || o.y < PY + 8) continue;
      if (['tree', 'snowman', 'rock', 'log', 'bomb', 'ball'].indexOf(o.kind) < 0) continue;
      const x = o.x, y = o.y;
      this.puff.explode(10, x, y);
      this.recycleAt(i);
      const l = LANES.reduce((b, lx, k) => Math.abs(lx - x) < Math.abs(LANES[b] - x) ? k : b, 0);
      this.plainGift(l, y);
    }
    this.nextRow = Math.min(this.nextRow, this.dist + 40);
    this.musicMood();
  },

  endStar() {
    this.starT = 0;
    this.starTrail.stop();
    this.player.clearTint();
    this.musicMood();
  },

  // ---------------------------------------------------- dev panel (open the game with ?dev)
  // buttons that trigger every endless event right away, for trying things out quickly
  devPanel() {
    if (!this.endless || !/[?&]dev\b/.test(location.search)) return;
    const items = [];
    const room = fn => () => {                     // clear what's ahead so the event has the slope to itself
      for (let i = this.active.length - 1; i >= 0; i--) {
        const o = this.active[i];
        if (o && o.y > PY + 20 && ['deco', 'edge', 'prop', 'mark'].indexOf(o.kind) < 0) this.recycleAt(i);
      }
      this.nextRow = this.dist;
      fn(H + 20);
    };
    const acts = [
      ['VỰC', room(y => { this.nextChasmM = 0; this.spawnChasm(y); })],
      ['SAO', room(() => { const s = this.getObj('star', LANES[this.lane], H - 40); this.tweens.add({ targets: s, angle: 360, duration: 1400, repeat: -1 }); })],
      ['QUÀ TO', room(() => { const b = this.getObj('biggift', LANES[this.lane], H - 40); b.play('gift'); })],
      ['XẾP HÌNH', room(y => this.spawnPattern(y, false))],
      ['ĐƯỜNG HẦM', room(y => this.spawnTunnel(y))],
      ['MƯA BĂNG', room(y => this.spawnIcicles(y))],
      ['TUẦN LỘC', room(y => this.spawnHerd(y))],
      ['TRÙM', room(() => { if (!this.boss) this.startBoss(); })],
      ['+500 M', () => { this.dist += 5000; }],
      ['BẤT TỬ', null],
      ['+1000 QUÀ', () => { Prog.addWallet(1000); this.notice('+1000 quà vào ví', FONT_COLORS.green); }]
    ];
    const col = this.add.container(0, 0).setDepth(130);
    acts.forEach(([label, fn], i) => {
      const god = label === 'BẤT TỬ';
      const b = button(this, 26, 56 + i * 15, label, () => {
        if (god) { this.devGod = !this.devGod; this.notice('Bất tử: ' + (this.devGod ? 'BẬT' : 'TẮT')); return; }
        if (!this.started || this.over) return;
        fn();
      }, { w: 48, h: 12, size: 8, fill: god ? PAL.r : PAL.p, depth: 130 });
      items.push(b);
    });
    const toggle = button(this, 26, 44, 'DEV ẨN/HIỆN', () => {
      const show = !items[0].c.visible;
      items.forEach(b => { b.c.setVisible(show); b.z.setVisible(show); if (show) b.z.setInteractive(); else b.z.disableInteractive(); });
    }, { w: 48, h: 11, size: 7, fill: PAL.x, depth: 130 });
    this.devGod = false;
  },

  evUpdate(dt) {
    if (this.starCd > 0) this.starCd -= this.speed * dt / 10;
    this.bossUpdate(dt);
    // icicles: when a shadow gets close it grows, then the icicle drops onto it
    for (let i = this.active.length - 1; i >= 0; i--) {
      const s = this.active[i];
      if (!s || s.kind !== 'icemark' || s.dropped) continue;
      if (s.y < PY + 210) s.setScale(Math.min(1.5, s.scaleX + dt * 1.4)).setAlpha(Math.min(0.9, s.alpha + dt));
      if (s.y < PY + 140) {
        s.dropped = true;
        const ic = this.getObj('icicle', s.x, s.y - 4);
        ic.hit = true; ic.drop = 70;                    // harmless while falling
        this.drops.push(ic);
      }
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const ic = this.drops[i];
      if (!ic.active || ic.kind !== 'icicle') { this.drops.splice(i, 1); continue; }
      ic.drop -= dt * 320;
      ic.setOrigin(0.5, 1 + Math.max(0, ic.drop) / (18 * ic.scaleY));
      if (ic.drop <= 0) {
        ic.setOrigin(0.5, 1); ic.hit = false; this.drops.splice(i, 1);
        this.puff.explode(8, ic.x, ic.y); Snd.sfx('smash');
      }
    }
    if (this.starT > 0) {
      this.starT -= dt;
      this.rainbow += dt;
      const cols = [0xff8fa0, 0xffd08a, 0xfff3a0, 0xa8f0b4, 0x9fd8ff, 0xd8b4ff];
      this.player.setTint(cols[Math.floor(this.rainbow * 10) % cols.length]);
      if (this.starT <= 0) this.endStar();
    }
  }
});
