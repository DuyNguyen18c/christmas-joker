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
  const t = vn ? vtxt(scene, 0, 0, label, { size: opts.size || 9 + s * 3, color: FONT_COLORS[opts.color || 'white'] })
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
  // Vietnamese text in the Tiny5 pixel font; the outline is a hard 1-px pixel shadow, not a soft stroke
  const st = {
    fontFamily: PIXEL_FF, fontSize: (o.px || pxSize(o.size || 10)) + 'px', fontStyle: 'normal',
    color: o.color || '#ffffff', align: o.align || 'center', resolution: TEXT_RES,
    padding: { x: 2, y: 3 }
  };
  if (o.stroke !== null) {
    const d = (o.sw || 3) >= 4 ? 2 : 1;
    st.stroke = o.stroke || '#1a0f2e'; st.strokeThickness = d * 2;
    st.shadow = { offsetX: d, offsetY: d, color: o.stroke || '#1a0f2e', blur: 0, stroke: true, fill: true };
  }
  if (o.wrap) st.wordWrap = { width: o.wrap, useAdvancedWrap: true };
  if (o.ls) st.lineSpacing = o.ls;
  return scene.add.text(x, y, str, st).setOrigin(o.ox === undefined ? 0.5 : o.ox, o.oy === undefined ? 0.5 : o.oy);
}
