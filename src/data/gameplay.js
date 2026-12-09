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
  { id: 'joker', name: 'Joker', price: 0, ab: 'Không có năng lực đặc biệt. Nhân vật khởi đầu.' },
  { id: 'elf', name: 'Yêu tinh', price: 40, every: 10, skill: 'vacuum', ab: 'Mỗi 10 quà: HÚT BỤI 5 giây, tự hút quà xung quanh.' },
  { id: 'penguin', name: 'Chim cánh cụt', price: 90, every: 10, skill: 'shield', ab: 'Mỗi 10 quà: +1 KHIÊN (giữ tối đa 2).' },
  { id: 'bear', name: 'Gấu trắng', price: 150, ab: 'Trâu bò: bắt đầu với 5 mạng, nhưng trượt chậm hơn 8%.' },
  { id: 'santa', name: 'Ông già Noel', price: 220, ab: 'Hộp quà vàng xuất hiện gấp đôi, mỗi hộp kèm +10 quà.' },
  { id: 'snowman', name: 'Người tuyết', price: 300, every: 12, skill: 'snowball', ab: 'Mỗi 12 quà: LĂN CẦU TUYẾT 3 giây, tông vỡ mọi thứ (+1 quà). Cú va đầu tiên chỉ làm rơi mũ.' },
  { id: 'daica', name: 'Đại ca', price: 420, ab: 'SUÝT HẸO dễ gấp đôi, mỗi lần +5 quà. Cứ 3 lần SUÝT HẸO: +1 khiên (tối đa 2).' },
  { id: 'reindeer', name: 'Tuần lộc', price: 580, ab: 'Vuốt LÊN để nhảy qua mọi thứ (hồi 4 giây). Nhảy qua chướng ngại +15 m, giây chót +30 m.' },
  { id: 'gold', name: 'Người bánh gừng', price: 780, ab: 'Combo tối đa x8. Va chạm chỉ tụt 2 bậc combo.' },
  { id: 'shadow', name: 'Krampus', price: 1200, every: 15, skill: 'ghost', ab: 'Bắt đầu với 1 khiên. Mỗi 15 quà: BÓNG MA 5 giây (xuyên mọi thứ, tốc độ x1,6, tự hút quà, quà x2).' }
];
const bob = rows => ['................'].concat(rows.slice(0, 20), rows.slice(21));
CHARS.forEach(ch => {
  if (ch.id === 'joker') return;
  const f0 = ch.map ? recolor(SPR.joker0, ch.map) : BODY[ch.id].concat(BOARD);
  const f1 = ch.map ? recolor(SPR.joker1, ch.map) : bob(f0);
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
const BIOMES = [
  { name: 'BUỔI SÁNG', tint: 0xffffff, ov: 0x000000, a: 0 },
  { name: 'HOÀNG HÔN', tint: 0xffd2b4, ov: 0xff7a3d, a: 0.14 },
  { name: 'ĐÊM ĐÔNG', tint: 0xa9b0e8, ov: 0x140c40, a: 0.3 },
  { name: 'CỰC QUANG', tint: 0xb8f5dc, ov: 0x20b080, a: 0.16 },
  { name: 'BÃO TUYẾT', tint: 0xdfe5f5, ov: 0xffffff, a: 0.22, storm: true }
];
const POWERS = {
  shield: { name: '+1 KHIÊN!', dur: 0, color: '#bfefff' },
  magnet: { name: 'NAM CHÂM HÚT QUÀ!', dur: 8, color: '#ff4d5e' },
  slow:   { name: 'CHẬM LẠI!', dur: 6, color: '#c38bff' },
  double: { name: 'NHÂN ĐÔI QUÀ!', dur: 10, color: '#f6c945' },
  life:   { name: '+1 MẠNG!', dur: 0, color: '#7be08f' }
};

const OUTLINED = ['ic_magnet', 'ic_slow', 'ic_x2', 'ic_shield', 'ic_q', 'ball', 'giftY0', 'giftY1', ...Object.keys(SPR).filter(k => k.indexOf('joker') === 0 && k.indexOf('_') > 0), 'joker0', 'joker1', 'tree', 'snowman', 'rock', 'bomb0', 'bomb1', 'gift0', 'gift1',
  'giftP0', 'giftP1', 'giftG0', 'giftG1', 'minitree'];

const ROADSIDE = ['lamp0s', 'flag0s', 'flag1s', 'canes', 'bushs', 'branchs', 'fence0s'];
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
  edge:    { tex: 'env_edge0' },
  prop:    { tex: 'env_lamp0' },
  deco:    { tex: 'minitree' }
};
