// ================================================================ GAME (story + endless)
class Game extends Phaser.Scene {
  constructor() { super('Game'); }

  create(data) {
    fadeIn(this, 350);
    data = data || {};
    this.endless = !!data.endless;
    this.trial = this.endless && data.trial ? data.trial : null;
    this.ch = this.endless ? (this.trial ? CHARS.find(c => c.id === this.trial) : Prog.char()) : CHARS[0];
    this.suf = charSuf(this.ch);
    const id = this.ch.id;
    Object.assign(this, {
      lives: id === 'bear' ? 5 : MAX_LIVES, gifts: 0, score: 0, dist: 0, bonusM: 0, elapsed: 0,
      lane: 1, prevLane: 1, laneT: -9, invuln: 0, speed: 0, speedMul: 1, diff: 0,
      started: false, over: false, paused: false, fever: false, goal: false, finish: null,
      nextRow: 280, nextDeco: 0, prevFree: [0, 1, 2], lastGiftLane: -1,
      active: [], pool: {}, sw: null, shownScore: -1, shownGifts: -1, shownM: -1, shownMult: -1,
      combo: 0, mult: 1, maxMult: 1, power: null, stage: 0, near: 0, myst: 0, cleanStart: 0, cleanBest: 0,
      recordFlag: null, recordWarned: false, newRecord: false, missionTick: 0, popY: 0,
      earned: 0, shields: id === 'shadow' ? 1 : 0, hatFree: id === 'snowman', abCount: 0, ab: null,
      jumpT: 0, jumpCd: 0,
      // the Scene object is reused between runs: clear references to last run's (destroyed) objects
      glow: null, feverTrail: null, curTint: 0xffffff, laneTween: null, tiltTween: null,
      abBar: null, abLbl: null, comboTxt: null, powerTxt: null, powerBar: null, pbFill: null, pbMark: null
    });
    this.maxCombo = id === 'gold' ? 8 : 5;
    this.charSpeed = id === 'bear' ? 0.92 : 1;
    this.bestM = this.endless && !this.trial ? Prog.best().m : 0;
    // missions for THIS run = the 3 active when it starts; a finished one is replaced by a new one
    // only from the next run, so no chain of completions in a single run
    this.runMissions = this.endless && !this.trial ? Prog.state().active.map(idx => ({ idx, done: false })) : [];
    this.toastQ = []; this.toastOn = false;

    this.bg = this.add.tileSprite(0, 0, W, H, 'snow').setOrigin(0).setDepth(0);
    this.track = this.add.tileSprite(0, 0, W, H, 'track').setOrigin(0).setDepth(1);
    this.shade = this.add.rectangle(0, 0, W, H, 0x000000, 0).setOrigin(0).setDepth(2);

    this.shadow = this.add.image(LANES[1], PY + 12, 'shadow').setDepth(45);
    this.hero = isHero(this.ch);
    this.baseY = this.hero ? PY + 14 : PY;
    this.player = (this.hero ? heroSprite(this, LANES[1], this.baseY, this.ch) : this.add.sprite(LANES[1], PY, 'joker0' + this.suf).play('ride' + this.suf)).setDepth(50);
    this.ring = this.add.image(LANES[1], this.hero ? PY - 12 : PY + 1, 'ring').setDepth(53).setVisible(false).setScale(this.hero ? 1.8 : 1);
    this.ring2 = this.add.image(LANES[1], this.hero ? PY - 12 : PY + 1, 'ring').setDepth(53).setScale(this.hero ? 2.2 : 1.25).setAlpha(0.6).setVisible(false);
    this.tweens.add({ targets: [this.ring, this.ring2], alpha: { from: 1, to: 0.45 }, duration: 400, yoyo: true, repeat: -1 });
    this.bigBall = this.add.image(LANES[1], this.hero ? PY - 8 : PY + 2, 'ball').setScale(this.hero ? 3 : 2.2).setDepth(54).setVisible(false);
    this.cdG = this.add.graphics().setDepth(44);
    this.spray = this.add.particles(0, 0, 'flake', {
      speedY: { min: -100, max: -40 }, speedX: { min: -35, max: 35 }, lifespan: { min: 250, max: 450 },
      scale: { start: 1, end: 0 }, alpha: { start: 1, end: 0 }, frequency: 30, quantity: 1
    }).setDepth(46);
    this.spray.startFollow(this.player, 0, this.hero ? -3 : 11);
    this.speedLines = snowfall(this, 60, true);
    this.speedLines.stop();

    this.puff = this.add.particles(0, 0, 'flake', { speed: { min: 30, max: 90 }, lifespan: 500, scale: { start: 1.5, end: 0 }, emitting: false }).setDepth(70);
    this.blast = this.add.particles(0, 0, 'conf', { frame: ['c0', 'c1', 'c4'], speed: { min: 40, max: 140 }, lifespan: 600, scale: { start: 2, end: 0 }, emitting: false }).setDepth(70);
    this.sparkle = this.add.particles(0, 0, 'conf', { frame: ['c1', 'c4', 'c2'], speed: { min: 30, max: 90 }, lifespan: 500, scale: { start: 1.6, end: 0 }, emitting: false }).setDepth(70);
    this.confetti = this.add.particles(0, 0, 'conf', { frame: ['c0', 'c1', 'c2', 'c3', 'c4'], speed: { min: 60, max: 160 }, angle: { min: 200, max: 340 }, gravityY: 160, lifespan: 1600, rotate: { min: 0, max: 360 }, scale: 1.5, emitting: false }).setDepth(80);

    this.nextEdge = 0; this.nextProp = 40;
    for (let y = -30; y < H + 40; y += 60) this.spawnEdges(y);
    for (let y = 40; y < H; y += 95) this.spawnProp(y);

    this.buildHud();
    this.setupInput();
    this.updateShields();

    this.onResume = () => { this.paused = false; this.sw = null; if (this.started && !this.over) Snd.startMusic(this.fever); };
    this.events.on('resume', this.onResume);
    this.visH = () => { if (document.hidden) this.pauseGame(); };
    document.addEventListener('visibilitychange', this.visH);
    this.events.once('shutdown', () => {
      this.events.off('resume', this.onResume);
      document.removeEventListener('visibilitychange', this.visH);
      Snd.stopMusic();
    });

    const quick = !!data.quick;
    const r = vtxt(this, W / 2, H / 2 + 10, quick ? 'ĐI!' : 'SẴN SÀNG?', { size: 26, color: FONT_COLORS.gold, sw: 5 }).setDepth(120);
    if (!quick) Snd.sfx('tick');
    if (this.trial) {
      this.pop('CHƠI THỬ ' + this.ch.name.toUpperCase() + '!', { y: 150, size: 14, color: FONT_COLORS.gold, sw: 4, hold: 1600 });
      this.pop('Không tính quà, kỷ lục, nhiệm vụ', { y: 150, size: 10, color: FONT_COLORS.white, sw: 3, hold: 1600 });
      this.trialTag = vtxt(this, W / 2, 34, 'CHƠI THỬ', { size: 9, color: FONT_COLORS.gold }).setDepth(101);
    }
    if (id === 'reindeer') this.reindeerHint();
    this.time.delayedCall(quick ? 350 : 1000, () => {
      r.setText('ĐI NÀO!').setColor(FONT_COLORS.green);
      Snd.sfx('go');
      this.started = true;
      this.speedLines.start();
      Snd.startMusic(false);
      this.tweens.add({ targets: r, alpha: 0, y: '-=24', duration: 500, delay: 300, onComplete: () => r.destroy() });
    });
  }

  meters() { return Math.floor(this.dist / 10) + this.bonusM; }

  reindeerHint() {
    const t = vtxt(this, W / 2, PY + 56, '↑  Vuốt LÊN để nhảy!  ↑', { size: 12, color: FONT_COLORS.gold, sw: 4 }).setDepth(120);
    this.tweens.add({ targets: t, y: PY + 48, duration: 350, yoyo: true, repeat: 5, onComplete: () => t.destroy() });
  }

  // ---------------------------------------------------- HUD
  buildHud() {
    const g = this.add.graphics().setDepth(100);
    g.fillStyle(hex(PAL.k), 0.9).fillRect(0, 0, W, 25);
    g.fillStyle(hex(PAL.y)).fillRect(0, 25, W, 1);
    this.hearts = [];
    for (let i = 0; i < 5; i++) this.hearts.push(this.add.image(7 + i * 9, 9, 'heart').setDepth(101));
    this.updateHearts();
    this.add.image(56, 9, 'gift0').setDepth(101);
    this.giftTxt = txt(this, 65, 10, this.endless ? '0' : '0/' + NEED, 'white', 1, 0).dep(101);
    this.scoreTxt = txt(this, 166, 10, this.endless ? '0 M' : '0', 'gold', 1, 1).dep(101);
    if (this.endless) {
      this.bestTxt = txt(this, 8, 20, 'BEST ' + this.bestM + 'M', 'purple', 1, 0).dep(101);
      this.comboTxt = txt(this, 104, 10, '', 'gold', 1, 0.5).dep(101);
      this.powerTxt = vtxt(this, W / 2, this.trial ? 48 : 34, '', { size: 9 }).setDepth(101).setVisible(false);
      this.powerBar = this.add.rectangle(W / 2 - 30, this.trial ? 55 : 41, 60, 2, 0xffffff).setOrigin(0, 0.5).setDepth(101).setVisible(false);
      if (this.ch.every || this.ch.id === 'reindeer') {
        g.fillStyle(hex('#3a2458')).fillRect(104, 18, 62, 4);
        this.abBar = this.add.rectangle(104, 18, 62, 4, hex(PAL.l)).setOrigin(0).setDepth(101).setScale(0, 1);
        this.abLbl = vtxt(this, 100, 20, this.ch.id === 'reindeer' ? 'NHẢY' : 'CHIÊU', { size: 7, ox: 1, stroke: null, color: FONT_COLORS.green }).setDepth(101);
      }
    } else {
      this.pbX = 8; this.pbW = W - 22;
      g.fillStyle(hex('#3a2458')).fillRect(this.pbX, 19, this.pbW, 3);
      this.pbFill = this.add.rectangle(this.pbX, 19, this.pbW, 3, hex(PAL.y)).setOrigin(0).setDepth(101).setScale(0, 1);
      this.add.image(this.pbX + this.pbW + 5, 19, 'gift0').setDepth(101).setScale(0.75);
      this.pbMark = this.add.image(this.pbX, 20, 'marker').setDepth(102);
    }
    iconButton(this, W - 13, 10, 'i_pause', () => this.pauseGame());
    this.mute = muteButton(this, W - 33, 10);
  }

  updateHearts() {
    const shown = Math.min(5, Math.max(MAX_LIVES, this.lives));
    this.hearts.forEach((h, i) => { h.setVisible(i < shown); h.setTexture(i < this.lives ? 'heart' : 'heart_e'); });
  }

  updateShields() {
    this.ring.setVisible(this.shields > 0 && !this.over);
    this.ring2.setVisible(this.shields > 1 && !this.over);
  }

  updateHud() {
    if (this.endless) {
      const m = this.meters();
      if (m !== this.shownM) { this.shownM = m; this.scoreTxt.set(m + ' M'); if (this.newRecord) this.scoreTxt.setFont('f_green'); }
      if (this.earned !== this.shownGifts) { this.shownGifts = this.earned; this.giftTxt.set(this.earned); }
      if (this.mult !== this.shownMult) {
        this.shownMult = this.mult;
        this.comboTxt.set(this.mult > 1 ? 'X' + this.mult : '');
        this.comboTxt.setFont(this.mult >= 5 ? 'f_red' : this.mult >= 3 ? 'f_green' : 'f_gold');
      }
      if (this.abBar) {
        let f;
        if (this.ch.id === 'reindeer') f = this.jumpCd > 0 ? 1 - this.jumpCd / 4 : 1;
        else if (this.ab) f = this.ab.t / this.ab.dur;
        else f = this.abCount / this.ch.every;
        this.abBar.setScale(clamp(f, 0, 1), 1);
        this.abBar.setFillStyle(this.ab ? hex(PAL.y) : (f >= 1 ? hex(PAL.l) : hex('#4f9a5f')));
      }
      return;
    }
    const s = Math.floor(this.score);
    if (s !== this.shownScore) { this.shownScore = s; this.scoreTxt.set(s); }
    if (this.gifts !== this.shownGifts) {
      this.shownGifts = this.gifts;
      this.giftTxt.set(this.gifts + '/' + NEED);
      if (this.gifts >= FEVER_AT) this.giftTxt.setFont('f_green');
      const f = clamp(this.gifts / NEED, 0, 1);
      this.tweens.add({ targets: this.pbFill, scaleX: f, duration: 250, ease: 'Quad.easeOut' });
      this.tweens.add({ targets: this.pbMark, x: Math.round(this.pbX + f * this.pbW), duration: 250, ease: 'Quad.easeOut' });
    }
  }

  pop(str, o = {}) {
    const y = (o.y || 150) + this.popY;
    this.popY += 26; this.time.delayedCall(700, () => { this.popY = Math.max(0, this.popY - 26); });
    return popText(this, W / 2, y, str, o);
  }

  // ---------------------------------------------------- input: one swipe = one lane; reindeer: swipe up = jump
  setupInput() {
    const wp = p => this.cameras.main.getWorldPoint(p.x, p.y);   // screen -> 216×384 world
    this.input.on('pointerdown', (p, over) => {
      if (over.length) return;
      const q = wp(p);
      this.sw = { x: q.x, y: q.y, used: false };
    });
    this.input.on('pointermove', p => {
      const s = this.sw;
      if (!s || s.used || !p.isDown) return;
      const q = wp(p), dx = q.x - s.x, dy = q.y - s.y;
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 0.7) { s.used = true; this.moveLane(dx > 0 ? 1 : -1); }
      else if (this.ch.id === 'reindeer' && dy < -18 && -dy > Math.abs(dx) * 1.6) { s.used = true; this.jump(); }
    });
    this.input.on('pointerup', p => {
      const s = this.sw; this.sw = null;
      if (!s || s.used) return;
      const q = wp(p), dx = q.x - s.x, dy = q.y - s.y;
      if (this.ch.id === 'reindeer' && dy < -12 && -dy > Math.abs(dx) * 1.6) this.jump();
      else if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 0.7) this.moveLane(dx > 0 ? 1 : -1);
      else if (Math.abs(dx) < 12 && Math.abs(dy) < 16) this.moveLane(q.x < W / 2 ? -1 : 1);
    });
    const kb = this.input.keyboard;
    kb.on('keydown-LEFT', () => this.moveLane(-1));
    kb.on('keydown-A', () => this.moveLane(-1));
    kb.on('keydown-RIGHT', () => this.moveLane(1));
    kb.on('keydown-D', () => this.moveLane(1));
    kb.on('keydown-UP', () => this.jump());
    kb.on('keydown-W', () => this.jump());
    kb.on('keydown-P', () => this.pauseGame());
    kb.on('keydown-ESC', () => this.pauseGame());
    kb.on('keydown-M', () => this.mute.toggle());
  }

  moveLane(d) {
    if (this.over || this.paused) return;
    const nl = clamp(this.lane + d, 0, 2);
    if (nl === this.lane) {
      Snd.sfx('bump');
      if (!this.laneTween || !this.laneTween.isPlaying()) {
        this.laneTween = this.tweens.add({ targets: this.player, x: LANES[this.lane] + d * 4, duration: 50, yoyo: true });
      }
      return;
    }
    this.prevLane = this.lane; this.laneT = this.elapsed;
    this.lane = nl;
    Snd.sfx('move');
    if (this.laneTween) this.laneTween.stop();
    if (this.tiltTween) this.tiltTween.stop();
    this.laneTween = this.tweens.add({ targets: this.player, x: LANES[nl], duration: 110, ease: 'Quad.easeOut' });
    if (this.hero) {
      this.player.play(d < 0 ? 'h_left' : 'h_right');
      this.player.chain('h_ride');
    } else {
      this.player.setAngle(d * 14);
      this.tiltTween = this.tweens.add({ targets: this.player, angle: 0, duration: 260, ease: 'Quad.easeOut' });
    }
  }

  jump() {
    if (this.ch.id !== 'reindeer' || this.over || this.paused || !this.started) return;
    if (this.jumpCd > 0 || this.jumpT > 0) { Snd.sfx('bump'); return; }
    this.jumpT = 0.7; this.jumpCd = 4;
    Snd.sfx('jump');
    // obstacles about to hit right now -> a perfect jump
    this.active.forEach(o => {
      if (['deco', 'edge', 'prop', 'gift', 'mystery'].indexOf(o.kind) < 0 && !o.hit &&
        Math.abs(o.x - this.player.x) < 20 && o.y - PY > -2 && o.y - PY < 42) o.perfect = true;
    });
    this.tweens.add({ targets: this.player, y: this.baseY - 16, scale: 1.25, duration: 350, yoyo: true, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: this.shadow, scale: 0.6, duration: 350, yoyo: true });
  }

  pauseGame() {
    if (this.over || this.paused) return;
    this.paused = true;
    Snd.stopMusic(); Snd.sfx('pause');
    this.scene.launch('Pause', { endless: this.endless });
    this.scene.pause();
  }

  // ---------------------------------------------------- objects
  getObj(kind, x, y) {
    const pool = this.pool[kind] || (this.pool[kind] = []);
    let o = pool.pop();
    if (!o) { o = this.add.sprite(0, 0, KINDS[kind].tex); o.kind = kind; }
    const K = KINDS[kind];
    o.base = K.scale || 1;
    if (K.vars) o.setTexture(pick(K.vars));
    o.setPosition(x, y).setActive(true).setVisible(true).setAlpha(1).setAngle(0).setScale(o.base).setFlipX(false)
      .setDepth(kind === 'deco' || kind === 'edge' ? 3 : kind === 'prop' ? 4 : 40);
    if (this.curTint && this.curTint !== 0xffffff && (kind === 'edge' || kind === 'prop' || kind === 'deco')) o.setTint(this.curTint); else o.clearTint();
    o.hit = false; o.passed = false; o.moved = false; o.flying = false; o.perfect = false;
    if (KINDS[kind].anim) o.play(KINDS[kind].anim);
    this.active.push(o);
    return o;
  }

  recycleAt(i) {
    const o = this.active[i];
    this.active[i] = this.active[this.active.length - 1];
    this.active.pop();
    this.tweens.killTweensOf(o);
    o.anims.stop();
    o.setActive(false).setVisible(false);
    this.pool[o.kind].push(o);
  }

  spawnDeco(y) {
    const left = Math.random() < 0.5;
    this.getObj('deco', Math.round(left ? rnd(8, 30) : rnd(186, 208)), y);
  }

  // continuous snowy cliffs on both sides of the run
  spawnEdges(y) {
    const l = this.getObj('edge', 13, y); l.setTexture(pick(['env_edge0', 'env_edge1', 'env_edge2', 'env_edge3']));
    const r = this.getObj('edge', W - 13, y); r.setTexture(pick(['env_edge0', 'env_edge1', 'env_edge2', 'env_edge3'])).setFlipX(true);
  }

  // lamps, banners, candy canes, holly... standing on the banks
  spawnProp(y) {
    const left = Math.random() < 0.5;
    const o = this.getObj('prop', left ? 24 : W - 24, y);
    o.setTexture('env_' + pick(ROADSIDE)).setOrigin(0.5, 1).setFlipX(!left);
  }

  spawnGift(lane, y) {
    const mystP = this.ch.id === 'santa' ? 0.14 : 0.07;
    if (this.endless && this.elapsed > 6 && Math.random() < mystP) {
      const m = this.getObj('mystery', LANES[lane], y);
      m.play('giftY');
      this.tweens.add({ targets: m, scale: m.base * 1.3, duration: 260, yoyo: true, repeat: -1 });
      return;
    }
    const g = this.getObj('gift', LANES[lane], y);
    g.play(pick(['gift', 'giftP', 'giftG']));
    if (this.fever) { g.setScale(g.base * 1.25); this.tweens.add({ targets: g, scale: g.base, duration: 300, yoyo: true, repeat: -1 }); }
  }

  spawnRow() {
    const d = this.diff;
    const y = H + 20 - (this.dist - this.nextRow);
    const gap = this.endless ? Phaser.Math.Linear(158, 104, d) + rnd(0, 24) : Phaser.Math.Linear(160, 112, d) + rnd(0, 26);
    let n;
    const roll = Math.random();
    if (roll < 0.1) n = 0;
    else if (roll < 0.1 + 0.18 + 0.42 * d) n = 2;
    else n = 1;

    const free = [], blocked = [];
    if (n === 2) {
      const cand = [0, 1, 2].filter(l => this.prevFree.some(pf => Math.abs(pf - l) <= 1));
      const f = pick(cand);
      free.push(f);
      [0, 1, 2].forEach(l => { if (l !== f) blocked.push(l); });
    } else if (n === 1) {
      const b = (Math.random() * 3) | 0;
      blocked.push(b);
      [0, 1, 2].forEach(l => { if (l !== b) free.push(l); });
    } else free.push(0, 1, 2);

    const types = ['tree', 'tree', 'tree', 'snowman', 'snowman', 'rock', 'rock', 'log'];
    if (this.endless) {
      if (this.stage >= 1) types.push('bomb', 'bomb');
      if (this.stage >= 2) types.push('ball', 'ball', 'ball');
    } else {
      if (d > 0.15) types.push('bomb');
      if (d > 0.5) types.push('bomb', 'bomb');
    }
    blocked.forEach(l => {
      let k = pick(types);
      if (k === 'ball' && n !== 1) k = 'snowman';
      const o = this.getObj(k, LANES[l], y);
      if (k === 'ball') o.target = pick([l - 1, l + 1].filter(x => x >= 0 && x < 3));
    });

    const giftP = this.endless ? 0.58 : (this.fever ? 0.8 : 0.62);
    let rowGift = -1;
    if (Math.random() < giftP) {
      const risky = free.filter(l => blocked.some(bb => Math.abs(bb - l) === 1) && l !== this.lastGiftLane);
      const others = free.filter(l => l !== this.lastGiftLane);
      const pl = risky.length && Math.random() < 0.6 ? risky : (others.length ? others : free);
      rowGift = pick(pl);
      this.spawnGift(rowGift, y);
      this.lastGiftLane = rowGift;
    }
    if (rowGift < 0 && Math.random() < (this.fever ? 0.4 : 0.25)) {
      const l = pick([0, 1, 2].filter(x => x !== this.lastGiftLane));
      this.spawnGift(l, y + gap / 2);
      this.lastGiftLane = l;
    }

    this.prevFree = free;
    this.nextRow += gap;
  }

  banner(y, label, fill, font) {
    const c = this.add.container(W / 2, y).setDepth(42);
    const g = this.add.graphics();
    for (let i = 0; i < 34; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle((i + j) % 2 ? 0xffffff : hex(fill === PAL.p ? PAL.k : PAL.r)).fillRect(-68 + i * 4, j * 4, 4, 4);
    }
    g.fillStyle(hex(PAL.o)).fillRect(-70, -30, 3, 38).fillRect(67, -30, 3, 38);
    g.fillStyle(hex(PAL.y)).fillRect(-70, -32, 3, 3).fillRect(67, -32, 3, 3);
    g.fillStyle(hex(PAL.k)).fillRect(-46, -31, 92, 16);
    g.fillStyle(hex(fill)).fillRect(-45, -30, 90, 14);
    g.fillStyle(hex(PAL.y)).fillRect(-45, -30, 90, 1).fillRect(-45, -17, 90, 1);
    c.add(g);
    if (font) {
      c.add(this.add.bitmapText(1, -22, 'f_dark', label).setOrigin(0.5));
      c.add(this.add.bitmapText(0, -23, font, label).setOrigin(0.5));
    } else c.add(vtxt(this, 0, -23, label, { size: 10, color: FONT_COLORS.gold, sw: 2 }));
    return c;
  }

  // ---------------------------------------------------- gifts
  collectObj(o) {
    const i = this.active.indexOf(o);
    if (i >= 0 && !this.over) this.collect(o, i);
  }

  collect(o, i) {
    if (this.endless) { this.collectEndless(o, i); return; }
    this.sparkle.explode(this.fever ? 22 : 12, o.x, o.y);
    this.recycleAt(i);
    this.gifts++;
    this.score += this.fever ? 200 : 100;
    const left = NEED - this.gifts;
    this.tweens.add({ targets: this.giftTxt.both(), y: '-=2', duration: 80, yoyo: true });
    if (left > 0 && this.gifts === FEVER_AT) { this.startFever(); return; }
    if (this.gifts === 10 || this.gifts === 20) {
      Snd.sfx('fever');
      popText(this, W / 2, 150, 'TĂNG TỐC!', { size: 22, color: FONT_COLORS.gold, sw: 5, hold: 700 });
      softFlash(this, [246, 201, 69], 0.18);
    }
    if (left <= 0) { this.reachGoal(); return; }
    if (this.fever) {
      Snd.sfx('count');
      popText(this, W / 2, 150, 'CÒN ' + left + '!', { size: 30, color: FONT_COLORS.gold, sw: 5, hold: 450 });
      softFlash(this, [246, 201, 69], 0.12, 260);
    } else {
      Snd.sfx('gift');
      const p = txt(this, this.player.x, PY - 18, '+1', 'gold').dep(110);
      this.tweens.add({ targets: p.both(), y: '-=14', alpha: 0, duration: 600, onComplete: () => p.kill() });
    }
  }

  setOnFire(on) {
    if (on && !this.glow) {
      this.glow = this.add.graphics().setDepth(95);
      this.glow.fillStyle(hex(PAL.y), 1)
        .fillRect(0, 26, 3, H - 26).fillRect(W - 3, 26, 3, H - 26).fillRect(0, H - 3, W, 3).fillRect(0, 26, W, 2);
      this.tweens.add({ targets: this.glow, alpha: 0.5, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.feverTrail = this.add.particles(0, 0, 'conf', {
        frame: ['c0', 'c1', 'c2', 'c3'], speedY: { min: -120, max: -50 }, speedX: { min: -45, max: 45 },
        lifespan: 520, frequency: 22, scale: { start: 1.6, end: 0 }
      }).setDepth(47);
      this.feverTrail.startFollow(this.player, 0, this.hero ? -3 : 11);
    }
    if (this.glow) { this.glow.setVisible(on); if (on) this.feverTrail.start(); else this.feverTrail.stop(); }
  }

  startFever() {
    this.fever = true;
    Snd.sfx('fever');
    Snd.startMusic(true);
    softFlash(this, [246, 201, 69], 0.25, 600);
    popText(this, W / 2, 140, 'CHỈ CÒN 5 HỘP!', { size: 22, color: FONT_COLORS.gold, sw: 5, hold: 1300 });
    this.time.delayedCall(250, () => popText(this, W / 2, 168, 'CỐ LÊN!!!', { size: 16, color: FONT_COLORS.green, sw: 4, hold: 1100 }));
    this.setOnFire(true);
    this.pbFill.setFillStyle(hex(PAL.l));
    this.tweens.add({ targets: this.player, scale: 1.25, duration: 160, yoyo: true, repeat: 1 });
  }

  reachGoal() {
    this.goal = true;
    Snd.sfx('fever');
    softFlash(this, [255, 255, 255], 0.25, 600);
    popText(this, W / 2, 140, 'ĐỦ ' + NEED + ' QUÀ!', { size: 26, color: FONT_COLORS.green, sw: 5, hold: 1200 });
    this.time.delayedCall(300, () => popText(this, W / 2, 168, 'VỀ ĐÍCH THÔI!', { size: 16, color: FONT_COLORS.gold, sw: 4, hold: 1200 }));
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      if (['deco', 'edge', 'prop'].indexOf(o.kind) < 0) { this.puff.explode(8, o.x, o.y); this.sparkle.explode(6, o.x, o.y); this.recycleAt(i); }
    }
    this.finish = this.banner(H + 30, 'FINISH', PAL.p, 'f_gold');
  }

  // ---------------------------------------------------- endless economy & abilities
  giftMul() {
    return (this.power && this.power.type === 'double' ? 2 : 1) * (this.ab && this.ab.type === 'ghost' ? 2 : 1);
  }

  earn(n, x, y) {
    if (n <= 0) return;
    this.earned += n;
    if (!this.trial) Prog.addWallet(n);          // trial runs don't pay out
    if (x !== undefined) {
      const p = txt(this, x, y, '+' + n, this.mult > 1 ? 'green' : 'gold').dep(110);
      this.tweens.add({ targets: p.both(), y: '-=14', alpha: 0, duration: 600, onComplete: () => p.kill() });
    }
  }

  collectEndless(o, i) {
    const myst = o.kind === 'mystery';
    this.sparkle.explode(myst ? 30 : 12, o.x, o.y);
    this.recycleAt(i);
    if (myst) {
      this.myst++;
      if (this.ch.id === 'santa') this.earn(10, this.player.x, PY - 30);
      this.givePower();
      return;
    }
    this.gifts++; this.combo++;
    const nm = Math.min(this.maxCombo, 1 + Math.floor(this.combo / 5));
    if (nm > this.mult) {
      this.mult = nm; this.maxMult = Math.max(this.maxMult, nm);
      Snd.sfx('fever');
      this.pop('COMBO x' + nm + '!', { size: 22, color: nm >= 5 ? FONT_COLORS.red : FONT_COLORS.gold, sw: 5, hold: 700 });
      this.tweens.add({ targets: this.comboTxt.both(), scale: 2, duration: 120, yoyo: true });
      if (nm >= 5) this.setOnFire(true);
    } else Snd.sfx('gift');
    this.earn(this.mult * this.giftMul(), this.player.x, PY - 18);
    if (this.ch.every) {
      this.abCount++;
      if (this.abCount >= this.ch.every) { this.abCount = 0; this.useSkill(); }
    }
  }

  addShield(src) {
    if (this.shields >= 2) return false;
    this.shields++;
    this.updateShields();
    this.pop('+1 KHIÊN' + (src ? ' ' + src : '') + '!', { size: 14, color: FONT_COLORS.ice, sw: 4, hold: 700 });
    return true;
  }

  useSkill() {
    const s = this.ch.skill;
    Snd.sfx('skill');
    softFlash(this, [123, 224, 143], 0.18);
    if (s === 'shield') { if (!this.addShield()) this.pop('KHIÊN ĐÃ ĐẦY', { size: 11, color: FONT_COLORS.ice, hold: 500 }); return; }
    const info = { vacuum: ['HÚT BỤI!', 5], snowball: ['LĂN CẦU TUYẾT!', 3], ghost: ['BÓNG MA!', 5] }[s];
    this.ab = { type: s, t: info[1], dur: info[1] };
    this.pop(info[0], { size: 20, color: FONT_COLORS.green, sw: 5, hold: 800 });
    if (s === 'snowball') { this.player.setAlpha(0); this.bigBall.setVisible(true); }
    if (s === 'ghost') { this.player.setAlpha(0.5); this.player.setTint(0xc38bff); this.setOnFire(true); }
  }

  endSkill() {
    if (!this.ab) return;
    const s = this.ab.type;
    this.ab = null;
    if (s === 'snowball') { this.bigBall.setVisible(false); this.player.setAlpha(1); this.puff.explode(20, this.player.x, PY); this.invuln = 0.6; }
    if (s === 'ghost') { this.player.clearTint(); this.player.setAlpha(1); this.invuln = 1; if (this.mult < 5) this.setOnFire(false); }
  }

  givePower() {
    const opts = ['magnet', 'slow', 'double'];
    if (this.shields < 2) opts.push('shield');
    if (this.lives < 5) opts.push('life');
    const type = pick(opts), P = POWERS[type];
    Snd.sfx('power');
    softFlash(this, [246, 201, 69], 0.18);
    if (type === 'shield') { this.addShield(); return; }
    this.pop(P.name, { size: 18, color: P.color, sw: 4, hold: 900 });
    if (type === 'life') { this.lives++; this.updateHearts(); this.tweens.add({ targets: this.hearts[this.lives - 1], scale: 2, duration: 150, yoyo: true }); return; }
    this.endPower();
    this.power = { type, t: P.dur, dur: P.dur };
    this.powerTxt.setText(P.name.replace('!', '')).setColor(P.color).setVisible(true);
    this.powerBar.setFillStyle(hex(P.color)).setVisible(true).setScale(1, 1);
  }

  endPower() {
    if (!this.power) return;
    this.power = null;
    this.powerTxt.setVisible(false); this.powerBar.setVisible(false);
  }

  nearMiss() {
    this.near++;
    Snd.sfx('near');
    const daica = this.ch.id === 'daica';
    this.pop('SUÝT HẸO!', { y: 190, size: 15, color: FONT_COLORS.ice, sw: 4, hold: 420 });
    this.earn((daica ? 5 : 1) * this.mult, this.player.x, PY - 30);
    if (daica && this.near % 3 === 0) this.addShield('ĐẠI CA');
  }

  smash(o) {
    o.hit = true; o.setVisible(false);
    this.puff.explode(16, o.x, o.y); this.blast.explode(10, o.x, o.y);
    Snd.sfx('smash');
    this.earn(1, o.x, o.y - 10);
  }

  setStage(st) {
    const B = BIOMES[st % BIOMES.length];
    const from = Phaser.Display.Color.ValueToColor(this.curTint || 0xffffff), to = Phaser.Display.Color.ValueToColor(B.tint);
    this.curTint = B.tint;
    this.tweens.addCounter({
      from: 0, to: 100, duration: 1500, onUpdate: tw => {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(from, to, 100, tw.getValue());
        const v = Phaser.Display.Color.GetColor(c.r, c.g, c.b);
        this.bg.setTint(v); this.track.setTint(v);
      }
    });
    this.shade.setFillStyle(B.ov, this.shade.fillAlpha);
    this.tweens.add({ targets: this.shade, fillAlpha: B.a, duration: 1500 });
    this.speedLines.frequency = B.storm ? 30 : 90;
    Snd.sfx('fever');
    this.pop('CHẶNG ' + (st + 1) + ': ' + B.name, { y: 130, size: 18, color: FONT_COLORS.gold, sw: 4, hold: 1300 });
    const extra = st === 1 ? 'Bom Joker xuất hiện!' : st === 2 ? 'Cẩn thận tuyết lăn đổi làn!' : 'Tốc độ tăng!';
    this.time.delayedCall(350, () => this.pop(extra, { y: 130, size: 11, color: FONT_COLORS.white, sw: 3, hold: 1100 }));
  }

  runStats() {
    const m = this.meters();
    return { gifts: this.gifts, m, near: this.near, mult: this.maxMult, myst: this.myst, clean: Math.max(this.cleanBest, m - this.cleanStart) };
  }

  checkMissions() {
    if (this.trial || !this.runMissions) return;   // trial runs don't count
    const stats = this.runStats();
    this.runMissions.forEach(rm => {
      if (rm.done) return;
      const ms = mission(rm.idx);
      if (stats[ms.stat] < ms.n) return;
      rm.done = true;
      const st = Prog.state(), j = st.active.indexOf(rm.idx);
      if (j >= 0) { st.active[j] = st.next++; Prog.save(st); }   // the new mission shows up next run
      this.earned += ms.reward; Prog.addWallet(ms.reward);
      this.toast(ms.text, '+' + ms.reward);
    });
  }

  // small banner at the top of the screen (behind the rider, out of the way of what's coming),
  // one at a time
  toast(text, reward) {
    this.toastQ.push([text, reward]);
    if (!this.toastOn) this.nextToast();
  }
  nextToast() {
    const item = this.toastQ.shift();
    if (!item) { this.toastOn = false; return; }
    this.toastOn = true;
    Snd.sfx('mission');
    const c = this.add.container(W / 2, 22).setDepth(120).setAlpha(0);
    const bg = this.add.graphics();
    bg.fillStyle(hex(PAL.k), 0.92).fillRect(-100, 0, 200, 22);
    bg.fillStyle(hex(PAL.l)).fillRect(-100, 0, 3, 22).fillRect(-100, 21, 200, 1);
    const t1 = vtxt(this, -92, 6, 'NHIỆM VỤ XONG!', { px: 8, ox: 0, color: FONT_COLORS.green, stroke: null });
    const t2 = vtxt(this, -92, 15, item[0], { px: 8, ox: 0, color: '#d8ccf0', stroke: null });
    const gi = this.add.image(64, 11, 'gift0');
    const t3 = vtxt(this, 96, 11, item[1], { size: 10, ox: 1, color: FONT_COLORS.gold, stroke: null });
    c.add([bg, t1, t2, gi, t3]);
    this.tweens.add({ targets: c, alpha: 1, y: 30, duration: 220, ease: 'Sine.easeOut' });
    this.tweens.add({
      targets: c, alpha: 0, y: 24, delay: 1700, duration: 260, ease: 'Sine.easeIn',
      onComplete: () => { c.destroy(); this.nextToast(); }
    });
  }

  // ---------------------------------------------------- collisions
  hit(o) {
    if (this.jumpT > 0 || (this.ab && this.ab.type === 'ghost')) return;          // in the air / ghost: pass through
    if (this.ab && this.ab.type === 'snowball') { this.smash(o); return; }
    if (this.endless && this.shields > 0) {
      o.hit = true; o.setVisible(false);
      this.puff.explode(16, o.x, o.y); this.sparkle.explode(12, o.x, o.y);
      Snd.sfx('shieldbreak');
      this.shields--; this.updateShields();
      this.pop('KHIÊN ĐỠ ĐÒN!', { size: 14, color: FONT_COLORS.ice, sw: 4, hold: 600 });
      this.invuln = 0.8;
      return;
    }
    if (this.hatFree) {
      this.hatFree = false; o.hit = true;
      this.puff.explode(14, o.x, o.y);
      Snd.sfx('shieldbreak');
      this.pop('RƠI MŨ! May quá...', { size: 13, color: FONT_COLORS.ice, sw: 4, hold: 700 });
      this.invuln = 1;
      return;
    }
    o.hit = true;
    this.lives--;
    this.invuln = 1.5;
    this.speedMul = 0.55;
    softFlash(this, [255, 60, 80], 0.2, 420);   // soft red tint instead of shake + flash
    if (o.kind === 'bomb') {
      Snd.sfx('boom');
      this.blast.explode(28, o.x, o.y);
      this.puff.explode(14, o.x, o.y);
      o.setVisible(false);
    } else {
      Snd.sfx('hit');
      this.puff.explode(12, o.x, o.y);
      const dir = o.x < this.player.x ? -1 : 1;
      this.tweens.add({ targets: o, angle: dir * 18, duration: 90, yoyo: true });
    }
    this.updateHearts();
    const h = this.hearts[this.lives];
    if (h) this.tweens.add({ targets: h, scale: 2, duration: 120, yoyo: true });
    if (this.endless) {
      const m = this.meters();
      this.cleanBest = Math.max(this.cleanBest, m - this.cleanStart); this.cleanStart = m;
      const keep = this.ch.id === 'gold' ? Math.max(1, this.mult - 2) : 1;
      if (this.mult > keep && this.combo >= 5) this.pop(keep > 1 ? 'COMBO TỤT x' + keep : 'MẤT COMBO!', { size: 16, color: FONT_COLORS.red, sw: 4, hold: 700 });
      this.mult = keep; this.combo = (keep - 1) * 5;
      if (this.mult < 5 && !(this.ab && this.ab.type === 'ghost')) this.setOnFire(false);
    }
    if (this.lives === 1) this.pop('CẨN THẬN! CÒN 1 MẠNG', { size: 13, color: FONT_COLORS.red, sw: 4, hold: 900 });
    if (this.hero && this.lives > 0) { this.player.play('h_wobble'); this.player.chain('h_ride'); }
    if (this.lives <= 0) this.gameOver();
  }

  gameOver() {
    if (this.over) return;
    this.over = true;
    this.speedLines.stop();
    if (this.feverTrail) this.feverTrail.stop();
    if (this.endless) { this.endPower(); this.endSkill(); }
    this.updateShields();
    Snd.stopMusic();
    Snd.sfx('lose');
    this.spray.stop();
    if (this.hero) {
      this.player.play('h_crash');
      this.puff.explode(18, this.player.x, this.baseY - 6);
      this.tweens.add({ targets: this.player, y: this.baseY + 14, duration: 700, ease: 'Quad.easeOut' });
    } else {
      this.player.anims.stop();
      this.tweens.add({ targets: this.player, angle: 270, y: PY + 16, duration: 900, ease: 'Sine.easeOut' });
    }
    if (this.endless) {
      this.checkMissions();
      const stats = this.runStats();
      const record = this.trial ? false : Prog.saveBest(stats.m);
      this.time.delayedCall(1100, () => this.scene.start('EndOver', Object.assign(stats, {
        earned: this.earned, record, prevBest: this.bestM, trial: this.trial, char: this.ch.id, missions: this.runMissions
      })));
      return;
    }
    this.saveBest();
    this.time.delayedCall(1300, () => this.scene.start('Over', { score: Math.floor(this.score), gifts: this.gifts }));
  }

  finishRace() {
    if (this.over) return;
    this.over = true;
    this.speedLines.stop();
    Snd.stopMusic();
    Snd.sfx('win');
    this.score += this.lives * 300;
    this.saveBest();
    Prog.unlockEndless();
    for (let i = 0; i < 4; i++) this.time.delayedCall(i * 180, () => this.confetti.explode(30, rnd(30, W - 30), PY + 30));
    const t = txt(this, W / 2, H / 2, 'FINISH!', 'gold', 4).dep(120);
    t.setScale(0.5); if (t.sh) t.sh.setScale(0.5);
    this.tweens.add({ targets: t.both(), scale: 4, duration: 400, ease: 'Back.easeOut' });
    this.tweens.add({ targets: this.player, y: this.baseY - 10, duration: 250, yoyo: true, repeat: 2 });
    this.time.delayedCall(1800, () => this.scene.start('Win', { score: Math.floor(this.score), gifts: this.gifts, lives: this.lives }));
  }

  saveBest() {
    const best = parseInt(store.get('cj_best', '0'), 10) || 0;
    if (this.score > best) store.set('cj_best', String(Math.floor(this.score)));
  }

  // ---------------------------------------------------- loop
  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;

    if (this.started && !this.over) {
      this.elapsed += dt;
      const slow = this.power && this.power.type === 'slow';
      this.speedMul += ((slow ? 0.6 : 1) - this.speedMul) * Math.min(1, dt * 1.2);
      if (this.endless) {
        this.diff = clamp(this.elapsed / 90, 0, 1);
        const ghost = this.ab && this.ab.type === 'ghost' ? 1.6 : 1;
        this.speed = (120 + 160 * (1 - Math.exp(-this.elapsed / 60))) * this.speedMul * this.charSpeed * ghost;
      } else {
        const d = clamp(this.elapsed / 32, 0, 1);
        this.diff = d;
        const boost = (this.gifts >= 10 ? 12 : 0) + (this.gifts >= 20 ? 12 : 0);
        this.speed = (112 + 92 * d * d * (3 - 2 * d) + boost + (this.fever ? 15 : 0)) * this.speedMul;
      }
    } else if (this.over) {
      this.speed = Math.max(0, this.speed - (this.speed * 1.6 + 25) * dt);
    }

    const mv = this.speed * dt;
    this.dist += mv;
    this.bg.tilePositionY += mv;
    this.track.tilePositionY += mv;
    const px = this.player.x, pyc = PY + 3;
    this.shadow.x = px; this.ring.x = px; this.ring2.x = px;
    this.bigBall.x = px;
    if (this.bigBall.visible) this.bigBall.rotation += dt * 9;

    const attract = this.endless && !this.over && ((this.power && this.power.type === 'magnet') || (this.ab && (this.ab.type === 'vacuum' || this.ab.type === 'ghost')));
    const nearWin = this.ch.id === 'daica' ? 0.6 : 0.3;
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      if (o.flying) continue;
      o.y -= mv;
      if (o.y < -60) { this.recycleAt(i); continue; }
      if (o.kind === 'deco' || o.kind === 'edge' || o.kind === 'prop') continue;
      o.setDepth(o.y > PY + 2 ? 52 : 40);
      if (o.kind === 'ball') {
        o.rotation += dt * 5;
        if (!o.moved && o.y < PY + 230) { o.moved = true; this.tweens.add({ targets: o, x: LANES[o.target], duration: 900, ease: 'Sine.easeInOut' }); }
      }
      const isGift = o.kind === 'gift' || o.kind === 'mystery';
      // smooth magnet: gifts stay in their lane, then whoosh in one arc when close
      if (attract && isGift && o.y - PY < 78 && o.y > PY - 6 && Math.abs(o.x - px) < 96) {
        o.flying = true;
        this.tweens.killTweensOf(o);
        const sx = o.x, sy = o.y, st = { t: 0 };
        this.tweens.add({
          targets: st, t: 1, duration: 190, ease: 'Quad.easeIn',
          onUpdate: () => {
            const k = st.t, tx = this.player.x, ty = PY;
            o.x = sx + (tx - sx) * k;
            o.y = sy + (ty - sy) * k - Math.sin(k * Math.PI) * 14;
            o.setScale(o.base * (1 - 0.4 * k));
          },
          onComplete: () => this.collectObj(o)
        });
        continue;
      }
      if (this.over || o.hit) continue;
      const k = KINDS[o.kind];
      if (Math.abs(o.x - px) < k.w + 5 && Math.abs(o.y + k.oy - pyc) < k.hh + 8) {
        if (isGift) { if (!this.goal) this.collect(o, i); continue; }
        else if (this.invuln <= 0) this.hit(o);
      }
      if (this.endless && !isGift && !o.passed && o.y + k.oy < pyc - 4) {
        o.passed = true;
        if (!o.hit && this.jumpT > 0 && Math.abs(o.x - px) < 22) {
          const bonus = o.perfect ? 30 : 15;
          this.bonusM += bonus;
          Snd.sfx(o.perfect ? 'near' : 'count');
          this.pop((o.perfect ? 'NHẢY ĐẸP! +' : '+') + bonus + ' m', { y: 175, size: o.perfect ? 15 : 12, color: o.perfect ? FONT_COLORS.gold : FONT_COLORS.green, sw: 4, hold: 450 });
        } else {
          const ol = Math.round((o.x - LANES[0]) / 44);
          if (!o.hit && ol === this.prevLane && ol !== this.lane && this.elapsed - this.laneT < nearWin && this.invuln <= 0) this.nearMiss();
        }
      }
    }

    if (this.finish) {
      this.finish.y -= mv;
      if (!this.over && this.finish.y <= PY + 8) this.finishRace();
    }

    if (this.started && !this.over) {
      this.score += mv * 0.1;
      if (!this.goal) while (this.dist >= this.nextRow) this.spawnRow();

      if (this.endless) {
        const m = this.meters();
        const st = Math.floor(m / 500);
        if (st > this.stage) { this.stage = st; this.setStage(st); }
        if (this.bestM >= 100) {
          if (!this.recordWarned && this.bestM >= 150 && m >= this.bestM - 100 && m < this.bestM) {
            this.recordWarned = true;
            this.pop('Còn 100 m nữa là phá kỷ lục!', { y: 120, size: 13, color: FONT_COLORS.gold, sw: 4, hold: 1300 });
          }
          if (!this.recordFlag && !this.newRecord && m >= this.bestM - Math.floor((H + 20 - PY) / 10)) {
            this.recordFlag = this.banner(H + 20, 'KỶ LỤC ' + this.bestM + ' m', PAL.r);
          }
          if (!this.newRecord && m > this.bestM) {
            this.newRecord = true;
            Snd.sfx('win');
            for (let i = 0; i < 3; i++) this.time.delayedCall(i * 150, () => this.confetti.explode(30, rnd(30, W - 30), PY + 30));
            this.pop('KỶ LỤC MỚI!', { y: 140, size: 26, color: FONT_COLORS.gold, sw: 5, hold: 1200 });
          }
        }
        if (this.power) {
          this.power.t -= dt;
          this.powerBar.setScale(Math.max(0, this.power.t / this.power.dur), 1);
          if (this.power.t <= 0) this.endPower();
        }
        if (this.ab) { this.ab.t -= dt; if (this.ab.t <= 0) this.endSkill(); }
        if (this.jumpT > 0) this.jumpT -= dt;
        if (this.jumpCd > 0) {
          this.jumpCd -= dt;
          if (this.jumpCd <= 0) { Snd.sfx('click'); this.tweens.add({ targets: this.abLbl, scale: 1.6, duration: 120, yoyo: true }); }
        }
        this.missionTick -= dt;
        if (this.missionTick <= 0) { this.missionTick = 0.5; this.checkMissions(); }
      }
    }
    if (this.recordFlag) this.recordFlag.y -= mv;
    if (this.started) {
      this.nextEdge -= mv;
      if (this.nextEdge <= 0) { this.spawnEdges(H + 40 + this.nextEdge); this.nextEdge += 60; }
      this.nextProp -= mv;
      if (this.nextProp <= 0) { this.spawnProp(H + 50); this.nextProp = rnd(70, 150); }
    }

    // reindeer cooldown ring under the board
    if (this.ch.id === 'reindeer') {
      this.cdG.clear();
      if (this.jumpCd > 0 && !this.over) {
        this.cdG.lineStyle(2, hex(PAL.y), 0.9);
        this.cdG.beginPath();
        this.cdG.arc(px, PY + 13, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - this.jumpCd / 4));
        this.cdG.strokePath();
      }
    }

    if (this.invuln > 0) {
      this.invuln -= dt;
      const base = this.ab && this.ab.type === 'ghost' ? 0.5 : (this.ab && this.ab.type === 'snowball' ? 0 : 1);
      this.player.setAlpha(this.invuln > 0 && Math.floor(this.invuln * 5) % 2 ? 0.55 * (base || 1) : base);   // slow, mild blink
    }

    this.updateHud();
  }
}
