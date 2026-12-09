# Christmas Joker: Snowboard Mayhem

Game pixel art 2D (Phaser 3) cho điện thoại — trượt tuyết né chướng ngại, nhặt quà, về đích để mở khoá danh tính bí mật.

## Chạy trên GitHub Pages

1. Tạo repo mới trên GitHub (Public), ví dụ `joker-snowboard`.
2. Upload 4 file vào thư mục gốc của repo: `index.html`, `game.js`, `phaser.min.js`, `reveal.jpg`.
3. Vào **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, thư mục `/ (root)` → **Save**.
4. Sau 1–2 phút game chạy tại: `https://<tên-github>.github.io/joker-snowboard/`
5. Tạo mã QR từ link đó (ví dụ bằng camera/QR generator bất kỳ) và in ra.

## Chạy thử trên máy

```
python3 -m http.server 8000
```
rồi mở `http://localhost:8000`.

## Chân dung trong màn thoại
4 file `por_angry.png`, `por_smug.png`, `por_sad.png`, `por_laugh.png` là 4 biểu cảm của nhân vật
(giận · đắc ý · lúng túng · cười lớn). Mở đầu dùng giận → đắc ý → nham hiểm (`por_sly.png`); màn thắng dùng đắc ý → cười lớn.
Thay bằng ảnh PNG nền trong suốt cùng tên nếu muốn đổi (khoảng 128×85 pixel).

## Sprite nhân vật chính
- `hero_sheet.png`: 12 khung 51×65 (trượt 0–2, rẽ trái 3–5, rẽ phải 6–8, phanh 9–11).
- `hero_crash.png`: 9 khung 55×65 (chao đảo 0–1, ngã 2–5, đứng dậy 6–8).

## Môi trường
`env_*.png`: nền tuyết lặp (`env_tile0`), vách tuyết hai bên (`env_edge0–3`), cây thông (`env_pine0–3`),
đá tuyết, khối băng, khúc gỗ, đèn đường, cờ, kẹo gậy, hàng rào, bụi cây. Cần upload tất cả lên GitHub Pages.

## Ảnh bí mật trong cuộn giấy
Ảnh hiện tại là ảnh của Duy. Muốn đổi thì thay `reveal.jpg` (giữ đúng tên). Ảnh nên theo tỉ lệ 7:6,
khuôn mặt ở giữa — game tự cắt cho vừa khung.

## Cách chơi
- Joker mở đầu bằng đoạn thoại, bấm ĐỒNG Ý để bắt đầu.
- Mỗi lần vuốt (hoặc chạm nửa trái/phải màn hình) = đi 1 làn. Máy tính: ← → hoặc A/D.
- Né cây thông, người tuyết, đá băng, bom. 3 mạng.
- Nhặt đủ 30 hộp quà → chướng ngại và quà còn lại biến mất, vạch đích hiện ra → thắng.
- Còn 5 hộp: chế độ nước rút (nhạc nhanh, viền vàng, đếm ngược từng hộp).
- Thắng: Joker nói thoại, cuộn giấy rơi xuống, chạm để mở ra ảnh + tên.
- P / Esc: tạm dừng · M: tắt/bật tiếng.

## Tuỳ chỉnh nhanh (đầu file `game.js`)
- `NEED` — số quà cần nhặt (mặc định 30; chế độ nước rút bắt đầu khi còn 5).
- `MAX_LIVES` — số mạng (mặc định 3).
- `SECRET_NAME` — tên hiện trên cuộn giấy.
- `STORY_LINES`, `WIN_LINES` — lời thoại của Joker.

Toàn bộ hình ảnh, chữ pixel và âm thanh đều được tạo bằng code — không tải gì từ bên ngoài khi chạy.

## Chế độ VÔ TẬN
- Mở khoá sau khi thắng màn Joker (lưu trên máy người chơi). Thử nhanh: thêm `?unlock` vào cuối link.
- Xếp hạng = số mét. Quà nhặt được (nhân combo) cộng vào ví để mua nhân vật.
- Combo: nhặt quà liên tiếp không va chạm → x2…x5. Va chạm là mất combo.
- Hộp quà vàng: +1 khiên, nam châm, chạy chậm, nhân đôi quà hoặc +1 mạng.
- SUÝT HẸO: đổi làn né ở giây chót (≤ 0,3 s) → +quà.
- Mỗi 500 m sang chặng mới (Hoàng hôn → Đêm đông → Cực quang → Bão tuyết), có bom và tuyết lăn đổi làn.
- Nhiệm vụ thưởng quà. Mỗi ngày được thử miễn phí 1 nhân vật chưa mở.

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
| Joker Hoàng kim | 780 | Combo tối đa x8, va chạm chỉ tụt 2 bậc |
| Joker Bóng đêm | 1200 | 1 khiên sẵn; mỗi 15 quà: Bóng ma 5 s (xuyên, x1,6 tốc độ, hút quà, quà x2) |

Giá và năng lực chỉnh trong mảng `CHARS` ở đầu `game.js`.
