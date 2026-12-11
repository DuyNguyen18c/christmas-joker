// ================================================================ GAME: endless-mode events
// Mixed into the Game scene. Adds variety to endless runs:
//  - gift patterns (line / zigzag / dodge) with a small "HOÀN HẢO" bonus for taking every gift
//  - happy hour after beating a boss: 10 s with no obstacles, gift chains in separate waves
//  - chasms across the whole slope: hit a ramp to fly over, otherwise fall (game over)
//  - the star: 6 s where every obstacle turns into gifts and only gifts come
//  - giant gifts (25) tucked between two obstacles
//  - icicle rain: a shadow grows on a lane, then an icicle drops there (from ~1000 m)
//  - a reindeer herd: two deer gallop in from the bank and settle in two lanes
//  - the Joker boss every 1500 m: he rides ahead throwing bombs and dropping purple gifts;
//    grab 10 of them before he gets away to beat him (+50)
const STAR_TIME = 6;

Object.assign(Game.prototype, {
  // pixel painter for event art: draw with P(), then a dark outline is added around everything
  evPaint(key, w, h, draw, outline = true) {
    if (this.textures.exists(key)) return;
    const t = this.textures.createCanvas(key, w, h), c = t.getContext();
    const P = (col, x, y, ww = 1, hh = 1) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); };
    draw(P);
    if (outline) {
      const img = c.getImageData(0, 0, w, h), d = img.data, solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 100;
      const add = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
        if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) add.push([x, y]);
      add.forEach(([x, y]) => P('#1a0f2e', x, y));
    }
    t.refresh();
  },

  evTextures() {
    // ramp: a packed-snow kicker rising toward the chasm (down the screen), flags at the corners
    this.evPaint('ev_ramp', 30, 24, P => {
      for (let y = 3; y < 17; y++) {
        const half = 9 + Math.floor((y - 3) / 3), x0 = 15 - half;
        P(y < 7 ? '#e6edf8' : y < 12 ? '#f2f6fc' : '#ffffff', x0, y, half * 2, 1);
        P('#b8c8e8', x0, y, 1, 1); P('#b8c8e8', x0 + half * 2 - 1, y, 1, 1);
      }
      P('#ffffff', 2, 17, 26, 1);                                             // crest
      P('#9db8d9', 2, 18, 26, 3); P('#7f9cc8', 2, 21, 26, 1);                 // front wall of snow
      [5, 10].forEach(y0 => { for (let i = 0; i < 4; i++) { P('#f6c945', 11 + i, y0 + i, 1, 2); P('#f6c945', 18 - i, y0 + i, 1, 2); } });
      [[1, 1], [28, 1]].forEach(([x]) => { P('#5a3a1a', x, 1, 1, 15); });      // flag poles
      P('#e8344a', 2, 1, 3, 2); P('#e8344a', 2, 3, 2, 1);                      // flags point inward
      P('#e8344a', 25, 1, 3, 2); P('#e8344a', 26, 3, 2, 1);
    });
    // chasm: an overhanging snow cornice with icicles, deep icy walls, a lit far lip
    this.evPaint('ev_chasm', W, 44, P => {
      for (let x = 0; x < W; x++) {
        const yb1 = 7 + Math.round(2 * Math.sin(x * 0.35) + 1.5 * Math.sin(x * 0.13));
        const yb2 = 34 + Math.round(1.5 * Math.sin(x * 0.27 + 1));
        P('#ffffff', x, 0, 1, yb1 - 1); P('#dfe8f5', x, yb1 - 2, 1, 1); P('#b8c8e8', x, yb1 - 1, 1, 1);
        const span = yb2 - yb1;
        for (let y = yb1; y < yb2; y++) {
          const f = (y - yb1) / span, edge = (x + y) % 2 === 0;
          const bands = [[0.12, '#8fa8d8'], [0.26, '#62789f'], [0.45, '#3a3f6e'], [0.7, '#1d1442'], [0.86, '#0b0717'], [1, '#2a3566']];
          let k = bands.findIndex(b => f < b[0]); if (k < 0) k = bands.length - 1;
          const prevEdge = k > 0 && f - bands[k - 1][0] < 0.05 && edge;
          P(prevEdge ? bands[k - 1][1] : bands[k][1], x, y);
        }
        P('#46549a', x, yb2 - 1, 1, 1);
        P('#ffffff', x, yb2, 1, 44 - yb2); P('#dfe8f5', x, 42, 1, 2);        // far lip
        if ((x * 7) % 11 === 0) {                                              // icicles under the cornice
          const L = 2 + (x % 4);
          for (let i = 0; i < L; i++) P(i === L - 1 ? '#9fd8ff' : '#e6f4ff', x, yb1 + i, 1, 1);
        }
      }
    }, false);
    // ice: a shard cluster planted in a snow mound, the falling shard, the landing target
    const crystal = (P, cx, tip, base, hw) => {
      for (let y = tip; y < base; y++) {
        const w = Math.min(hw, 1 + Math.floor((y - tip) / 2));
        for (let x = cx - w + 1; x <= cx + w; x++) P(x === cx - w + 1 ? '#ffffff' : x > cx ? '#62b6e0' : '#9fd8ff', x, y);
      }
    };
    this.evPaint('ev_shard', 18, 24, P => {
      crystal(P, 4, 9, 19, 2); crystal(P, 13, 7, 19, 2); crystal(P, 8, 1, 20, 3);
      P('#ffffff', 1, 18, 16, 3); P('#dfe8f5', 2, 21, 14, 1); P('#b8c8e8', 3, 22, 12, 1);   // snow mound
      P('#ffffff', 0, 19, 1, 2); P('#ffffff', 17, 19, 1, 2);
    });
    this.evPaint('ev_shardfall', 8, 16, P => {
      for (let y = 0; y < 14; y++) {
        const w = Math.max(1, 3 - Math.floor(y / 4));
        for (let x = 4 - w; x < 4 + w; x++) P(x === 4 - w ? '#ffffff' : x >= 4 ? '#62b6e0' : '#9fd8ff', x, y);
      }
    });
    this.evPaint('ev_target', 20, 9, P => {
      for (let y = 0; y < 9; y++) for (let x = 0; x < 20; x++) {
        const d = Math.pow((x - 9.5) / 9.5, 2) + Math.pow((y - 4) / 4, 2);
        if (d > 0.62 && d <= 1) P('#e8384f', x, y);
      }
      P('#e8384f', 9, 2, 2, 5); P('#e8384f', 6, 4, 8, 1);
    }, false);
    // star (white so it can flash through colours), candy cane, the gift thief on his sled
    this.evPaint('ev_star', 15, 14, P => {
      const rows = ['......w......', '.....www.....', '.....www.....', 'wwwwwwwwwwwww', '.wwwwwwwwwww.',
        '..wwwwwwwww..', '...wwwwwww...', '...wwwwwwww..', '..wwww.wwww..', '..www...www..', '.ww.......ww.'];
      rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'w') P(x > 6 && y > 4 ? '#dcdcea' : '#ffffff', x + 1, y + 1); }));
    });
    this.evPaint('ev_candy', 10, 15, P => {
      const stripe = (x, y) => ((x + y) % 4 < 2 ? '#e8344a' : '#ffffff');
      for (let y = 4; y < 14; y++) for (let x = 5; x < 7; x++) P(stripe(x, y), x, y);
      [[3, 1], [4, 1], [5, 1], [6, 2], [7, 2], [7, 3], [6, 3], [2, 2], [2, 3], [3, 2], [2, 4], [2, 5], [3, 5]].forEach(([x, y]) => P(stripe(x, y), x, y));
      P('#ffffff', 5, 4, 1, 1);
    });
    const thief = (P, throwing) => {
      P('#f6c945', 3, 28, 27, 1); P('#f6c945', 30, 25, 1, 3); P('#f6c945', 31, 24, 1, 1);   // runners
      P('#c8323c', 2, 21, 28, 6); P('#8a1e28', 2, 21, 28, 1); P('#e8505a', 3, 22, 26, 1);   // sled
      P('#8a5a2b', 3, 10, 10, 12); P('#6b4420', 11, 10, 2, 12); P('#6b4420', 6, 8, 4, 2);   // sack
      P('#9a4ad8', 3, 4, 5, 5); P('#f6c945', 5, 4, 1, 5); P('#f6c945', 3, 6, 5, 1);         // stolen gifts
      P('#3fa060', 8, 5, 4, 4); P('#f6c945', 9, 5, 1, 4);
      P('#3a5a8a', 15, 13, 12, 8); P('#2a4068', 24, 13, 3, 8);                              // coat
      P('#e8344a', 16, 12, 10, 2); P('#ffffff', 18, 12, 1, 2); P('#ffffff', 22, 12, 1, 2);  // striped scarf
      P('#f2c9a0', 16, 4, 10, 8);                                                            // face
      P('#2b2b3a', 15, 1, 12, 4); P('#62b6e0', 15, 3, 12, 1); P('#ffffff', 20, 0, 2, 1);    // beanie + pom
      P('#111111', 15, 6, 12, 3); P('#ffffff', 17, 7, 2, 1); P('#ffffff', 22, 7, 2, 1);     // bandit mask
      P('#6b2b2b', 18, 10, 5, 1); P('#ffffff', 21, 10, 1, 1);                                // smirk
      P('#3a5a8a', 12, 14, 3, 5); P('#6b4420', 12, 19, 3, 2);                                // left arm on the sled
      if (throwing) { P('#3a5a8a', 27, 4, 3, 10); P('#6b4420', 27, 1, 3, 3); }               // right arm up
      else { P('#3a5a8a', 27, 14, 3, 5); P('#6b4420', 27, 19, 3, 2); }
    };
    this.evPaint('ev_thief0', 34, 31, P => thief(P, false));
    this.evPaint('ev_thief1', 34, 31, P => thief(P, true));
    // the dragon's pearl: a small sparkling golden orb
    this.evPaint('ev_pearl', 9, 9, P => {
      P('#e0a020', 2, 1, 5, 7); P('#e0a020', 1, 2, 7, 5); P('#f6c945', 2, 2, 5, 5); P('#fff3c4', 3, 2, 2, 2); P('#ffffff', 3, 3, 1, 1);
    });
    // ice breath beam: a vertical tile (scrolled while firing) — icy rim, glowing body, white core
    this.evPaint('ev_beam', 30, 24, P => {
      for (let y = 0; y < 24; y++) {
        const j = [0, 1, 1, 2, 1, 0, 1, 2][y % 8], c = (y * 5) % 3;
        P('#3aa8e0', 2 + j, y, 26 - 2 * j, 1);
        P('#9fd8ff', 5 + j, y, 20 - 2 * j, 1);
        P('#e6fbff', 9 + c % 2, y, 12 - (c % 2) * 2, 1);
        P('#ffffff', 12, y, 6, 1);
      }
      [[4, 3], [24, 11], [6, 17], [23, 21]].forEach(([x, y]) => { P('#ffffff', x, y, 2, 2); P('#9fd8ff', x - 1, y + 1, 1, 1); });
    }, false);
    // the giant beam covering two neighbouring lanes
    this.evPaint('ev_beam2', 76, 24, P => {
      for (let y = 0; y < 24; y++) {
        const j = [0, 1, 2, 1, 0, 2, 1, 0][y % 8], c = (y * 5) % 3;
        P('#3aa8e0', 2 + j, y, 72 - 2 * j, 1);
        P('#9fd8ff', 6 + j, y, 64 - 2 * j, 1);
        P('#e6fbff', 16 + c % 2 * 2, y, 44 - (c % 2) * 4, 1);
        P('#ffffff', 28, y, 20, 1);
      }
      [[4, 3], [70, 11], [6, 17], [69, 21], [20, 8], [55, 19]].forEach(([x, y]) => { P('#ffffff', x, y, 2, 2); P('#9fd8ff', x - 1, y + 1, 1, 1); });
    }, false);
    this.evPaint('ev_flare', 24, 24, P => {
      P('#9fd8ff', 11, 0, 2, 24); P('#9fd8ff', 0, 11, 24, 2);
      P('#9fd8ff', 7, 7, 10, 10); P('#e6fbff', 8, 8, 8, 8); P('#ffffff', 10, 10, 4, 4);
      [[4, 4], [19, 4], [4, 19], [19, 19]].forEach(([x, y]) => P('#e6fbff', x, y, 1, 1));
    }, false);
    // the ice fence the dragon breathes across a lane
    // ice fence: a cluster of crystals erupting from a snow mound (light left face, dark right face)
    this.evPaint('ev_icewall', 32, 20, P => {
      [[5, 7, 3], [12, 2, 4], [20, 0, 4], [27, 6, 3]].forEach(([cx, top, hw]) => {
        for (let y = top; y < 16; y++) {
          const half = Math.max(1, Math.round(hw * Math.min(1, (y - top) / (16 - top) * 1.8)));
          P('#e6fbff', cx - half, y, half, 1); P('#4f9fd0', cx, y, half, 1); P('#9fd8ff', cx, y, 1, 1);
        }
        P('#ffffff', cx - 1, top + 1, 1, Math.max(1, (16 - top) >> 1));
      });
      P('#f4f8ff', 1, 15, 30, 4); P('#dbe6f5', 2, 18, 28, 1); P('#ffffff', 3, 15, 26, 1);
    });
    this.evPaint('ev_goldball', 12, 12, P => {
      P('#f6c945', 2, 1, 8, 10); P('#f6c945', 1, 2, 10, 8); P('#e0a020', 6, 6, 4, 4); P('#e0a020', 3, 8, 5, 2);
      P('#fff3c4', 3, 2, 3, 3); P('#ffffff', 3, 3, 1, 1);
    });
    // galloping reindeer, two frames (legs together / apart), facing right
    const deer = (P, f) => {
      const legs = f ? [[4, 11], [6, 12], [11, 12], [13, 11]] : [[5, 11], [6, 11], [12, 11], [13, 11]];
      P('#9a6630', 3, 6, 11, 5); P('#c8955a', 4, 9, 9, 2);
      P('#9a6630', 14, 2, 3, 4); P('#e8344a', 17, 4, 1, 2); P('#ffffff', 15, 3, 1, 1);
      P('#c8955a', 13, 0, 1, 2); P('#c8955a', 15, 0, 1, 2); P('#c8955a', 12, 0, 2, 1); P('#c8955a', 15, 0, 2, 1);
      P('#ffffff', 2, 6, 2, 2);
      legs.forEach(([x, h]) => P('#6b4420', x, h, 1, 14 - h));
    };
    this.evPaint('ev_deer0', 19, 16, P => deer(P, 0));
    this.evPaint('ev_deer1', 19, 16, P => deer(P, 1));
    if (!this.anims.exists('deerRun')) this.anims.create({ key: 'deerRun', frames: [{ key: 'ev_deer0' }, { key: 'ev_deer1' }], frameRate: 10, repeat: -1 });
  },

  evInit() {
    this.starT = 0; this.starCd = 0; this.onFire = false;
    this.happyT = 0; this.fell = null;
    this.nextChasmM = 550 + rnd(0, 150);
    this.nextBossM = 1500;
    this.boss = null; this.bossPending = false; this.bossN = 0; this.beamG = null; this.beams = null;
    this.drops = [];
    this.rainbow = 0;
    this.starTrail = this.add.particles(0, 0, 'px_star', { speedY: { min: -70, max: -30 }, speedX: { min: -20, max: 20 }, lifespan: 600,
      frequency: 30, scale: { start: 1.8, end: 0 }, tint: [0xff3b4e, 0xffb13b, 0xf6c945, 0x7be08f, 0x62b6e0, 0xc38bff] }).setDepth(47);
    this.starTrail.startFollow(this.player, 0, 8); this.starTrail.stop();
  },

  // music goes fast while on fire, in story fever or under the star
  musicMood() {
    if (this.started && !this.over && !this.paused) Snd.startMusic(!!(this.fever || this.onFire || this.starT > 0 || this.happyT > 0));
  },

  // ---------------------------------------------------- spawning (endless only)
  // returns true when it placed a special segment instead of a normal row
  spawnSegment(y) {
    if (!this.endless || this.goal) return false;
    const m = this.meters(), inStage = m % 500;
    if (this.boss) { this.nextRow += 60; return true; }                       // the boss fills the slope himself
    if (this.bossPending) {                                                   // let everything already out there pass first
      const left = this.active.some(o => o && o.y > PY - 12 && ['deco', 'edge', 'prop', 'mark', 'icemark'].indexOf(o.kind) < 0);
      if (!left) { this.bossPending = false; this.startBoss(); }
      this.nextRow += 60; return true;
    }
    if (this.happyT > 0) { this.spawnHappy(y); return true; }
    if (this.starT > 0) { this.spawnPattern(y, true); return true; }
    if (m >= this.nextChasmM && inStage > 60 && inStage < 400) { this.spawnChasm(y); return true; }
    if (m >= this.nextBossM && inStage > 80 && inStage < 300) {
      this.bossPending = true; this.nextBossM = m + 1500;
      this.notice('Có kẻ đang tới gần...', FONT_COLORS.red);
      this.nextRow += 60; return true;
    }
    if (m >= 1000 && Math.random() < 0.08) { this.spawnIcicles(y); return true; }
    if (m >= 500 && Math.random() < 0.07) { this.spawnHerd(y); return true; }
    if (this.elapsed > 12 && Math.random() < 0.04) { this.spawnPattern(y, false); return true; }
    return false;
  },

  plainGift(lane, y, pat) {
    const g = this.getObj('gift', LANES[lane], y);
    g.play(pick(['gift', 'giftP', 'giftG']));
    g.pat = pat || null;
    return g;
  },

  // line / zigzag / dodge chains of candy canes (gifts during the star); candies charge the skill
  // meter, taking the whole chain steps the combo up
  spawnPattern(y, giftsOnly) {
    const d = this.diff, v = Math.max(120, this.speed);
    const kind = giftsOnly ? pick(['line', 'zig', 'zig']) : (Math.random() < 0.55 - 0.3 * d ? 'line' : pick(['zig', 'dodge']));
    const pat = giftsOnly ? null : { n: 0, got: 0 };
    let lanes, sp, block = null;
    if (kind === 'line') {
      const L = (Math.random() * 3) | 0;
      lanes = [L, L, L, L, L]; sp = Math.max(30, v * 0.16);
      if (!giftsOnly) block = { lane: pick([0, 1, 2].filter(l => l !== L)), at: 2 };
    } else if (kind === 'zig') {
      const s0 = Math.random() < 0.5 ? 0 : 2, o = 2 - s0;
      lanes = [s0, 1, o, 1, s0]; sp = clamp(v * 0.34, 44, 90);
    } else {
      const L = (Math.random() * 3) | 0, S = L === 1 ? pick([0, 2]) : 1;
      lanes = [L, S, S, S, L]; sp = clamp(v * 0.3, 38, 76);
      block = { lane: L, at: 2 };
    }
    lanes.forEach((l, i) => {
      if (giftsOnly) this.plainGift(l, y + i * sp);
      else { const c = this.getObj('candy', LANES[l], y + i * sp); c.pat = pat; pat.n++; }
    });
    if (block) this.getObj(pick(['tree', 'rock', 'snowman']), LANES[block.lane], y + block.at * sp);
    this.lastGiftLane = lanes[lanes.length - 1];
    this.prevFree = [0, 1, 2];
    this.nextRow += (lanes.length - 1) * sp + (giftsOnly ? sp : 90);
  },

  takeCandy(o, i) {
    const pat = o.pat;
    this.sparkle.explode(4, o.x, o.y);
    this.recycleAt(i);
    Snd.sfx('blip');
    this.chargeSkill();
    this.chainStep(pat);
  },

  // one more piece of a chain taken; the whole chain = one combo step up
  chainStep(pat) {
    if (pat && ++pat.got === pat.n) {
      popText(this, clamp(this.player.x, 34, W - 34), PY + 24, 'HOÀN HẢO!', { size: 10, color: FONT_COLORS.gold, sw: 3, hold: 400, depth: 121 });
      if (this.mult < this.maxCombo) {
        this.combo = Math.max(this.combo, this.mult * this.comboStep);
        this.comboUp(this.mult + 1);
      } else Snd.sfx('near');
    }
  },

  // happy hour (reward for beating a boss): no obstacles, one 6-gift chain per wave with a clear gap
  // between waves; taking a whole chain steps the combo up once
  startHappy() {
    this.happyT = 10; this.happyN = 0;
    this.notice('HAPPY HOUR! Không chướng ngại vật', FONT_COLORS.gold, true);
    Snd.sfx('fever');
    this.musicMood();
  },

  spawnHappy(y) {
    const n = this.happyN = (this.happyN || 0) + 1, sp = 28, pat = { n: 6, got: 0 };
    const L = (Math.random() * 3) | 0, s0 = Math.random() < 0.5 ? 0 : 2;
    const lanes = n % 3 === 1 ? [L, L, L, L, L, L]
      : n % 3 === 2 ? [s0, s0, 1, 1, 2 - s0, 2 - s0]
      : [1, s0, 1, 2 - s0, 1, s0];
    lanes.forEach((l, i) => { const g = this.plainGift(l, y + i * sp, pat); g.play('giftG'); });
    this.prevFree = [0, 1, 2];
    this.nextRow += (lanes.length - 1) * sp + 130;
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

  // icicle rain: a blue target ring on the snow, then an ice shard falls and plants itself there
  spawnIcicles(y) {
    const n = 4 + (Math.random() < 0.5 ? 1 : 0), sp = clamp(this.speed * 0.45, 60, 110);
    let l = (Math.random() * 3) | 0;
    for (let i = 0; i < n; i++) {
      const s = this.getObj('icemark', LANES[l], y + i * sp).setDepth(39).setAlpha(0.35);
      s.dropped = false;
      if (Math.random() < 0.5) this.plainGift(pick([0, 1, 2].filter(x => x !== l)), y + i * sp);
      l = pick([0, 1, 2].filter(x => x !== l));
    }
    if (!this.iceWarned) { this.iceWarned = true; this.notice('MƯA BĂNG! Tránh vòng xanh trên tuyết', FONT_COLORS.ice); }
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

  // ---------------------------------------------------- bosses
  // Encounters alternate: Kẻ Trộm Quà (gift thief) then Rồng Băng (ice dragon), each round a level
  // harder. Health bar: 3 hits in fight 1, then 4, 5, 6 (max); each fight attacks a bit faster.
  // Purple gifts are just points now; the only way to hurt the boss is the golden pearl both bosses
  // drop — pick it up and it flies into the boss. No timer.
  startBoss(type) {
    this.nextBossM = Math.max(this.nextBossM, this.meters() + 1500);
    const n = this.bossN = (this.bossN || 0) + 1;
    type = type || (n % 2 ? 'thief' : 'dragon');
    const level = Math.floor((n - 1) / 2);
    const hp = Math.min(6, 2 + n), reward = Math.min(125, 50 + 25 * level);
    const dragon = type === 'dragon';
    const spr = this.add.image(W / 2, H + 120, dragon ? 'bs_dragon_idle' : 'ev_thief0').setOrigin(0.5, 1)
      .setScale(dragon ? 1 : 1.5).setDepth(60);
    const label = this.add.graphics().setDepth(61);                 // segmented health bar
    // pace: each encounter attacks a bit faster (fight 1 → 1.0, fight 5+ → 0.7)
    const speed = Phaser.Math.Linear(1, 0.7, Math.min(1, (n - 1) / 4));
    this.boss = { type, level, n, spr, label, hp, maxHp: hp, reward, speed, actT: 1.4, lane: 1, moveT: 0,
      leaving: false, bombs: [], stunT: 0, ballT: 3.5, rage: false, skill: null };
    this.beamG = this.beamG || this.add.graphics().setDepth(58);
    this.tweens.add({ targets: spr, y: dragon ? H + 28 : H + 2, duration: 800, ease: 'Back.easeOut' });
    this.notice(dragon ? 'RỒNG BĂNG! Nhặt ngọc vàng để bắn' : 'KẺ TRỘM! Nhặt ngọc vàng để bắn', FONT_COLORS.red, true);
    Snd.sfx(dragon ? 'v_roar' : 'v_giggle');
    this.musicMood();
  },

  // the boss tosses something (bomb / purple gift / golden snowball) into a lane in front of him
  // is a lane busy where boss items land (something already there, or a toss just sent to it)?
  laneBusy(l) {
    const now = this.time.now, b = this.boss;
    if (b && (b.landed || []).some(x => x.lane === l && now - x.t < 600)) return true;
    return this.active.some(o => o && LANES.indexOf(Math.round(o.x)) === l && o.y > H - 150 && o.y < H - 40 &&
      ['deco', 'edge', 'prop', 'mark'].indexOf(o.kind) < 0);
  },

  bossToss(kind, lane) {
    const b = this.boss, top = b.spr.y - (b.type === 'dragon' ? 92 : 34);
    if (this.laneBusy(lane)) { const alt = [0, 1, 2].filter(l => !this.laneBusy(l)); if (!alt.length) return null; lane = pick(alt); }
    (b.landed = b.landed || []).push({ lane, t: this.time.now });
    const o = this.getObj(kind, b.spr.x, top);
    if (kind === 'gift') { o.play('giftP'); o.bossGift = true; }
    o.flying = true;
    this.tweens.add({ targets: o, x: LANES[lane], y: H - 96, duration: 400, ease: 'Quad.easeOut', onComplete: () => { o.flying = false; } });
    return o;
  },

  bossUpdate(dt) {
    const b = this.boss;
    if (!b || b.leaving) return;
    const dragon = b.type === 'dragon';
    this.bossBar(b);
    if (!dragon) b.spr.angle = Math.sin(this.time.now / 260) * 3;
    else b.spr.setScale(1 + 0.02 * Math.sin(this.time.now / 300), 1);            // wings breathe
    const pace = (b.rage ? 0.8 : 1) * b.speed;
    // stunned: no attacks
    if (b.stunT > 0) {
      b.stunT -= dt;
      if (b.stunT <= 0 && dragon) b.spr.setTexture('bs_dragon_idle');
      if (dragon) this.beamHide();
      this.bossEnd(b);
      return;
    }
    // the weapon (golden snowball / golden pearl) now and then, into a lane that isn't under attack;
    // a missed one simply comes again on the next cycle
    b.ballT -= dt;
    if (b.ballT <= 0) {
      b.ballT = rnd(3.8, 5) * Phaser.Math.Linear(1, 0.7, (b.maxHp - 3) / 3);
      const safe = [0, 1, 2].filter(l => !(b.skill && b.skill.lanes && b.skill.lanes.indexOf(l) >= 0));
      this.bossToss('pearl', pick(safe));
    }
    if (dragon) this.dragonUpdate(b, dt, pace); else this.thiefUpdate(b, dt, pace);
    this.bossEnd(b);
  },

  bossEnd(b) {
    if (b.hp <= 0 && !b.leaving) this.endBoss(true);
  },

  bossMove(b, lane) {
    b.lane = lane;
    this.tweens.add({ targets: b.spr, x: LANES[lane], duration: 380, ease: 'Sine.easeInOut' });
  },

  // Kẻ Trộm Quà: one action per beat — a bomb (often at you) or a purple gift into a bomb-free lane
  thiefUpdate(b, dt, pace) {
    b.moveT -= dt;
    if (b.moveT <= 0) { b.moveT = rnd(0.9, 1.5); this.bossMove(b, pick([0, 1, 2].filter(l => l !== b.lane))); }
    b.actT -= dt;
    if (b.actT > 0) return;
    b.actT = Phaser.Math.Linear(0.8, 0.55, this.diff) * pace;
    const now = this.time.now;
    b.bombs = b.bombs.filter(x => now - x.t < 900);
    const giftLanes = [0, 1, 2].filter(l => b.bombs.every(x => x.lane !== l));
    const doGift = giftLanes.length && (Math.random() < 0.55 - 0.05 * b.level || b.lastAct === 'bomb' && Math.random() < 0.5);
    b.spr.setTexture('ev_thief1');
    this.time.delayedCall(260, () => { if (b.spr.active) b.spr.setTexture('ev_thief0'); });
    if (doGift) { this.bossToss('gift', pick(giftLanes)); b.lastAct = 'gift'; }
    else {
      const l = Math.random() < 0.6 ? this.lane : (Math.random() * 3) | 0;
      this.bossToss('bomb', l); b.bombs.push({ lane: l, t: now }); b.lastAct = 'bomb'; Snd.sfx('tick');
    }
  },

  // Rồng Băng — three skills, always leaving a way through:
  //  ICE DROP   a target ring + a falling shard in 1 lane (round 1) or 2 lanes (later)
  //  ICE FENCE  an ice fence grows across 1 lane (round 1) or 2 lanes (later), the rest stays open
  //  ICE BREATH only on a clear slope (waits until nothing else is coming), never chained:
  //             1 s warning, then a beam up 1 lane · 2 lanes / two shots (round 2) · a sweep (round 3+)
  // Rhythm: gift, skill, gift, skill… every third skill is the breath. Enraged: drop + fence chained.
  dragonUpdate(b, dt, pace) {
    const mouthY = b.spr.y - 94;
    if (!b.skill || b.skill.phase !== 'fire') {          // wings flap while it isn't breathing
      b.flapT = (b.flapT || 0) + dt;
      const k = b.spr.texture.key;
      if (k === 'bs_dragon_idle' || k === 'bs_dragon_flap') b.spr.setTexture(Math.floor(b.flapT * 4) % 2 ? 'bs_dragon_flap' : 'bs_dragon_idle');
    }
    const sk = b.skill;
    if (sk) { this.dragonBreath(b, sk, dt, mouthY); return; }
    this.beamHide();
    b.actT -= dt;
    if (b.actT > 0) return;
    b.step = (b.step || 0) + 1;
    if (b.step % 2) {                                          // spit a gift into a free lane
      const free = [0, 1, 2].filter(x => !this.laneBusy(x));
      if (free.length) { const l = pick(free); this.bossMove(b, l); this.time.delayedCall(200, () => { if (this.boss === b && !b.leaving && b.stunT <= 0 && !b.skill) this.bossToss('gift', l); }); }
      b.actT = 0.6 * pace;
      return;
    }
    b.skillN = (b.skillN || 0) + 1;
    if (b.skillN % 3 === 0) {                                  // the breath: wait for a clear slope
      if (this.slopeClear()) { this.dragonStartBreath(b); return; }
      b.skillN--; b.step--; b.actT = 0.25; return;
    }
    const kind = b.skillN % 3 === 1 ? 'drop' : 'fence';
    this.dragonHazard(b, kind);
    if (b.rage) this.time.delayedCall(550 * pace, () => { if (this.boss === b && !b.leaving && b.stunT <= 0 && !b.skill) this.dragonHazard(b, kind === 'drop' ? 'fence' : 'drop'); });
    b.actT = (b.rage ? 1.1 : 0.7) * pace;
  },

  // nothing dangerous between the rider and the dragon (so the breath is the only thing to dodge)
  slopeClear() {
    return !this.active.some(o => o && o.y > PY - 16 && o.y < H + 40 &&
      ['icemark', 'icicle', 'icewall', 'bomb', 'tree', 'rock', 'snowman', 'log', 'ball'].indexOf(o.kind) >= 0);
  },

  dragonHazard(b, kind) {
    const two = b.level >= 1 && Math.random() < 0.6;
    const pickLanes = () => {                                  // 1 or 2 lanes, never all three
      const l = Math.random() < 0.6 ? this.lane : (Math.random() * 3) | 0;
      if (!two) return [l];
      return [l, pick([0, 1, 2].filter(x => x !== l))];
    };
    const lanes = pickLanes();
    this.bossMove(b, lanes[0]);
    if (kind === 'drop') {
      lanes.forEach(l => { const s = this.getObj('icemark', LANES[l], H + 10).setDepth(39).setAlpha(0.35); s.dropped = false; });
      Snd.sfx('tick');
    } else {
      Snd.sfx('v_roar');
      lanes.forEach(l => {
        const f = this.getObj('icewall', LANES[l], H - 40);
        f.setScale(1, 0.1);
        this.tweens.add({ targets: f, scaleY: 1, duration: 260, ease: 'Back.easeOut' });
        this.puff.explode(8, LANES[l], H - 40);
      });
    }
  },

  dragonStartBreath(b) {
    const l = Math.random() < 0.65 ? this.lane : (Math.random() * 3) | 0, r = b.level;
    let sk;
    if (r >= 2 && Math.random() < 0.5) {
      const to = l === 0 ? 1 : l === 2 ? 1 : pick([0, 2]);
      sk = { type: 'sweep', from: l, to, lanes: [l, to] };
    } else if (r >= 1 && Math.random() < 0.5) {
      sk = { type: 'breath', lanes: l === 1 ? [1, pick([0, 2])] : [l, 1], giant: true };   // always two neighbouring lanes
    } else if (r >= 1) {
      sk = { type: 'breath', lanes: [l], again: pick([0, 1, 2].filter(x => x !== l)) };
    } else sk = { type: 'breath', lanes: [l] };
    sk.phase = 'charge'; sk.t = 1.0;
    b.skill = sk;
    if (sk.giant) {                                 // stand between the two lanes
      sk.x = (LANES[sk.lanes[0]] + LANES[sk.lanes[1]]) / 2;
      this.tweens.add({ targets: b.spr, x: sk.x, duration: 380, ease: 'Sine.easeInOut' });
    } else this.bossMove(b, l);
    b.spr.setTexture('bs_dragon_charge');
    Snd.sfx('tick');
  },

  // the beam pieces: a scrolling pixel tile per lane, a flare at the mouth; the warning is a thin
  // blinking line with ▼ marks under the HUD
  beamParts(i, giant) {
    this.beams = this.beams || [];
    const key = giant ? 'ev_beam2' : 'ev_beam';
    if (this.beams[i] && this.beams[i].tile.texture.key !== key) { this.beams[i].tile.destroy(); this.beams[i].flare.destroy(); this.beams[i] = null; }
    if (!this.beams[i]) {
      this.beams[i] = {
        tile: this.add.tileSprite(0, 24, giant ? 76 : 30, 100, key).setOrigin(0.5, 0).setDepth(58).setVisible(false),
        flare: this.add.image(0, 0, 'ev_flare').setDepth(59).setVisible(false)
      };
    }
    return this.beams[i];
  },
  beamHide() {
    (this.beams || []).forEach(p => { p.tile.setVisible(false); p.flare.setVisible(false); });
    if (this.beamG) this.beamG.clear();
  },

  dragonBreath(b, sk, dt, mouthY) {
    sk.t -= dt;
    const g = this.beamG; g.clear();
    if (sk.phase === 'charge') {
      this.beamHide();
      const on = Math.floor(this.time.now / 110) % 2 === 0;
      const xs = sk.type === 'sweep' ? [LANES[sk.from]] : sk.lanes.map(l => LANES[l]);
      xs.forEach(x => {                              // a blinking dotted line + ▼ marks down the lane
        for (let y = 30; y < mouthY - 6; y += 6) g.fillStyle(0xff4a5e, on ? 1 : 0.5).fillRect(x, y, 2, 3);
        for (let y = 34; y < mouthY - 20; y += 70) g.fillStyle(0xff4a5e, on ? 1 : 0.6).fillTriangle(x - 6, y, x + 7, y, x + 0.5, y + 7);
      });
      if (sk.type === 'sweep') {
        const dir = Math.sign(LANES[sk.to] - LANES[sk.from]), x0 = LANES[sk.from];
        for (let k = 0; k < 3; k++) { const ax = x0 + dir * (10 + k * 7); g.fillStyle(0xff4a5e, on ? 1 : 0.5).fillTriangle(ax, 40, ax, 48, ax + dir * 5, 44); }
      }
      const flare = this.beamParts(0).flare;                    // the mouth glows brighter as it charges
      flare.setVisible(true).setPosition(b.spr.x, mouthY + 2).setScale((sk.giant ? 0.6 : 0.4) + (sk.giant ? 1.2 : 0.8) * (1 - Math.max(0, sk.t))).setAlpha(0.9);
      if (Math.random() < dt * 25) this.sparkle.explode(1, b.spr.x + rnd(-12, 12), mouthY + rnd(-8, 8));
      if (sk.t <= 0) {
        sk.phase = 'fire'; sk.t = sk.type === 'sweep' ? 0.9 : 0.5; sk.dur = sk.t; sk.hit = false;
        b.spr.setTexture('bs_dragon_breath'); Snd.sfx('v_roar'); Snd.hiss(sk.t, 0.1, 0, 2500);
      }
      return;
    }
    let xs = sk.giant ? [sk.x] : sk.lanes.map(l => LANES[l]);
    if (sk.type === 'sweep') {
      const f = 1 - Math.max(0, sk.t) / sk.dur;
      xs = [Phaser.Math.Linear(LANES[sk.from], LANES[sk.to], Phaser.Math.Easing.Sine.InOut(f))];
      b.spr.x = xs[0];
    }
    const grow = Math.min(1, (sk.dur - sk.t) / 0.08);              // shoots up fast, then holds
    xs.forEach((x, i) => {
      const p = this.beamParts(i, sk.giant), len = (mouthY - 24) * grow;
      p.tile.setVisible(true).setPosition(x, mouthY - len).setSize(sk.giant ? 76 : 30, Math.max(1, len));
      p.tile.tilePositionY += dt * 500;
      p.tile.setAlpha(0.88 + 0.12 * Math.sin(this.time.now / 30));
      p.flare.setVisible(true).setPosition(x, mouthY + 2).setScale((sk.giant ? 1.8 : 1.1) + 0.15 * Math.sin(this.time.now / 40)).setAlpha(1);
      if (Math.random() < dt * 40) this.sparkle.explode(1, x + rnd(sk.giant ? -36 : -14, sk.giant ? 36 : 14), rnd(30, mouthY));
    });
    for (let i = xs.length; i < (this.beams || []).length; i++) { this.beams[i].tile.setVisible(false); this.beams[i].flare.setVisible(false); }
    const reach = sk.giant ? 37 : 15;
    if (!sk.hit && !this.devGod && this.jumpT <= 0 && this.invuln <= 0 && xs.some(x => Math.abs(this.player.x - x) < reach)) {
      sk.hit = true;
      this.hit({ kind: 'beam', x: this.player.x, y: PY, hit: false, angle: 0, setVisible() {} });
    }
    if (sk.t <= 0) {
      this.beamHide();
      b.skill = null; b.spr.setTexture('bs_dragon_idle');
      if (sk.again !== undefined) {                             // round 2: a second quick shot
        b.skill = { type: 'breath', phase: 'charge', t: 0.7, lanes: [sk.again] };
        this.bossMove(b, sk.again); b.spr.setTexture('bs_dragon_charge'); return;
      }
      const free = [0, 1, 2].filter(l => !this.laneBusy(l));
      if (free.length) this.time.delayedCall(150, () => { if (this.boss === b && !b.leaving) this.bossToss('gift', pick(free)); });
      b.actT = 0.7;
    }
  },

  // health bar: one red notch per hit left, drawn above the boss
  bossBar(b) {
    const dragon = b.type === 'dragon';
    const x = dragon ? clamp(b.spr.x + (b.spr.x > W / 2 ? -40 : 40), 30, W - 30) : b.spr.x;
    const y = dragon ? b.spr.y - 90 : b.spr.y - 58;
    const sw = 8, gap = 1, wTot = b.maxHp * (sw + gap) - gap, x0 = Math.round(x - wTot / 2), y0 = Math.round(y);
    const g = b.label; g.clear();
    g.fillStyle(0x1a1030, 1).fillRect(x0 - 2, y0 - 2, wTot + 4, 9);
    for (let i = 0; i < b.maxHp; i++) {
      const on = i < b.hp, xx = x0 + i * (sw + gap);
      g.fillStyle(on ? (b.rage ? 0xff9a3c : 0xe8384f) : 0x4a3a5c, 1).fillRect(xx, y0, sw, 5);
      if (on) g.fillStyle(0xffffff, 0.45).fillRect(xx, y0, sw, 1);
    }
  },

  // picking up the weapon: it flies from the rider into the boss — one notch off, a knock-back and a 1 s stun
  bossHit(kind) {
    const b = this.boss;
    if (!b || b.leaving) return;
    const dragon = b.type === 'dragon';
    const p = this.add.image(this.player.x, PY - 6, kind === 'pearl' ? 'ev_pearl' : 'ev_goldball').setDepth(62).setScale(1.4);
    Snd.sfx('jump');
    this.tweens.add({ targets: p, x: b.spr.x, y: b.spr.y - (dragon ? 70 : 34), angle: 360, duration: 320, ease: 'Quad.easeIn',
      onUpdate: () => { if (Math.random() < 0.6) this.hudSpark.emitParticleAt(p.x, p.y, 1); },
      onComplete: () => {
        p.destroy();
        if (this.boss !== b || b.leaving) return;
        b.hp--;
        Snd.sfx('boom');
        this.blast.explode(18, b.spr.x, b.spr.y - (dragon ? 70 : 34));
        this.sparkle.explode(10, b.spr.x, b.spr.y - (dragon ? 70 : 34));
        b.spr.setTintFill(0xffffff);
        this.time.delayedCall(90, () => { if (b.spr.active) { b.spr.clearTint(); if (b.rage) b.spr.setTint(0xffc0d0); } });
        this.tweens.add({ targets: b.spr, y: b.spr.y + 8, duration: 90, yoyo: true });
        this.tweens.add({ targets: b.label, alpha: 0.3, duration: 70, yoyo: true, repeat: 2 });
        if (b.hp <= 0) { this.endBoss(true); return; }
        b.stunT = 1; b.skill = null; b.flapT = 0;
        this.beamHide();
        if (dragon) b.spr.setTexture('bs_dragon_stun');
        if (b.hp === 1) {                          // last notch: enraged
          b.rage = true; b.spr.setTint(0xffc0d0);
          this.notice(dragon ? 'Rồng nổi giận! Còn 1 đòn' : 'Kẻ trộm nổi điên! Còn 1 đòn', FONT_COLORS.red);
        }
      } });
  },

  endBoss(won) {
    const b = this.boss; b.leaving = true; b.skill = null; this.beamHide();
    if (this.beamG) this.beamG.clear();
    const name = b.type === 'dragon' ? 'RỒNG BĂNG' : 'KẺ TRỘM';
    if (won) {
      Snd.sfx('win');
      for (let i = 0; i < 3; i++) this.time.delayedCall(i * 160, () => this.confetti.explode(26, rnd(40, W - 40), H - 60));
      this.earn(b.reward, this.player.x, PY - 24);
      // round 2: a one-run item; round 3+: a chest (extra gifts + an item)
      let extra = '';
      if (b.level >= 1 && !this.trial) {
        const it = pick(ITEMS.filter(x => Prog.stock(x.id) < ITEM_MAX)) || null;
        if (it) { store.set('cj_it_' + it.id, String(Prog.stock(it.id) + 1)); extra = ' + ' + it.name; }
      }
      if (b.level >= 2) { this.earn(50, this.player.x, PY - 40); extra = ' + RƯƠNG 50 quà' + extra; }
      this.notice('HẠ GỤC ' + name + '! +' + b.reward + ' quà' + extra, FONT_COLORS.green, true);
      if (b.type === 'dragon') b.spr.setTexture('bs_dragon_stun'); else this.tweens.add({ targets: b.spr, angle: 540, duration: 700 });
      this.time.delayedCall(1600, () => { if (!this.over) this.startHappy(); });
    } else { this.notice(name + ' đã bỏ đi...', FONT_COLORS.white, true); Snd.sfx(b.type === 'dragon' ? 'v_roar' : 'v_giggle'); }
    b.label.clear();
    this.tweens.add({ targets: b.spr, y: '+=140', alpha: 0, duration: 800, ease: 'Quad.easeIn',
      onComplete: () => { b.spr.destroy(); b.label.destroy(); if (this.boss === b) this.boss = null; this.musicMood(); } });
    this.nextRow = this.dist + 60;
  },

  // falling into a chasm: the rider rides with the crevasse (it keeps scrolling), tips over the lip,
  // then tumbles down — shrinking, spinning and fading into the dark — with snow crumbling after him
  fallInto(o, px) {
    const p = this.player, hero = this.hero;
    this.tweens.killTweensOf(p);
    if (this.laneTween) this.laneTween.stop();
    this.fell = { o, off: (hero ? this.baseY : PY) - o.y, sink: 0 };
    this.shadow.setVisible(false);
    Snd.sfx('fall');
    this.puff.explode(8, px, PY + 4);
    const dir = Math.random() < 0.5 ? -1 : 1, f = this.fell;
    if (hero) p.anims.stop();
    // 1) a tiny hop off the lip, tipping forward
    this.tweens.add({ targets: f, sink: -4, duration: 140, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: p, angle: dir * 30, duration: 140, ease: 'Quad.easeOut', onComplete: () => {
      // 2) the drop: down into the middle of the crevasse, smaller, darker, gone
      this.tweens.add({ targets: f, sink: 10, duration: 900, ease: 'Quad.easeIn' });
      this.tweens.add({ targets: p, angle: dir * 300, scale: 0.12, duration: 900, ease: 'Quad.easeIn' });
      this.tweens.add({ targets: p, alpha: 0, delay: 560, duration: 340 });
      const dark = { k: 0 };
      this.tweens.add({ targets: dark, k: 1, duration: 800, onUpdate: () => {
        const c = Math.round(255 - 170 * dark.k); p.setTint(Phaser.Display.Color.GetColor(c, c, Math.min(255, c + 30)));
      } });
      // snow crumbling off the lip after him
      for (let i = 0; i < 5; i++) this.time.delayedCall(60 + i * 90, () => {
        const s = this.add.image(px + rnd(-10, 10), o.y - 8, 'px_star').setTint(0xf2f6fc).setDepth(49).setScale(rnd(1, 2));
        this.tweens.add({ targets: s, y: s.y + 14, scale: 0.2, alpha: 0, duration: 420, ease: 'Quad.easeIn',
          onComplete: () => s.destroy() });
      });
    } });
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
    // only flying states get you over (ghost, snowball, star, dev god); shields, extra lives and revive don't help
    if ((this.ab && (this.ab.type === 'ghost' || this.ab.type === 'snowball')) || this.starT > 0 || this.devGod) { hop(); return; }
    // fall: lose a life, drop down the crevasse and pop back up on the far lip
    // (only the scale is animated: killing the player's other tweens used to freeze a lane change
    // half way, leaving the rider stuck between two lanes and crashing into everything)
    this.fallInto(o, px);
    this.lives = 0; this.updateHearts();
    this.gameOver();
  },

  // fly: up and bigger, shadow shrinks; jumpT makes everything below pass harmlessly
  launch(air, fromRamp) {
    this.jumpT = Math.max(this.jumpT, air);
    Snd.sfx(fromRamp ? 'jump' : 'near');
    const half = air * 500;
    this.tweens.add({ targets: this.player, y: this.baseY - 18, scale: 1.35, duration: half, yoyo: true, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: this.shadow, scale: 0.55, duration: half, yoyo: true });
    if (fromRamp) this.sparkle.explode(8, this.player.x, PY + 8);
    this.time.delayedCall(air * 1000, () => { if (!this.over) { this.puff.explode(10, this.player.x, PY + 10); Snd.sfx('smash'); } });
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
      ['SAO', room(() => this.getObj('star', LANES[this.lane], H - 40))],
      ['QUÀ TO', room(() => { const b = this.getObj('biggift', LANES[this.lane], H - 40); b.play('gift'); })],
      ['XẾP HÌNH', room(y => this.spawnPattern(y, false))],
      ['HAPPY HOUR', () => this.startHappy()],
      ['MƯA BĂNG', room(y => this.spawnIcicles(y))],
      ['TUẦN LỘC', room(y => this.spawnHerd(y))],
      ['TRỘM', room(() => { if (!this.boss) { this.bossPending = false; this.startBoss('thief'); } })],
      ['RỒNG', room(() => { if (!this.boss) { this.bossPending = false; this.startBoss('dragon'); } })],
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
    // ice: the target ring pulses as it nears, then a shard falls and plants itself in the snow
    const pulse = 0.5 + 0.5 * Math.sin(this.time.now / 90);
    for (let i = this.active.length - 1; i >= 0; i--) {
      const s = this.active[i];
      if (!s) continue;
      if (s.kind === 'pearl') {                        // the pearl twinkles gold
        s.setScale(s.base * (1 + 0.12 * Math.sin(this.time.now / 110)));
        if (Math.random() < dt * 8) this.sparkle.explode(1, s.x + rnd(-6, 6), s.y + rnd(-6, 6));
        continue;
      }
      if (s.kind === 'star') {                         // the star flashes through the rainbow
        const cols = [0xff3b4e, 0xffb13b, 0xf6c945, 0x7be08f, 0x62b6e0, 0xc38bff];
        s.setTint(cols[Math.floor(this.time.now / 90) % cols.length]).setScale(s.base * (1 + 0.08 * Math.sin(this.time.now / 120)));
        if (Math.random() < dt * 5) this.sparkle.explode(1, s.x + rnd(-8, 8), s.y + rnd(-8, 8));
        continue;
      }
      if (s.kind !== 'icemark' || s.dropped) continue;
      if (s.y < PY + 290) s.setAlpha(0.45 + 0.5 * pulse);
      if (s.y < PY + 215) {
        s.dropped = true;
        const ic = this.getObj('icicle', s.x, s.y - 6).setVisible(false);
        ic.hit = true; ic.drop = 90; ic.mark = s;          // harmless while falling
        ic.fall = this.add.image(s.x, s.y - 96, 'ev_shardfall').setDepth(45).setScale(1.5);
        this.drops.push(ic);
        Snd.sfx('fall');
      }
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const ic = this.drops[i];
      if (!ic.active || ic.kind !== 'icicle') { if (ic.fall) ic.fall.destroy(); this.drops.splice(i, 1); continue; }
      ic.drop -= dt * 360;
      ic.fall.setPosition(ic.x, ic.y - Math.max(0, ic.drop) - 6);
      if (ic.drop <= 0) {
        ic.fall.destroy(); ic.fall = null;
        ic.setVisible(true); ic.hit = false; this.drops.splice(i, 1);
        if (ic.mark && ic.mark.active) ic.mark.setVisible(false);
        this.puff.explode(10, ic.x, ic.y + 6); Snd.sfx('smash');
        this.tweens.add({ targets: ic, scaleY: { from: 0.6, to: 1 }, duration: 160, ease: 'Back.easeOut' });
      }
    }
    if (this.happyT > 0) {
      this.happyT -= dt;
      if (this.happyT <= 0) { this.notice('Hết Happy Hour!', FONT_COLORS.white); this.musicMood(); }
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
