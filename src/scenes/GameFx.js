// ================================================================ GAME: pickup & power-up effects
// Mixed into the Game scene (kept apart so Game.js stays about gameplay). Everything here is
// pixel-style and calm: no screen flashes or shakes.
const POWER_ICON = { magnet: 'ic_magnet', slow: 'ic_slow', double: 'ic_x2', shield: 'ic_shield', life: 'heart' };
const ROLL_ICONS = ['ic_magnet', 'ic_slow', 'ic_x2', 'ic_shield', 'heart'];
const HUD_GIFT = { x: 56, y: 9 };

Object.assign(Game.prototype, {
  fxTextures() {
    if (this.textures.exists('bubble')) return;
    const g = this.make.graphics({ add: false });               // shield bubble
    g.fillStyle(0xbfefff, 0.16).fillCircle(15, 15, 14);
    g.lineStyle(1, 0xffffff, 0.75).strokeCircle(15, 15, 13.5);
    g.fillStyle(0xffffff, 0.85).fillRect(8, 7, 3, 2).fillRect(7, 9, 2, 2);
    g.generateTexture('bubble', 30, 30); g.destroy();
  },

  fxInit() {
    this.trails = []; this.trailT = 0;
    this.streak = 0; this.streakT = 0;
    this.rolling = null;
    this.fxTime = 0;
    this.fxG = this.add.graphics().setDepth(55);                              // magnet orbit, vacuum swirl
    this.headIcon = this.add.image(0, 0, 'ic_magnet').setDepth(57).setVisible(false);
    this.hudSpark = this.add.particles(0, 0, 'conf', { frame: ['c1', 'c4'], speed: { min: 20, max: 50 }, lifespan: 350, scale: { start: 1, end: 0 }, emitting: false }).setDepth(103);
    this.shards = this.add.particles(0, 0, 'flake', { speed: { min: 50, max: 130 }, lifespan: 520, scale: { start: 1.6, end: 0 }, tint: [0xbfefff, 0xffffff, 0x62b6e0], emitting: false }).setDepth(71);
    // "slow" power: the whole slope takes a faint purple, dusk-like tint (under the objects)
    this.vig = [this.add.rectangle(0, 0, W, H, 0x8e4fd1, 1).setOrigin(0).setDepth(3).setAlpha(0)];
    // HUD slot for the timed power-up: icon + a border that runs out like a clock
    if (this.endless) {
      const c = this.add.container(W - 17, 41).setDepth(101).setVisible(false);
      const bg = this.add.graphics();
      bg.fillStyle(hex(PAL.k), 0.92).fillRect(-11, -11, 22, 22);
      bg.fillStyle(hex('#3a2458')).fillRect(-11, -11, 22, 2).fillRect(-11, 9, 22, 2).fillRect(-11, -9, 2, 18).fillRect(9, -9, 2, 18);
      this.pslotIcon = this.add.image(0, 0, 'ic_magnet');
      this.pslotB = this.add.graphics();
      c.add([bg, this.pslotIcon, this.pslotB]);
      this.pslot = c;
    }
  },

  // ---------------------------------------------------- gifts
  giftChime() {
    this.streak = Math.min(this.streak + 1, 12); this.streakT = 1.6;
    Snd.sfx('gift', this.streak - 1);
  },

  // a copy of the gift arcs up into the gift counter, which bounces when it lands
  flyGift(key, x, y) {
    const img = this.add.image(x, y, key).setDepth(110);
    const cx = x + (HUD_GIFT.x - x) * 0.25, cy = Math.max(30, y - 46), st = { t: 0 };
    this.tweens.add({
      targets: st, t: 1, duration: 420, ease: 'Quad.easeIn',
      onUpdate: () => {
        const t = st.t, u = 1 - t;
        img.x = u * u * x + 2 * u * t * cx + t * t * HUD_GIFT.x;
        img.y = u * u * y + 2 * u * t * cy + t * t * HUD_GIFT.y;
        img.setScale(1 - 0.25 * t);
      },
      onComplete: () => {
        img.destroy();
        if (!this.hudGift || !this.hudGift.active) return;
        this.tweens.killTweensOf(this.hudGift); this.hudGift.setScale(1);
        this.tweens.add({ targets: this.hudGift, scale: 1.5, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
        this.hudSpark.explode(5, HUD_GIFT.x, HUD_GIFT.y);
      }
    });
  },

  // ---------------------------------------------------- mystery box: a little slot machine above the rider
  rollPower(type) {
    if (this.rolling) this.finishRoll();
    const c = this.add.container(this.player.x, PY - 28).setDepth(115).setScale(0);
    const bg = this.add.graphics();
    bg.fillStyle(hex(PAL.k)).fillRect(-11, -11, 22, 22);
    bg.fillStyle(hex(PAL.y)).fillRect(-10, -10, 20, 1).fillRect(-10, 9, 20, 1).fillRect(-10, -10, 1, 20).fillRect(9, -10, 1, 20);
    bg.fillStyle(hex(PAL.Y)).fillRect(-1, 11, 2, 3);
    const ic = this.add.image(0, 0, 'ic_q');
    c.add([bg, ic]);
    this.tweens.add({ targets: c, scale: 1, duration: 140, ease: 'Back.easeOut' });
    const roll = this.rolling = { c, ic, type, applied: false };
    let k = Math.floor(Math.random() * ROLL_ICONS.length), delay = 45;
    const step = () => {
      if (this.rolling !== roll) return;
      if (delay > 160) {                                   // stop on the prize
        ic.setTexture(POWER_ICON[type]);
        Snd.sfx('rollstop');
        this.tweens.add({ targets: c, scale: 1.3, duration: 110, yoyo: true });
        this.applyPower(type); roll.applied = true;
        this.time.delayedCall(520, () => this.finishRoll(roll));
        return;
      }
      k++; ic.setTexture(ROLL_ICONS[k % ROLL_ICONS.length]);
      Snd.sfx('roll');
      delay *= 1.22;
      this.time.delayedCall(delay, step);
    };
    this.time.delayedCall(delay, step);
  },

  finishRoll(roll = this.rolling) {
    if (!roll) return;
    if (!roll.applied && !this.over) { roll.applied = true; this.applyPower(roll.type); }
    if (this.rolling === roll) this.rolling = null;
    const c = roll.c;
    this.tweens.add({ targets: c, alpha: 0, y: c.y - 8, duration: 220, onComplete: () => c.destroy() });
  },

  cancelRoll() {
    if (!this.rolling) return;
    this.rolling.c.destroy(); this.rolling = null;
  },

  applyPower(type) {
    if (this.over) return;
    const P = POWERS[type], boost = this.cardBoost;
    this.cardBoost = false;
    Snd.sfx('pw_' + type);
    if (type === 'shield') { this.addShield(); return; }
    this.pop(P.name, { size: 16, color: P.color, sw: 4, hold: 700 });
    if (type === 'life') { this.flyHeart(); return; }
    this.endPower();
    const dur = P.dur * (this.powMul || 1) * (boost ? 1.25 : 1);
    this.power = { type, t: dur, dur };
    this.headIcon.setTexture(POWER_ICON[type]).setVisible(true).setScale(0);
    this.tweens.add({ targets: this.headIcon, scale: 1, duration: 200, ease: 'Back.easeOut' });
    this.pslotIcon.setTexture(POWER_ICON[type]);
    this.pslot.setVisible(true).setScale(0).setAlpha(1);
    this.tweens.add({ targets: this.pslot, scale: 1, duration: 200, ease: 'Back.easeOut' });
    if (type === 'slow') {
      this.tweens.add({ targets: this.vig, alpha: 0.14, duration: 400 });
      this.speedLines.timeScale = 0.45;
    }
  },

  endPower() {
    if (!this.power) return;
    const type = this.power.type;
    this.power = null;
    this.headIcon.setVisible(false);
    if (this.pslot) this.tweens.add({ targets: this.pslot, alpha: 0, duration: 200, onComplete: () => this.pslot.setVisible(false).setAlpha(1) });
    if (type === 'slow') {
      this.tweens.add({ targets: this.vig, alpha: 0, duration: 400 });
      this.speedLines.timeScale = 1;
    }
  },

  // +1 life: a heart flies from the rider into its place on the health bar
  flyHeart() {
    const slot = Math.min(this.lives, 4);
    this.lives++;
    const tx = 7 + slot * 9, ty = 9;
    const h = this.add.image(this.player.x, PY - 12, 'heart').setDepth(110).setScale(2);
    this.tweens.add({ targets: h, scale: 1.4, duration: 160, ease: 'Back.easeOut' });
    this.tweens.add({
      targets: h, x: tx, y: ty, scale: 1, delay: 180, duration: 480, ease: 'Cubic.easeIn',
      onComplete: () => {
        h.destroy(); this.updateHearts(); Snd.sfx('heartin');
        const hh = this.hearts[slot];
        if (hh) { hh.setScale(1); this.tweens.add({ targets: hh, scale: 1.8, duration: 120, yoyo: true }); }
        this.hudSpark.explode(6, tx, ty);
      }
    });
  },

  // shield bubble appears with a little pop; breaking it scatters ice shards
  shieldGainFx() {
    const r = this.shields > 1 ? this.ring2 : this.ring;
    const s = r.scaleX || 1;
    r.setScale(0);
    this.tweens.add({ targets: r, scale: s, duration: 220, ease: 'Back.easeOut' });
  },
  shieldBreakFx() {
    const b = this.add.image(this.player.x, this.ring.y, 'bubble').setDepth(72);
    this.tweens.add({ targets: b, scale: 1.7, alpha: 0, duration: 260, ease: 'Quad.easeOut', onComplete: () => b.destroy() });
    this.shards.explode(18, this.player.x, this.ring.y);
  },

  // ---------------------------------------------------- per-frame
  fxUpdate(dt, mv, px) {
    this.fxTime += dt;
    const T = this.fxTime;
    if (this.streakT > 0) { this.streakT -= dt; if (this.streakT <= 0) this.streak = 0; }
    if (this.rolling) this.rolling.c.x = px;

    // trails left behind on the snow (ghost afterimages, snowball tracks) scroll with the world
    for (let i = this.trails.length - 1; i >= 0; i--) {
      const tr = this.trails[i];
      tr.o.y -= mv; tr.life -= dt;
      if (tr.life <= 0) { tr.o.destroy(); this.trails.splice(i, 1); continue; }
      tr.o.setAlpha(tr.a * tr.life / tr.max);
    }
    const ab = this.ab && !this.over ? this.ab.type : null;
    this.trailT -= dt;
    if (ab === 'ghost' && this.trailT <= 0) {
      this.trailT = 0.07;
      const g = this.add.image(px, this.player.y, this.player.texture.key, this.player.frame.name)
        .setDepth(49).setTint(0xc38bff).setFlipX(this.player.flipX).setAngle(this.player.angle);
      this.trails.push({ o: g, life: 0.32, max: 0.32, a: 0.4 });
    } else if (ab === 'snowball' && this.trailT <= 0) {
      this.trailT = 0.03;
      for (const dx of [-4, 4]) {
        const m = this.add.image(px + dx, PY + 14, 'flake').setDepth(44).setScale(1.5, 2).setTint(0xc9d6ee);
        this.trails.push({ o: m, life: 0.9, max: 0.9, a: 0.9 });
      }
    }

    // magnet orbit / vacuum swirl, drawn as single pixels
    const g = this.fxG; g.clear();
    const magnet = this.power && this.power.type === 'magnet' && !this.over;
    if (magnet) {
      for (let i = 0; i < 6; i++) {
        const a = T * 3 + i * Math.PI / 3;
        g.fillStyle(i % 2 ? hex(PAL.p) : hex(PAL.R), 0.95).fillRect(Math.round(px + Math.cos(a) * 15) - 1, Math.round(PY + 2 + Math.sin(a) * 15) - 1, 2, 2);
      }
    }
    if (ab === 'vacuum') {
      for (let j = 0; j < 3; j++) for (let k = 0; k < 7; k++) {
        const a = -T * 7 + j * 2.094 + k * 0.42, r = 28 - k * 2.8;
        g.fillStyle(k % 2 ? hex(PAL.G) : hex('#62b6e0'), 0.95 - k * 0.09)
          .fillRect(Math.round(px + Math.cos(a) * r) - 1, Math.round(PY + 18 + Math.sin(a) * r * 0.6) - 1, 2, 2);
      }
    }

    // badge above the rider for the running power-up
    if (this.headIcon.visible) { this.headIcon.x = px; this.headIcon.y = Math.round(PY - 22 + Math.sin(T * 4) * 1.5); }

    // HUD slot: a border that runs out clockwise; the last 2 seconds turn red and pulse slowly
    if (this.power && this.pslot) {
      const p = this.power, f = clamp(p.t / p.dur, 0, 1), low = p.t < 2;
      const col = low ? hex(PAL.R) : hex(POWERS[p.type].color);
      const b = this.pslotB; b.clear(); b.fillStyle(col, 1);
      let len = f * 80;                                                  // perimeter of the 20×20 frame
      const seg = (x, y, w, h) => { b.fillRect(x, y, w, h); };
      const runs = [[0, -10, 1, 0, 10], [10, -10, 0, 1, 20], [10, 10, -1, 0, 20], [-10, 10, 0, -1, 20], [-10, -10, 1, 0, 10]];
      for (const [x0, y0, dx, dy, n] of runs) {
        if (len <= 0) break;
        const d = Math.min(n, len); len -= d;
        if (dx) seg(dx > 0 ? x0 : x0 - d, y0 - 1, d, 2); else seg(x0 - 1, dy > 0 ? y0 : y0 - d, 2, d);
      }
      this.pslot.setScale(low ? 1 + 0.06 * Math.sin(T * 7) : 1);
    }
  }
});
