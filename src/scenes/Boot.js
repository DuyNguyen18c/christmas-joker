// ================================================================ BOOT
class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    // Every image (scenery + dialogue portraits) lives in ONE atlas = one request.
    // The secret photo is not needed until the very end, so it is fetched later (see loadReveal).
    const bar = document.getElementById('bar');
    this.load.on('progress', p => { if (bar) bar.style.width = (30 + 70 * p) + '%'; });
    this.load.atlas('atlas', asset('assets/atlas.png'), asset('assets/atlas.json'));
    this.load.atlas('menu', asset('assets/menu.png'), asset('assets/menu.json'));     // title-screen art
    this.load.image('menu_bg', asset('assets/menu_bg.jpg'));
  }
  create() {
    // Expose each atlas frame as its own texture key (env_pine0, por_smug, ...) so the
    // rest of the code keeps using simple keys. They all share one GPU texture.
    ['atlas', 'menu'].forEach(key => {
      const atlas = this.textures.get(key);
      atlas.getFrameNames().forEach(n => {
        const f = atlas.get(n);
        this.textures.addSpriteSheetFromAtlas(n, { atlas: key, frame: n, frameWidth: f.width, frameHeight: f.height });
      });
    });
    Object.keys(SPR).forEach(k => makeTex(this, k, SPR[k], OUTLINED.includes(k)));
    Object.entries(FONT_COLORS).forEach(([n, c]) => buildFont(this, 'f_' + n, c));
    buildWorldTextures(this);
    buildStageTextures(this);
    CHARS.forEach(ch => {
      const suf = charSuf(ch);
      this.anims.create({ key: 'ride' + suf, frames: [{ key: 'joker0' + suf }, { key: 'joker1' + suf }], frameRate: 6, repeat: -1 });
    });
    this.anims.create({ key: 'bomb', frames: [{ key: 'bomb0' }, { key: 'bomb1' }], frameRate: 8, repeat: -1 });
    ['gift', 'giftP', 'giftG', 'giftY'].forEach(g =>
      this.anims.create({ key: g, frames: [{ key: g + '0' }, { key: g + '1' }], frameRate: g === 'giftY' ? 8 : 3, repeat: -1 }));
    const l = document.getElementById('loading'); if (l) l.remove();
    this.scene.start('Menu');
    prefetchReveal();
  }
}

// ---------------------------------------------------------------- the secret photo (loaded lazily)
// Asset URLs get the build's version tag so a new deploy is never served from a stale cache.
function asset(path) { return path + (window.CJ_VERSION ? '?v=' + window.CJ_VERSION : ''); }
const REVEAL_URL = () => asset('assets/reveal.jpg');

// Warm the browser cache in the background once the menu is up (nothing waits for it).
function prefetchReveal() {
  setTimeout(() => { const i = new Image(); i.src = REVEAL_URL(); }, 1500);
}

// Called from the Secret scene's preload: instant if the prefetch already finished.
function loadReveal(scene) {
  if (scene.textures.exists('reveal')) return;
  scene.load.on('loaderror', () => { /* missing photo: a placeholder is drawn instead */ });
  scene.load.once('filecomplete-image-reveal', () => scene.textures.get('reveal').setFilter(Phaser.Textures.FilterMode.LINEAR));
  scene.load.image('reveal', REVEAL_URL());
}
