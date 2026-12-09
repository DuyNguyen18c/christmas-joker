// ---------------------------------------------------------------- sprites (pixel rows)
const SPR = {
  joker0: [
    '................', '......l...l.....', '....l.ll.ll..l..', '...lllllllllll..',
    '..llllllllllll..', '..llkffffffkll..', '.lllfkffffkfll..', '..lffffffffffl..',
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

// ---- power-up icons (head badge, HUD slot, mystery-box roll)
Object.assign(SPR, {
  ic_magnet: ['.ww...ww.', '.ss...ss.', '.RR...RR.', '.RR...RR.', '.RR...RR.', '.RRR.RRR.', '..RRRRR..', '...rrr...'],
  ic_slow: ['ooooooo', '.fyyyf.', '.fyyyf.', '..fyf..', '...y...', '..f.f..', '.f.y.f.', '.fyyyf.', 'ooooooo'],
  ic_x2: ['y..y.yyy.', 'y..y....y', '.yy....y.', '.yy...y..', 'y..y.y...', 'y..y.yyyy'],
  ic_shield: ['.ccccc.', 'cCwCCCc', 'cCwCCCc', 'cCCCCCc', '.cCCCc.', '.cCCCc.', '..cCc..', '...c...'],
  ic_q: ['.yyy.', 'y...y', '....y', '..yy.', '..y..', '.....', '..y..']
});
