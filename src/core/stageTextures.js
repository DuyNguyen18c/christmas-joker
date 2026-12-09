// ---------------------------------------------------------------- stage textures (pixel art drawn in code)
// For every stage: snow tile, lane markings, EDGE_VARIANTS front-bank pieces and back-layer pieces,
// plus a few decals and props. All drawn for the LEFT side; the right side uses flipX.
function buildStageTextures(scene) {
  const T = scene.textures;
  const canvas = (key, w, h) => { const t = T.createCanvas(key, w, h); return [t, t.getContext()]; };
  const P = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // round pixel lollipop head (10×10) with a white swirl
  const LOLLI = ['..oooooo..', '.oCCCCCCo.', 'oCCwwwwCCo', 'oCwCCCCwCo', 'oCwCwwCwCo', 'oCwCwCCwCo', 'oCwCCwwCCo', 'oCCwCCCCCo', '.oCCwwwwo.', '..oooooo..'];
  const lolli = (c, x, y, col) => LOLLI.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch !== '.') P(c, ch === 'o' ? '#1a0f2e' : ch === 'w' ? '#ffffff' : col, x + i, y + j);
  }));

  // ---- snow tiles 64×64
  const SNOW = {
    forest:  { base: '#eef5fd', sp: ['#dde9f6', '#d0e0f2'], hi: '#ffffff' },
    village: { base: '#f7f0ea', sp: ['#ece0d6', '#e4d5c9'], hi: '#fff6e0' },
    ice:     { base: '#dceef9', sp: ['#cbe3f4', '#c2ddf1'], hi: '#ffffff' },
    candy:   { base: '#fcf2f5', sp: ['#f4e1e7', '#efd6de'], hi: '#ffffff' },
    storm:   { base: '#e5eaf2', sp: ['#d7dee9', '#ccd5e3'], hi: '#f6f8fb' }
  };
  STAGES.forEach((S, si) => {
    const D = SNOW[S.key], r = seeded(11 + si * 7);
    const [t, c] = canvas('snow_' + S.key, 64, 64);
    P(c, D.base, 0, 0, 64, 64);
    for (let i = 0; i < 70; i++) P(c, D.sp[r() < 0.6 ? 0 : 1], (r() * 64) | 0, (r() * 64) | 0, r() < 0.5 ? 2 : 1, 1);
    for (let i = 0; i < 16; i++) P(c, D.hi, (r() * 64) | 0, (r() * 64) | 0);
    if (S.key === 'ice') {                         // faint cracks in the ice
      for (let k = 0; k < 3; k++) {
        let x = (r() * 64) | 0, y = (r() * 64) | 0;
        for (let s = 0; s < 14; s++) { P(c, '#b7d6ec', x & 63, y & 63); x += r() < 0.5 ? 1 : 0; y += 1; if (r() < 0.25) x -= 1; }
      }
    }
    if (S.key === 'candy') {                       // sugar sprinkles
      const cols = ['#ff9ec2', '#9ee6c9', '#ffe08a', '#b9a6ff'];
      for (let i = 0; i < 9; i++) P(c, cols[i % 4], (r() * 63) | 0, (r() * 63) | 0, r() < 0.5 ? 2 : 1, 1);
    }
    if (S.key === 'storm') {                       // wind-swept streaks
      for (let i = 0; i < 12; i++) P(c, '#d2dae6', (r() * 56) | 0, (r() * 64) | 0, 4 + ((r() * 6) | 0), 1);
    }
    t.refresh();

    // ---- lane markings W×64 (dividers between the 3 lanes at x = 86 and 130)
    const [lt, lc] = canvas('lane_' + S.key, W, 64);
    for (const lx of [86, 130]) {
      if (S.key === 'forest') for (let y = 0; y < 64; y += 16) P(lc, 'rgba(150,180,220,0.55)', lx, y, 1, 8);
      if (S.key === 'village') {
        P(lc, 'rgba(90,60,60,0.22)', lx, 0, 1, 64);                              // the wire
        ['#ff3b4e', '#f6c945', '#2f8f46', '#62b6e0'].forEach((col, i) => P(lc, col, lx - 1 + (i % 2), i * 16 + 4, 2, 2));
      }
      if (S.key === 'ice') {
        let x = lx;
        for (let y = 0; y < 64; y++) { if (y % 7 === 0) x = lx + ((y / 7) % 2 ? 1 : -1); if (y % 13 < 10) P(lc, 'rgba(255,255,255,0.75)', x, y); }
        for (let y = 3; y < 64; y += 13) P(lc, 'rgba(120,170,215,0.6)', lx + 1, y, 1, 3);
      }
      if (S.key === 'candy') for (let y = 0; y < 64; y += 8) P(lc, (y / 8) % 2 ? '#ffffff' : '#ff6f8f', lx - 1, y, 2, 5);
      if (S.key === 'storm') for (let y = 0; y < 64; y += 16) if (y !== 32) P(lc, 'rgba(150,170,200,0.35)', lx, y, 1, 6);
    }
    lt.refresh();

    // ---- front bank pieces EDGE_W×EDGE_H: a snow ridge with a crisp wavy lip and a shadow on the run
    const BANK = {
      forest:  { snow: '#f7faff', mid: '#dbe5f3', dark: '#aebfd8', line: '#8ea3c4', shadow: 'rgba(110,140,190,0.32)' },
      village: { snow: '#fdf8f3', mid: '#eadcd0', dark: '#cdb6a4', line: '#a88a74', shadow: 'rgba(160,110,90,0.28)' },
      ice:     { snow: '#effaff', mid: '#c4e3f6', dark: '#8dbde0', line: '#5f97c6', shadow: 'rgba(70,120,180,0.32)' },
      candy:   { snow: '#fff8fb', mid: '#f4dde7', dark: '#e2b8c9', line: '#c98aa3', shadow: 'rgba(200,110,150,0.28)' },
      storm:   { snow: '#f1f4f8', mid: '#d8dfea', dark: '#b5c0d0', line: '#8d99ad', shadow: 'rgba(110,125,150,0.32)' }
    }[S.key];
    const lip = y => 28 + Math.round(2.4 * Math.sin(y / EDGE_H * Math.PI * 2));      // period = piece height: seamless
    const inner = y => 19 + Math.round(1.5 * Math.sin(y / EDGE_H * Math.PI * 4 + 1));
    for (let v = 0; v < EDGE_VARIANTS; v++) {
      const r2 = seeded(101 + si * 31 + v * 7);
      const [et, ec] = canvas('edge_' + S.key + '_' + v, EDGE_W, EDGE_H);
      for (let y = 0; y < EDGE_H; y++) {
        const L = lip(y), I = inner(y);
        P(ec, BANK.line, I - 1, y);                          // outline on the far side
        P(ec, BANK.dark, I, y, 3, 1);                        // far slope
        P(ec, BANK.mid, I + 3, y, L - I - 3, 1);
        P(ec, BANK.snow, I + 5, y, Math.max(0, L - I - 9), 1);
        P(ec, '#ffffff', L - 3, y, 2, 1);                    // bright crest
        P(ec, BANK.line, L - 1, y);                          // crisp lip
        P(ec, BANK.shadow, L, y, 3, 1);                      // shadow cast on the run
      }
      for (let k = 0; k < 4; k++) { const y = (r2() * EDGE_H) | 0; P(ec, BANK.dark, inner(y) + 3 + ((r2() * 3) | 0), y, 2, 1); }   // texture
      const top = y => lip(y) - 4;
      // stage decorations on the ridge
      if (S.key === 'forest' && v % 2 === 0) {
        const x = 19 + ((r2() * 2) | 0), y = 10 + ((r2() * 36) | 0);
        P(ec, '#173a30', x + 2, y, 3, 2); P(ec, '#1f4a3e', x + 1, y + 2, 5, 2); P(ec, '#173a30', x, y + 4, 7, 3);
        P(ec, '#ffffff', x + 2, y, 2, 1); P(ec, '#ffffff', x + 1, y + 2, 2, 1); P(ec, '#ffffff', x, y + 4, 3, 1); P(ec, '#6b3e1e', x + 3, y + 7, 1, 2);
      }
      if (S.key === 'forest' && v % 3 === 1) { const y = 8 + ((r2() * 40) | 0); P(ec, '#8794a8', 21, y, 5, 3); P(ec, '#ffffff', 21, y, 4, 1); }
      if (S.key === 'village') {                       // string of lights along the lip
        for (let y = (v * 3) % 8; y < EDGE_H; y += 8) P(ec, ['#ff3b4e', '#f6c945', '#7be08f', '#62b6e0'][((y + v) >> 3) % 4], top(y), y, 2, 2);
        if (v % 3 === 0) { const y = 12 + ((r2() * 30) | 0); P(ec, '#1a0f2e', 19, y - 1, 8, 7); P(ec, '#b3122e', 20, y, 6, 5); P(ec, '#f6c945', 22, y, 2, 5); P(ec, '#f6c945', 20, y + 2, 6, 1); }
      }
      if (S.key === 'ice') {                           // icicles over the lip, crystals on the ridge
        for (let y = (v * 5) % 9; y < EDGE_H; y += 9) { P(ec, '#bfefff', lip(y), y, 3, 1); P(ec, '#e8f6ff', lip(y) + 3, y, 1, 1); }
        if (v % 2) { const y = 10 + ((r2() * 36) | 0); P(ec, '#3f7fb5', 21, y, 3, 8); P(ec, '#8fd0f5', 20, y + 2, 5, 3); P(ec, '#ffffff', 21, y, 1, 3); }
      }
      if (S.key === 'candy') {                         // candy-stripe lip + gumdrops
        for (let y = 0; y < EDGE_H; y++) P(ec, ((y + v * 2) >> 2) % 2 ? '#ffffff' : '#ff3b4e', lip(y) - 4, y, 3, 1);
        if (v % 2 === 0) { const y = 10 + ((r2() * 36) | 0), col = ['#2f8f46', '#8e4fd1', '#ff8c1a'][v % 3]; P(ec, '#1a0f2e', 19, y, 7, 6); P(ec, col, 20, y + 1, 5, 4); P(ec, col, 21, y, 3, 1); P(ec, '#ffffff', 21, y + 1, 1, 1); }
      }
      if (S.key === 'storm') {                         // drifts and frosty twigs
        for (let k = 0; k < 4; k++) { const y = (r2() * EDGE_H) | 0; P(ec, '#ffffff', 20 + ((r2() * 3) | 0), y, 4, 1); }
        if (v % 2) { const y = 8 + ((r2() * 40) | 0); P(ec, '#4b5263', 22, y, 1, 9); P(ec, '#4b5263', 20, y + 2, 2, 1); P(ec, '#4b5263', 23, y + 5, 2, 1); P(ec, '#ffffff', 22, y, 1, 2); }
      }
      et.refresh();
    }

    // ---- back layer BACK_W×BACK_H: the solid scenery strip outside the ridge (scrolls slower)
    const GROUND = { forest: ['#e3ebf6', '#d3deee'], village: ['#ece2da', '#ddd0c5'], ice: ['#8fbce0', '#7aaed6'], candy: ['#f9e0ea', '#efcbd9'], storm: ['#d9e0ea', '#c9d2df'] }[S.key];
    for (let v = 0; v < EDGE_VARIANTS; v++) {
      const r3 = seeded(301 + si * 17 + v * 13);
      const [bt, bc] = canvas('back_' + S.key + '_' + v, BACK_W, BACK_H);
      P(bc, GROUND[0], 0, 0, BACK_W, BACK_H);
      for (let i = 0; i < 18; i++) P(bc, GROUND[1], (r3() * BACK_W) | 0, (r3() * BACK_H) | 0, 2, 1);
      const pine = (x, y, h, dk, lt) => {
        for (let row = 0; row < h; row++) { const w = 2 + Math.floor(row * 10 / h) * 2; P(bc, row % 5 < 3 ? dk : lt, x - w / 2, y + row, w, 1); if (row % 5 === 0) P(bc, '#f4f8fd', x - w / 2, y + row, w / 2 + 1, 1); }
        P(bc, '#3e2712', x - 1, y + h, 2, 3);
      };
      if (S.key === 'forest') {
        pine(7 + ((r3() * 4) | 0), 1, 18, '#173a30', '#1f4a3e');
        pine(18 + ((r3() * 6) | 0), 18 + ((r3() * 6) | 0), 22, '#1f4a3e', '#2c5a4a');
        if (v % 2) pine(6, 30, 14, '#173a30', '#1f4a3e');
      }
      if (S.key === 'village') {
        if (v % 3 !== 2) {                                                         // cottage
          const y = 4 + ((r3() * 10) | 0), wall = ['#7a4a26', '#8a5a2e', '#6b3e1e'][v % 3];
          P(bc, '#1a0f2e', 1, y + 9, 26, 19); P(bc, wall, 2, y + 10, 24, 17);
          for (let row = 0; row < 8; row++) P(bc, row < 2 ? '#ffffff' : '#b3122e', 14 - row * 1.5 - 1, y + 2 + row, row * 3 + 2, 1);
          P(bc, '#ffffff', 0, y + 9, 28, 2);
          P(bc, '#1a0f2e', 5, y + 14, 6, 6); P(bc, '#f6c945', 6, y + 15, 4, 4); P(bc, '#fff3c4', 7, y + 16, 2, 2);
          P(bc, '#2a1d14', 17, y + 18, 5, 9); P(bc, '#f6c945', 20, y + 22, 1, 1);
          P(bc, '#2f8f46', 16, y + 15, 7, 2); P(bc, '#ff3b4e', 19, y + 15, 1, 1);
          for (let x = 2; x < 26; x += 4) P(bc, ['#ff3b4e', '#7be08f', '#f6c945', '#62b6e0'][(x >> 2) % 4], x, y + 11, 2, 1);
        } else {                                                                   // lamp post + fence
          P(bc, '#2a1d14', 14, 8, 2, 30); P(bc, '#1a0f2e', 11, 4, 8, 7); P(bc, '#f6c945', 12, 5, 6, 5); P(bc, '#fff3c4', 14, 6, 2, 3);
          for (let x = 1; x < 30; x += 6) P(bc, '#6b3e1e', x, 34, 2, 10);
          P(bc, '#6b3e1e', 0, 37, 30, 2); P(bc, '#ffffff', 0, 36, 30, 1);
        }
      }
      if (S.key === 'ice') {
        for (let k = 0; k < 5; k++) P(bc, '#a7cdea', (r3() * 24) | 0, (r3() * BACK_H) | 0, 6, 1);   // glints on the frozen water
        for (let k = 0; k < 2; k++) {
          const x = 3 + k * 13 + ((r3() * 4) | 0), h = 16 + ((r3() * 18) | 0), y = BACK_H - h - ((r3() * 10) | 0);
          for (let row = 0; row < h; row++) { const w = Math.max(2, Math.round(2 + row / h * 7)); P(bc, row < 3 ? '#ffffff' : row % 6 < 3 ? '#cfeeff' : '#a8d8f5', x + 4 - (w >> 1), y + row, w, 1); }
          P(bc, '#ffffff', x + 3, y + 3, 1, Math.max(2, h - 8)); P(bc, '#3f7fb5', x + 6, y + h - 4, 2, 4);
        }
      }
      if (S.key === 'candy') {
        if (v % 2 === 0) {                                                         // gingerbread house
          const y = 6 + ((r3() * 8) | 0);
          P(bc, '#1a0f2e', 1, y + 9, 26, 20); P(bc, '#a0602a', 2, y + 10, 24, 18);
          for (let row = 0; row < 8; row++) P(bc, '#ffffff', 14 - row * 1.5 - 1, y + 2 + row, row * 3 + 2, 1);
          P(bc, '#ffffff', 2, y + 10, 24, 1); for (let x = 3; x < 26; x += 3) P(bc, ['#ff3b4e', '#7be08f', '#f6c945'][x % 3], x, y + 11, 2, 1);
          P(bc, '#fff3c4', 5, y + 15, 5, 4); P(bc, '#ffffff', 5, y + 15, 5, 1); P(bc, '#5a2f12', 17, y + 19, 5, 9); P(bc, '#ff3b4e', 19, y + 19, 1, 9);
        } else {                                                                   // lollipops + cane
          for (let k = 0; k < 2; k++) {
            const x = 2 + k * 13, y = 3 + k * 18 + ((r3() * 4) | 0), col = k ? '#2f8f46' : '#ff3b4e';
            P(bc, '#1a0f2e', x + 3, y + 9, 4, 15); P(bc, '#ffffff', x + 4, y + 9, 2, 14); lolli(bc, x, y, col);
          }
        }
      }
      if (S.key === 'storm') {
        for (let k = 0; k < 6; k++) P(bc, '#ffffff', (r3() * 22) | 0, (r3() * BACK_H) | 0, 8, 1);       // drifting snow
        for (let k = 0; k < 2; k++) {
          const x = 5 + k * 13 + ((r3() * 4) | 0), y = 2 + ((r3() * 10) | 0);
          P(bc, '#4b5263', x, y, 2, 34); P(bc, '#4b5263', x - 4, y + 6, 4, 1); P(bc, '#4b5263', x + 2, y + 11, 5, 1); P(bc, '#4b5263', x - 3, y + 17, 3, 1); P(bc, '#4b5263', x + 2, y + 22, 3, 1);
          P(bc, '#ffffff', x, y, 1, 8); P(bc, '#ffffff', x - 4, y + 5, 3, 1); P(bc, '#ffffff', x + 3, y + 10, 3, 1);
        }
      }
      bt.refresh();
    }
  });

  // ---- decals on the snow (drawn faint; scroll with the run)
  let [t, c] = canvas('mk_ski', 5, 44);
  for (let y = 0; y < 44; y++) if (y % 11 < 9) { P(c, 'rgba(140,170,210,0.5)', 0, y); P(c, 'rgba(140,170,210,0.5)', 4, y); }
  t.refresh();
  [t, c] = canvas('mk_sled', 9, 40);
  for (let y = 0; y < 40; y++) { P(c, 'rgba(170,130,110,0.4)', 0, y); P(c, 'rgba(170,130,110,0.4)', 8, y); }
  t.refresh();
  [t, c] = canvas('mk_paw', 8, 22);
  for (const [x, y] of [[1, 0], [5, 2], [2, 8], [5, 10], [1, 16], [5, 18]]) P(c, 'rgba(130,150,185,0.45)', x, y, 2, 3);
  t.refresh();
  [t, c] = canvas('mk_spark', 5, 5);
  P(c, '#ffffff', 2, 0, 1, 5); P(c, '#ffffff', 0, 2, 5, 1); P(c, '#fff3c4', 2, 2);
  t.refresh();
  [t, c] = canvas('mk_crack', 14, 20);
  { let x = 7; for (let y = 0; y < 20; y++) { P(c, 'rgba(255,255,255,0.8)', x, y); P(c, 'rgba(120,170,215,0.45)', x + 1, y); if (y % 4 === 3) x += (y >> 2) % 2 ? 2 : -2; if (y === 9) { P(c, 'rgba(255,255,255,0.8)', x - 3, y, 3, 1); } } }
  t.refresh();
  [t, c] = canvas('mk_sprinkle', 12, 10);
  ['#ff9ec2', '#9ee6c9', '#ffe08a', '#b9a6ff', '#ff9ec2'].forEach((col, i) => P(c, col, (i * 5) % 11, (i * 3) % 9, 2, 1));
  t.refresh();
  [t, c] = canvas('mk_drift', 26, 6);
  P(c, 'rgba(255,255,255,0.85)', 2, 1, 20, 2); P(c, 'rgba(255,255,255,0.6)', 0, 3, 26, 1); P(c, 'rgba(190,200,220,0.5)', 3, 4, 20, 1);
  t.refresh();

  // ---- extra props for the candy stage
  [t, c] = canvas('env_lolli', 10, 22);
  P(c, '#1a0f2e', 3, 9, 4, 13); P(c, '#ffffff', 4, 9, 2, 12); lolli(c, 0, 0, '#ff3b4e');
  t.refresh();
  [t, c] = canvas('env_gumdrop', 10, 9);
  P(c, '#1a0f2e', 2, 0, 6, 1); P(c, '#1a0f2e', 0, 2, 10, 7); P(c, '#1a0f2e', 1, 1, 8, 1);
  P(c, '#7be08f', 2, 1, 6, 1); P(c, '#7be08f', 1, 2, 8, 6); P(c, '#ffffff', 3, 2, 2, 1); P(c, '#c9f5d6', 2, 3, 1, 2); P(c, '#2f8f46', 1, 7, 8, 1);
  t.refresh();
}
