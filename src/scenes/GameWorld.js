// ================================================================ GAME: scenery, stages and the stage gate
// Mixed into the Game scene. Layers, back to front: snow (0) · lane markings (1) · decals (1.5) ·
// stage overlay (2) · back scenery, slower = parallax (2.5) · front banks (3) · props (4) · gate (6).
const BACK_SPEED = 0.55;

Object.assign(Game.prototype, {
  worldInit() {
    const S = STAGES[0];
    this.vStage = 0; this.storyStage = 0;
    this.backs = []; this.backPool = []; this.nextBack = 0; this.nextMark = 140; this.gate = null;
    this.bg = this.add.tileSprite(0, 0, W, H, 'snow_' + S.key).setOrigin(0).setDepth(0);
    this.bg2 = this.add.tileSprite(0, 0, W, H, 'snow_' + S.key).setOrigin(0).setDepth(0.05).setAlpha(0);
    this.track = this.add.tileSprite(0, 0, W, H, 'lane_' + S.key).setOrigin(0).setDepth(1);
    this.track2 = this.add.tileSprite(0, 0, W, H, 'lane_' + S.key).setOrigin(0).setDepth(1.05).setAlpha(0);
    this.wind = this.add.particles(0, 0, 'flake', {
      x: { min: -6, max: 0 }, y: { min: 30, max: H }, speedX: { min: 170, max: 260 }, speedY: { min: -40, max: 10 },
      lifespan: 1400, alpha: { start: 0.75, end: 0 }, scale: { min: 1, max: 2 }, frequency: 40, emitting: false
    }).setDepth(60);
    for (let y = -BACK_H; y < H + BACK_H; y += BACK_H) this.spawnBack(y);
  },

  stageKey() { return STAGES[this.vStage].key; },
  edgeTex() { return 'edge_' + this.stageKey() + '_' + ((Math.random() * EDGE_VARIANTS) | 0); },

  spawnBack(y) {
    const S = STAGES[this.vStage];
    const tint = S.tint === 0xffffff ? 0xdde2ee : S.tint;
    [false, true].forEach(right => {
      const b = this.backPool.pop() || this.add.image(0, 0, 'back_forest_0').setDepth(2.5);
      b.setTexture('back_' + S.key + '_' + ((Math.random() * EDGE_VARIANTS) | 0))
        .setPosition(right ? W - BACK_W / 2 : BACK_W / 2, y).setFlipX(right).setTint(tint).setVisible(true);
      this.backs.push(b);
    });
  },

  spawnMark(y) {
    const S = STAGES[this.vStage];
    const m = this.getObj('mark', Math.round(rnd(40, 176)), y);
    m.setTexture(pick(S.marks)).setFlipX(Math.random() < 0.5);
  },

  // a stage starts with a gate across the run; the scenery changes as the rider passes under it
  newStage(i) {
    if (this.gate) { if (!this.gate.applied) this.applyStage(this.gate.stage); this.gate.c.destroy(); this.gate = null; }
    const S = STAGES[i];
    const c = this.add.container(W / 2, H + 46).setDepth(6);
    const g = this.add.graphics();
    const post = { forest: '#6b3e1e', village: '#6b3e1e', ice: '#7fb0d8', candy: '#ffffff', storm: '#5b6372' }[S.key];
    for (const sx of [-74, 70]) {
      g.fillStyle(hex(PAL.k)).fillRect(sx - 1, -36, 6, 44);
      g.fillStyle(hex(post)).fillRect(sx, -35, 4, 42);
      if (S.key === 'candy') for (let y = -35; y < 7; y += 6) g.fillStyle(hex(PAL.R)).fillRect(sx, y, 4, 3);
      g.fillStyle(0xffffff).fillRect(sx - 1, -38, 6, 2);
    }
    g.fillStyle(hex(PAL.k)).fillRect(-70, -40, 140, 15);
    g.fillStyle(hex(PAL.p)).fillRect(-69, -39, 138, 13);
    g.fillStyle(hex(PAL.y)).fillRect(-69, -39, 138, 1).fillRect(-69, -27, 138, 1);
    g.fillStyle(0xffffff).fillRect(-70, -42, 140, 2).fillRect(-62, -40, 10, 1).fillRect(30, -40, 14, 1);   // snow on top
    for (let x = -66; x < 68; x += 8) g.fillStyle(hex(['#ff3b4e', '#f6c945', '#7be08f', '#62b6e0'][((x + 66) / 8) % 4])).fillRect(x, -25, 2, 2);
    const label = vtxt(this, 0, -33, 'CHẶNG ' + (this.endless ? this.stage + 1 : i + 1) + ' · ' + S.name, { px: 8, color: FONT_COLORS.gold, stroke: null });
    c.add([g, label]);
    this.gate = { c, stage: i, applied: false };
    // keep the gate readable: no obstacles or gifts in the ~100 px before it, and the next row well after it
    const SAFE = ['deco', 'edge', 'prop', 'mark'];
    let lastSeen = -1e9;                       // things already on screen push the gate further down
    this.active.forEach(o => { if (o && SAFE.indexOf(o.kind) < 0 && o.y <= H) lastSeen = Math.max(lastSeen, o.y); });
    c.y = Math.max(c.y, lastSeen + 100);
    for (let k = this.active.length - 1; k >= 0; k--) {   // not yet visible and too close: drop them
      const o = this.active[k];
      if (o && SAFE.indexOf(o.kind) < 0 && o.y > H && o.y > c.y - 100) this.recycleAt(k);
    }
    this.nextRow = Math.max(this.nextRow, this.dist + (c.y - (H + 20)) + 100);
  },

  applyStage(i) {
    const S = STAGES[i];
    this.vStage = i;
    this.curTint = S.tint;
    // cross-fade snow and lane markings
    this.bg2.setTexture('snow_' + S.key).setAlpha(0); this.track2.setTexture('lane_' + S.key).setAlpha(0);
    this.bg2.tilePositionY = this.bg.tilePositionY; this.track2.tilePositionY = this.track.tilePositionY;
    this.tweens.add({
      targets: [this.bg2, this.track2], alpha: 1, duration: 1200, ease: 'Sine.easeInOut',
      onComplete: () => {
        this.bg.setTexture('snow_' + S.key); this.track.setTexture('lane_' + S.key);
        this.bg2.setAlpha(0); this.track2.setAlpha(0);
      }
    });
    this.shade.setFillStyle(S.ov, this.shade.fillAlpha);
    this.tweens.add({ targets: this.shade, fillAlpha: S.a, duration: 1200 });
    this.speedLines.frequency = S.storm ? 30 : 90;
    if (S.storm) this.wind.start(); else this.wind.stop();
  },

  scrollWorld(mv) {
    for (const t of [this.bg, this.bg2, this.track, this.track2]) t.tilePositionY += mv;
    const bm = mv * BACK_SPEED;
    for (let i = this.backs.length - 1; i >= 0; i--) {
      const b = this.backs[i];
      b.y -= bm;
      if (b.y < -BACK_H) { b.setVisible(false); this.backPool.push(b); this.backs.splice(i, 1); }
    }
    this.nextBack -= bm;
    while (this.nextBack <= 0) { this.spawnBack(H + BACK_H / 2 + this.nextBack); this.nextBack += BACK_H; }
    if (this.started && !this.goal) {
      this.nextMark -= mv;
      if (this.nextMark <= 0) { this.spawnMark(H + 30); this.nextMark = rnd(90, 220); }
    }
    const gt = this.gate;
    if (gt) {
      gt.c.y -= mv;
      if (!gt.applied && gt.c.y <= PY + 6) { gt.applied = true; this.applyStage(gt.stage); Snd.sfx('go'); }
      if (gt.c.y < -60) { gt.c.destroy(); this.gate = null; }
    }
  }
});
