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
