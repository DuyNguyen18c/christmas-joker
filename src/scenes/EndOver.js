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

    const title = vtxt(this, W / 2, 20, 'TOI ĐỜI!', { size: 18, color: FONT_COLORS.red, sw: 5 });
    this.tweens.add({ targets: title, angle: { from: -3, to: 3 }, duration: 260, yoyo: true, repeat: 1, ease: 'Sine.easeInOut', onComplete: () => title.setAngle(0) });
    const big = txt(this, W / 2, 60, d.m + ' M', 'white', 4).dep(10);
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
    else (d.missions && d.missions.length ? d.missions : st.active.map(idx => ({ idx }))).forEach((rm, i) => {
      const idx = rm.idx;
      const m = mission(idx), y = 222 + i * 15, have = rm.done ? m.n : Math.min(d[m.stat] || 0, m.n);
      vtxt(this, 16, y - 3, m.text, { size: 8, ox: 0, stroke: null });
      g.fillStyle(hex('#3a2458')).fillRect(16, y + 4, W - 70, 2);
      g.fillStyle(hex(PAL.l)).fillRect(16, y + 4, Math.round((W - 70) * have / m.n), 2);
      vtxt(this, W - 16, y + 1, rm.done ? 'XONG' : have + '/' + m.n, { size: 8, ox: 1, stroke: null, color: rm.done ? FONT_COLORS.gold : FONT_COLORS.green });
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
