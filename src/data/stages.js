// ---------------------------------------------------------------- stages (scenery themes)
// Each stage has its own snow, lane markings, side banks (front, with a soft snow lip), a slower
// back layer (parallax), roadside props, decals on the snow and an overlay colour.
// Endless: a new stage every 500 m (cycling). Story: new stage at 10, 20 and 25 gifts.
const STAGES = [
  { key: 'forest', name: 'RỪNG THÔNG', ov: 0x000000, a: 0, tint: 0xffffff,
    props: ['pine0s', 'pine2s', 'flag0s', 'bushs'], marks: ['mk_ski', 'mk_ski', 'mk_paw', 'mk_spark'] },
  { key: 'village', name: 'LÀNG NOEL', ov: 0xff7a3d, a: 0.07, tint: 0xffe8d8,
    props: ['lamp0s', 'lamp0s', 'canes', 'fence0s', 'flag1s'], marks: ['mk_ski', 'mk_sled', 'mk_spark'] },
  { key: 'ice', name: 'HỒ BĂNG', ov: 0x1a2a6a, a: 0.14, tint: 0xd2dcfa,
    props: ['ices', 'snowrocks', 'ices'], marks: ['mk_spark', 'mk_spark', 'mk_crack'] },
  { key: 'candy', name: 'XƯỞNG KẸO', ov: 0xff6fa8, a: 0.05, tint: 0xffffff,
    props: ['canes', 'lolli', 'canes', 'gumdrop'], marks: ['mk_sprinkle', 'mk_spark', 'mk_ski'] },
  { key: 'storm', name: 'BÃO TUYẾT', ov: 0xffffff, a: 0.16, tint: 0xe6ebf6, storm: true,
    props: ['branchs', 'fence0s', 'branchs'], marks: ['mk_drift', 'mk_drift', 'mk_paw'] }
];
const EDGE_W = 34, EDGE_H = 64, BACK_W = 30, BACK_H = 48, EDGE_VARIANTS = 6;
// story mode: which stage at a given number of gifts
const storyStage = gifts => gifts >= 25 ? 3 : gifts >= 20 ? 2 : gifts >= 10 ? 1 : 0;
