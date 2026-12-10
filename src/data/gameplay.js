// ---------------------------------------------------------------- endless-mode data
const BOARD = ['yyyyyyyyyyyyyyyy', 'YrYrYrYrYrYrYrYr', '.YYYYYYYYYYYYYY.'];
const BODY = {
  elf: [
    '........G.......', '.......GG.......', '......GGGG......', '.....GGGGGG.....', '....GGGGGGGG....',
    '...yyyyyyyyyy...', '..mmmmmmmmmmmm..', '...mmkmmmmkmm...', '...mmmmmmmmmm...', '...mmmRRRRmmm...',
    '....mmmmmmmm....', '.....rrrrrr.....', '...GGGGyyGGGG...', '..GGGGGyyGGGGG..', '.mGGGGGyyGGGGGm.',
    '.m.GGGGyyGGGG.m.', '...GGGGkkGGGG...', '...rrrrrrrrrr...', '...rrr....rrr...', '...rrr....rrr...',
    '..kkkk....kkkk..'
  ],
  penguin: [
    '................', '................', '......dddd......', '.....dddddd.....', '....dddddddd....',
    '....dwwddwwd....', '....dwkddkwd....', '....ddeeeedd....', '....dddeeddd....', '...ddrrrrrrdd...',
    '..ddwwwwwwwwdd..', '.dddwwwwwwwwddd.', '.dd.wwwwwwww.dd.', '.d..wwwwwwww..d.', '....wwwwwwww....',
    '....wwwwwwww....', '....dwwwwwwd....', '.....dddddd.....', '................', '....eee..eee....',
    '...eeee..eeee...'
  ],
  bear: [
    '................', '................', '...ww......ww...', '..wssw....wssw..', '..wwwwwwwwwwww..',
    '.wwwwwwwwwwwwww.', '.wwwkwwwwwwkwww.', '.wwwwwwwwwwwwww.', '.wwwwwsddswwwww.', '..wwwwwddwwwww..',
    '...wwwwwwwwww...', '....rrrrrrrr....', '..wwwwrrwwwwww..', '.wwwwwrrwwwwwww.', '.wwwwwwwwwwwwww.',
    '.ww.wwwwwwww.ww.', '....wwwwwwww....', '...wwwwwwwwww...', '...www....www...', '...www....www...',
    '..ssss....ssss..'
  ],
  santa: [
    '...........ww...', '.........rrrww..', '.......rrrrrr...', '.....rrrrrrrr...', '...wwwwwwwwww...',
    '...mmmmmmmmmm...', '...mkmmmmmmkm...', '...mmmmvvmmmm...', '..wwwwwwwwwwww..', '..wwwwRRRRwwww..',
    '...wwwwwwwwww...', '....wwwwwwww....', '..rrrrwwwwrrrr..', '.rrrrrrwwrrrrrr.', 'drrrrrrrrrrrrrrd',
    'd.rrrrrwwrrrrr.d', '..ddddyyyydddd..', '...rrrrrrrrrr...', '...rrr....rrr...', '...rrr....rrr...',
    '..dddd....dddd..'
  ],
  snowman: [
    '.....dddddd.....', '.....dddddd.....', '.....rrrrrr.....', '...dddddddddd...', '....wwwwwwww....',
    '...wwkwwwwkww...', '...wwwwwweeeee..', '...wwkwkwkwww...', '....wwwwwwww....', '...GGGGGGGGGG...',
    '..wwwwwwGGwwww..', 'owwwwwwwGGwwwwwo', '.owwwwwkwwwwwwo.', '..wwwwwwwwwwww..', '.wwwwwwkwwwwwww.',
    '.wwwwwwwwwwwwww.', '.wwwwwwkwwwwwww.', '..wwwwwwwwwwww..', '...wwwwwwwwww...', '....wwwwwwww....',
    '...ssssssssss...'
  ],
  daica: [
    '.....hhhhhh.....', '....hhhwwhhh....', '....hhhhhhhh....', '...HHHHHHHHHH...', '...mmmmmmmmmm...',
    '...mkkmmmmkkm...', '...mmkmmmmkmm...', '...mmmmmMmmmm...', '...mmmnnnnmmm...', '...mmmMMMmtttt..',
    '....mmmmmmmm....', '.....mmmmmm.....', '..wwwwwwwwwwww..', '.wwwwwwwwwwwwww.', '.mwwwwwwwwwwwwm.',
    '.m.wwwwwwwwww.m.', '.M.wwwwwwwwww.M.', '...jjjjjjjjjj...', '...jjj....jjj...', '...jjj....jjj...',
    '..kkkk....kkkk..'
  ],
  reindeer: [
    '..T..........T..', '..TT.T....T.TT..', '...TTT....TTT...', '....TT....TT....', '....oooooooo....',
    '..oooooooooooo..', '...ookooookoo...', '....oooooooo....', '....ooTTTToo....', '.....oTddTo.....',
    '......oooo......', '.....yyyyyy.....', '...ooooyyoooo...', '..oooooooooooo..', '.TooooTTTTooooT.',
    '.T.oooTTTTooo.T.', '...oooTTTTooo...', '...oooooooooo...', '...ooo....ooo...', '...ooo....ooo...',
    '..dddd....dddd..'
  ],
  // gingerbread man (id stays 'gold' so existing saves keep it)
  gold: [
    '................', '.....TTTTTT.....', '....TTTTTTTT....', '...TTTTTTTTTT...', '...TTkTTTTkTT...',
    '...TvTTTTTTvT...', '...TTwTTTTwTT...', '....TTwwwwTT....', '.....TTTTTT.....', '....TTRRRRTT....',
    '.TTTTTTRRTTTTTT.', 'wTTTTTTTTTTTTTTw', 'wTT.TTTGTTTT.TTw', '....TTTTTTTT....', '....TTTRTTTT....',
    '....TTTTTTTT....', '....TTTGTTTT....', '...wwwwwwwwww...', '...TTT....TTT...', '...wTT....TTw...',
    '..MMMM....MMMM..'
  ],
  // Krampus, the horned companion of St Nicholas in Alpine folklore (id stays 'shadow')
  shadow: [
    't..............t', 'tt............tt', '.tT..........Tt.', '..TT.nnnnnn.TT..', '...Tnnnnnnnnt...',
    '...nnxnnnnxnn...', '..nnyRnnnnRynn..', '...nnnnnnnnnn...', '...nwnRRRRnwn...', '....nnnRRnnn....',
    '..n.nnnRRnnn.n..', '.nnnnnnnRnnnnnn.', 'nxsxsxsxsxsxsxsn', 'n.nnnnnnnnnnnn.T', 'o..nnnnyynnnn..T',
    '...nnnnYYnnnn..T', '...n.nnnnnn.n...', '...ooo....ooo...', '...ooo....ooo...', '....oo....oo....',
    '...ddd....ddd...'
  ]
};
const CHARS = [
  { id: 'joker', name: 'Joker', price: 0, every: 14, skill: 'card', ab: 'Mỗi 14 quà: rút LÁ BÀI JOKER, nhận ngẫu nhiên 1 phép (nam châm, chậm lại, x2 quà, khiên hoặc mạng).' },
  { id: 'elf', name: 'Yêu tinh', price: 40, every: 10, skill: 'vacuum', ab: 'Mỗi 10 quà: HÚT BỤI 5 giây, tự hút quà xung quanh.' },
  { id: 'penguin', name: 'Chim cánh cụt', price: 90, every: 10, skill: 'shield', ab: 'Mỗi 10 quà: +1 KHIÊN (giữ tối đa 2).' },
  { id: 'bear', name: 'Gấu trắng', price: 150, ab: 'Trâu bò: bắt đầu với 5 mạng, nhưng trượt chậm hơn 8%.' },
  { id: 'santa', name: 'Ông già Noel', price: 220, ab: 'Hộp quà vàng xuất hiện gấp đôi, mỗi hộp kèm +10 quà.' },
  { id: 'snowman', name: 'Người tuyết', price: 300, every: 12, skill: 'snowball', ab: 'Mỗi 12 quà: LĂN CẦU TUYẾT 3 giây, tông vỡ mọi thứ (+1 quà). Cú va đầu tiên chỉ làm rơi mũ.' },
  { id: 'daica', name: 'Trường Con', price: 420, ab: 'SUÝT HẸO dễ gấp đôi, mỗi lần +5 quà. Cứ 3 lần SUÝT HẸO: +1 khiên (tối đa 2).' },
  { id: 'reindeer', name: 'Tuần lộc', price: 580, ab: 'Vuốt LÊN để nhảy qua mọi thứ (hồi 4 giây). Nhảy qua chướng ngại +15 m, giây chót +30 m.' },
  { id: 'gold', name: 'Người bánh gừng', price: 780, ab: 'Combo tối đa x8. Va chạm chỉ tụt 2 bậc combo.' },
  { id: 'shadow', name: 'Krampus', price: 1200, every: 15, skill: 'ghost', ab: 'Bắt đầu với 1 khiên. Mỗi 15 quà: BÓNG MA 5 giây (xuyên mọi thứ, tốc độ x1,6, tự hút quà, quà x2).' }
];
const bob = rows => ['................'].concat(rows.slice(0, 20), rows.slice(21));
CHARS.forEach(ch => {
  if (ch.id === 'joker') return;
  const f0 = ch.map ? recolor(SPR.joker0, ch.map) : BODY[ch.id].concat(BOARD);
  // 2nd frame: body bobs 1 px and the board lights swap, so every board blinks like Joker's
  const f1 = ch.map ? recolor(SPR.joker1, ch.map) : bob(f0).map(r => r === BOARD[1] ? 'rYrYrYrYrYrYrYrY' : r);
  SPR['joker0_' + ch.id] = f0; SPR['joker1_' + ch.id] = f1;
});
const charSuf = ch => (!ch || ch.id === 'joker') ? '' : '_' + ch.id;
// the hero (and its gold/shadow variants) uses the owner's hand-made sprite sheets
const HERO_IDS = ['joker', 'gold', 'shadow'];
const isHero = ch => false;   // big sprite-sheet hero disabled: keep the classic small sprite
const HERO_TINT = { gold: 0xffd98a, shadow: 0x8c7cb0 };
function heroSprite(scene, x, y, ch) {
  const s = scene.add.sprite(x, y, 'hero', 0).setOrigin(0.5, 1).play('h_ride');
  if (ch && HERO_TINT[ch.id]) s.setTint(HERO_TINT[ch.id]);
  return s;
}

const MISSIONS = [
  { stat: 'gifts', n: 25, text: n => 'Nhặt ' + n + ' quà trong 1 lượt' },
  { stat: 'm', n: 400, text: n => 'Chạy ' + n + ' m trong 1 lượt' },
  { stat: 'near', n: 2, text: n => n + ' lần SUÝT HẸO trong 1 lượt' },
  { stat: 'mult', n: 3, text: n => 'Đạt combo x' + n },
  { stat: 'myst', n: 2, text: n => 'Mở ' + n + ' hộp quà vàng trong 1 lượt' },
  { stat: 'clean', n: 300, text: n => 'Chạy ' + n + ' m không va chạm' },
  { stat: 'gifts', n: 50, text: n => 'Nhặt ' + n + ' quà trong 1 lượt' },
  { stat: 'm', n: 900, text: n => 'Chạy ' + n + ' m trong 1 lượt' },
  { stat: 'near', n: 5, text: n => n + ' lần SUÝT HẸO trong 1 lượt' },
  { stat: 'mult', n: 5, text: n => 'Đạt combo x' + n },
  { stat: 'myst', n: 4, text: n => 'Mở ' + n + ' hộp quà vàng trong 1 lượt' },
  { stat: 'clean', n: 600, text: n => 'Chạy ' + n + ' m không va chạm' },
  { stat: 'gifts', n: 80, text: n => 'Nhặt ' + n + ' quà trong 1 lượt' },
  { stat: 'm', n: 1600, text: n => 'Chạy ' + n + ' m trong 1 lượt' },
  { stat: 'near', n: 10, text: n => n + ' lần SUÝT HẸO trong 1 lượt' }
];
function mission(i) {
  const L = MISSIONS.length, base = MISSIONS[i % L], tier = Math.floor(i / L);
  const n = base.stat === 'mult' ? base.n : base.n * (1 + tier);
  return { stat: base.stat, n, text: base.text(n), reward: Math.min(200, 30 + i * 10) };
}
const POWERS = {
  shield: { name: '+1 KHIÊN!', dur: 0, color: '#bfefff' },
  magnet: { name: 'NAM CHÂM HÚT QUÀ!', dur: 8, color: '#ff4d5e' },
  slow:   { name: 'CHẬM LẠI!', dur: 6, color: '#c38bff' },
  double: { name: 'NHÂN ĐÔI QUÀ!', dur: 10, color: '#f6c945' },
  life:   { name: '+1 MẠNG!', dur: 0, color: '#7be08f' }
};

// endless-mode shop: permanent upgrades (levels) and one-run items (stock, used at the next run)
const UPGRADES = [
  { id: 'pow', name: 'Phép bền lâu', icon: 'ic_q', costs: [60, 120, 200, 320, 480], fx: l => 'Phép kéo dài +' + 20 * l + '%' },
  { id: 'skill', name: 'Nạp chiêu nhanh', icon: 'ic_slow', costs: [100, 240, 450], fx: l => 'Chiêu cần ít hơn ' + l + ' quà' },
  { id: 'luck', name: 'Quà may mắn', icon: 'gift0', costs: [80, 160, 260, 380, 520], fx: l => l * 6 + '% quà được nhân đôi' },
  { id: 'life', name: 'Mạng thêm', icon: 'heart', costs: [400, 900], fx: l => 'Vào lượt với +' + l + ' mạng' }
];
const ITEMS = [
  { id: 'shield', name: 'Khiên khởi đầu', icon: 'ic_shield', price: 40, desc: 'Vào lượt với 1 khiên' },
  { id: 'magnet', name: 'Nam châm khởi đầu', icon: 'ic_magnet', price: 30, desc: 'Bật nam châm khi xuất phát' },
  { id: 'revive', name: 'Hồi sinh', icon: 'heart', price: 120, desc: 'Hết mạng thì sống lại 1 lần' }
];
const ITEM_MAX = 3;
// each character's signature sounds (no words): when the run starts, when the skill fires
// (Tuần lộc: when jumping) and when it crashes — names are Snd.sfx recipes (audio.js)
const VOICES = {
  joker:    { start: 'v_laugh',  skill: 'v_laugh',   hit: 'v_wah' },
  elf:      { start: 'v_bells',  skill: 'v_bells',   hit: 'v_squeak' },
  penguin:  { start: 'v_quack',  skill: 'v_quack',   hit: 'v_quack' },
  bear:     { start: 'v_growl',                      hit: 'v_roar' },
  santa:    { start: 'v_hoho',                       hit: 'v_hoho' },
  snowman:  { start: 'v_puff',   skill: 'v_rumble',  hit: 'v_puff' },
  daica:    { start: 'v_whistle',                    hit: 'v_grunt' },
  reindeer: { start: 'v_sleigh', skill: 'v_boing',   hit: 'v_bleat' },
  gold:     { start: 'v_giggle',                     hit: 'v_crack' },
  shadow:   { start: 'v_chains', skill: 'v_roar',    hit: 'v_roar' }
};

// per-character upgrades: 10 levels each; cost of level k (1..10) = base × 1.3^(k-1)
const CHAR_MAX = 10;
const CHAR_UP = {
  joker:    { base: 30,  fx: L => 'Rút bài mỗi ' + (14 - Math.floor(L / 2)) + ' quà' + (L >= 5 ? ' · phép +25%' : '') + (L >= 10 ? ' · rút 2 lá' : '') },
  elf:      { base: 30,  fx: L => 'HÚT BỤI ' + (5 + 0.4 * L).toFixed(1).replace('.0', '') + ' giây' },
  penguin:  { base: 30,  fx: L => 'Khiên vỡ +' + 2 * L + ' quà' + (L >= 5 ? ' · vào lượt có khiên' : '') },
  bear:     { base: 30,  fx: L => 'Chậm hơn ' + (8 - 0.8 * L).toFixed(1).replace('.0', '') + '%' },
  santa:    { base: 40,  fx: L => 'Hộp vàng +' + (10 + 2 * L) + ' quà' },
  snowman:  { base: 50,  fx: L => 'CẦU TUYẾT ' + (3 + 0.3 * L).toFixed(1).replace('.0', '') + ' giây' },
  daica:    { base: 60,  fx: L => 'SUÝT HẸO +' + (5 + L) + ' quà' },
  reindeer: { base: 90,  fx: L => 'Hồi nhảy ' + (4 - 0.25 * L).toFixed(2).replace(/\.?0+$/, '') + ' giây' },
  gold:     { base: 120, fx: L => 'Combo tối đa x' + (8 + Math.floor(L / 4)) + (L >= 6 ? ' · va chạm tụt 1 bậc' : '') },
  shadow:   { base: 180, fx: L => 'BÓNG MA ' + (5 + 0.3 * L).toFixed(1).replace('.0', '') + ' giây' }
};
const charUpCost = (id, k) => Math.round(CHAR_UP[id].base * Math.pow(1.3, k - 1) / 5) * 5;

// cosmetics: a snow-spray trail and a gift-pickup burst (looks only)
const TRAILS = [
  { id: 'snow', name: 'Tuyết', price: 0, tex: 'flake', tint: [0xcfe0f2, 0x9db8d9] },
  { id: 'ice', name: 'Băng xanh', price: 150, tex: 'px_star', tint: [0x3aa8e0, 0x62b6e0, 0x1f7fc0] },
  { id: 'candy', name: 'Kẹo gậy', price: 250, tex: 'flake', tint: [0xff3b4e, 0xc81e3a, 0xff8fa0] },
  { id: 'gold', name: 'Kim tuyến', price: 350, tex: 'px_star', tint: [0xf6c945, 0xffb13b, 0xe08a1e] },
  { id: 'rainbow', name: 'Cầu vồng', price: 500, tex: 'flake', tint: [0xff3b4e, 0xffb13b, 0xf6c945, 0x7be08f, 0x62b6e0, 0xc38bff] },
  { id: 'heart', name: 'Trái tim', price: 700, tex: 'px_heart', tint: [0xff3b4e, 0xff6f86, 0xc81e3a] }
];
// each pickup effect moves differently: confetti flutters down, snow drifts, stars shoot out,
// fireworks burst in a ring then pop a second time, hearts float up
const BURSTS = [
  { id: 'conf', name: 'Hoa giấy', price: 0, tex: 'conf', frame: ['c0', 'c1', 'c2', 'c3', 'c4'], n: 14,
    cfg: { speed: { min: 50, max: 120 }, angle: { min: 200, max: 340 }, gravityY: 260, rotate: { min: 0, max: 360 }, lifespan: 900, scale: 1.8 } },
  { id: 'snow', name: 'Bông tuyết', price: 120, tex: 'px_star', tint: [0x62b6e0, 0x9fd8ff, 0x3aa8e0], n: 12,
    cfg: { speed: { min: 15, max: 45 }, gravityY: 25, lifespan: 1100, scale: { start: 1.8, end: 0.6 }, alpha: { start: 1, end: 0 }, rotate: { min: -90, max: 90 } } },
  { id: 'star', name: 'Sao vàng', price: 220, tex: 'px_star', tint: [0xf6c945, 0xffb13b], n: 12,
    cfg: { speed: { min: 70, max: 140 }, lifespan: 500, scale: { start: 2.6, end: 0 } } },
  { id: 'fire', name: 'Pháo hoa', price: 350, tex: 'flake', tint: [0xff3b4e, 0xffb13b, 0xf6c945], n: 20,
    cfg: { speed: { min: 86, max: 96 }, gravityY: 140, lifespan: 850, scale: { start: 2.4, end: 0.8 }, alpha: { start: 1, end: 0.3 } },
    pop: { tint: [0xc38bff, 0x62b6e0, 0x7be08f], n: 14, delay: 200, cfg: { speed: { min: 46, max: 54 }, gravityY: 90, lifespan: 650, scale: { start: 2, end: 0.4 } } } },
  { id: 'heart', name: 'Trái tim', price: 500, tex: 'px_heart', tint: [0xff3b4e, 0xff6f86, 0xc81e3a], n: 9,
    cfg: { speedY: { min: -70, max: -25 }, speedX: { min: -45, max: 45 }, lifespan: 1000, scale: { start: 1.8, end: 0.8 }, alpha: { start: 1, end: 0 } } }
];
// particle colours for a cosmetic (frame list for confetti, tint list otherwise)
const cosLook = c => c.frame ? { frame: c.frame } : { tint: c.tint };

const GIFT_CAP = 10;          // most gifts a single pickup can pay out (combo x bonuses)

// Tuần lộc's antlers on their own layer (rows 0-3 of its sprite): grey while the jump recharges,
// gold when it is ready. Two frames each, matching the ride animation's 1-px bob.
const ANTLER_KEYS = [];
['x', 'y'].forEach(col => {
  const f0 = SPR.joker0_reindeer.map((r, y) => y < 4 ? r.replace(/T/g, col).replace(/[^.xy]/g, '.') : '.'.repeat(r.length));
  SPR['rd_' + col + '0'] = f0; SPR['rd_' + col + '1'] = bob(f0);
  ANTLER_KEYS.push('rd_' + col + '0', 'rd_' + col + '1');
});

const OUTLINED = [...ANTLER_KEYS, 'ic_magnet', 'ic_slow', 'ic_x2', 'ic_shield', 'ic_q', 'ball', 'giftY0', 'giftY1', ...Object.keys(SPR).filter(k => k.indexOf('joker') === 0 && k.indexOf('_') > 0), 'joker0', 'joker1', 'tree', 'snowman', 'rock', 'bomb0', 'bomb1', 'gift0', 'gift1',
  'giftP0', 'giftP1', 'giftG0', 'giftG1', 'minitree'];

// scenery images come from assets/atlas.png (source files in art/env): the "...s" versions
// are the small ones used on the slope, full-size ones dress the dialogue village
// hitboxes: w = half width, hh = half height, oy = y offset of box centre
const KINDS = {
  tree:    { tex: 'env_pine0s', w: 5, hh: 7, oy: 4, vars: ['env_pine0s', 'env_pine1s', 'env_pine2s', 'env_pine3s'] },
  snowman: { tex: 'snowman',  w: 5, hh: 7, oy: 2 },
  rock:    { tex: 'env_ices', w: 6, hh: 4, oy: 1, vars: ['env_ices', 'env_snowrocks'] },
  log:     { tex: 'env_logs', w: 7, hh: 3, oy: 1 },
  bomb:    { tex: 'bomb0',    w: 4, hh: 4, oy: 2, anim: 'bomb' },
  gift:    { tex: 'gift0',    w: 9, hh: 10, oy: 0 },
  mystery: { tex: 'giftY0',   w: 10, hh: 10, oy: 0 },
  ball:    { tex: 'ball',     w: 6, hh: 6, oy: 0 },
  star:    { tex: 'ev_star',  w: 10, hh: 10, oy: 0, scale: 1.5 },
  biggift: { tex: 'gift0',    w: 12, hh: 12, oy: 0, scale: 2 },
  ramp:    { tex: 'ev_ramp',  w: 11, hh: 9, oy: 0 },
  icicle:  { tex: 'ev_shard', w: 7, hh: 8, oy: 0 },
  icemark: { tex: 'ev_target' },
  candy:   { tex: 'ev_candy', w: 7, hh: 8, oy: 0 },
  goldball: { tex: 'ev_goldball', w: 7, hh: 7, oy: 0 },
  pearl:   { tex: 'ev_pearl', w: 6, hh: 6, oy: 0 },
  icewall: { tex: 'ev_icewall', w: 13, hh: 6, oy: 3 },
  deer:    { tex: 'ev_deer0', w: 9, hh: 7, oy: 0, scale: 1.5 },
  chasm:   { tex: 'ev_chasm', w: 999, hh: 11, oy: 0 },
  edge:    { tex: 'env_edge0' },
  mark:    { tex: 'mk_ski' },
  prop:    { tex: 'env_lamp0' },
  deco:    { tex: 'minitree' }
};
