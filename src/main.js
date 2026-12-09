// ================================================================ BOOT THE GAME
const SCENES = [Boot, Menu, Story, Lobby, Shop, Game, Pause, Over, EndOver, Win, Secret];
// every scene looks at the 216×384 world through a camera zoomed to the render scale
SCENES.forEach(C => {
  const create = C.prototype.create;
  C.prototype.create = function (...args) {
    this.cameras.main.setZoom(RENDER_SCALE).centerOn(W / 2, H / 2);
    return create ? create.apply(this, args) : undefined;
  };
  // safety net: an unexpected error in one frame must never stop the game loop (frozen screen)
  const update = C.prototype.update;
  if (update) C.prototype.update = function (...args) {
    try { return update.apply(this, args); } catch (e) { console.error(e); }
  };
});
// wait (briefly) for the pixel font, otherwise the first texts would be drawn in a fallback font
const fontsReady = document.fonts ? Promise.race([
  Promise.all(['Aă', 'ẠỆỘữ', 'Ğ'].map(t => document.fonts.load('8px Tiny5', t))),
  new Promise(r => setTimeout(r, 3000))
]).catch(() => {}) : Promise.resolve();
fontsReady.then(() => {
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W * RENDER_SCALE, height: H * RENDER_SCALE,
  backgroundColor: '#1a0f2e',
  pixelArt: true, roundPixels: true, antialias: false,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  audio: { noAudio: true },
  input: { activePointers: 2 },
  render: { powerPreference: 'high-performance' },
  disableContextMenu: true,
  banner: false,
  scene: SCENES
});
window.__CJ = game;
window.__CJ_SND = Snd;
});
