// Night-time Christmas village behind the dialogue scenes (the owner's dialogue asset pack).
function darkXmas(scene) {
  const D = 250;
  const bg = scene.add.image(W / 2, 0, 'dl_scene').setOrigin(0.5, 0).setDepth(D);
  bg.setScale(H / bg.height);                                     // fill the height, trim the sides
  const branch = scene.add.image(W + 6, 18, 'dl_branch').setOrigin(1, 0).setFlipX(true).setDepth(D + 3);
  branch.setScale(70 / branch.width);
  // chimney smoke over the cabin and a few twinkling stars
  scene.add.particles(203, 168, 'flake', { speedY: { min: -12, max: -7 }, speedX: { min: -4, max: 1 }, lifespan: 2600,
    frequency: 340, scale: { start: 1, end: 2.5 }, alpha: { start: 0.55, end: 0 }, tint: 0xdcd6f0 }).setDepth(D + 2);
  const r = seeded(41);
  for (let i = 0; i < 8; i++) {
    const s = scene.add.rectangle((r() * W) | 0, 8 + ((r() * 90) | 0), 1, 1, 0xffffff).setDepth(D + 1);
    scene.tweens.add({ targets: s, alpha: 0.15, duration: 600 + r() * 900, yoyo: true, repeat: -1, delay: r() * 1500 });
  }
  return snowfall(scene, D + 11);
}
