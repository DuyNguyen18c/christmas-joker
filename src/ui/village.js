// Night-time Christmas village behind the dialogue scenes, in true pixel art.
function darkXmas(scene) {
  const D = 250;
  scene.add.image(0, 0, PX.texture(scene, 'px_village', W, H, paintVillage)).setOrigin(0).setDepth(D);
  pixelAurora(scene, D + 1, 62);
  // chimney smoke: chunky pixel puffs
  scene.add.particles(111, 147, 'flake', { speedY: { min: -12, max: -7 }, speedX: { min: 2, max: 5 }, lifespan: 2600,
    frequency: 320, scale: { start: 1, end: 2 }, alpha: { start: 0.5, end: 0 }, tint: 0xb8b0d8 }).setDepth(D + 2);
  // window light breathing (whole-pixel rects)
  const win = scene.add.graphics().setDepth(D + 3);
  [70, 104].forEach(x => win.fillStyle(0xfff3c4, 1).fillRect(x + 1, 183, 4, 3));
  scene.tweens.add({ targets: win, alpha: 0.35, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  // fairy lights across the top: 1-px wire, 2×3 bulbs that twinkle one at a time
  const lg = scene.add.graphics().setDepth(D + 8);
  lg.fillStyle(0x2a2238);
  const sag = x => 6 + Math.round(10 * (1 - ((x - 108) / 108) ** 2));
  for (let x = 0; x < W; x++) lg.fillRect(x, sag(x), 1, 1);
  const cols = [0xff3b4e, 0x3fd0c8, 0xf6c945, 0x7be08f], bulbs = [];
  for (let i = 0, x = 8; x < W; x += 14, i++) bulbs.push(scene.add.rectangle(x, sag(x) + 3, 2, 3, cols[i % 4]).setOrigin(0.5, 0.5).setDepth(D + 9));
  scene.time.addEvent({ delay: 450, loop: true, callback: () => { const b = pick(bulbs); b.setAlpha(b.alpha < 1 ? 1 : 0.35); } });
  return snowfall(scene, D + 11);
}
