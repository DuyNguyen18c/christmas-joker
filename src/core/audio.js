// ---------------------------------------------------------------- audio (WebAudio synth, no files)
const NOTE = { C3: 131, D3: 147, E3: 165, F3: 175, G2: 98, G3: 196, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const noteF = n => 440 * Math.pow(2, (SEMI[n.slice(0, -1)] + 12 * (+n.slice(-1) + 1) - 69) / 12);
const Snd = {
  ctx: null, master: null, noise: null, timer: null, song: null,
  muted: store.get('cj_muted', '0') === '1',
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.6;
        this.master.connect(this.ctx.destination);
        const n = (this.ctx.sampleRate * 0.6) | 0;
        this.noise = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const b = this.ctx.createBufferSource(); // iOS warm-up
        b.buffer = this.ctx.createBuffer(1, 1, 22050); b.connect(this.ctx.destination); b.start(0);
      }
      if (this.ctx.state !== 'running') this.ctx.resume();
    } catch (e) { /* audio unavailable */ }
  },
  tone(f, dur, type = 'square', vol = 0.15, at = 0, to = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + Math.max(0, at);
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    if (type === 'pulse12' || type === 'pulse25') o.setPeriodicWave(this.pulse(type === 'pulse12' ? 0.125 : 0.25));
    else o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  },
  // narrow pulse waves (the classic thin 8-bit lead), built once from a Fourier series
  pulse(duty) {
    this.waves = this.waves || {};
    if (!this.waves[duty]) {
      const N = 32, re = new Float32Array(N), im = new Float32Array(N);
      for (let n = 1; n < N; n++) re[n] = 2 / (n * Math.PI) * Math.sin(n * Math.PI * duty);
      this.waves[duty] = this.ctx.createPeriodicWave(re, im);
    }
    return this.waves[duty];
  },
  hiss(dur, vol = 0.2, at = 0, freq = 1500, type = 'lowpass') {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + Math.max(0, at);
    const s = this.ctx.createBufferSource(); s.buffer = this.noise;
    const fl = this.ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.05);
  },
  sfx(n, arg) {
    if (!this.ctx || this.muted) return;
    switch (n) {
      case 'move': this.hiss(0.12, 0.12, 0, 3000, 'bandpass'); break;
      case 'gift': { const p = Math.pow(2, Math.min(arg || 0, 12) / 24);   // rises with the pickup streak
        [784, 988, 1319].forEach((f, i) => this.tone(f * p, 0.12, 'square', 0.09, i * 0.06)); break; }
      case 'roll': this.tone(1400, 0.03, 'square', 0.05); break;
      case 'rollstop': this.tone(880, 0.08, 'square', 0.1); this.tone(1760, 0.14, 'triangle', 0.08, 0.05); break;
      case 'pw_magnet': this.tone(300, 0.3, 'triangle', 0.12, 0, 900); this.tone(450, 0.3, 'triangle', 0.07, 0.05, 1350); break;
      case 'pw_slow': this.tone(900, 0.45, 'triangle', 0.12, 0, 300); this.tone(600, 0.45, 'sine', 0.06, 0.08, 200); break;
      case 'pw_double': this.tone(1568, 0.12, 'square', 0.08); this.tone(2093, 0.22, 'square', 0.08, 0.1); break;
      case 'pw_shield': this.tone(1760, 0.25, 'triangle', 0.1); this.tone(2637, 0.3, 'triangle', 0.06, 0.04); this.hiss(0.15, 0.05, 0, 6000, 'highpass'); break;
      case 'pw_life': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.12, i * 0.07)); break;
      case 'heartin': this.tone(1046, 0.08, 'square', 0.07); this.tone(1568, 0.12, 'triangle', 0.07, 0.06); break;
      case 'sk_vacuum': this.hiss(0.5, 0.12, 0, 1500, 'bandpass'); this.tone(200, 0.4, 'triangle', 0.08, 0, 700); break;
      case 'sk_snowball': this.tone(140, 0.4, 'square', 0.08, 0, 60); this.hiss(0.4, 0.14, 0, 500); break;
      case 'sk_ghost': this.tone(500, 0.5, 'sine', 0.1, 0, 250); this.tone(750, 0.5, 'sine', 0.06, 0.06, 375); break;
      case 'hit': this.tone(220, 0.3, 'square', 0.16, 0, 70); this.hiss(0.2, 0.15, 0, 800); break;
      case 'boom': this.hiss(0.6, 0.4, 0, 600); this.tone(120, 0.5, 'triangle', 0.3, 0, 40); break;
      case 'click': this.tone(660, 0.06, 'square', 0.08); break;
      case 'tick': this.tone(440, 0.1, 'square', 0.08); break;
      case 'go': this.tone(523, 0.12, 'square', 0.1); this.tone(1046, 0.25, 'square', 0.1, 0.12); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.25, 'square', 0.11, i * 0.18)); break;
      case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, 0.18, 'square', 0.11, i * 0.11)); break;
      case 'drum': for (let i = 0; i < 18; i++) this.hiss(0.06, 0.05 + i * 0.012, i * 0.07, 1200); break;
      case 'reveal': [523, 659, 784, 1046, 1319].forEach((f, i) => { this.tone(f, 0.7, 'triangle', 0.12, i * 0.05); this.tone(f * 1.5, 0.6, 'square', 0.035, i * 0.05); }); break;
      case 'firework': this.hiss(0.4, 0.1, 0, 2500); break;
      case 'type': this.tone(1200, 0.025, 'square', 0.035); break;
      case 'pause': this.tone(880, 0.08, 'square', 0.08); this.tone(660, 0.08, 'square', 0.08, 0.08); break;
      case 'power': [523, 659, 784, 1046, 1319, 1568].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.12, i * 0.045)); break;
      case 'near': this.tone(500, 0.14, 'square', 0.05, 0, 1400); this.hiss(0.1, 0.06, 0, 5000, 'highpass'); break;
      case 'mission': [1046, 1319, 1568, 2093].forEach((f, i) => this.tone(f, 0.16, 'square', 0.08, i * 0.09)); break;
      case 'shieldbreak': this.hiss(0.3, 0.2, 0, 3000, 'bandpass'); this.tone(1200, 0.2, 'triangle', 0.1, 0, 300); break;
      case 'jump': this.tone(300, 0.25, 'square', 0.08, 0, 900); break;
      case 'fall': this.tone(700, 0.5, 'square', 0.07, 0, 90); this.hiss(0.3, 0.05, 0.25, 600); break;
      case 'smash': this.hiss(0.18, 0.2, 0, 900); this.tone(180, 0.15, 'square', 0.08, 0, 60); break;
      case 'skill': [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 'square', 0.09, i * 0.05)); break;
      case 'buy': [523, 784, 1046, 1568, 2093].forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.12, i * 0.08)); break;
      case 'bump': this.tone(160, 0.06, 'square', 0.06); break;
      case 'blip': this.tone(520 + Math.random() * 160, 0.03, 'square', 0.025); break;
      case 'fever': [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => this.tone(f, 0.14, 'square', 0.1, i * 0.07)); this.hiss(0.5, 0.08, 0.3, 4000, 'highpass'); break;
      case 'count': this.tone(1046, 0.08, 'square', 0.08); this.tone(1568, 0.16, 'square', 0.08, 0.08); break;
      case 'unroll': this.hiss(0.9, 0.12, 0, 900, 'bandpass'); this.tone(300, 0.6, 'triangle', 0.06, 0, 600); break;
      case 'pop': this.tone(900, 0.15, 'square', 0.1, 0, 250); break;
      case 'angry': this.tone(140, 0.25, 'sawtooth', 0.08, 0, 90); break;
      // ---- character signature sounds
      case 'v_laugh': [0, 1, 2, 3].forEach(i => this.tone(980 - i * 90, 0.08, 'square', 0.06, i * 0.11, 760 - i * 90)); break;
      case 'v_wah': this.tone(520, 0.35, 'square', 0.07, 0, 200); break;
      case 'v_bells': [1568, 1319, 1760, 1568].forEach((f, i) => { this.tone(f, 0.18, 'triangle', 0.06, i * 0.07); this.tone(f * 2, 0.1, 'sine', 0.02, i * 0.07); }); break;
      case 'v_squeak': this.tone(1400, 0.12, 'square', 0.06, 0, 1900); break;
      case 'v_quack': [0, 0.13].forEach(t => { this.tone(640, 0.09, 'pulse25', 0.08, t, 380); this.hiss(0.06, 0.04, t, 900, 'bandpass'); }); break;
      case 'v_growl': this.tone(95, 0.5, 'sawtooth', 0.09, 0, 70); this.tone(97, 0.5, 'square', 0.04, 0.02, 72); this.hiss(0.45, 0.05, 0, 300); break;
      case 'v_roar': this.tone(160, 0.55, 'sawtooth', 0.1, 0, 55); this.hiss(0.5, 0.09, 0, 600); break;
      case 'v_hoho': [0, 0.2, 0.4].forEach(t => this.tone(160, 0.15, 'triangle', 0.16, t, 125)); break;
      case 'v_puff': this.hiss(0.25, 0.12, 0, 1200); this.tone(300, 0.15, 'sine', 0.06, 0, 180); break;
      case 'v_rumble': this.tone(70, 0.6, 'triangle', 0.14, 0, 50); this.hiss(0.6, 0.08, 0, 250); break;
      case 'v_whistle': this.tone(1300, 0.14, 'sine', 0.07, 0, 2000); this.tone(1300, 0.3, 'sine', 0.07, 0.18, 900); break;
      case 'v_grunt': this.tone(130, 0.14, 'square', 0.08, 0, 90); break;
      case 'v_sleigh': for (let i = 0; i < 6; i++) this.hiss(0.05, 0.08, i * 0.07, 8000, 'highpass'); [2093, 2349].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.04, 0.1 + i * 0.12)); break;
      case 'v_boing': this.tone(220, 0.3, 'square', 0.06, 0, 880); break;
      case 'v_bleat': [0, 0.06, 0.12].forEach((t, i) => this.tone(520 + (i % 2) * 40, 0.06, 'pulse25', 0.06, t)); break;
      case 'v_giggle': [0, 1, 2, 3, 4].forEach(i => this.tone(1200 + (i % 2) * 300, 0.05, 'pulse12', 0.05, i * 0.07)); break;
      case 'v_crack': this.hiss(0.08, 0.14, 0, 2500, 'bandpass'); this.hiss(0.06, 0.1, 0.09, 1800, 'bandpass'); break;
      case 'v_chains': for (let i = 0; i < 5; i++) { this.hiss(0.04, 0.1, i * 0.08, 5000, 'bandpass'); this.tone(1800 + i * 150, 0.04, 'square', 0.025, i * 0.08); } this.tone(110, 0.4, 'sawtooth', 0.06, 0.4, 70); break;
    }
  },
  setMuted(m) {
    this.muted = m; store.set('cj_muted', m ? '1' : '0');
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.6, this.ctx.currentTime, 0.02);
  },
  // "Đêm tuyết êm" (original): calm and drum-less while riding, a faster version with drums
  // and a bouncing bass while on fire; both share the melody so switching keeps the place in the tune
  buildSong(fast) {
    const seq = str => str.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'); return [n, +d]; });
    const mel = seq('E5:2 G5:1 E5:1 C5:2 E5:2 F5:1.5 E5:.5 D5:1 C5:1 D5:3 r:1 ' +
      'E5:2 G5:1 C6:1 B5:2 G5:2 A5:1.5 G5:.5 F5:1 E5:1 D5:3 r:1 ' +
      'C6:2 B5:1 A5:1 A5:2 F5:2 G5:1.5 E5:.5 C5:1 E5:1 D5:3 r:1 ' +
      'F5:1 A5:1 C6:1 A5:1 G5:1 B5:1 D6:1 B5:1 C6:4 r:4');
    const chords = ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'C', 'C'];
    const TRI = { C: ['C5', 'E5', 'G5'], Am: ['A4', 'C5', 'E5'], F: ['F4', 'A4', 'C5'], G: ['G4', 'B4', 'D5'], Em: ['E4', 'G4', 'B4'] };
    const ev = []; let t = 0;
    mel.forEach(([n, d]) => { if (n !== 'r') ev.push({ t, f: noteF(n), d, w: fast ? 'pulse25' : 'square', v: fast ? 0.045 : 0.035 }); t += d; });
    chords.forEach((c, bar) => {
      const o = bar * 4, [x, y, z] = TRI[c], root = c[0];
      [x, y, z, y, x, y, z, y].forEach((n, i) => ev.push({ t: o + i * 0.5, f: noteF(n), d: 0.45, w: 'pulse12', v: 0.012 }));
      if (fast) for (let i = 0; i < 8; i++) ev.push({ t: o + i * 0.5, f: noteF(root + (i % 2 ? '3' : '2')), d: 0.45, w: 'triangle', v: 0.09 });
      else { ev.push({ t: o, f: noteF(root + '2'), d: 2, w: 'triangle', v: 0.09 }); ev.push({ t: o + 2, f: noteF(root + '3'), d: 2, w: 'triangle', v: 0.07 }); }
      if (fast) {
        [0, 2, 2.5].forEach(k => ev.push({ t: o + k, k: 'kick' }));
        [1, 3].forEach(k => ev.push({ t: o + k, k: 'snare' }));
        for (let i = 0; i < 8; i++) ev.push({ t: o + i * 0.5, k: 'hat', v: 0.04 });
      }
    });
    ev.sort((a, b) => a.t - b.t);
    return { events: ev, len: 64, beat: 60 / (fast ? 150 : 96) };
  },
  startMusic(fast) {
    if (!this.ctx) { this.stopMusic(); return; }
    // keep the place in the tune when switching between calm and fast
    let pos = 0;
    if (this.timer && this.song) pos = (((this.ctx.currentTime - this.loopStart) / this.song.beat) % this.song.len + this.song.len) % this.song.len;
    this.stopMusic();
    this.songs = this.songs || { calm: this.buildSong(false), fast: this.buildSong(true) };
    this.song = fast ? this.songs.fast : this.songs.calm;
    this.loopStart = this.ctx.currentTime + 0.1 - pos * this.song.beat;
    this.mi = this.song.events.findIndex(e => e.t >= pos);
    if (this.mi < 0) this.mi = 0;
    this.timer = setInterval(() => this.sched(), 60);
    this.sched();
  },
  sched() {
    const ctx = this.ctx, s = this.song;
    if (!ctx || !s) return;
    const ahead = ctx.currentTime + 0.25;
    for (let guard = 0; guard < 128; guard++) {
      const e = s.events[this.mi];
      const t = this.loopStart + e.t * s.beat;
      if (t > ahead) break;
      if (t >= ctx.currentTime - 0.05) {
        const at = t - ctx.currentTime;
        if (e.k === 'kick') { this.tone(150, 0.14, 'sine', 0.22, at, 42); this.hiss(0.02, 0.05, at, 3000); }
        else if (e.k === 'snare') { this.hiss(0.12, 0.1, at, 2200, 'bandpass'); this.tone(190, 0.07, 'triangle', 0.05, at); }
        else if (e.k === 'hat') this.hiss(0.035, e.v, at, 7500, 'highpass');
        else this.tone(e.f, e.d * s.beat * 0.9, e.w, e.v, at);
      }
      if (++this.mi >= s.events.length) { this.mi = 0; this.loopStart += s.len * s.beat; }
    }
  },
  stopMusic() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }
};
['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'].forEach(e =>
  window.addEventListener(e, () => Snd.unlock(), { capture: true, passive: true }));
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
