/* Christmas Joker: Snowboard Mayhem — Phaser 3, all assets generated in code. */
'use strict';
(() => {

// ---------------------------------------------------------------- constants
const W = 216, H = 384;               // logical pixel resolution (portrait 9:16)
const LANES = [64, 108, 152];
const PY = 100;                       // player's fixed screen Y
const NEED = 30;                      // gifts required to win
const FEVER_AT = NEED - 5;            // "only 5 left" rush mode
const MAX_LIVES = 3;
const SECRET_NAME = 'Nguyễn Đ. Duy';            // name shown on the scroll
const FF = '"Trebuchet MS", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const TEXT_RES = Math.min(8, Math.max(3, Math.ceil((window.devicePixelRatio || 1) * 2.5)));

const STORY_LINES = [
  'Mẹ kiếp! Tại sao ai cũng có quà mà ta lại không có?',
  'Đồng ý giúp ta lấy được ' + NEED + ' phần quà.',
  'Và… và ta sẽ tiết lộ danh tính của kẻ gây ra tất cả những rắc rối với Gotham gần đây, được chứ?'
];
const WIN_LINES = [
  'Ta biết là ngươi sẽ làm được mà.',
  'Như đã hứa, ta sẽ tiết lộ danh tính của kẻ gây rối. Cẩn thận kẻo Shock! A-Ha-Ha-Ha'
];

const PAL = {
  k: '#1a0f2e', p: '#5b2a86', P: '#8e4fd1', g: '#14452a', G: '#2f8f46', l: '#7be08f',
  r: '#b3122e', R: '#ff3b4e', w: '#ffffff', s: '#cfe0f2', b: '#9db8d9', y: '#f6c945',
  Y: '#b8860b', f: '#f7f1e3', o: '#6b3e1e', x: '#5a5a74', c: '#bfefff', C: '#62b6e0', e: '#ff8c1a',
  m: '#e8b48a', M: '#c98d62', n: '#2a1d14', t: '#e8d29a', j: '#3b5ba8', J: '#2a4280', h: '#23305a',
  H: '#34467e', d: '#16121f', T: '#c8955a', v: '#ffb3c1',
  q: '#7a3f9a', Q: '#f3d9a4', u: '#2f6670', U: '#4a8f94'
};
const FONT_COLORS = { white: '#ffffff', gold: '#f6c945', red: '#ff4d5e', green: '#7be08f', purple: '#c38bff', dark: '#1a0f2e', ice: '#bfefff' };
const hex = s => parseInt(s.slice(1), 16);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
};

// ---------------------------------------------------------------- 5x7 pixel font
const FONT_CHARS = " !%'(),-./0123456789:<=>?ABCDEFGHIJKLMNOPQRSTUVWXYZ*+";
const FONT = {
  ' ': [0, 0, 0, 0, 0, 0, 0], '!': [4, 4, 4, 4, 4, 0, 4], "'": [4, 4, 8, 0, 0, 0, 0],
  '%': [24, 25, 2, 4, 8, 19, 3], '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8], ',': [0, 0, 0, 0, 12, 4, 8],
  '-': [0, 0, 0, 31, 0, 0, 0], '.': [0, 0, 0, 0, 0, 12, 12], '/': [1, 1, 2, 4, 8, 16, 16],
  '0': [14, 17, 19, 21, 25, 17, 14], '1': [4, 12, 4, 4, 4, 4, 14], '2': [14, 17, 1, 2, 4, 8, 31],
  '3': [31, 2, 4, 2, 1, 17, 14], '4': [2, 6, 10, 18, 31, 2, 2], '5': [31, 16, 30, 1, 1, 17, 14],
  '6': [6, 8, 16, 30, 17, 17, 14], '7': [31, 1, 2, 4, 8, 8, 8], '8': [14, 17, 17, 14, 17, 17, 14],
  '9': [14, 17, 17, 15, 1, 2, 12], ':': [0, 12, 12, 0, 12, 12, 0], '<': [2, 4, 8, 16, 8, 4, 2],
  '=': [0, 0, 31, 0, 31, 0, 0], '>': [8, 4, 2, 1, 2, 4, 8], '?': [14, 17, 1, 2, 4, 0, 4],
  A: [14, 17, 17, 17, 31, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14],
  D: [28, 18, 17, 17, 17, 18, 28], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31], '*': [0, 10, 31, 31, 14, 4, 0],
  '+': [0, 4, 4, 31, 4, 4, 0]
};

// ---------------------------------------------------------------- sprites (pixel rows)
const SPR = {
  joker0: [
    '...........ww...', '.........rrrww..', '.......rrrrrr...', '.....rrrrrrrr...',
    '...wwwwwwwwww...', '..llkffffffkll..', '.lllfkffffkfll..', '..lffffffffffl..',
    '...fRffffffRf...', '...ffRRRRRRff...', '....ffffffff....', '.....yyyyyy.....',
    '...pppPggPppp...', '..ppppPggPpppp..', '.gppppPggPppppg.', '.g.pppPggPppp.g.',
    '...pppPyyPppp...', '...pppppppppp...', '...ppp....ppp...', '...ppp....ppp...',
    '..kkkk....kkkk..', 'yyyyyyyyyyyyyyyy', 'YrYrYrYrYrYrYrYr', '.YYYYYYYYYYYYYY.'
  ],
  tree: [
    '.......yy.......', '.......gg.......', '......gGGg......', '.....gGGGGg.....',
    '....gGGRGGGg....', '......gGGg......', '.....gGGGGg.....', '....gGGGGyGg....',
    '...gGGwGGGGGg...', '.....gGGGGg.....', '....gGRGGGGg....', '...gGGGGGGwGg...',
    '..gGwGGGGyGGGg..', '.gGGGGGGGGGGGGg.', '....gGGGGGGg....', '...gGGGRGGGGg...',
    '..gGGGGGGGwGGg..', '.gGwGGGGGGGGGGg.', 'gggggggggggggggg', '.......oo.......',
    '.......oo.......', '......oooo......', '....ssssssss....', '..ssssssssssss..'
  ],
  snowman: [
    '.....ppppp......', '.....yyyyy......', '...ppppppppp....', '.....wwwww......',
    '....wwkwkww.....', '....wwweeww.....', '....wkwkwkw.....', '.....wwwww......',
    '....rrrrrrr.....', '...wwwwrrwww....', '..wwwwwrwwwwws..', 'o.wwwwwkwwwwws.o',
    '.owwwwwwwwwwwso.', '..wwwwwkwwwwss..', '.wwwwwwwwwwwwss.', '.wwwwwwkwwwwwss.',
    '.wwwwwwwwwwwwss.', '..wwwwwwwwwwss..', '...sssssssssss..', '....bbbbbbbb....'
  ],
  rock: [
    '......cccc......', '....ccwwcccc....', '...cwwcccccCc...', '..ccwccccccCCc..',
    '.cccccccccCCCCc.', '.ccCcccccCCCCCC.', 'CcCCcccCCCCCCCCC', 'CCCCCCCCCCxCCCCC',
    'CCxCCCCCCxxCCCCx', '.CxxCCCCxxxxCCx.', '..xxxxxxxxxxxx..', '...bbbbbbbbbb...'
  ],
  bomb0: [
    '........y...', '.......yRy..', '........o...', '.......o....', '....kkkk....',
    '..kkppppkk..', '.kpPPpppppk.', '.kpPppppppk.', 'kppwpppwpppk', 'kppppppppppk',
    'kpRpppppRppk', '.kpRRRRRRpk.', '..kkppppkk..', '....kkkk....'
  ],
  bomb1: [
    '......y.y...', '.......RyR..', '........o...', '.......o....', '....kkkk....',
    '..kkppppkk..', '.kpPPpppppk.', '.kpPppppppk.', 'kppwpppwpppk', 'kppppppppppk',
    'kpRpppppRppk', '.kpRRRRRRpk.', '..kkppppkk..', '....kkkk....'
  ],
  gift0: [
    '...yy..yy...', '....yyyy....', 'rrrrryyrrrrr', 'rRRRRyyRRRRr', 'yyyyyyyyyyyy',
    '.rRRRyyRRRr.', '.rRRRyyRRRr.', '.rRwRyyRRRr.', '.rRRRyyRRRr.', '.rrrryyrrrr.',
    '.bbbbbbbbbb.', '............'
  ],
  gift1: [
    'w..yy..yy..w', '....yyyy....', 'rrrrryyrrrrr', 'rRRRRyyRRRRr', 'yyyyyyyyyyyy',
    '.rRRRyyRRRr.', '.rRRRyyRRRr.', '.rRRRyyRwRr.', '.rRRRyyRRRr.', '.rrrryyrrrr.',
    '.bbbbbbbbbb.', '............'
  ],
  minitree: [
    '....gg....', '...gGGg...', '..gGwGGg..', '...gGGg...', '..gGGGGg..', '.gGGGwGGg.',
    '..gGGGGg..', '.gGGGGGGg.', 'gGwGGGGGGg', 'gggggggggg', '....oo....', '...ssss...'
  ],
  heart: ['.rr.rr.', 'rRwrRRr', 'rRRRRRr', '.rRRRr.', '..rRr..', '...r...'],
  heart_e: ['.xx.xx.', 'x..x..x', 'x.....x', '.x...x.', '..x.x..', '...x...'],
  i_pause: ['........', '.ww..ww.', '.ww..ww.', '.ww..ww.', '.ww..ww.', '.ww..ww.', '.ww..ww.', '........'],
  i_snd: ['...w..w.', '..ww...w', 'wwww.w.w', 'wwww.w.w', 'wwww.w.w', '..ww...w', '...w..w.', '........'],
  i_mute: ['...w....', '..ww....', 'wwww.w.w', 'wwww..w.', 'wwww.w.w', '..ww....', '...w....', '........'],
  marker: ['.lll.', 'lfffl', 'fkfkf', 'fRRRf', '.fff.'],
  flag: ['owkwk', 'okwkw', 'owkwk', 'o....', 'o....']
};
SPR.ball = [
  '....wwwwww....', '..wwwwwwwwss..', '.wwwwwwwwwwss.', '.wwwwwwwwwwss.', 'wwwwwwwwwwwsss',
  'wwwwwwwwwwwsss', 'wwwwwwwwwwssss', 'wwwwwwwwwwssss', 'wwwwwwwwwsssss', '.wwwwwwwsssss.',
  '.wwwwwssssssb.', '..sssssssssb..', '....bbbbbb....'
];
// joker frame 2: arms swing, board stripes shift
SPR.joker1 = SPR.joker0.slice();
SPR.joker1[14] = 'g.ppppPggPpppp.g';
SPR.joker1[15] = '...pppPggPppp...';
SPR.joker1[22] = 'rYrYrYrYrYrYrYrY';
// gift colour variants
const recolor = (rows, map) => rows.map(r => r.replace(/./g, ch => map[ch] || ch));
// restyle the hero to the owner's design: purple hair with a blonde streak, skin tone,
// teal suit with gold trim, red bow tie, purple diamond face paint
['joker0', 'joker1'].forEach(k => {
  SPR[k] = recolor(SPR[k], { l: 'q', f: 'm', p: 'u', P: 'U', g: 'r' });
  SPR[k][5] = '..qQkmmmmmmkqq..';
  SPR[k][6] = '.qQqmkmmmmPkqq..';
  SPR[k][7] = '..qmmmmmmmmPmq..';
  SPR[k][8] = '...mmmmmmmmmm...';
  SPR[k][9] = '....mmmRRRmm....';
});
['0', '1'].forEach(f => {
  SPR['giftP' + f] = recolor(SPR['gift' + f], { r: 'p', R: 'P' });
  SPR['giftG' + f] = recolor(SPR['gift' + f], { r: 'g', R: 'G' });
});

['0', '1'].forEach(f => { SPR['giftY' + f] = recolor(SPR['gift' + f], { r: 'Y', R: 'y', y: 'w', b: 'Y' }); });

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
  { id: 'gold', name: 'Joker Hoàng kim', price: 780, map: { u: 'Y', U: 'y', r: 'R', q: 'Y', Q: 'w' }, ab: 'Combo tối đa x8. Va chạm chỉ tụt 2 bậc combo.' },
  { id: 'shadow', name: 'Joker Bóng đêm', price: 1200, every: 15, skill: 'ghost', map: { u: 'k', U: 'x', q: 'd', Q: 'x', w: 'x', m: 'c' }, ab: 'Bắt đầu với 1 khiên. Mỗi 15 quà: BÓNG MA 5 giây (xuyên mọi thứ, tốc độ x1,6, tự hút quà, quà x2).' }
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

const OUTLINED = ['ball', 'giftY0', 'giftY1', ...Object.keys(SPR).filter(k => k.indexOf('joker') === 0 && k.indexOf('_') > 0), 'joker0', 'joker1', 'tree', 'snowman', 'rock', 'bomb0', 'bomb1', 'gift0', 'gift1',
  'giftP0', 'giftP1', 'giftG0', 'giftG1', 'minitree'];

const ENV_ASSETS = ['tile0', 'tile1', 'tile2', 'edge0', 'edge1', 'edge2', 'edge3', 'pine0', 'pine1', 'pine2', 'pine3',
  'bush', 'branch', 'snowrock', 'ice', 'log', 'lamp0', 'lamp1', 'fence0', 'fence1', 'flag0', 'flag1', 'cane'];
const ROADSIDE = ['lamp0s', 'flag0s', 'flag1s', 'canes', 'bushs', 'branchs', 'fence0s'];
// smaller versions used on the slope (the full-size ones dress the dialogue village)
ENV_ASSETS.push('pine0s', 'pine1s', 'pine2s', 'pine3s', 'snowrocks', 'ices', 'logs', ...ROADSIDE);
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

// ---------------------------------------------------------------- audio (WebAudio synth, no files)
const NOTE = { C3: 131, D3: 147, E3: 165, F3: 175, G2: 98, G3: 196, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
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
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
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
  sfx(n) {
    if (!this.ctx || this.muted) return;
    switch (n) {
      case 'move': this.hiss(0.12, 0.12, 0, 3000, 'bandpass'); break;
      case 'gift': [784, 988, 1319].forEach((f, i) => this.tone(f, 0.12, 'square', 0.09, i * 0.06)); break;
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
    }
  },
  setMuted(m) {
    this.muted = m; store.set('cj_muted', m ? '1' : '0');
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.6, this.ctx.currentTime, 0.02);
  },
  buildSong() {
    // "Jingle Bells" chorus (public domain, 1857) as a chiptune loop
    const mel = 'E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,' +
      'F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,E5 1,D5 1,D5 1,E5 1,D5 2,G5 2,' +
      'E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,' +
      'F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,G5 1,G5 1,F5 1,D5 1,C5 4';
    const ev = []; let t = 0;
    mel.split(',').forEach(x => { const [n, d] = x.split(' '); const dd = parseFloat(d); ev.push({ t, f: NOTE[n], d: dd, w: 'square', v: 0.045 }); t += dd; });
    const bass = ['C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'D3', 'G2', 'C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G2', 'C3'];
    bass.forEach((n, bar) => {
      ev.push({ t: bar * 4, f: NOTE[n], d: 1.5, w: 'triangle', v: 0.09 });
      ev.push({ t: bar * 4 + 2, f: NOTE[n] * 1.5, d: 1.5, w: 'triangle', v: 0.07 });
    });
    ev.sort((a, b) => a.t - b.t);
    this.song = { events: ev, len: t, beat: 60 / 168 };
  },
  startMusic(fast) {
    this.stopMusic();
    if (!this.ctx) return;
    if (!this.song) this.buildSong();
    this.song.beat = 60 / (fast ? 210 : 160);
    this.mi = 0; this.loopStart = this.ctx.currentTime + 0.1;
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
        if (e.k === 'kick') { this.tone(150, 0.14, 'sine', 0.38, at, 42); this.hiss(0.02, 0.08, at, 3000); }
        else if (e.k === 'snare') { this.hiss(0.13, 0.16, at, 2200, 'bandpass'); this.tone(190, 0.07, 'triangle', 0.08, at); }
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

// ---------------------------------------------------------------- texture builders
function makeTex(scene, key, rows, outline) {
  if (rows.some(r => r.length !== rows[0].length)) console.error('bad sprite row length: ' + key);
  const pad = outline ? 1 : 0;
  const h = rows.length, w = rows[0].length;
  const tex = scene.textures.createCanvas(key, w + pad * 2, h + pad * 2);
  const ctx = tex.getContext();
  const filled = (x, y) => y >= 0 && y < h && x >= 0 && x < w && rows[y][x] !== '.' && rows[y][x] !== 's' && rows[y][x] !== 'b';
  if (outline) {
    ctx.fillStyle = PAL.k;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      const inside = y >= 0 && y < h && x >= 0 && x < w && rows[y][x] !== '.';
      if (!inside && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)))
        ctx.fillRect(x + pad, y + pad, 1, 1);
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[y][x];
    if (c === '.') continue;
    ctx.fillStyle = PAL[c]; ctx.fillRect(x + pad, y + pad, 1, 1);
  }
  tex.refresh();
}

function buildFont(scene, key, color) {
  const cpr = 16, rows = Math.ceil(FONT_CHARS.length / cpr);
  const tex = scene.textures.createCanvas(key, cpr * 6, rows * 8);
  const ctx = tex.getContext();
  ctx.fillStyle = color;
  for (let i = 0; i < FONT_CHARS.length; i++) {
    const g = FONT[FONT_CHARS[i]];
    const ox = (i % cpr) * 6, oy = Math.floor(i / cpr) * 8;
    for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (g[y] & (16 >> x)) ctx.fillRect(ox + x, oy + y, 1, 1);
  }
  tex.refresh();
  scene.cache.bitmapFont.add(key, Phaser.GameObjects.RetroFont.Parse(scene, {
    image: key, width: 6, height: 8, chars: FONT_CHARS, charsPerRow: cpr,
    spacing: { x: 0, y: 0 }, offset: { x: 0, y: 0 }, lineSpacing: 3
  }));
}

function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function buildWorldTextures(scene) {
  // snow tile
  let r = seeded(7);
  let t = scene.textures.createCanvas('snow', 64, 64), c = t.getContext();
  c.fillStyle = '#eef5fd'; c.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 70; i++) { c.fillStyle = r() < 0.6 ? '#dde9f6' : '#d0e0f2'; c.fillRect((r() * 64) | 0, (r() * 64) | 0, r() < 0.5 ? 2 : 1, 1); }
  for (let i = 0; i < 18; i++) { c.fillStyle = '#ffffff'; c.fillRect((r() * 64) | 0, (r() * 64) | 0, 1, 1); }
  t.refresh();
  // track overlay: snow banks + lane dashes
  r = seeded(3);
  t = scene.textures.createCanvas('track', W, 64); c = t.getContext();
  c.fillStyle = 'rgba(150,180,220,0.55)';
  for (let y = 0; y < 64; y += 16) { c.fillRect(86, y, 1, 8); c.fillRect(130, y, 1, 8); }
  t.refresh();
  // particles
  t = scene.textures.createCanvas('flake', 2, 2); c = t.getContext(); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 2, 2); t.refresh();
  t = scene.textures.createCanvas('conf', 10, 3); c = t.getContext();
  ['#ff3b4e', '#f6c945', '#7be08f', '#c38bff', '#ffffff'].forEach((col, i) => { c.fillStyle = col; c.fillRect(i * 2, 0, 2, 3); t.add('c' + i, 0, i * 2, 0, 2, 3); });
  t.refresh();
  // shadow
  t = scene.textures.createCanvas('shadow', 16, 4); c = t.getContext();
  c.fillStyle = 'rgba(110,140,190,0.45)'; c.fillRect(2, 0, 12, 4); c.fillRect(0, 1, 16, 2); t.refresh();
  // shield bubble
  t = scene.textures.createCanvas('ring', 30, 34); c = t.getContext();
  c.fillStyle = 'rgba(191,239,255,0.18)'; c.beginPath(); c.ellipse(15, 17, 14, 16, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#bfefff'; c.lineWidth = 2; c.beginPath(); c.ellipse(15, 17, 13, 15, 0, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#ffffff'; c.fillRect(7, 8, 3, 2); c.fillRect(6, 10, 2, 3); t.refresh();
  // square icon button
  t = scene.textures.createCanvas('btnsq', 16, 16); c = t.getContext();
  c.fillStyle = PAL.y; c.fillRect(0, 0, 16, 16); c.fillStyle = PAL.p; c.fillRect(1, 1, 14, 14);
  c.fillStyle = PAL.P; c.fillRect(1, 1, 14, 2); c.fillStyle = PAL.k; c.fillRect(0, 15, 16, 1); t.refresh();
}

// ---------------------------------------------------------------- UI helpers
function txt(scene, x, y, str, color = 'white', scale = 1, ox = 0.5, shadow = true) {
  const s = String(str).toUpperCase();
  const sh = shadow ? scene.add.bitmapText(Math.round(x + scale), Math.round(y + scale), 'f_dark', s).setScale(scale).setOrigin(ox, 0.5) : null;
  const t = scene.add.bitmapText(Math.round(x), Math.round(y), 'f_' + color, s).setScale(scale).setOrigin(ox, 0.5);
  t.sh = sh;
  t.set = v => { const u = String(v).toUpperCase(); t.setText(u); if (sh) sh.setText(u); return t; };
  t.dep = d => { if (sh) sh.setDepth(d); t.setDepth(d + 0.01); return t; };
  t.both = () => sh ? [sh, t] : [t];
  t.kill = () => { if (sh) sh.destroy(); t.destroy(); };
  return t;
}

function button(scene, x, y, label, cb, opts = {}) {
  const w = opts.w || 120, h = opts.h || 26, fill = opts.fill || PAL.r, depth = opts.depth || 200;
  const c = scene.add.container(x, y).setDepth(depth);
  const g = scene.add.graphics();
  const s = opts.scale || 1;
  const L = label.toUpperCase();
  const vn = /[^\x20-\x7E]/.test(label);
  const sh = vn ? null : scene.add.bitmapText(s, s, 'f_dark', L).setScale(s).setOrigin(0.5);
  const t = vn ? vtxt(scene, 0, 0, label, { size: 9 + s * 3, color: FONT_COLORS[opts.color || 'white'] })
    : scene.add.bitmapText(0, 0, 'f_' + (opts.color || 'white'), L).setScale(s).setOrigin(0.5);
  const draw = pressed => {
    const oy = pressed ? 2 : 0;
    g.clear();
    g.fillStyle(hex(PAL.k)).fillRect(-w / 2 - 1, -h / 2 + 1, w + 2, h + 2);
    g.fillStyle(hex(PAL.k)).fillRect(-w / 2 - 1, -h / 2 - 1 + oy, w + 2, h + 2);
    g.fillStyle(hex(PAL.y)).fillRect(-w / 2, -h / 2 + oy, w, h);
    g.fillStyle(hex(fill)).fillRect(-w / 2 + 2, -h / 2 + 2 + oy, w - 4, h - 4);
    g.fillStyle(0xffffff, 0.22).fillRect(-w / 2 + 2, -h / 2 + 2 + oy, w - 4, 2);
    t.y = oy; if (sh) sh.y = oy + s;
  };
  draw(false);
  c.add(sh ? [g, sh, t] : [g, t]);
  const z = scene.add.zone(x, y, w + 10, h + 10).setInteractive({ useHandCursor: true }).setDepth(depth + 1);
  let busy = false;
  const press = () => {
    if (busy) return; busy = true;
    Snd.unlock(); Snd.sfx('click'); draw(true);
    scene.time.delayedCall(90, () => { draw(false); busy = false; cb(); });
  };
  z.on('pointerdown', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); press(); });
  return { c, z, press };
}

function vtxt(scene, x, y, str, o = {}) {
  const st = {
    fontFamily: FF, fontSize: (o.size || 10) + 'px', fontStyle: o.bold === false ? 'normal' : 'bold',
    color: o.color || '#ffffff', align: o.align || 'center', resolution: TEXT_RES
  };
  if (o.stroke !== null) { st.stroke = o.stroke || '#1a0f2e'; st.strokeThickness = o.sw || 3; }
  if (o.wrap) st.wordWrap = { width: o.wrap, useAdvancedWrap: true };
  if (o.ls) st.lineSpacing = o.ls;
  return scene.add.text(x, y, str, st).setOrigin(o.ox === undefined ? 0.5 : o.ox, o.oy === undefined ? 0.5 : o.oy);
}

// ---------------------------------------------------------------- saved progress
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const Prog = {
  endless() { return store.get('cj_endless', '0') === '1'; },
  unlockEndless() { store.set('cj_endless', '1'); },
  best() { return { m: parseInt(store.get('cj_e_best_m', '0'), 10) || 0 }; },
  saveBest(m) { if (m > this.best().m) { store.set('cj_e_best_m', String(m)); return true; } return false; },
  wallet() { return parseInt(store.get('cj_wallet', '0'), 10) || 0; },
  addWallet(n) { store.set('cj_wallet', String(this.wallet() + n)); },
  owned() {
    try { const a = JSON.parse(store.get('cj_owned', '["joker"]')); if (Array.isArray(a)) return a.indexOf('joker') < 0 ? a.concat('joker') : a; } catch (e) { /* ignore */ }
    return ['joker'];
  },
  buy(id) {
    const c = CHARS.find(x => x.id === id), own = this.owned();
    if (!c || own.indexOf(id) >= 0 || this.wallet() < c.price) return false;
    store.set('cj_wallet', String(this.wallet() - c.price));
    store.set('cj_owned', JSON.stringify(own.concat(id)));
    return true;
  },
  char() {
    const id = store.get('cj_char', 'joker');
    return (this.owned().indexOf(id) >= 0 && CHARS.find(c => c.id === id)) || CHARS[0];
  },
  setChar(id) { store.set('cj_char', id); },
  tried() { try { const a = JSON.parse(store.get('cj_tried', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
  trialAvailable(id) { return this.tried().indexOf(id) < 0; },          // one free trial per character
  useTrial(id) { const t = this.tried(); if (t.indexOf(id) < 0) store.set('cj_tried', JSON.stringify(t.concat(id))); },
  state() {
    try { const v = JSON.parse(store.get('cj_missions', 'null')); if (v && v.active) return v; } catch (e) { /* ignore */ }
    return { active: [0, 1, 2], next: 3 };
  },
  save(st) { store.set('cj_missions', JSON.stringify(st)); }
};
if (/[?&]unlock\b/.test(location.search)) Prog.unlockEndless();   // owner shortcut: add ?unlock to the URL

// popup text that scales in, holds, then floats away
function popText(scene, x, y, str, o = {}) {
  const t = vtxt(scene, x, y, str, o).setDepth(o.depth || 130).setScale(0.3);
  scene.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: t, alpha: 0, y: y - 18, delay: o.hold || 700, duration: 450, onComplete: () => t.destroy() });
  return t;
}

// Night-time Christmas village backdrop for dialogue scenes (built from the environment pack).
function darkXmas(scene) {
  const D = 250;
  const g = scene.add.graphics().setDepth(D);
  // night sky gradient
  const sky = ['#0b0718', '#120a26', '#1a1036', '#221546', '#2a1a52', '#30205a'];
  sky.forEach((c, i) => g.fillStyle(hex(c)).fillRect(0, i * 36, W, 37));
  g.fillStyle(hex('#30205a')).fillRect(0, 216, W, H - 216);
  const r0 = seeded(21);
  for (let i = 0; i < 70; i++) g.fillStyle(0xffffff, 0.2 + r0() * 0.6).fillRect((r0() * W) | 0, (r0() * 170) | 0, 1, 1);
  // moon
  g.fillStyle(hex('#fff3c4')).fillCircle(40, 40, 11); g.fillStyle(hex('#120a26')).fillCircle(46, 36, 10);
  // aurora ribbons (gently breathing)
  const au = scene.add.graphics().setDepth(D + 1);
  const drawAurora = t => {
    au.clear();
    [[0x3fd0a0, 70, 0.16], [0x8e4fd1, 92, 0.14], [0x3fd0c8, 112, 0.10]].forEach(([col, base, a], k) => {
      au.fillStyle(col, a);
      for (let x = 0; x < W; x += 2) {
        const y = base + Math.sin(x * 0.035 + t * 0.6 + k) * 10 + Math.sin(x * 0.011 - t * 0.3) * 8;
        au.fillRect(x, y - 14, 2, 22 + Math.sin(x * 0.05 + t) * 5);
      }
    });
  };
  let tt = 0; drawAurora(0);
  scene.time.addEvent({ delay: 80, loop: true, callback: () => { tt += 0.08; drawAurora(tt); } });
  // distant mountains and snowy hills
  const hills = scene.add.graphics().setDepth(D + 2);
  hills.fillStyle(hex('#3a2a66'));
  hills.beginPath(); hills.moveTo(0, 200); [[0, 176], [30, 150], [62, 172], [104, 138], [150, 170], [186, 146], [216, 168], [216, 200]].forEach(([x, y]) => hills.lineTo(x, y)); hills.closePath(); hills.fillPath();
  hills.fillStyle(hex('#cfd6f2')).fillTriangle(104, 138, 94, 150, 114, 150).fillTriangle(30, 150, 22, 160, 38, 160).fillTriangle(186, 146, 178, 156, 194, 156);
  hills.fillStyle(hex('#a9b2e0')).fillRect(0, 198, W, H - 198);
  hills.fillStyle(hex('#bfc8ec')).fillEllipse(60, 204, 180, 20).fillEllipse(180, 210, 160, 22);
  // wooden cabin with warm windows
  const cab = scene.add.graphics().setDepth(D + 3);
  const cx = 62, cy = 176;
  cab.fillStyle(hex('#4a2a1c')).fillRect(cx, cy, 58, 34);
  for (let y = cy + 4; y < cy + 34; y += 5) cab.fillStyle(hex('#5e3622')).fillRect(cx, y, 58, 2);
  cab.fillStyle(hex('#2a1610')).fillTriangle(cx - 6, cy + 2, cx + 29, cy - 22, cx + 64, cy + 2);
  cab.fillStyle(hex('#eef2ff')).fillTriangle(cx - 6, cy + 1, cx + 29, cy - 23, cx + 64, cy + 1);
  cab.fillStyle(hex('#cfd6f2')).fillRect(cx - 6, cy, 70, 3);
  cab.fillStyle(hex('#3a2014')).fillRect(cx + 44, cy - 20, 7, 12);           // chimney
  cab.fillStyle(hex('#eef2ff')).fillRect(cx + 43, cy - 21, 9, 2);
  const win = scene.add.graphics().setDepth(D + 3);
  [[cx + 6, cy + 10], [cx + 40, cy + 10]].forEach(([x, y]) => {
    win.fillStyle(0xffc860, 0.25).fillCircle(x + 6, y + 5, 11);
    win.fillStyle(hex('#ffd27a')).fillRect(x, y, 12, 10);
    win.fillStyle(hex('#4a2a1c')).fillRect(x + 5, y, 2, 10).fillRect(x, y + 4, 12, 2);
  });
  cab.fillStyle(hex('#2a1610')).fillRect(cx + 24, cy + 14, 10, 20);           // door
  cab.fillStyle(hex('#c8203a')).fillCircle(cx + 29, cy + 10, 4);              // wreath
  cab.fillStyle(hex('#2f8f46')).fillCircle(cx + 29, cy + 10, 3);
  scene.tweens.add({ targets: win, alpha: 0.75, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  // chimney smoke
  scene.add.particles(cx + 47, cy - 22, 'flake', { speedY: { min: -14, max: -8 }, speedX: { min: 2, max: 6 }, lifespan: 2400,
    frequency: 260, scale: { start: 1, end: 3 }, alpha: { start: 0.45, end: 0 }, tint: 0xb8b0d8 }).setDepth(D + 2);
  // props from the environment pack
  const prop = (key, x, y, depth, tint) => {
    if (!scene.textures.exists(key)) return null;
    const o = scene.add.image(x, y, key).setOrigin(0.5, 1).setDepth(D + depth);
    if (tint) o.setTint(tint);
    return o;
  };
  prop('env_pine3', 18, 236, 6, 0xb8b4dc);
  prop('env_pine1', 140, 214, 4, 0x9a96c8);
  prop('env_pine0', 182, 220, 4, 0x9a96c8);
  prop('env_pine2', 44, 206, 2, 0x8a86bc);
  prop('env_fence0', 92, 224, 5, 0xc8c4e8);
  prop('env_cane', 128, 236, 6, 0xd8d4f0);
  prop('env_flag1', 4, 248, 7, 0xc8c4e8);
  const lamp = prop('env_lamp1', 52, 248, 7, 0xe8e4ff);
  if (lamp) {
    const glow = scene.add.graphics().setDepth(D + 6);
    glow.fillStyle(0xffc860, 0.16).fillCircle(52, 222, 18); glow.fillStyle(0xffc860, 0.12).fillCircle(52, 222, 10);
    scene.tweens.add({ targets: glow, alpha: 0.5, duration: 160, yoyo: true, repeat: -1, repeatDelay: 1800 });
  }
  // fairy lights across the top
  const lg = scene.add.graphics().setDepth(D + 8);
  lg.fillStyle(0x1e1828);
  for (let x = 0; x < W; x++) lg.fillRect(x, 8 + Math.round(10 * (1 - ((x - 108) / 108) ** 2)), 1, 1);
  const cols = [0xff3b4e, 0x3fd0c8, 0xf6c945, 0x7be08f];
  const bulbs = [];
  for (let i = 0, x = 10; x < W; x += 18, i++) {
    const y = 8 + Math.round(10 * (1 - ((x - 108) / 108) ** 2));
    bulbs.push(scene.add.rectangle(x, y + 4, 3, 4, cols[i % 4]).setDepth(D + 9));
  }
  scene.time.addEvent({ delay: 500, loop: true, callback: () => { const b = pick(bulbs); b.setAlpha(b.alpha < 1 ? 1 : 0.3); } });
  // soft vignette to keep focus on the dialogue
  const vg = scene.add.graphics().setDepth(D + 10);
  for (let i = 0; i < 8; i++) { vg.fillStyle(0x05030a, 0.05); vg.fillRect(0, 0, W, 10 + i * 3); vg.fillRect(0, 0, 6 + i * 2, H); vg.fillRect(W - 6 - i * 2, 0, 6 + i * 2, H); }
  return snowfall(scene, D + 11);
}

// Visual-novel style dialogue box with typewriter text. Tap / Space / Enter advances.
function dialogue(scene, lines, onDone, opts = {}) {
  const depth = opts.depth || 300, top = H - 112;
  let por = null;
  const faceKey = i => 'por_' + (opts.faces[Math.min(i, opts.faces.length - 1)]);
  if (opts.faces && scene.textures.exists(faceKey(0))) {
    por = scene.add.image(W - 4, top + 3, faceKey(0)).setOrigin(1, 1).setDepth(depth - 1).setAlpha(0);
    scene.tweens.add({ targets: por, alpha: 1, x: W - 2, duration: 400, ease: 'Quad.easeOut' });
    scene.tweens.add({ targets: por, y: top + 2, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });   // breathing
  }
  const g = scene.add.graphics().setDepth(depth);
  g.fillStyle(hex(PAL.k)).fillRect(6, top - 2, W - 12, 102);
  g.fillStyle(hex(PAL.y)).fillRect(7, top - 1, W - 14, 100);
  g.fillStyle(hex('#24143f')).fillRect(9, top + 1, W - 18, 96);
  g.fillStyle(hex(PAL.k)).fillRect(11, top - 14, 50, 15);
  g.fillStyle(hex(PAL.y)).fillRect(12, top - 13, 48, 13);
  g.fillStyle(hex(PAL.p)).fillRect(13, top - 12, 46, 11);
  const name = txt(scene, 36, top - 6, opts.name || 'JOKER', 'green').dep(depth + 1);
  const t = vtxt(scene, 16, top + 8, '', { size: 11, ox: 0, oy: 0, wrap: W - 34, align: 'left', stroke: null, ls: 3 }).setDepth(depth + 1);
  const hint = txt(scene, W - 16, top + 88, '>', 'gold', 1, 1).dep(depth + 1);
  hint.both().forEach(o => o.setVisible(false));
  const blink = scene.tweens.add({ targets: hint.both(), alpha: 0.2, duration: 350, yoyo: true, repeat: -1 });
  const zone = scene.add.zone(0, 0, W, H).setOrigin(0).setInteractive().setDepth(depth + 2);
  let i = -1, full = '', shown = 0, typing = false, ev = null, done = false;
  const showHint = v => hint.both().forEach(o => o.setVisible(v));
  const cleanup = () => {
    done = true; if (ev) ev.remove();
    blink.stop(); g.destroy(); name.kill(); t.destroy(); hint.kill(); zone.destroy();
    if (por) { scene.tweens.killTweensOf(por); por.destroy(); }
    scene.input.keyboard.off('keydown-SPACE', advance); scene.input.keyboard.off('keydown-ENTER', advance);
  };
  const next = () => {
    i++;
    if (i >= lines.length) { cleanup(); if (onDone) onDone(); return; }
    full = lines[i]; shown = 0; typing = true; showHint(false); t.setText('');
    if (opts.onLine) opts.onLine(i);
    if (por) {
      if (scene.textures.exists(faceKey(i))) por.setTexture(faceKey(i));
      if (/Mẹ kiếp|!/.test(full) && i === 0) scene.tweens.add({ targets: por, x: { from: W - 5, to: W + 1 }, duration: 60, yoyo: true, repeat: 5, onComplete: () => { por.x = W - 2; } });
      else if (/Ha-Ha/i.test(full)) scene.tweens.add({ targets: por, angle: { from: -3, to: 3 }, duration: 110, yoyo: true, repeat: 7, onComplete: () => { por.angle = 0; } });
      else scene.tweens.add({ targets: por, y: '-=3', duration: 110, yoyo: true });
    }
    ev = scene.time.addEvent({
      delay: 32, loop: true, callback: () => {
        shown++; t.setText(full.slice(0, shown));
        if (shown % 2 === 0 && full[shown - 1] !== ' ') Snd.sfx('blip');
        if (shown >= full.length) { typing = false; ev.remove(); showHint(true); }
      }
    });
  };
  function advance() {
    if (done) return;
    if (typing) { ev.remove(); t.setText(full); typing = false; showHint(true); } else next();
  }
  zone.on('pointerdown', advance);
  scene.input.keyboard.on('keydown-SPACE', advance);
  scene.input.keyboard.on('keydown-ENTER', advance);
  next();
  return { advance };
}

function iconButton(scene, x, y, key, cb) {
  const bg = scene.add.image(x, y, 'btnsq').setDepth(150);
  const ic = scene.add.image(x, y, key).setDepth(151);
  const z = scene.add.zone(x, y, 28, 28).setInteractive({ useHandCursor: true }).setDepth(152);
  z.on('pointerdown', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); Snd.unlock(); cb(); });
  return { bg, ic, z };
}

function muteButton(scene, x, y) {
  const b = iconButton(scene, x, y, Snd.muted ? 'i_mute' : 'i_snd', () => toggle());
  const toggle = () => { Snd.setMuted(!Snd.muted); b.ic.setTexture(Snd.muted ? 'i_mute' : 'i_snd'); if (!Snd.muted) Snd.sfx('click'); };
  b.toggle = toggle;
  return b;
}

function snowfall(scene, depth = 5, up = false) {
  return scene.add.particles(0, up ? H + 4 : -4, 'flake', up ? {
    x: { min: 0, max: W }, speedY: { min: -170, max: -90 }, speedX: { min: -10, max: 10 },
    lifespan: 4000, frequency: 90, alpha: { min: 0.5, max: 0.95 }, scale: { min: 0.5, max: 1 }
  } : {
    x: { min: 0, max: W }, speedY: { min: 14, max: 34 }, speedX: { min: -10, max: 10 },
    lifespan: 16000, frequency: 160, alpha: { min: 0.4, max: 1 }, scale: { min: 0.5, max: 1 }
  }).setDepth(depth);
}

function nightSky(scene) {
  const g = scene.add.graphics();
  const bands = ['#1a0f2e', '#22143c', '#2b1a4a', '#352058', '#402766'];
  bands.forEach((c, i) => g.fillStyle(hex(c)).fillRect(0, i * 40, W, 40));
  g.fillStyle(hex('#402766')).fillRect(0, 200, W, H - 200);
  const r = seeded(11);
  for (let i = 0; i < 40; i++) { g.fillStyle(0xffffff, r() * 0.6 + 0.3).fillRect((r() * W) | 0, (r() * 190) | 0, 1, 1); }
  // moon
  g.fillStyle(hex('#fff3c4')).fillCircle(176, 34, 12);
  g.fillStyle(hex('#1e1236')).fillCircle(182, 30, 11);
  return g;
}

function mountains(scene, baseY) {
  const g = scene.add.graphics();
  const layer = (col, cap, pts) => {
    g.fillStyle(hex(col));
    g.beginPath(); g.moveTo(0, H);
    pts.forEach(([x, y]) => g.lineTo(x, baseY + y));
    g.lineTo(W, H); g.closePath(); g.fillPath();
    if (cap) {
      g.fillStyle(hex(cap));
      for (let i = 1; i < pts.length - 1; i++) {
        const [x, y] = pts[i];
        if (pts[i - 1][1] > y && pts[i + 1][1] > y) {
          g.fillTriangle(x, baseY + y, x - 10, baseY + y + 12, x + 10, baseY + y + 12);
        }
      }
    }
  };
  layer('#4b2d78', '#d9c8f0', [[0, 40], [30, 10], [60, 34], [100, -4], [140, 30], [178, 6], [216, 36]]);
  layer('#2c5a4a', '#eef5fd', [[0, 70], [40, 44], [80, 74], [120, 46], [170, 76], [200, 54], [216, 64]]);
  g.fillStyle(hex('#eef5fd')).fillRect(0, baseY + 82, W, H);
  return g;
}

// ================================================================ BOOT
class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    this.load.on('loaderror', () => { /* missing photo: a placeholder is drawn instead */ });
    this.load.image('reveal', 'reveal.jpg');
    this.load.spritesheet('hero', 'hero_sheet.png', { frameWidth: 51, frameHeight: 65 });
    ENV_ASSETS.forEach(n => this.load.image('env_' + n, 'env_' + n + '.png'));
    this.load.spritesheet('hero_crash', 'hero_crash.png', { frameWidth: 55, frameHeight: 65 });
    ['angry', 'smug', 'sly', 'sad', 'laugh'].forEach(f => this.load.image('por_' + f, 'por_' + f + '.png'));   // dialogue portraits
  }
  create() {
    Object.keys(SPR).forEach(k => makeTex(this, k, SPR[k], OUTLINED.includes(k)));
    Object.entries(FONT_COLORS).forEach(([n, c]) => buildFont(this, 'f_' + n, c));
    buildWorldTextures(this);
    if (this.textures.exists('reveal')) this.textures.get('reveal').setFilter(Phaser.Textures.FilterMode.LINEAR);
    CHARS.forEach(ch => {
      const suf = charSuf(ch);
      this.anims.create({ key: 'ride' + suf, frames: [{ key: 'joker0' + suf }, { key: 'joker1' + suf }], frameRate: 6, repeat: -1 });
    });
    this.anims.create({ key: 'bomb', frames: [{ key: 'bomb0' }, { key: 'bomb1' }], frameRate: 8, repeat: -1 });
    const hf = (key, a) => a.map(n => ({ key, frame: n }));
    this.anims.create({ key: 'h_ride', frames: hf('hero', [0, 1, 2, 1]), frameRate: 7, repeat: -1 });
    this.anims.create({ key: 'h_left', frames: hf('hero', [3, 4, 5, 4]), frameRate: 16 });
    this.anims.create({ key: 'h_right', frames: hf('hero', [6, 7, 8, 7]), frameRate: 16 });
    this.anims.create({ key: 'h_brake', frames: hf('hero', [9, 10, 11]), frameRate: 10 });
    this.anims.create({ key: 'h_wobble', frames: hf('hero_crash', [0, 1, 0, 1]), frameRate: 12 });
    this.anims.create({ key: 'h_crash', frames: hf('hero_crash', [0, 1, 2, 3, 4, 5, 4, 5]), frameRate: 8 });
    this.anims.create({ key: 'h_getup', frames: hf('hero_crash', [6, 7, 8]), frameRate: 6 });
    ['gift', 'giftP', 'giftG', 'giftY'].forEach(g =>
      this.anims.create({ key: g, frames: [{ key: g + '0' }, { key: g + '1' }], frameRate: g === 'giftY' ? 8 : 3, repeat: -1 }));
    const l = document.getElementById('loading'); if (l) l.remove();
    this.scene.start('Menu');
  }
}


// ================================================================ MENU
class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    nightSky(this);
    mountains(this, 110);
    snowfall(this, 5);
    const t1 = txt(this, W / 2, 28, 'CHRISTMAS', 'gold', 2).dep(20);
    const t2 = txt(this, W / 2, 56, 'JOKER', 'red', 4).dep(20);
    txt(this, W / 2, 84, 'SNOWBOARD MAYHEM', 'green', 1).dep(20);
    this.tweens.add({ targets: t2.both(), y: '-=3', duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: t1.both(), alpha: 0.75, duration: 400, yoyo: true, repeat: -1 });

    const suf = '';
    const hero = this.add.sprite(W / 2, 166, 'joker0' + suf).setScale(2).play('ride' + suf).setDepth(10);
    this.tweens.add({ targets: hero, y: 160, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.particles(0, 0, 'flake', { speedY: { min: 10, max: 40 }, speedX: { min: -50, max: 50 }, lifespan: 500, frequency: 40, scale: { start: 1, end: 0 } })
      .startFollow(hero, 0, 24).setDepth(9);

    const g = this.add.graphics().setDepth(15);
    g.fillStyle(hex(PAL.k), 0.88).fillRect(14, 198, W - 28, 92);
    g.fillStyle(hex(PAL.y)).fillRect(14, 198, W - 28, 1).fillRect(14, 289, W - 28, 1);
    [['tree', 34], ['snowman', 58], ['rock', 82], ['bomb0', 106]].forEach(([k, x]) => this.add.image(x, 216, k).setDepth(16));
    this.add.sprite(168, 216, 'gift0').play('gift').setDepth(16);
    vtxt(this, 70, 236, 'NÉ', { size: 10, color: FONT_COLORS.red }).setDepth(16);
    vtxt(this, 168, 236, 'NHẶT ' + NEED, { size: 10, color: FONT_COLORS.gold }).setDepth(16);
    vtxt(this, W / 2, 254, 'Vuốt hoặc chạm trái / phải để đổi làn', { size: 9, stroke: null }).setDepth(16);
    vtxt(this, W / 2, 267, 'Mỗi lần vuốt = đi 1 làn', { size: 9, stroke: null, color: FONT_COLORS.ice }).setDepth(16);
    vtxt(this, W / 2, 280, 'Nhặt đủ ' + NEED + ' hộp quà để thắng!', { size: 9, stroke: null, color: FONT_COLORS.green }).setDepth(16);

    const play = button(this, W / 2, 314, 'CHƠI NGAY', () => this.scene.start('Story'), { w: 124, h: 28, scale: 2 });
    if (Prog.endless()) {
      const e = button(this, W / 2, 350, 'VÔ TẬN ∞', () => this.scene.start('Lobby'), { w: 124, h: 24, fill: PAL.p, color: 'gold' });
      this.tweens.add({ targets: e.c, y: 347, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const b = Prog.best();
      if (b.m > 0) vtxt(this, W / 2, 372, 'Kỷ lục vô tận: ' + b.m + ' m', { size: 9, color: FONT_COLORS.gold }).setDepth(16);
    } else {
      const lock = this.add.graphics().setDepth(15);
      lock.fillStyle(hex(PAL.k)).fillRect(W / 2 - 62, 339, 124, 24);
      lock.fillStyle(hex('#3a2458')).fillRect(W / 2 - 61, 340, 122, 22);
      vtxt(this, W / 2, 346, 'VÔ TẬN (đang khoá)', { size: 10, color: '#9a8ab8', stroke: null }).setDepth(16);
      vtxt(this, W / 2, 357, 'Thắng màn Joker để mở khoá', { size: 8, color: '#9a8ab8', stroke: null }).setDepth(16);
    }

    const mb = muteButton(this, W - 13, 13);
    this.input.keyboard.on('keydown-ENTER', () => play.press());
    this.input.keyboard.on('keydown-SPACE', () => play.press());
    this.input.keyboard.on('keydown-M', () => mb.toggle());
  }
}

// ================================================================ STORY (intro dialogue)
class Story extends Phaser.Scene {
  constructor() { super('Story'); }
  create() {
    nightSky(this);
    mountains(this, 150);
    snowfall(this, 5);
    muteButton(this, W - 13, 13);
    const suf = '';
    const j = this.add.sprite(W / 2, 150, 'joker0' + suf).setScale(4).play('ride' + suf).setDepth(10);
    const bob = this.tweens.add({ targets: j, y: 144, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const go = () => { store.set('cj_story', '1'); this.scene.start('Game', { endless: false }); };

    if (store.get('cj_story', '0') === '1') {
      const skip = vtxt(this, 8, 13, 'Bỏ qua >>', { size: 10, ox: 0, color: FONT_COLORS.ice }).setDepth(400).setInteractive({ useHandCursor: true });
      skip.on('pointerdown', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); Snd.sfx('click'); go(); });
    }

    const hasPor = this.textures.exists('por_angry');
    if (hasPor) darkXmas(this);
    dialogue(this, STORY_LINES, () => {
      bob.stop();
      j.setDepth(310);
      this.tweens.add({ targets: j, y: 140, duration: 500, ease: 'Sine.easeInOut' });
      vtxt(this, W / 2, 238, 'Nhiệm vụ: nhặt ' + NEED + ' hộp quà', { size: 12, color: FONT_COLORS.gold }).setDepth(320);
      vtxt(this, W / 2, 256, 'Né cây, người tuyết, đá băng và bom', { size: 9, color: FONT_COLORS.white }).setDepth(320);
      const ok = button(this, W / 2, 300, 'ĐỒNG Ý!', go, { w: 132, h: 34, scale: 3, fill: PAL.G, depth: 330 });
      this.tweens.add({ targets: ok.c, y: 296, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.input.keyboard.on('keydown-ENTER', () => ok.press());
      this.input.keyboard.on('keydown-SPACE', () => ok.press());
    }, {
      faces: hasPor ? ['angry', 'smug', 'sly'] : null,
      onLine: i => {
        if (i === 0) {
          Snd.sfx('angry');
          this.cameras.main.shake(300, 0.01);
          this.tweens.add({ targets: j, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 4, onComplete: () => j.setAngle(0) });
        } else {
          this.tweens.add({ targets: j, scale: 4.25, duration: 120, yoyo: true });
        }
      }
    });
  }
}

// ================================================================ LOBBY (endless hub: record, wallet, missions, characters)
class Lobby extends Phaser.Scene {
  constructor() { super('Lobby'); }
  create() {
    nightSky(this);
    snowfall(this, 2);
    muteButton(this, W - 13, 13);
    vtxt(this, W / 2, 17, 'CHẾ ĐỘ VÔ TẬN', { size: 17, color: FONT_COLORS.gold, sw: 4 });
    vtxt(this, W / 2, 35, 'Kỷ lục: ' + Prog.best().m + ' m', { size: 11, color: FONT_COLORS.ice });
    this.add.image(W / 2 - 26, 50, 'gift0');
    this.walletTxt = txt(this, W / 2 - 17, 51, String(Prog.wallet()), 'gold', 1, 0).dep(5);
    vtxt(this, W / 2 + 24, 50, 'quà', { size: 9, color: FONT_COLORS.gold, stroke: null, ox: 0 });

    // missions
    const st = Prog.state();
    const g = this.add.graphics();
    g.fillStyle(hex(PAL.k), 0.9).fillRect(8, 60, W - 16, 64);
    g.fillStyle(hex(PAL.y)).fillRect(8, 60, W - 16, 1).fillRect(8, 123, W - 16, 1);
    vtxt(this, 14, 70, 'NHIỆM VỤ', { size: 10, color: FONT_COLORS.gold, ox: 0 });
    vtxt(this, W - 14, 70, 'thưởng', { size: 8, color: '#9a8ab8', ox: 1, stroke: null });
    st.active.forEach((idx, i) => {
      const m = mission(idx), y = 86 + i * 13;
      vtxt(this, 14, y, '• ' + m.text, { size: 8, ox: 0, stroke: null });
      vtxt(this, W - 14, y, '+' + m.reward, { size: 8, ox: 1, color: FONT_COLORS.gold, stroke: null });
    });

    // character grid
    g.fillStyle(hex(PAL.k), 0.9).fillRect(8, 129, W - 16, 175);
    g.fillStyle(hex(PAL.y)).fillRect(8, 129, W - 16, 1).fillRect(8, 303, W - 16, 1);
    vtxt(this, 14, 139, 'NHÂN VẬT', { size: 10, color: FONT_COLORS.gold, ox: 0 });
    this.sel = this.add.graphics().setDepth(1);
    this.cells = CHARS.map((ch, i) => {
      const x = 28 + (i % 5) * 40, y = 168 + Math.floor(i / 5) * 50;
      const suf = charSuf(ch);
      const spr = (isHero(ch) ? this.add.sprite(x, y + 19, 'hero', 0).setOrigin(0.5, 1).setScale(0.75) : this.add.sprite(x, y - 2, 'joker0' + suf).setScale(1.5)).setDepth(3);
      if (isHero(ch) && HERO_TINT[ch.id]) spr.setTint(HERO_TINT[ch.id]);
      const lab = vtxt(this, x, y + 23, '', { size: 8, stroke: null }).setDepth(3);
      const z = this.add.zone(x, y, 38, 50).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => { Snd.sfx('click'); this.view(i); });
      return { ch, x, y, spr, lab, suf };
    });
    this.nameT = vtxt(this, 14, 270, '', { size: 11, ox: 0, color: FONT_COLORS.white });
    this.abT = vtxt(this, 14, 286, '', { size: 8, ox: 0, oy: 0, wrap: W - 30, align: 'left', stroke: null, color: FONT_COLORS.ice });
    this.abT.y = 279;
    this.btns = [];
    this.refresh();
    this.view(Math.max(0, CHARS.indexOf(Prog.char())));

    this.input.keyboard.on('keydown-ENTER', () => this.run());
    this.input.keyboard.on('keydown-SPACE', () => this.run());
  }

  refresh() {
    const own = Prog.owned(), eq = Prog.char().id;
    this.cells.forEach(c => {
      const has = own.indexOf(c.ch.id) >= 0;
      const hero = isHero(c.ch);
      c.spr.anims.stop(); if (hero) c.spr.setTexture('hero', 0); else c.spr.setTexture('joker0' + c.suf);
      if (has) {
        c.spr.clearTint().setAlpha(1);
        if (hero && HERO_TINT[c.ch.id]) c.spr.setTint(HERO_TINT[c.ch.id]);
        if (c.ch.id === eq) c.spr.play(hero ? 'h_ride' : 'ride' + c.suf);
      } else c.spr.setTint(0x403050).setAlpha(0.85);
      c.lab.setText(c.ch.id === eq ? '✓ Dùng' : has ? 'Có rồi' : c.ch.price + ' quà');
      c.lab.setColor(c.ch.id === eq ? FONT_COLORS.green : has ? FONT_COLORS.white : (Prog.wallet() >= c.ch.price ? FONT_COLORS.gold : '#9a8ab8'));
    });
    this.walletTxt.set(String(Prog.wallet()));
  }

  view(i) {
    this.cur = i;
    const c = this.cells[i], ch = c.ch, own = Prog.owned().indexOf(ch.id) >= 0;
    this.sel.clear();
    this.sel.fillStyle(hex(PAL.y)).fillRect(c.x - 19, c.y - 26, 38, 48);
    this.sel.fillStyle(hex('#3a2458')).fillRect(c.x - 18, c.y - 25, 36, 46);
    this.nameT.setText(ch.name);
    this.abT.setText(ch.ab);
    if (own) { Prog.setChar(ch.id); this.refresh(); }
    this.btns.forEach(b => { b.c.destroy(); b.z.destroy(); });
    this.btns = [];
    if (!own) {
      const can = Prog.wallet() >= ch.price;
      this.btns.push(button(this, W - 54, 270, 'MUA ' + ch.price, () => this.buy(ch), { w: 84, h: 18, fill: can ? PAL.G : PAL.x, depth: 50 }));
    }
    const run = button(this, W / 2 + 26, 328, 'CHẠY!', () => this.run(), { w: 130, h: 30, scale: 2, fill: PAL.G });
    this.btns.push(run);
    this.btns.push(button(this, 34, 328, 'MENU', () => this.scene.start('Menu'), { w: 52, h: 22, fill: PAL.x }));
    if (!own && Prog.trialAvailable(ch.id)) {
      this.btns.push(button(this, W / 2, 362, 'THỬ ' + ch.name.toUpperCase() + ' 1 LƯỢT', () => {
        Prog.useTrial(ch.id);
        this.scene.start('Game', { endless: true, trial: ch.id });
      }, { w: 190, h: 22, fill: PAL.p, color: 'gold' }));
    } else if (!own) {
      this.btns.push({ c: vtxt(this, W / 2, 362, 'Đã dùng lượt thử của nhân vật này', { size: 8, color: '#9a8ab8', stroke: null }), z: { destroy() {} } });
    }
  }

  buy(ch) {
    if (Prog.wallet() < ch.price) {
      Snd.sfx('bump');
      popText(this, W / 2, 248, 'Còn thiếu ' + (ch.price - Prog.wallet()) + ' quà', { size: 12, color: FONT_COLORS.red, hold: 700 });
      return;
    }
    if (Prog.buy(ch.id)) {
      Snd.sfx('buy');
      this.cameras.main.flash(250, 246, 201, 69);
      popText(this, W / 2, 248, 'ĐÃ MỞ ' + ch.name.toUpperCase() + '!', { size: 14, color: FONT_COLORS.green, sw: 4, hold: 900 });
      Prog.setChar(ch.id);
      this.view(this.cur);
    }
  }

  run() { this.scene.start('Game', { endless: true }); }
}

// ================================================================ GAME (story + endless)
class Game extends Phaser.Scene {
  constructor() { super('Game'); }

  create(data) {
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
    this.input.on('pointerdown', (p, over) => {
      if (over.length) return;
      this.sw = { x: p.x, y: p.y, used: false };
    });
    this.input.on('pointermove', p => {
      const s = this.sw;
      if (!s || s.used || !p.isDown) return;
      const dx = p.x - s.x, dy = p.y - s.y;
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 0.7) { s.used = true; this.moveLane(dx > 0 ? 1 : -1); }
      else if (this.ch.id === 'reindeer' && dy < -18 && -dy > Math.abs(dx) * 1.6) { s.used = true; this.jump(); }
    });
    this.input.on('pointerup', p => {
      const s = this.sw; this.sw = null;
      if (!s || s.used) return;
      const dx = p.x - s.x, dy = p.y - s.y;
      if (this.ch.id === 'reindeer' && dy < -12 && -dy > Math.abs(dx) * 1.6) this.jump();
      else if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 0.7) this.moveLane(dx > 0 ? 1 : -1);
      else if (Math.abs(dx) < 12 && Math.abs(dy) < 16) this.moveLane(p.x < W / 2 ? -1 : 1);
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
      this.cameras.main.flash(120, 246, 201, 69);
    }
    if (left <= 0) { this.reachGoal(); return; }
    if (this.fever) {
      Snd.sfx('count');
      popText(this, W / 2, 150, 'CÒN ' + left + '!', { size: 30, color: FONT_COLORS.gold, sw: 5, hold: 450 });
      this.cameras.main.flash(90, 246, 201, 69);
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
      this.tweens.add({ targets: this.glow, alpha: 0.25, duration: 300, yoyo: true, repeat: -1 });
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
    this.cameras.main.flash(300, 246, 201, 69);
    popText(this, W / 2, 140, 'CHỈ CÒN 5 HỘP!', { size: 22, color: FONT_COLORS.gold, sw: 5, hold: 1300 });
    this.time.delayedCall(250, () => popText(this, W / 2, 168, 'CỐ LÊN!!!', { size: 16, color: FONT_COLORS.green, sw: 4, hold: 1100 }));
    this.setOnFire(true);
    this.pbFill.setFillStyle(hex(PAL.l));
    this.tweens.add({ targets: this.player, scale: 1.25, duration: 160, yoyo: true, repeat: 1 });
  }

  reachGoal() {
    this.goal = true;
    Snd.sfx('fever');
    this.cameras.main.flash(250, 255, 255, 255);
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
    this.cameras.main.flash(180, 123, 224, 143);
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
    this.cameras.main.flash(200, 246, 201, 69);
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
    this.cameras.main.shake(80, 0.006);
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
    if (this.trial) return;                        // trial runs don't count
    const st = Prog.state(), stats = this.runStats();
    let changed = false;
    for (let j = 0; j < st.active.length; j++) {
      const ms = mission(st.active[j]);
      if (stats[ms.stat] >= ms.n) {
        st.active[j] = st.next++; changed = true;
        Snd.sfx('mission');
        this.earned += ms.reward; Prog.addWallet(ms.reward);
        this.pop('NHIỆM VỤ XONG! +' + ms.reward + ' quà', { y: 110, size: 13, color: FONT_COLORS.green, sw: 4, hold: 1100 });
      }
    }
    if (changed) Prog.save(st);
  }

  // ---------------------------------------------------- collisions
  hit(o) {
    if (this.jumpT > 0 || (this.ab && this.ab.type === 'ghost')) return;          // in the air / ghost: pass through
    if (this.ab && this.ab.type === 'snowball') { this.smash(o); return; }
    if (this.endless && this.shields > 0) {
      o.hit = true; o.setVisible(false);
      this.puff.explode(16, o.x, o.y); this.sparkle.explode(12, o.x, o.y);
      Snd.sfx('shieldbreak');
      this.cameras.main.shake(100, 0.006);
      this.shields--; this.updateShields();
      this.pop('KHIÊN ĐỠ ĐÒN!', { size: 14, color: FONT_COLORS.ice, sw: 4, hold: 600 });
      this.invuln = 0.8;
      return;
    }
    if (this.hatFree) {
      this.hatFree = false; o.hit = true;
      this.puff.explode(14, o.x, o.y);
      Snd.sfx('shieldbreak');
      this.cameras.main.shake(100, 0.006);
      this.pop('RƠI MŨ! May quá...', { size: 13, color: FONT_COLORS.ice, sw: 4, hold: 700 });
      this.invuln = 1;
      return;
    }
    o.hit = true;
    this.lives--;
    this.invuln = 1.5;
    this.speedMul = 0.55;
    this.cameras.main.shake(180, 0.012);
    this.cameras.main.flash(120, 255, 60, 80);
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
      this.tweens.add({ targets: this.player, angle: 720, y: PY + 20, duration: 900, ease: 'Quad.easeOut' });
    }
    if (this.endless) {
      this.checkMissions();
      const stats = this.runStats();
      const record = this.trial ? false : Prog.saveBest(stats.m);
      this.time.delayedCall(1100, () => this.scene.start('EndOver', Object.assign(stats, {
        earned: this.earned, record, prevBest: this.bestM, trial: this.trial, char: this.ch.id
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
      this.player.setAlpha(this.invuln > 0 && Math.floor(this.invuln * 14) % 2 ? 0.3 * (base || 1) : base);
    }

    this.updateHud();
  }
}

// ================================================================ PAUSE
class Pause extends Phaser.Scene {
  constructor() { super('Pause'); }
  create(data) {
    const endless = !!(data && data.endless);
    this.add.rectangle(0, 0, W, H, hex(PAL.k), 0.78).setOrigin(0).setInteractive();
    const g = this.add.graphics();
    g.fillStyle(hex(PAL.y)).fillRect(28, 110, W - 56, 170);
    g.fillStyle(hex(PAL.p)).fillRect(30, 112, W - 60, 166);
    vtxt(this, W / 2, 138, 'TẠM DỪNG', { size: 22, color: FONT_COLORS.gold, sw: 4 });
    const resume = () => { this.scene.resume('Game'); this.scene.stop(); };
    button(this, W / 2, 180, 'TIẾP TỤC', resume, { w: 120, fill: PAL.G });
    button(this, W / 2, 216, 'CHƠI LẠI', () => { this.scene.stop('Game'); this.scene.start('Game', { endless, quick: endless }); }, { w: 120 });
    button(this, W / 2, 252, 'MENU', () => { this.scene.stop('Game'); this.scene.start(endless ? 'Lobby' : 'Menu'); }, { w: 120, fill: PAL.x });
    const mb = muteButton(this, W - 13, 13);
    ['P', 'ESC', 'SPACE', 'ENTER'].forEach(k => this.input.keyboard.on('keydown-' + k, resume));
    this.input.keyboard.on('keydown-M', () => mb.toggle());
  }
}

// ================================================================ GAME OVER (story)
class Over extends Phaser.Scene {
  constructor() { super('Over'); }
  create(data) {
    this.add.tileSprite(0, 0, W, H, 'snow').setOrigin(0);
    this.add.rectangle(0, 0, W, H, hex(PAL.k), 0.72).setOrigin(0);
    snowfall(this, 5);
    txt(this, W / 2, 62, 'GAME', 'red', 4).dep(10);
    txt(this, W / 2, 98, 'OVER', 'red', 4).dep(10);
    this.cameras.main.shake(250, 0.01);
    const j = this.add.sprite(W / 2, 158, 'joker0').setScale(2).setAngle(-90).setDepth(10);
    const ha = txt(this, W / 2, 132, 'HA HA HA!', 'green', 1).dep(11);
    this.tweens.add({ targets: ha.both(), y: '-=4', duration: 300, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: j, angle: -84, duration: 300, yoyo: true, repeat: -1 });

    const gifts = data.gifts || 0;
    vtxt(this, W / 2, 196, 'Toi đời rồi!', { size: 13, color: FONT_COLORS.gold });
    vtxt(this, W / 2, 214, 'Bạn đã nhặt được ' + gifts + '/' + NEED + ' hộp quà', { size: 10 });
    vtxt(this, W / 2, 230, gifts >= FEVER_AT ? 'Sắp được rồi, thử lại nhé!' : 'Thử lại nào, bạn làm được mà!', { size: 10, color: FONT_COLORS.green });

    const retry = button(this, W / 2, 274, 'CHƠI LẠI', () => this.scene.start('Game', { endless: false }), { w: 128, h: 30, scale: 2, fill: PAL.G });
    button(this, W / 2, 314, 'MENU', () => this.scene.start('Menu'), { w: 96, fill: PAL.p });
    muteButton(this, W - 13, 13);
    this.input.keyboard.on('keydown-ENTER', () => retry.press());
    this.input.keyboard.on('keydown-SPACE', () => retry.press());
  }
}

// ================================================================ ENDLESS GAME OVER
function makeShareCard(scene, d) {
  const ch = CHARS.find(c => c.id === d.char) || CHARS[0];
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 720;
  const c = cv.getContext('2d');
  const gr = c.createLinearGradient(0, 0, 0, 720);
  gr.addColorStop(0, '#1a0f2e'); gr.addColorStop(1, '#402766');
  c.fillStyle = gr; c.fillRect(0, 0, 540, 720);
  c.fillStyle = '#f6c945'; c.fillRect(16, 16, 508, 4); c.fillRect(16, 700, 508, 4);
  for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + Math.random() * 0.6) + ')'; c.fillRect(Math.random() * 540, Math.random() * 300, 3, 3); }
  c.textAlign = 'center';
  c.font = 'bold 30px ' + FF; c.fillStyle = '#f6c945'; c.fillText('CHRISTMAS JOKER', 270, 76);
  c.font = 'bold 22px ' + FF; c.fillStyle = '#7be08f'; c.fillText('Chế độ Vô Tận · ' + ch.name, 270, 110);
  try {
    const src = scene.textures.get('joker0' + charSuf(ch)).getSourceImage();
    c.imageSmoothingEnabled = false;
    c.drawImage(src, 270 - src.width * 4, 140, src.width * 8, src.height * 8);
  } catch (e) { /* ignore */ }
  c.font = 'bold 96px ' + FF; c.fillStyle = '#ffffff'; c.fillText(d.m + ' m', 270, 450);
  c.font = 'bold 22px ' + FF; c.fillStyle = '#bfefff';
  c.fillText(d.gifts + ' quà · combo x' + d.mult + ' · ' + d.near + ' lần suýt hẹo', 270, 500);
  if (d.record) { c.fillStyle = '#ff4d5e'; c.font = 'bold 32px ' + FF; c.fillText('KỶ LỤC MỚI!', 270, 560); }
  c.font = 'bold 22px ' + FF; c.fillStyle = '#ffffff'; c.fillText('Bạn có trượt xa hơn được không?', 270, 630);
  c.font = '18px ' + FF; c.fillStyle = '#c38bff'; c.fillText(location.host + location.pathname, 270, 670);
  return cv;
}

class EndOver extends Phaser.Scene {
  constructor() { super('EndOver'); }
  create(d) {
    nightSky(this);
    snowfall(this, 2);
    muteButton(this, W - 13, 13);
    const retry = () => this.scene.start('Game', { endless: true, quick: true });

    const title = vtxt(this, W / 2, 24, 'TOI ĐỜI!', { size: 22, color: FONT_COLORS.red, sw: 5 });
    this.tweens.add({ targets: title, angle: { from: -4, to: 4 }, duration: 120, yoyo: true, repeat: 3 });
    const big = txt(this, W / 2, 58, d.m + ' M', 'white', 4).dep(10);
    big.setScale(1); if (big.sh) big.sh.setScale(1);
    this.tweens.add({ targets: big.both(), scale: 4, duration: 350, ease: 'Back.easeOut' });

    if (d.trial) {
      vtxt(this, W / 2, 88, 'Chơi thử · không tính quà & kỷ lục', { size: 11, color: FONT_COLORS.gold, sw: 3 });
    } else if (d.record) {
      const r = vtxt(this, W / 2, 88, 'KỶ LỤC MỚI!', { size: 18, color: FONT_COLORS.gold, sw: 4 });
      this.tweens.add({ targets: r, scale: 1.15, duration: 300, yoyo: true, repeat: -1 });
      fireworks(this, 5);
      Snd.sfx('win');
    } else if (d.prevBest > 0) {
      const gap = d.prevBest - d.m;
      vtxt(this, W / 2, 88, gap <= 150 ? 'Chỉ còn ' + gap + ' m nữa là phá kỷ lục!' : 'Kỷ lục: ' + d.prevBest + ' m',
        { size: 12, color: gap <= 150 ? FONT_COLORS.green : FONT_COLORS.ice, sw: 3 });
    }

    const g = this.add.graphics();
    g.fillStyle(hex(PAL.k), 0.9).fillRect(10, 102, W - 20, 50);
    vtxt(this, W / 2, 112, 'Nhặt ' + d.gifts + ' quà · Combo x' + d.mult + ' · Suýt hẹo ' + d.near, { size: 9, stroke: null });
    if (d.trial) {
      vtxt(this, W / 2, 132, 'Nhặt được ' + d.earned + ' quà · không cộng vào ví', { size: 9, color: '#9a8ab8', stroke: null });
    } else {
      this.add.image(W / 2 - 52, 132, 'gift0');
      vtxt(this, W / 2 - 42, 132, '+' + d.earned + ' quà', { size: 13, color: FONT_COLORS.gold, ox: 0 });
      vtxt(this, W / 2 + 92, 133, 'Ví: ' + Prog.wallet(), { size: 9, color: FONT_COLORS.ice, ox: 1, stroke: null });
    }
    vtxt(this, W / 2, 146, 'Hộp vàng ' + d.myst + ' · Không va chạm ' + d.clean + ' m', { size: 8, stroke: null, color: '#9a8ab8' });

    // next character to buy (or trial follow-up)
    const own = Prog.owned(), wal = Prog.wallet();
    const trialCh = d.trial ? CHARS.find(c => c.id === d.trial) : null;
    const target = trialCh && own.indexOf(trialCh.id) < 0 ? trialCh : CHARS.find(c => own.indexOf(c.id) < 0);
    g.fillStyle(hex(PAL.k), 0.9).fillRect(10, 156, W - 20, 36);
    if (target) {
      this.add.sprite(26, 174, 'joker0' + charSuf(target)).setScale(1);
      const left = target.price - wal;
      const line = trialCh ? (left > 0 ? 'Thích ' + target.name + '? Thiếu ' + left + ' quà' : 'Đủ quà mua ' + target.name + ' rồi!')
        : (left > 0 ? 'Còn ' + left + ' quà để mở ' + target.name : 'Đủ quà mở ' + target.name + '!');
      vtxt(this, 40, 167, line, { size: 8, ox: 0, stroke: null, color: left > 0 ? FONT_COLORS.white : FONT_COLORS.green });
      g.fillStyle(hex('#3a2458')).fillRect(40, 178, W - 62, 5);
      g.fillStyle(hex(left > 0 ? PAL.y : PAL.l)).fillRect(40, 178, Math.round((W - 62) * clamp(wal / target.price, 0, 1)), 5);
    } else {
      vtxt(this, W / 2, 174, 'Bạn đã sở hữu tất cả nhân vật!', { size: 10, color: FONT_COLORS.green, stroke: null });
    }

    // missions
    const st = Prog.state();
    g.fillStyle(hex(PAL.k), 0.9).fillRect(10, 196, W - 20, 70);
    g.fillStyle(hex(PAL.y)).fillRect(10, 196, W - 20, 1).fillRect(10, 265, W - 20, 1);
    vtxt(this, 16, 205, 'NHIỆM VỤ', { size: 9, color: FONT_COLORS.gold, ox: 0 });
    if (d.trial) vtxt(this, W / 2, 236, 'Nhiệm vụ không tính khi chơi thử', { size: 9, color: '#9a8ab8', stroke: null });
    else st.active.forEach((idx, i) => {
      const m = mission(idx), y = 222 + i * 15, have = Math.min(d[m.stat] || 0, m.n);
      vtxt(this, 16, y - 3, m.text, { size: 8, ox: 0, stroke: null });
      g.fillStyle(hex('#3a2458')).fillRect(16, y + 4, W - 70, 2);
      g.fillStyle(hex(PAL.l)).fillRect(16, y + 4, Math.round((W - 70) * have / m.n), 2);
      vtxt(this, W - 16, y + 1, have + '/' + m.n, { size: 8, ox: 1, stroke: null, color: FONT_COLORS.green });
    });

    const rb = button(this, W / 2, 296, 'CHƠI LẠI', retry, { w: 140, h: 30, scale: 2, fill: PAL.G });
    this.tweens.add({ targets: rb.c, y: 293, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.shareFile = null;
    const card = makeShareCard(this, d);
    try { card.toBlob(b => { if (b) this.shareFile = new File([b], 'christmas-joker.png', { type: 'image/png' }); }, 'image/png'); } catch (e) { /* ignore */ }
    button(this, W / 2 - 52, 338, 'CHIA SẺ', () => this.share(card, d), { w: 96, h: 22, fill: PAL.p, color: 'gold' });
    button(this, W / 2 + 56, 338, 'NHÂN VẬT', () => this.scene.start('Lobby'), { w: 92, h: 22, fill: PAL.x });
    this.input.keyboard.on('keydown-ENTER', () => rb.press());
    this.input.keyboard.on('keydown-SPACE', () => rb.press());
  }

  share(card, d) {
    const text = 'Mình trượt được ' + d.m + ' m trong Christmas Joker! Bạn trượt xa hơn được không?';
    const f = this.shareFile;
    try {
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], title: 'Christmas Joker', text }).catch(() => {});
        return;
      }
    } catch (e) { /* fall through */ }
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:20;background:rgba(10,5,20,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;font:600 15px ' + FF + ';color:#fff;text-align:center';
    const img = document.createElement('img');
    img.src = card.toDataURL('image/png');
    img.style.cssText = 'max-width:86vw;max-height:70vh;border:3px solid #f6c945;border-radius:6px';
    const p = document.createElement('div'); p.textContent = 'Nhấn giữ ảnh để lưu hoặc chia sẻ';
    const b = document.createElement('button'); b.textContent = 'Đóng';
    b.style.cssText = 'font:700 16px ' + FF + ';padding:10px 28px;border:2px solid #f6c945;background:#5b2a86;color:#fff;border-radius:4px';
    b.onclick = () => wrap.remove();
    wrap.append(img, p, b);
    document.body.appendChild(wrap);
    this.events.once('shutdown', () => wrap.remove());
  }
}

// ================================================================ VICTORY
function fireworks(scene, depth = 30) {
  const em = scene.add.particles(0, 0, 'conf', {
    frame: ['c0', 'c1', 'c2', 'c3', 'c4'], speed: { min: 40, max: 120 }, lifespan: 1000,
    gravityY: 70, scale: { start: 1.5, end: 0 }, emitting: false
  }).setDepth(depth);
  scene.time.addEvent({
    delay: 450, repeat: 7, callback: () => {      // ~3.5 s of fireworks, then quiet
      em.explode(36, rnd(30, W - 30), rnd(40, 200));
      Snd.sfx('firework');
    }
  });
  return em;
}

class Win extends Phaser.Scene {
  constructor() { super('Win'); }
  create(data) {
    nightSky(this);
    mountains(this, 150);
    fireworks(this, 6);
    this.add.particles(0, -6, 'conf', {
      frame: ['c0', 'c1', 'c2', 'c3', 'c4'], x: { min: 0, max: W }, speedY: { min: 40, max: 90 },
      speedX: { min: -25, max: 25 }, rotate: { min: 0, max: 360 }, lifespan: 7000, frequency: 45, scale: 1.5
    }).setDepth(40);
    muteButton(this, W - 13, 13);

    const t = txt(this, W / 2, 40, 'YOU', 'gold', 4).dep(20);
    const t2 = txt(this, W / 2, 74, 'WIN!', 'gold', 4).dep(20);
    [t, t2].forEach((o, i) => this.tweens.add({ targets: o.both(), y: '-=4', duration: 380, yoyo: true, repeat: -1, delay: i * 190, ease: 'Sine.easeInOut' }));

    const suf = '';
    const j = this.add.sprite(W / 2, 134, 'joker0' + suf).setScale(2).play('ride' + suf).setDepth(20);
    this.tweens.add({ targets: j, y: 126, duration: 300, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
    const ga = this.add.sprite(W / 2 - 46, 150, 'gift0').setScale(2).play('gift').setDepth(20);
    const gb = this.add.sprite(W / 2 + 46, 150, 'giftP0').setScale(2).play('giftP').setDepth(20);
    this.tweens.add({ targets: [ga, gb], y: 144, duration: 420, yoyo: true, repeat: -1 });

    const g = this.add.graphics().setDepth(19);
    g.fillStyle(hex(PAL.k), 0.85).fillRect(24, 178, W - 48, 50);
    g.fillStyle(hex(PAL.y)).fillRect(24, 178, W - 48, 1).fillRect(24, 227, W - 48, 1);
    vtxt(this, W / 2, 191, 'Quà: ' + data.gifts + '   Mạng còn: ' + data.lives, { size: 10, stroke: null }).setDepth(20);
    txt(this, W / 2, 211, 'SCORE ' + data.score, 'gold', 2).dep(20);

    Snd.sfx('win');
    this.time.delayedCall(1700, () => {
      const hasPor = this.textures.exists('por_smug');
      if (hasPor) darkXmas(this);
      dialogue(this, WIN_LINES, () => this.scene.start('Secret'), {
        faces: hasPor ? ['smug', 'laugh'] : null,
        onLine: () => this.tweens.add({ targets: j, scale: 2.3, duration: 120, yoyo: true })
      });
    });
  }
}

// ================================================================ SECRET: the scroll
class Secret extends Phaser.Scene {
  constructor() { super('Secret'); }
  create() {
    nightSky(this);
    snowfall(this, 3);
    muteButton(this, W - 13, 13);

    const cx = W / 2, cy = 148, PW = 168, OPEN_H = 212;

    const content = this.add.container(0, 0).setDepth(12);
    const photoW = 140, photoH = 120, photoY = cy - 42;
    this.photoRect = { x: cx - photoW / 2, y: photoY - photoH / 2, w: photoW, h: photoH };
    const frame = this.add.graphics();
    frame.fillStyle(hex('#5a3a1a')).fillRect(cx - photoW / 2 - 3, photoY - photoH / 2 - 3, photoW + 6, photoH + 6);
    frame.fillStyle(hex('#2a1a0a')).fillRect(cx - photoW / 2, photoY - photoH / 2, photoW, photoH);
    content.add(frame);
    if (this.textures.exists('reveal')) {
      const img = this.add.image(cx, photoY, 'reveal');
      const sc = Math.max(photoW / img.width, photoH / img.height);
      img.setScale(sc);
      img.setCrop((img.width - photoW / sc) / 2, (img.height - photoH / sc) / 2, photoW / sc, photoH / sc);
      content.add(img);
    } else {
      content.add(vtxt(this, cx, photoY, '?', { size: 60, color: '#ffffff' }));
    }
    const name = vtxt(this, cx, cy + 50, SECRET_NAME, { size: 20, color: FONT_COLORS.red, sw: 4 });
    content.add(name);
    content.add(vtxt(this, cx, cy + 82, 'Kẻ gây ra mọi rắc rối ở Gotham!', { size: 10, color: '#5a2410', stroke: null }));

    const maskG = this.make.graphics({ add: false });
    content.setMask(maskG.createGeometryMask());
    content.setVisible(false);

    const paper = this.add.graphics().setDepth(11);
    const rods = this.add.graphics().setDepth(13);
    const st = { h: 8, y: -260 };
    const draw = () => {
      const top = cy - st.h / 2 + st.y, bot = cy + st.h / 2 + st.y;
      paper.clear();
      paper.fillStyle(hex('#c9a66b')).fillRect(cx - PW / 2, top, PW, st.h);
      paper.fillStyle(hex('#f3e4bd')).fillRect(cx - PW / 2 + 3, top, PW - 6, st.h);
      paper.fillStyle(hex('#e6d19c'));
      for (let yy = top + 6; yy < bot - 4; yy += 14) paper.fillRect(cx - PW / 2 + 6, yy, PW - 12, 1);
      rods.clear();
      [top - 5, bot + 5].forEach(ry => {
        rods.fillStyle(hex(PAL.k)).fillRect(cx - PW / 2 - 10, ry - 5, PW + 20, 10);
        rods.fillStyle(hex('#8a4b22')).fillRect(cx - PW / 2 - 9, ry - 4, PW + 18, 8);
        rods.fillStyle(hex('#b8733a')).fillRect(cx - PW / 2 - 9, ry - 4, PW + 18, 2);
        rods.fillStyle(hex(PAL.y)).fillRect(cx - PW / 2 - 14, ry - 6, 6, 12).fillRect(cx + PW / 2 + 8, ry - 6, 6, 12);
      });
      maskG.clear();
      maskG.fillStyle(0xffffff).fillRect(cx - PW / 2, top, PW, Math.max(0, st.h));
    };
    draw();

    const seal = this.add.container(cx, cy - 260).setDepth(14);
    const sg = this.add.graphics();
    sg.fillStyle(hex(PAL.k)).fillCircle(0, 0, 12);
    sg.fillStyle(hex(PAL.r)).fillCircle(0, 0, 11);
    sg.fillStyle(hex(PAL.R)).fillCircle(-3, -3, 4);
    seal.add([sg, this.add.bitmapText(0, 0, 'f_gold', 'J').setOrigin(0.5).setScale(2)]);

    this.tweens.add({
      targets: st, y: 0, duration: 900, ease: 'Bounce.easeOut',
      onUpdate: () => { draw(); seal.y = cy + st.y; }
    });

    const hint = vtxt(this, cx, cy + 62, 'Chạm vào cuộn giấy để mở', { size: 12, color: FONT_COLORS.gold }).setDepth(20).setAlpha(0);
    this.tweens.add({ targets: hint, alpha: 1, delay: 900, duration: 300 });
    this.tweens.add({ targets: hint, scale: 1.08, delay: 1200, duration: 450, yoyo: true, repeat: -1 });
    const wiggle = this.tweens.add({ targets: seal, angle: { from: -10, to: 10 }, delay: 1000, duration: 140, yoyo: true, repeat: -1, repeatDelay: 900 });

    const sealBurst = this.add.particles(0, 0, 'conf', { frame: ['c0', 'c1', 'c4'], speed: { min: 50, max: 150 }, lifespan: 700, scale: { start: 2, end: 0 }, emitting: false }).setDepth(30);
    const zone = this.add.zone(cx, cy, PW + 40, 120).setInteractive({ useHandCursor: true }).setDepth(40);
    let opened = false;
    const open = () => {
      if (opened || st.y !== 0) return;
      opened = true;
      zone.destroy(); hint.destroy(); wiggle.stop();
      Snd.sfx('pop');
      sealBurst.explode(30, cx, cy);
      seal.destroy();
      content.setVisible(true);
      this.time.delayedCall(150, () => Snd.sfx('unroll'));
      this.tweens.add({
        targets: st, h: OPEN_H, duration: 1100, delay: 150, ease: 'Cubic.easeOut',
        onUpdate: draw, onComplete: () => this.revealed()
      });
    };
    zone.on('pointerdown', open);
    this.input.keyboard.on('keydown-SPACE', open);
    this.input.keyboard.on('keydown-ENTER', open);
    this.nameTxt = name;
  }

  // The canvas is low-res pixel art, so once the scroll is open we lay the real photo
  // over the frame as a crisp HTML image, kept aligned with the canvas on resize.
  sharpPhoto() {
    if (!this.textures.exists('reveal')) return;
    const el = document.createElement('img');
    el.src = 'reveal.jpg'; el.alt = '';
    el.style.cssText = 'position:fixed;object-fit:cover;opacity:0;transition:opacity .7s;pointer-events:none;z-index:5;';
    document.body.appendChild(el);
    const r0 = this.photoRect;
    const place = () => {
      const r = this.game.canvas.getBoundingClientRect(), k = r.width / W;
      el.style.left = (r.left + r0.x * k) + 'px'; el.style.top = (r.top + r0.y * k) + 'px';
      el.style.width = (r0.w * k) + 'px'; el.style.height = (r0.h * k) + 'px';
    };
    place();
    requestAnimationFrame(() => { el.style.opacity = '1'; });
    this.scale.on('resize', place);
    window.addEventListener('resize', place);
    this.events.once('shutdown', () => { el.remove(); this.scale.off('resize', place); window.removeEventListener('resize', place); });
  }

  revealed() {
    this.time.delayedCall(260, () => this.sharpPhoto());
    Snd.sfx('reveal');
    this.cameras.main.flash(350, 255, 255, 255);
    this.cameras.main.shake(250, 0.01);
    fireworks(this, 2);
    this.tweens.add({ targets: this.nameTxt, y: '-=3', duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.time.delayedCall(1000, () => {
      const m = txt(this, W / 2, 284, 'MERRY CHRISTMAS!', 'gold', 2).dep(20);
      this.tweens.add({ targets: m.both(), y: '-=3', duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    this.time.delayedCall(1700, () => {
      const u = vtxt(this, W / 2, 310, 'ĐÃ MỞ KHOÁ CHẾ ĐỘ VÔ TẬN!', { size: 12, color: FONT_COLORS.green, sw: 3 }).setDepth(20).setScale(0.3);
      this.tweens.add({ targets: u, scale: 1, duration: 300, ease: 'Back.easeOut' });
      Snd.sfx('mission');
      const e = button(this, W / 2 - 54, 344, 'VÔ TẬN ∞', () => this.scene.start('Lobby'), { w: 100, h: 26, fill: PAL.p, color: 'gold' });
      this.tweens.add({ targets: e.c, y: 341, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      button(this, W / 2 + 54, 344, 'MENU', () => this.scene.start('Menu'), { w: 100, h: 26, fill: PAL.G });
    });
  }
}

// ================================================================ BOOT THE GAME
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W, height: H,
  backgroundColor: '#1a0f2e',
  pixelArt: true, roundPixels: true, antialias: false,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  audio: { noAudio: true },
  input: { activePointers: 2 },
  render: { powerPreference: 'high-performance' },
  disableContextMenu: true,
  banner: false,
  scene: [Boot, Menu, Story, Lobby, Game, Pause, Over, EndOver, Win, Secret]
});
window.__CJ = game;
window.__CJ_SND = Snd;

})();
