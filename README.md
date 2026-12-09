# Christmas Joker: Snowboard Mayhem

Game pixel art 2D (Phaser 3) cho điện thoại — trượt tuyết né chướng ngại, nhặt quà, về đích để mở khoá danh tính bí mật.

Chơi: **https://duynguyen18c.github.io/christmas-joker/**

## Cấu trúc thư mục

```
index.html, sw.js, dev.html   ← do build tạo ra, không sửa tay
css/style.css                 ← do build chép từ src/web/style.css
js/game.min.js                ← code game đã gộp + nén (build tạo ra)
lib/phaser.min.js             ← Phaser 3.90 bản rút gọn (chỉ phần game dùng)
assets/
  atlas.png, atlas.json       ← toàn bộ hình cảnh vật + chân dung gộp 1 file (build tạo ra từ art/)
  menu.png, menu.json         ← ảnh màn hình chờ gộp 1 file (bảng 256 màu cho nhẹ)
  reveal.jpg                  ← ảnh bí mật trong cuộn giấy (chỉ tải khi sắp cần)
art/                          ← ảnh gốc để chỉnh sửa
  env/        cây thông, vách tuyết, đèn, cờ, hàng rào… (tên có đuôi "s" = bản nhỏ dùng trên đường trượt)
  portraits/  angry, smug, sly, sad, laugh — chân dung trong màn thoại (~128×85, nền trong suốt)
  menu/       ảnh màn hình chờ, cắt từ art/source/menu-sheet.png bằng tools/cut_menu_assets.py
src/                          ← mã nguồn
  core/     config (hằng số, lời thoại), font pixel, âm thanh, tạo texture, lưu tiến trình
  data/     sprite pixel, nhân vật, nhiệm vụ, chặng, chướng ngại
  ui/       nút/chữ, hiệu ứng (tuyết rơi, pháo hoa…), làng Noel ban đêm, hộp thoại
  scenes/   Boot, Menu, Story, Lobby, Game, Pause, Over, EndOver, Win, Secret
  main.js   khởi động Phaser
  web/      khuôn index.html, sw.js, style.css
tools/
  build.mjs        gộp src/ → js/game.min.js, đóng gói atlas, gắn số phiên bản
  pack_atlas.py    gộp art/ → assets/atlas.png + atlas.json
  phaser/          công thức build Phaser rút gọn
```

## Font chữ
Chữ tiếng Việt dùng font pixel **Tiny5** (giấy phép SIL OFL, `assets/fonts/OFL-Tiny5.txt`), vẽ ở khung gấp 4 lần lưới pixel nên chữ vừa giữ chất pixel vừa nét.

## Sửa game

```
npm install          # lần đầu (esbuild + phaser)
pip install pillow pyoxipng
npm run build        # sau mỗi lần sửa src/ hoặc art/
npm run serve        # mở http://localhost:8080 (bản build) hoặc /dev.html (chạy thẳng src/, chỉ cần F5)
```

Đẩy lên nhánh `main` là GitHub Pages tự cập nhật sau 1–2 phút. Mỗi bản build có số phiên bản riêng
nên điện thoại sẽ không dùng nhầm bản cũ trong bộ nhớ đệm.

## Hiệu năng tải trang
- Phaser rút gọn: ~230 KB (gzip) thay vì ~315 KB, trình duyệt cũng phân tích nhanh hơn.
- ~30 ảnh nhỏ gộp thành 1 atlas → 9 lượt tải thay vì ~90 khi vào game.
- Ảnh bí mật chỉ tải ngầm sau khi menu đã hiện.
- Service worker lưu game trên máy: lần quét QR thứ hai mở gần như tức thì, kể cả mạng yếu.
- Màn chờ có thanh tiến trình hiện ngay khi trang vừa mở.

## Ảnh bí mật trong cuộn giấy
Muốn đổi thì thay `assets/reveal.jpg` (giữ đúng tên) rồi chạy `npm run build`. Ảnh nên theo tỉ lệ 7:6,
khuôn mặt ở giữa — game tự cắt cho vừa khung.

## Cách chơi
- Joker mở đầu bằng đoạn thoại, bấm ĐỒNG Ý để bắt đầu.
- Mỗi lần vuốt (hoặc chạm nửa trái/phải màn hình) = đi 1 làn. Máy tính: ← → hoặc A/D.
- Né cây thông, người tuyết, đá băng, bom. 3 mạng.
- Nhặt đủ 30 hộp quà → chướng ngại và quà còn lại biến mất, vạch đích hiện ra → thắng.
- Còn 5 hộp: chế độ nước rút (nhạc nhanh, viền vàng, đếm ngược từng hộp).
- Thắng: Joker nói thoại, cuộn giấy rơi xuống, chạm để mở ra ảnh + tên.
- P / Esc: tạm dừng · M: tắt/bật tiếng.

## Tuỳ chỉnh nhanh (`src/core/config.js`)
- `NEED` — số quà cần nhặt (mặc định 30; chế độ nước rút bắt đầu khi còn 5).
- `MAX_LIVES` — số mạng (mặc định 3).
- `SECRET_NAME` — tên hiện trên cuộn giấy.
- `STORY_LINES`, `WIN_LINES` — lời thoại của Joker.

Nhân vật, chữ pixel và âm thanh được tạo bằng code; cảnh vật và chân dung lấy từ atlas. Không tải gì từ bên ngoài khi chạy.

## Chế độ VÔ TẬN
- Mở khoá sau khi thắng màn Joker (lưu trên máy người chơi). Thử nhanh: thêm `?unlock` vào cuối link.
- Xếp hạng = số mét. Quà nhặt được (nhân combo) cộng vào ví để mua nhân vật.
- Combo: nhặt quà liên tiếp không va chạm → x2…x5. Va chạm là mất combo.
- Hộp quà vàng: +1 khiên, nam châm, chạy chậm, nhân đôi quà hoặc +1 mạng.
- SUÝT HẸO: đổi làn né ở giây chót (≤ 0,3 s) → +quà.
- Mỗi 500 m sang chặng mới qua một cổng chào: Rừng thông → Làng Noel → Hồ băng → Xưởng kẹo → Bão tuyết (lặp lại), có bom và tuyết lăn đổi làn. Màn chính đổi chặng ở mốc 10, 20 và 25 quà.
- Nhiệm vụ thưởng quà. Mỗi nhân vật chưa mở được chơi thử miễn phí 1 lần (lượt thử không tính quà, kỷ lục, nhiệm vụ).

| Nhân vật | Giá | Năng lực |
|---|---|---|
| Joker | 0 | Không có |
| Yêu tinh | 40 | Mỗi 10 quà: Hút bụi 5 s |
| Chim cánh cụt | 90 | Mỗi 10 quà: +1 khiên (tối đa 2) |
| Gấu trắng | 150 | 5 mạng, chậm hơn 8% |
| Ông già Noel | 220 | Hộp vàng x2, mỗi hộp +10 quà |
| Người tuyết | 300 | Mỗi 12 quà: lăn cầu tuyết 3 s; cú va đầu tiên chỉ rơi mũ |
| Đại ca | 420 | Suýt hẹo dễ gấp đôi, +5 quà/lần; 3 lần = +1 khiên |
| Tuần lộc | 580 | Vuốt lên để nhảy (hồi 4 s), +15 m/+30 m mỗi cú nhảy |
| Người bánh gừng | 780 | Combo tối đa x8, va chạm chỉ tụt 2 bậc |
| Krampus | 1200 | 1 khiên sẵn; mỗi 15 quà: Bóng ma 5 s (xuyên, x1,6 tốc độ, hút quà, quà x2) |

Giá và năng lực chỉnh trong mảng `CHARS` ở `src/data/gameplay.js`.
