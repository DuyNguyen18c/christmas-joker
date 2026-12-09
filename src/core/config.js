// ---------------------------------------------------------------- constants
const W = 216, H = 384;               // logical pixel resolution (portrait 9:16)
const LANES = [64, 108, 152];
const PY = 100;                       // player's fixed screen Y
const NEED = 30;                      // gifts required to win
const FEVER_AT = NEED - 5;            // "only 5 left" rush mode
const MAX_LIVES = 3;
const SECRET_NAME = 'Nguyễn Đ. Duy';            // name shown on the scroll
const FF = '"Trebuchet MS", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
// The game is designed at 216×384 "logical" pixels and drawn 4x bigger (camera zoom). At 4x, every
// size of the Tiny5 pixel font that is an even number lands on whole canvas pixels, so text stays
// pixel-art but crisp.
const RENDER_SCALE = 4;
const PIXEL_FF = 'Tiny5, monospace';
// font sizes are rounded to even numbers: at 4x every even Tiny5 size lands on whole canvas pixels
const pxSize = s => Math.max(10, 2 * Math.round(s * 1.15 / 2));
const TEXT_RES = RENDER_SCALE;        // text texture = exactly one texel per canvas pixel

const STORY_LINES = [
  'Mẹ kiếp! Tại sao ai cũng có quà mà ta lại không có?',
  'Đồng ý giúp ta lấy được ' + NEED + ' phần quà.',
  'Và… và ta sẽ tiết lộ danh tính của kẻ gây ra tất cả những rắc rối với Gotham gần đây, được chứ?'
];
const WIN_LINES = [
  'Giỏi lắm! Nhưng còn một thứ quan trọng hơn...',
  'Thứ trên tay ngươi không phải kẹo đâu, đó là BOM hẹn giờ! Ngươi có 60 giây để hủy nó.',
  'Muốn biết hung thủ là ai ư? Ta cho ngươi xem... Chúc MAY MẮN! A-HA-HA-HA!'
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
