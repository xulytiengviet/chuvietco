# Chữ Việt Cổ — Glyph Atlas v0.2

Bản số hóa nghiên cứu từ ảnh do người dùng cung cấp. Không tuyên bố xác thực lịch sử hay Unicode chính thức.

- 17 hàng nguyên âm/cụm nguyên âm, 25 hàng phụ âm; 122 mẫu có nét trong bảng viết tay (A).
- 16 mẫu vị trí nguyên âm (B), 18 mẫu khóa đuôi/vần riêng (C); tổng 156 ID riêng, có hình trùng hoặc tương tự.
- PUA: E000–E087 (nguyên âm, bước 8); E100–E1C5 (phụ âm, bước 8); E200–E20F (vị trí); E240–E251 (khóa đuôi/vần riêng).
- Nét được trích từ ảnh đã hiệu chỉnh phối cảnh, phân ngưỡng và đơn giản hóa contour. Chất lượng bản thảo: có thể còn nhiễu, mất nét hoặc sai vị trí, cần so với ảnh nguồn. Không tạo mẫu thay ô trống.
- glyph-data.txt: zlib + base64, mỗi bản ghi là số contour (u8), số điểm (u8) và cặp x/y (u8), canvas 64×56. Thứ tự khớp registry() trong app.js. app.js nhúng dữ liệu để chạy không cần tải thêm tệp dữ liệu.
- font.js: tạo TrueType trong bộ nhớ từ contour, nạp qua FontFace; không dùng ký hiệu chữ của hệ khác để thay thế. SVG fallback.
- JSON toàn bộ và SVG chuỗi có thể xuất từ giao diện.

## Chạy
`python -m http.server 8000` rồi mở http://localhost:8000. Trình duyệt Chrome hiện đại. GitHub Pages: Settings → Pages → Deploy from a branch → main / root (nếu chưa cấu hình).

## Kiểm tra
`node --test test.mjs` (Node 22+). Chưa phải bộ chuyển tự tự động, chưa có quy tắc thanh điệu toàn diện, không có kiểm tra từ vựng hay cam kết ánh xạ CVNSS4.0 1:1. Không sao chép hình gốc vào repo do chưa xác minh quyền phổ biến. Các mẫu số hóa là bản thảo nghiên cứu; xác minh quyền sử dụng trước khi tái phân phối. 

## Tra cứu song song v0.2

- Nhập Quốc ngữ hoặc CVNSS4.0, cập nhật 3 cột và bảng theo âm tiết.
- `cvnss-converter.js`: nguyên bản tệp 5.0.0-audit-safe, Git blob SHA 1d9d336bf19d8aa59807761cf02f99f35718748e.
- `mapping.js`: phân tách âm đầu, nguyên âm, khóa đuôi, thanh; chỉ dùng glyph atlas; ghép thành phần, chưa định hình cổ xác thực. Dấu thanh hiển thị bằng nhãn. gh/ngh và yê dùng ánh xạ giả định có ghi chú.
- `parallel.js`: UI ba cột, ứng viên CVSS, xuất JSON bảo toàn đầu vào và mã glyph, lựa chọn bút lông. Không đảo PUA thuần thành câu Quốc ngữ do thiếu quy tắc.
- Không xác nhận tính hợp lệ từ điển chỉ dựa vào mã vần. Chạy `npm test` để kiểm tra atlas và ánh xạ.
