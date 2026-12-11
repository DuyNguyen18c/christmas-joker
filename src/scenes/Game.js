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
      recordFlag: null, recordWarned: false, newRecord: false, missionTick: 0, noticeQ: [], noticeOn: null,
      earned: 0, shields: id === 'shadow' ? 1 : 0, hatFree: id === 'snowman', abCount: 0, ab: null,
      jumpT: 0, jumpCd: 0, cardBoost: false,
      // the Scene object is reused between runs: clear references to last run's (destroyed) objects
      glow: null, feverTrail: null, curTint: 0xffffff, laneTween: null, tiltTween: null,
      abBar: null, abLbl: null, comboTxt: null, pbFill: null, pbMark: null, hudGift: null, pslot: null
    });
    // per-character upgrade level (endless, own character only — trials play at level 0)
    const L = this.cl = this.endless && !this.trial ? Prog.clv(id) : 0;
    this.maxCombo = id === 'gold' ? 8 + Math.floor(L / 4) : 5;
    this.comboStep = 5;
    this.charSpeed = id === 'bear' ? 1 - (0.08 - 0.008 * L) : 1;
    // shop: permanent upgrades + one-run items (endless only; items are spent here, at the start)
    const up = k => this.endless ? Prog.lv(k) : 0;
    this.every = this.ch.every ? Math.max(4, this.ch.every - up('skill') - (id === 'joker' ? Math.floor(L / 2) : 0)) : 0;
    this.powMul = 1 + 0.2 * up('pow');
    this.luck = 0.06 * up('luck');
    this.lives = Math.min(5, this.lives + up('life'));
    this.items = {};
    if (this.endless && !this.trial) ITEMS.forEach(it => { this.items[it.id] = Prog.useItem(it.id); });
    if (this.items.shield) this.shields = Math.min(2, this.shields + 1);
    if (id === 'penguin' && L >= 5) this.shields = Math.min(2, this.shields + 1);
    this.bestM = this.endless && !this.trial ? Prog.best().m : 0;
    // missions for THIS run = the 3 active when it starts; a finished one is replaced by a new one
    // only from the next run, so no chain of completions in a single run
    this.runMissions = this.endless && !this.trial ? Prog.state().active.map(idx => ({ idx, done: false })) : [];
    this.toastQ = []; this.toastOn = false;

    this.worldInit();                               // snow, lanes, back scenery (GameWorld.js)
    this.shade = this.add.rectangle(0, 0, W, H, 0x000000, 0).setOrigin(0).setDepth(2);

    this.shadow = this.add.image(LANES[1], PY + 12, 'shadow').setDepth(45);
    this.hero = isHero(this.ch);
    this.baseY = this.hero ? PY + 14 : PY;
    this.player = (this.hero ? heroSprite(this, LANES[1], this.baseY, this.ch) : this.add.sprite(LANES[1], PY, 'joker0' + this.suf).play('ride' + this.suf)).setDepth(50);
    this.fxTextures();
    this.evTextures();
    this.ring = this.add.image(LANES[1], this.hero ? PY - 12 : PY + 1, 'bubble').setDepth(53).setVisible(false).setScale(this.hero ? 1.8 : 1);
    this.ring2 = this.add.image(LANES[1], this.hero ? PY - 12 : PY + 1, 'bubble').setDepth(53).setScale(this.hero ? 2.2 : 1.3).setAlpha(0.8).setVisible(false);
    this.tweens.add({ targets: [this.ring, this.ring2], alpha: { from: 1, to: 0.7 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.bigBall = this.add.image(LANES[1], this.hero ? PY - 8 : PY + 2, 'ball').setScale(this.hero ? 3 : 2.2).setDepth(54).setVisible(false);
    this.antlers = this.ch.id === 'reindeer' && !this.hero ? this.add.image(LANES[1], PY, 'rd_y0').setDepth(50.5) : null;
    this.antlerFx = this.add.particles(0, 0, 'px_star', { speed: { min: 20, max: 55 }, lifespan: 450, scale: { start: 1.2, end: 0 },
      tint: [0xf6c945, 0xfff3c4], emitting: false }).setDepth(51);
    const trail = Prog.equipped('trail'), burst = Prog.equipped('burst');
    this.spray = this.add.particles(0, 0, 'flake', {
      speedY: { min: -100, max: -40 }, speedX: { min: -35, max: 35 }, lifespan: { min: 250, max: 450 },
      scale: { start: 1, end: 0 }, alpha: { start: 1, end: 0 }, frequency: 30, quantity: 1
    }).setDepth(46);
    // cosmetic trail (shop): a ribbon of coloured particles streaming behind the board
    this.trailFx = trail.id === 'snow' ? null : cosTrail(this, trail, 45);
    if (this.trailFx) this.trailFx.follow(this.player, 0, this.hero ? -3 : 11);
    this.pickFx = cosBurst(this, burst, 70);
    this.spray.startFollow(this.player, 0, this.hero ? -3 : 11);
    this.speedLines = snowfall(this, 60, true);
    this.speedLines.stop();

    this.puff = this.add.particles(0, 0, 'flake', { speed: { min: 30, max: 90 }, lifespan: 500, scale: { start: 1.5, end: 0 }, emitting: false }).setDepth(70);
    this.blast = this.add.particles(0, 0, 'conf', { frame: ['c0', 'c1', 'c4'], speed: { min: 40, max: 140 }, lifespan: 600, scale: { start: 2, end: 0 }, emitting: false }).setDepth(70);
    this.sparkle = this.add.particles(0, 0, 'conf', { frame: ['c1', 'c4', 'c2'], speed: { min: 30, max: 90 }, lifespan: 500, scale: { start: 1.6, end: 0 }, emitting: false }).setDepth(70);
    this.confetti = this.add.particles(0, 0, 'conf', { frame: ['c0', 'c1', 'c2', 'c3', 'c4'], speed: { min: 60, max: 160 }, angle: { min: 200, max: 340 }, gravityY: 160, lifespan: 1600, rotate: { min: 0, max: 360 }, scale: 1.5, emitting: false }).setDepth(80);

    this.nextEdge = 0; this.nextProp = 40;
    for (let y = -EDGE_H; y < H + 40; y += EDGE_H) this.spawnEdges(y);
    for (let y = 40; y < H; y += 95) this.spawnProp(y);

    this.fxInit();
    this.evInit();
    this.devPanel();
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
      this.notice('Chơi thử: không tính quà, kỷ lục', FONT_COLORS.gold);
      this.trialTag = vtxt(this, W / 2, 34, 'CHƠI THỬ', { size: 9, color: FONT_COLORS.gold }).setDepth(101);
    }
    if (id === 'reindeer') this.reindeerHint();
    this.time.delayedCall(quick ? 350 : 1000, () => {
      r.setText('ĐI NÀO!').setColor(FONT_COLORS.green);
      Snd.sfx('go');
      this.started = true;
      if (this.items.magnet) { this.items.magnet = false; this.time.delayedCall(250, () => this.applyPower('magnet')); }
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
    this.hudGift = this.add.image(HUD_GIFT.x, HUD_GIFT.y, 'gift0').setDepth(101);
    this.giftTxt = txt(this, HUD_GIFT.x + 9, 10, this.endless ? '0' : '0/' + NEED, 'white', 1, 0).dep(101);
    this.scoreTxt = txt(this, 166, 10, this.endless ? '0 M' : '0', 'gold', 1, 1).dep(101);
    if (this.endless) {
      this.bestTxt = txt(this, 8, 20, 'BEST ' + this.bestM + 'M', 'purple', 1, 0).dep(101);
      this.comboTxt = txt(this, 116, 10, '', 'gold', 1, 0.5).dep(101);
      if (this.ch.every || this.ch.id === 'reindeer') {
        // row 2, right half: label + skill meter (kept clear of the BEST text on the left)
        g.fillStyle(hex('#3a2458')).fillRect(132, 18, 74, 4);
        this.abBar = this.add.rectangle(132, 18, 74, 4, hex(PAL.l)).setOrigin(0).setDepth(101).setScale(0, 1);
        this.abLbl = vtxt(this, 128, 20, this.ch.id === 'reindeer' ? 'NHẢY' : 'CHIÊU', { size: 7, ox: 1, stroke: null, color: FONT_COLORS.green }).setDepth(101);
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
        if (this.ch.id === 'reindeer') f = this.jumpCd > 0 ? 1 - this.jumpCd / (4 - 0.25 * this.cl) : 1;
        else if (this.ab) f = this.ab.t / this.ab.dur;
        else f = this.abCount / this.every;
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

  // important messages only: one calm line in a fixed band under the HUD (never over the run),
  // queued one at a time; replace = drop what's showing/queued (live countdowns)
  // a skill firing: the skill meter blinks instead of a big banner
  flashSkillBar() {
    if (!this.abBar) return;
    this.tweens.killTweensOf(this.abBar);
    this.abBar.setAlpha(1);
    this.tweens.add({ targets: [this.abBar, this.abLbl], alpha: 0.25, duration: 110, yoyo: true, repeat: 3, onComplete: () => { this.abBar.setAlpha(1); this.abLbl.setAlpha(1); } });
  }

  notice(str, color = FONT_COLORS.white, replace = false) {
    if (replace) { this.noticeQ.length = 0; if (this.noticeOn) { this.noticeOn.destroy(); this.noticeOn = null; } }
    if (!this.noticeQ.some(q => q[0] === str)) this.noticeQ.push([str, color]);
    if (!this.noticeOn) this.nextNotice();
  }

  nextNotice() {
    const it = this.noticeQ.shift();
    if (!it) { this.noticeOn = null; return; }
    const t = vtxt(this, 0, 0, it[0], { size: 10, stroke: null, color: it[1] });
    const w = Math.min(W - 12, Math.ceil(t.width) + 14);
    const g = this.add.graphics();
    g.fillStyle(0x05030a, 0.72).fillRect(-w / 2, -8, w, 16);
    g.fillStyle(hex(PAL.y), 0.5).fillRect(-w / 2, -8, w, 1).fillRect(-w / 2, 7, w, 1);
    const c = this.noticeOn = this.add.container(W / 2, 46, [g, t]).setDepth(118).setAlpha(0);
    this.tweens.add({ targets: c, alpha: 1, duration: 140 });
    this.tweens.add({ targets: c, alpha: 0, delay: 1250, duration: 260, onComplete: () => { if (this.noticeOn === c) { c.destroy(); this.nextNotice(); } } });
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

  // the character's signature sound (start / skill / crash)
  speak(kind) {
    const v = VOICES[this.ch.id], snd = v && v[kind];
    if (snd) Snd.sfx(snd);
  }

  jump() {
    if (this.ch.id !== 'reindeer' || this.over || this.paused || !this.started) return;
    if (this.jumpCd > 0 || this.jumpT > 0) { Snd.sfx('bump'); return; }
    this.jumpT = 0.7; this.jumpCd = 4 - 0.25 * this.cl;
    Snd.sfx('jump');
    this.speak('skill');
    // obstacles about to hit right now -> a perfect jump
    this.active.forEach(o => {
      if (['deco', 'edge', 'prop', 'mark', 'gift', 'mystery'].indexOf(o.kind) < 0 && !o.hit &&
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
      .setDepth(kind === 'mark' ? 1.5 : kind === 'deco' || kind === 'edge' ? 3 : kind === 'prop' ? 4 : 40);
    if (this.curTint && this.curTint !== 0xffffff && (kind === 'edge' || kind === 'prop' || kind === 'deco')) o.setTint(this.curTint); else o.clearTint();
    o.hit = false; o.passed = false; o.moved = false; o.flying = false; o.perfect = false; o.pat = null; o.chasm = null; o.bossGift = false; o.mark = null; o.setOrigin(0.5).clearTint().setVisible(true);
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

  // continuous snow banks on both sides of the run, in the current stage's style
  spawnEdges(y) {
    this.getObj('edge', EDGE_W / 2, y).setTexture(this.edgeTex());
    this.getObj('edge', W - EDGE_W / 2, y).setTexture(this.edgeTex()).setFlipX(true);
  }

  // lamps, banners, candy canes, holly... standing on the banks
  spawnProp(y) {
    const left = Math.random() < 0.5;
    const o = this.getObj('prop', left ? 24 : W - 24, y);
    o.setTexture('env_' + pick(STAGES[this.vStage].props)).setOrigin(0.5, 1).setFlipX(!left);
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
    if (this.spawnSegment(y)) return;                  // patterns, happy hour, chasm, star rows (GameEvents.js)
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
    let ball = null;
    blocked.forEach(l => {
      let k = pick(types);
      if (k === 'ball' && n !== 1) k = 'snowman';
      const o = this.getObj(k, LANES[l], y);
      if (k === 'ball') { o.target = pick([l - 1, l + 1].filter(x => x >= 0 && x < 3)); ball = o; }
    });

    const giftP = this.endless ? Phaser.Math.Linear(0.5, 0.36, d) : (this.fever ? 0.8 : 0.62);   // endless: rows come faster, so fewer gifts per row
    let rowGift = -1;
    if (Math.random() < giftP) {
      const risky = free.filter(l => blocked.some(bb => Math.abs(bb - l) === 1) && l !== this.lastGiftLane);
      const others = free.filter(l => l !== this.lastGiftLane);
      const pl = risky.length && Math.random() < 0.6 ? risky : (others.length ? others : free);
      rowGift = pick(pl);
      // a rolling snowball must not roll into this row's gift: steer it (or the gift) apart
      if (ball && ball.target === rowGift) {
        const from = LANES.indexOf(ball.x), other = [from - 1, from + 1].find(x => x >= 0 && x < 3 && x !== rowGift);
        if (other !== undefined) ball.target = other;
        else rowGift = free.find(l => l !== rowGift && l !== ball.target);
      }
      if (this.endless && n === 2 && this.elapsed > 10 && Math.random() < 0.08) {        // giant gift between two obstacles
        const b = this.getObj('biggift', LANES[rowGift], y); b.play('gift');
        this.tweens.add({ targets: b, scale: b.base * 1.12, duration: 300, yoyo: true, repeat: -1 });
      } else if (this.endless && this.elapsed > 20 && this.starCd <= 0 && this.starT <= 0 && Math.random() < 0.03) {
        this.getObj('star', LANES[rowGift], y); this.starCd = 400;
      } else this.spawnGift(rowGift, y);
      this.lastGiftLane = rowGift;
    }
    if (rowGift < 0 && Math.random() < (this.fever ? 0.4 : this.endless ? 0.14 : 0.25)) {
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
    this.pickFx.fire(o.x, o.y, this.fever ? 1.4 : 1);
    this.bumpHud();
    this.recycleAt(i);
    this.gifts++;
    this.score += this.fever ? 200 : 100;
    const ns = storyStage(this.gifts);
    if (ns !== this.storyStage && this.gifts < NEED) { this.storyStage = ns; this.newStage(ns); }
    const left = NEED - this.gifts;
    if (left > 0 && this.gifts === FEVER_AT) { this.startFever(); return; }
    if (this.gifts === 10 || this.gifts === 20) {
      Snd.sfx('fever');
      this.notice('TĂNG TỐC!', FONT_COLORS.gold);
      softFlash(this, [246, 201, 69], 0.18);
    }
    if (left <= 0) { this.reachGoal(); return; }
    if (this.fever) {
      Snd.sfx('count');
      this.notice('CÒN ' + left + ' HỘP!', FONT_COLORS.gold, true);
      softFlash(this, [246, 201, 69], 0.12, 260);
    } else this.giftChime();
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
    if (this.endless && this.onFire !== on) { this.onFire = on; this.musicMood(); }   // music goes fast while on fire
  }

  startFever() {
    this.fever = true;
    Snd.sfx('fever');
    Snd.startMusic(true);
    softFlash(this, [246, 201, 69], 0.25, 600);
    this.notice('CHỈ CÒN 5 HỘP! CỐ LÊN!', FONT_COLORS.gold, true);
    this.setOnFire(true);
    this.pbFill.setFillStyle(hex(PAL.l));
    this.tweens.add({ targets: this.player, scale: 1.25, duration: 160, yoyo: true, repeat: 1 });
  }

  reachGoal() {
    this.goal = true;
    Snd.sfx('fever');
    softFlash(this, [255, 255, 255], 0.25, 600);
    this.notice('ĐỦ ' + NEED + ' QUÀ! VỀ ĐÍCH THÔI!', FONT_COLORS.green, true);
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      if (['deco', 'edge', 'prop', 'mark'].indexOf(o.kind) < 0) { this.puff.explode(8, o.x, o.y); this.sparkle.explode(6, o.x, o.y); this.recycleAt(i); }
    }
    this.finish = this.banner(H + 30, 'FINISH', PAL.p, 'f_gold');
  }

  // ---------------------------------------------------- endless economy & abilities
  giftMul() {
    // NHÂN ĐÔI and Krampus' ghost are both "x2": they don't stack with each other
    return (this.power && this.power.type === 'double') || (this.ab && this.ab.type === 'ghost') ? 2 : 1;
  }

  // the gift counter in the HUD gives a little hop
  bumpHud() {
    if (!this.hudGift) return;
    this.tweens.killTweensOf(this.hudGift);
    this.hudGift.setScale(1);
    this.tweens.add({ targets: this.hudGift, scale: 1.35, duration: 70, yoyo: true });
  }

  // one combo step up (gifts or a perfect candy chain)
  comboUp(nm) {
    this.mult = nm; this.maxMult = Math.max(this.maxMult, nm);
    Snd.sfx('fever');
    popText(this, clamp(this.player.x, 30, W - 30), PY - 34, 'COMBO x' + nm + '!', { size: 14, color: nm >= 5 ? FONT_COLORS.red : FONT_COLORS.gold, sw: 4, hold: 450, depth: 121 });
    this.tweens.add({ targets: this.comboTxt.both(), scale: 2, duration: 120, yoyo: true });
    if (nm >= 5) this.setOnFire(true);
  }

  chargeSkill() {
    if (this.every && !this.ab) {                  // the skill meter doesn't charge while a skill is running
      this.abCount++;
      if (this.abCount >= this.every) { this.abCount = 0; this.useSkill(); }
    }
  }

  earn(n, x, y) {
    if (n <= 0) return;
    this.earned += n;
    if (!this.trial) Prog.addWallet(n);          // trial runs don't pay out
    if (x !== undefined && n > 1) {                 // a plain +1 needs no number: the HUD counter bumps
      const dbl = this.power && this.power.type === 'double';
      const p = txt(this, x, y, '+' + n, dbl ? 'gold' : this.mult > 1 ? 'green' : 'gold', dbl ? 1.5 : 1).dep(110);
      this.tweens.add({ targets: p.both(), y: '-=14', alpha: 0, duration: 600, onComplete: () => p.kill() });
    }
  }

  collectEndless(o, i) {
    if (o.kind === 'star') { this.pickFx.fire(o.x, o.y, 2); this.recycleAt(i); this.startStar(); return; }
    if (o.kind === 'biggift') {
      this.pickFx.fire(o.x, o.y, 2.5); this.confetti.explode(24, o.x, o.y);
      this.bumpHud(); this.recycleAt(i);
      Snd.sfx('win');
      this.earn(Math.min(50, 25 * this.giftMul()), this.player.x, PY - 18);
      return;
    }
    if (o.kind === 'candy') { this.takeCandy(o, i); return; }
    if (o.kind === 'goldball' || o.kind === 'pearl') { this.recycleAt(i); this.bossHit(o.kind); return; }
    const myst = o.kind === 'mystery', pat = o.pat;
    this.pickFx.fire(o.x, o.y, myst ? 1.4 : 1);
    if (!myst) this.bumpHud();
    this.recycleAt(i);
    if (myst) {
      this.myst++;
      if (this.ch.id === 'santa') this.earn(10 + 2 * this.cl, this.player.x, PY - 30);
      this.givePower();
      return;
    }
    this.gifts++; this.combo++;
    const nm = Math.min(this.maxCombo, 1 + Math.floor(this.combo / this.comboStep));
    if (nm > this.mult) this.comboUp(nm);
    else this.giftChime();
    let n = this.mult * this.giftMul();
    if (this.luck && Math.random() < this.luck) {
      n *= 2;
    }
    n = Math.min(GIFT_CAP, n);                     // one gift never pays more than this
    this.earn(n, this.player.x, PY - 18);
    this.chargeSkill();
    if (pat) this.chainStep(pat);
  }

  addShield(src) {
    if (this.shields >= 2) return false;
    this.shields++;
    this.updateShields();
    this.shieldGainFx();
    return true;
  }

  useSkill() {
    const s = this.ch.skill;
    Snd.sfx({ vacuum: 'sk_vacuum', snowball: 'sk_snowball', ghost: 'sk_ghost', shield: 'pw_shield', card: 'roll' }[s] || 'skill');
    softFlash(this, [123, 224, 143], 0.18);
    this.speak('skill');
    if (s === 'card') {                         // Joker's wild card: a random power, like a mystery box
      if (this.cl >= 10) {                       // level 10: a second card, an instant shield (or life)
        const extra = this.shields < 2 ? 'shield' : this.lives < 5 ? 'life' : null;
        if (extra) this.applyPower(extra);
      }
      this.flashSkillBar();
      this.cardBoost = this.cl >= 5;             // level 5+: the drawn power lasts 25% longer
      this.givePower();
      return;
    }
    if (s === 'shield') { this.flashSkillBar(); this.addShield(); return; }
    const L = this.cl;
    const info = { vacuum: ['HÚT BỤI!', 5 + 0.4 * L], snowball: ['LĂN CẦU TUYẾT!', 3 + 0.3 * L], ghost: ['BÓNG MA!', 5 + 0.3 * L] }[s];
    this.ab = { type: s, t: info[1], dur: info[1] };
    this.flashSkillBar();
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
    Snd.sfx('power');
    this.rollPower(pick(opts));            // slot-machine reveal, then applyPower (GameFx.js)
  }

  nearMiss() {
    this.near++;
    Snd.sfx('near');
    const daica = this.ch.id === 'daica';
    this.earn((daica ? 5 + this.cl : 1) * this.mult, this.player.x, PY - 30);
    if (daica && this.near % 3 === 0) this.addShield('TRƯỜNG CON');
  }

  smash(o) {
    o.hit = true; o.setVisible(false);
    this.puff.explode(16, o.x, o.y); this.blast.explode(10, o.x, o.y);
    Snd.sfx('smash');
    this.earn(1, o.x, o.y - 10);
  }

  setStage(st) {
    this.newStage(st % STAGES.length);              // gate + new scenery (GameWorld.js)
    Snd.sfx('fever');
    const extra = st === 1 ? 'Bom Joker xuất hiện!' : st === 2 ? 'Cẩn thận tuyết lăn đổi làn!' : 'Tốc độ tăng!';
    this.time.delayedCall(350, () => this.notice(extra));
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
    const c = this.add.container(96, 22).setDepth(120).setAlpha(0);
    const bg = this.add.graphics();
    bg.fillStyle(hex(PAL.k), 0.92).fillRect(-88, 0, 176, 22);
    bg.fillStyle(hex(PAL.l)).fillRect(-88, 0, 3, 22).fillRect(-88, 21, 176, 1);
    const t1 = vtxt(this, -80, 6, 'NHIỆM VỤ XONG!', { px: 8, ox: 0, color: FONT_COLORS.green, stroke: null });
    const t2 = vtxt(this, -80, 15, item[0], { px: 8, ox: 0, color: '#d8ccf0', stroke: null });
    const gi = this.add.image(58, 6, 'gift0').setScale(0.75);
    const t3 = vtxt(this, 84, 6, item[1], { px: 8, ox: 1, color: FONT_COLORS.gold, stroke: null });
    c.add([bg, t1, t2, gi, t3]);
    this.tweens.add({ targets: c, alpha: 1, y: 30, duration: 220, ease: 'Sine.easeOut' });
    this.tweens.add({
      targets: c, alpha: 0, y: 24, delay: 1700, duration: 260, ease: 'Sine.easeIn',
      onComplete: () => { c.destroy(); this.nextToast(); }
    });
  }

  // ---------------------------------------------------- collisions
  hit(o) {
    if (this.devGod) return;
    if (this.jumpT > 0 || (this.ab && this.ab.type === 'ghost')) return;
    if (this.starT > 0 && o.kind !== 'chasm') { this.smash(o); return; }          // in the air / ghost: pass through
    if (this.ab && this.ab.type === 'snowball') { this.smash(o); return; }
    if (this.endless && this.shields > 0) {
      o.hit = true; o.setVisible(false);
      this.puff.explode(16, o.x, o.y); this.sparkle.explode(12, o.x, o.y);
      Snd.sfx('shieldbreak');
      this.shieldBreakFx();
      this.shields--; this.updateShields();
      if (this.ch.id === 'penguin' && this.cl) this.earn(2 * this.cl, this.player.x, PY - 30);
      this.invuln = 0.8;
      return;
    }
    if (this.hatFree) {
      this.hatFree = false; o.hit = true;
      this.puff.explode(14, o.x, o.y);
      Snd.sfx('shieldbreak');
      this.invuln = 1;
      return;
    }
    o.hit = true;
    this.streak = 0;
    this.lives--;
    this.speak('hit');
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
      const keep = this.ch.id === 'gold' ? Math.max(1, this.mult - (this.cl >= 6 ? 1 : 2)) : 1;
      if (this.mult > keep && this.combo >= 5) popText(this, 116, 22, keep > 1 ? 'x' + keep : 'mất combo', { size: 8, color: FONT_COLORS.red, hold: 500, depth: 120 });   // small, up in the HUD
      this.mult = keep; this.combo = (keep - 1) * this.comboStep;
      if (this.mult < 5 && !(this.ab && this.ab.type === 'ghost')) this.setOnFire(false);
    }
    if (this.lives === 1) this.notice('CẨN THẬN! CÒN 1 MẠNG', FONT_COLORS.red);
    if (this.hero && this.lives > 0) { this.player.play('h_wobble'); this.player.chain('h_ride'); }
    if (this.lives <= 0 && this.items.revive) { this.items.revive = false; this.revive(); return; }
    if (this.lives <= 0) this.gameOver();
  }

  revive() {
    this.lives = 1; this.invuln = 2.5;
    this.updateHearts();
    Snd.sfx('heartin');
    softFlash(this, [123, 224, 143], 0.2);
    this.sparkle.explode(24, this.player.x, PY);
    this.notice('HỒI SINH!', FONT_COLORS.green);
  }

  gameOver() {
    if (this.over) return;
    this.over = true;
    this.cancelRoll();
    this.speedLines.stop();
    if (this.feverTrail) this.feverTrail.stop();
    if (this.endless) { this.endPower(); this.endSkill(); }
    this.updateShields();
    Snd.stopMusic();
    Snd.sfx('lose');
    this.spray.stop();
    if (this.trailFx) this.trailFx.stop();
    if (this.fell) {
      // fell into a chasm: fallInto() animates the rider
    } else if (this.hero) {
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
      this.time.delayedCall(this.fell ? 1900 : 1100, () => this.scene.start('EndOver', Object.assign(stats, {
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
    this.scrollWorld(mv);
    if (this.fell) this.player.y = this.fell.o.y + this.fell.off + this.fell.sink;   // rides down with the crevasse
    const px = this.player.x, pyc = PY + 3;
    this.shadow.x = px; this.ring.x = px; this.ring2.x = px;
    this.bigBall.x = px;
    if (this.bigBall.visible) this.bigBall.rotation += dt * 9;

    const attract = this.endless && !this.over && ((this.power && this.power.type === 'magnet') || (this.ab && (this.ab.type === 'vacuum' || this.ab.type === 'ghost')));
    const nearWin = this.ch.id === 'daica' ? 0.6 : 0.3;
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      // collecting the last gift clears the slope (reachGoal), which shrinks this list mid-loop
      if (!o) continue;
      if (o.flying) continue;
      o.y -= mv;
      if (o.y < -60) { this.recycleAt(i); continue; }
      if (o.kind === 'deco' || o.kind === 'edge' || o.kind === 'prop' || o.kind === 'mark' || o.kind === 'icemark') continue;
      if (o.kind === 'ramp' || o.kind === 'chasm') { o.setDepth(39); if (!this.over) this.evTouch(o, px, pyc); continue; }   // ground: always under the rider
      o.setDepth(o.y > PY + 2 ? 52 : 40);
      if (o.kind === 'ball' || o.kind === 'deer') {
        if (o.kind === 'ball') o.rotation += dt * 5;
        // roll sideways as soon as it is on screen and finish well before the rider (≥140 px away)
        if (!o.moved && o.y < H - 6) {
          o.moved = true;
          const settle = o.kind === 'deer' ? PY + 215 : PY + 150;     // the herd settles earlier: more time to pick the free lane
          const ms = clamp((o.y - settle) / Math.max(60, this.speed) * 1000, 200, 650);
          this.tweens.add({ targets: o, x: LANES[o.target], duration: ms, ease: 'Sine.easeInOut' });
        }
      }
      const isGift = o.kind === 'gift' || o.kind === 'mystery' || o.kind === 'biggift' || o.kind === 'star' || o.kind === 'candy' || o.kind === 'goldball' || o.kind === 'pearl';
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
            if (Math.random() < 0.5) this.hudSpark.emitParticleAt(o.x, o.y, 1);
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
          popText(this, this.player.x, PY - 30, '+' + bonus + ' m', { size: 9, color: o.perfect ? FONT_COLORS.gold : FONT_COLORS.green, hold: 400, depth: 120 });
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
        if (st > this.stage && !this.boss && !this.bossPending) { this.stage = st; this.setStage(st); }   // stage gates wait for the boss fight to end
        if (this.bestM >= 100) {
          if (!this.recordWarned && this.bestM >= 150 && m >= this.bestM - 100 && m < this.bestM) {
            this.recordWarned = true;
            this.notice('Còn 100 m nữa là phá kỷ lục!', FONT_COLORS.gold);
          }
          if (!this.recordFlag && !this.newRecord && m >= this.bestM - Math.floor((H + 20 - PY) / 10)) {
            this.recordFlag = this.banner(H + 20, 'KỶ LỤC ' + this.bestM + ' m', PAL.r);
          }
          if (!this.newRecord && m > this.bestM) {
            this.newRecord = true;
            Snd.sfx('win');
            for (let i = 0; i < 3; i++) this.time.delayedCall(i * 150, () => this.confetti.explode(30, rnd(30, W - 30), PY + 30));
            this.notice('KỶ LỤC MỚI!', FONT_COLORS.gold);
          }
        }
        if (this.power) {
          this.power.t -= dt;
          if (this.power.t <= 0) this.endPower();
        }
        if (this.ab) { this.ab.t -= dt; if (this.ab.t <= 0) this.endSkill(); }
        if (this.jumpT > 0) this.jumpT -= dt;
        this.evUpdate(dt);
        if (this.jumpCd > 0) {
          this.jumpCd -= dt;
          if (this.jumpCd <= 0) {                // ready again: the antlers light up with a little sparkle
            Snd.sfx('heartin');
            this.tweens.add({ targets: this.abLbl, scale: 1.6, duration: 120, yoyo: true });
            this.antlerFx.explode(10, this.player.x, this.player.y - 10);
          }
        }
        this.missionTick -= dt;
        if (this.missionTick <= 0) { this.missionTick = 0.5; this.checkMissions(); }
      }
    }
    if (this.recordFlag) this.recordFlag.y -= mv;
    if (this.started) {
      this.nextEdge -= mv;
      if (this.nextEdge <= 0) { this.spawnEdges(H + 40 + this.nextEdge); this.nextEdge += EDGE_H; }
      this.nextProp -= mv;
      if (this.nextProp <= 0) { this.spawnProp(H + 50); this.nextProp = rnd(70, 150); }
    }

    // reindeer: antlers turn grey while the jump recharges, gold when it's ready (layer copies the rider)
    // safety net: the rider always ends up exactly on its lane once no lane change is running
    if (!this.over && (!this.laneTween || !this.laneTween.isPlaying()) && Math.abs(this.player.x - LANES[this.lane]) > 0.5) this.player.x = LANES[this.lane];
    if (this.antlers) {
      const p = this.player, f = p.texture.key.indexOf('joker1') === 0 ? '1' : '0';
      this.antlers.setTexture('rd_' + (this.jumpCd > 0 ? 'x' : 'y') + f)
        .setPosition(p.x, p.y).setAngle(p.angle).setScale(p.scaleX, p.scaleY).setAlpha(p.alpha).setVisible(p.visible && !this.over);
    }

    if (this.invuln > 0) {
      this.invuln -= dt;
      const base = this.ab && this.ab.type === 'ghost' ? 0.5 : (this.ab && this.ab.type === 'snowball' ? 0 : 1);
      this.player.setAlpha(this.invuln > 0 && Math.floor(this.invuln * 5) % 2 ? 0.55 * (base || 1) : base);   // slow, mild blink
    }

    this.fxUpdate(dt, mv, px);
    this.updateHud();
  }
}
