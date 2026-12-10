# Hướng dẫn thêm tài liệu — GÓC TOÁN T1K36

Toàn bộ nội dung nằm trong **`assets/data.js`**. Không cần cài đặt gì, chỉ cần sửa file này rồi mở lại `index.html`.

## 1. Thêm một bài viết
Cách dễ nhất: mở trang, vào **Tool → Soạn bài** (`index.html#soan-bai`), điền nội dung,
xem trước công thức, bấm **Sao chép mã** rồi dán vào đầu mảng `POSTS` trong `assets/data.js`.

Mỗi bài có dạng:
```js
{
  id: "ten-bai-khong-dau", date: "2026-12-09", cat: "toan-chuyen", topic: "dai-so", level: "Lớp 9",
  pdf: "tai-lieu/ten-file.pdf",          // tùy chọn
  title: R`Tiêu đề, có thể có $x^2$`,
  excerpt: R`Tóm tắt ngắn`,
  problem: R`Đề bài`,
  hint: R`Gợi ý`,
  solution: R`Lời giải`
},
```
- `cat`: chuyên mục lớn — `toan-chuyen`, `vmo` (hiển thị là **Olympic**) hoặc `kinh-nghiem`.
- `topic`: chủ đề trong chuyên mục đó, xem danh sách `topics` của từng mục trong `CATEGORIES`
  (Toán Chuyên: trac-nghiem, dai-so, so-hoc, hinh-hoc, to-hop, de-thi (Luyện Đề); Olympic: dai-so, pth, giai-tich, so-hoc, hinh-hoc, to-hop, de-thi; Kinh Nghiệm: lo-trinh, phuong-phap, chia-se).
  Muốn thêm chủ đề mới, chỉ cần thêm một dòng `{ id: "...", name: "..." }` vào `topics` của mục đó.
  Có thể thêm `icon: String.raw`\\int`` để đổi ký hiệu trên nút chủ đề (trang `#muc-...`).
- `level`: "Lớp 9", "Chuyên" hoặc "VMO".
- Công thức: `$...$` (trong dòng), `$$...$$` (riêng một dòng). Xuống dòng: `<br>`.
- Không dùng dấu ` (backtick) trong nội dung.

## 2. Thêm đề vào Tuyển tập đề thi
Chép file PDF vào thư mục `tai-lieu/`, rồi thêm vào `items` của mục tương ứng trong `COLLECTIONS` (**Tuyển sinh chuyên** hoặc **VMO**):
```js
{ year: "2025", source: "Chuyên Hà Tĩnh", title: "Đề vào 10 Chuyên Toán Hà Tĩnh 2025", pdf: "tai-lieu/vao10-hatinh-2025.pdf" }
```
Có thể thêm `post: "id-bai"` để dẫn tới bài lời giải trên trang.

## 3. Lộ trình học tập (Toán Chuyên & Olympic)
Trang `index.html#lo-trinh-toan-chuyen` và `index.html#lo-trinh-vmo`, dữ liệu ở `ROADMAPS` cuối file `assets/data.js`:
chuyên đề (`chapters`) → chủ đề đánh số 01, 02… (`modules`) → bài học 1.1, 1.2… (`lessons`).

- Bài học chưa có bài viết sẽ hiện **"Sắp cập nhật"**.
- Khi đăng bài mới, thêm `post: "id-bai"` vào đúng bài học, ví dụ:
  ```js
  { title: "Dấu và so sánh nghiệm", desc: "...", post: "so-sanh-nghiem" }
  ```
  Thẻ bài học sẽ thành link sang bài viết, và trang bài viết tự có hộp
  "Lộ trình · Bài 4.2" với nút bài trước / về lộ trình / bài sau.
- Số thứ tự (01, 4.2…) được đánh tự động theo vị trí, không cần gõ.
- Có 2 lộ trình: `"toan-chuyen"` (Toán Chuyên) và `"vmo"` (Olympic, trang `#lo-trinh-vmo`).
- Lộ trình Toán Chuyên chia **Phần I. Trắc nghiệm trả lời ngắn** / **Phần II. Tự luận**: ghi `part: "Phần II. Tự luận"` ở chuyên đề đầu tiên của phần đó.
  Chuyên đề có `label: "Chuyên đề 1"` thì hiện "Chuyên đề 1. Đại số"; `numbering: "chapter"` cho mục nhỏ đánh số lại 01, 02… trong từng chuyên đề (bài học dạng 3.4.1).
  Muốn thêm mục vào Phần I thì điền `modules` cho dòng `{ part: "Phần I. …", modules: [] }`.
- Bài học có thể mở phòng thi thay cho bài viết: `exam: "chuyen"` hoặc `exam: "vmo"` (hiện chưa có đề nào; tạo `EXAMS.chuyen` / `EXAMS.vmo` trong data.js thì link "Thi Thử" ở thanh bên tự hiện).

## 4. Mục Tool (công cụ)
Mã nằm trong `assets/tools.js`, mở tại `index.html#tool`:
- **Trình soạn thảo LaTeX** (`#tool-latex`): xem trước, mẫu đề thi / bài giảng, in PDF, mở trong Overleaf.
- **Chuyển đổi MathType ⇄ TeX** (`#tool-mathtype`): MathML của MathType → LaTeX và LaTeX → MathML.
  Trong MathType: *Preferences → Cut and Copy Preferences → MathML 2.0 (namespace attr)*.
- **GeoGebra → TikZ** (`#tool-geogebra`): đọc file `.ggb` hoặc lệnh `A=(0,0)`, `Polygon(A,B,C)`, `Circle(A,B,C)`…
- **LaTeX Quick Viewer** (`#tool-viewer`): chuẩn hóa ký hiệu thô (x², √(x+1), >=) thành LaTeX.
- **Extra LaTeX** (`#tool-extra`): kéo thả công thức tự do, xuất TikZ.
- **LaTeX-OCR** (`#tool-ocr`): cần máy chủ / dịch vụ OCR nên hiện chỉ là thẻ "Sắp có".

## 5. Câu đố trong tuần & nhận "Gửi lời giải của bạn"
**Tự động mỗi tuần, lấy từ bài viết của bạn:** mỗi thứ Hai, trang tự chọn ngẫu nhiên một câu cho mỗi tab:
- **THCS**: một bài trong các bài viết chuyên mục Toán Chuyên (mỗi bài trong phiếu `<ol class="ws">` là một câu;
  bỏ qua chủ đề Luyện Đề và Trắc Nghiệm).
- **Olympic (THPT)**: một bài trong các bài viết chuyên mục Olympic.

Câu được giữ nguyên cả tuần (mọi học sinh thấy cùng một câu), không lặp lại cho tới khi đã dùng hết, sau đó bắt đầu
vòng mới. Bài viết đăng giữa tuần được đưa vào bốc thăm **từ thứ Hai tuần sau**, nên câu của tuần đang chạy không bị đổi.
Dưới đề có dòng "Chủ đề · Trích từ Bài n, <tên bài viết>" dẫn về bài gốc.
Không muốn lấy một bài viết làm câu đố: thêm `puzzle: false` vào bài viết đó.

**Kho riêng (tuỳ chọn):** muốn đưa thêm câu không nằm trong bài viết nào, chép mẫu dưới đây vào `PUZZLES` (THCS)
hoặc `PUZZLES_OLYMPIC` (THPT) trong `assets/data.js`:

```js
{ date: "2026-12-14", topic: "Số Học",
  q: R`Đề bài, công thức trong $...$. Nhiều ý thì dùng <ol type="a"><li>Ý a</li><li>Ý b</li></ol>`,
  hint: R`Gợi ý (cho bài chứng minh).` },
```

- `date`: ngày đưa vào kho; câu được bốc từ thứ Hai đầu tiên kể từ ngày này (đặt ngày thứ Hai để dùng ngay tuần đó). `topic`: chủ đề.
- `hint`: gợi ý thu gọn, học sinh bấm mới mở. Có thể bỏ.
- Câu có đáp số dạng số: thêm `a: "29"` (hiện ô kiểm tra đáp số) và `why: R`...`` (giải thích khi đúng).

**Nhận lời giải về email (làm một lần, khoảng 2 phút):**
1. Mở `assets/data.js`, điền email của bạn: `solution: { email: "ten-ban@gmail.com", endpoint: "" }`.
2. Đưa trang lên mạng (GitHub Pages, Netlify…), tự gửi thử một lời giải.
3. Mở hộp thư, tìm thư của **FormSubmit** tiêu đề "Activate Form", bấm nút kích hoạt.
   (Trước khi kích hoạt, trang sẽ báo học sinh "biểu mẫu chưa được kích hoạt".)
4. Từ đó mỗi lời giải gửi về email của bạn dưới dạng bảng: mục, tuần, đề bài, tên, email học sinh, lời giải, file đính kèm.
5. Nên làm: FormSubmit gửi kèm một mã ngẫu nhiên sau khi kích hoạt — thay email trong `data.js` bằng mã đó
   để email không lộ trong mã nguồn trang.

Giới hạn: mỗi lần gửi kèm tối đa 1 file (ảnh/PDF, tối đa 5 MB). Biểu mẫu có ô bẫy ẩn chống gửi tự động.
Nếu đã có Formspree / Google Apps Script, điền vào `endpoint` thay cho `email`.

## 6. Các chỉnh sửa khác
- `SITE.exams`: ngày thi để đếm ngược.
- `SITE.sample = false` sau khi đã xóa hết bài mẫu (ẩn dòng "Đang hiển thị bài mẫu").
- `SERIES`: các link chuỗi bài màu xanh ở thanh bên.  `CATEGORIES`: chuyên mục lớn và chủ đề con.
- `PUZZLES`, `PUZZLES_OLYMPIC`: kho câu đố riêng, bổ sung cho câu lấy từ bài viết (xem mục 5).  `EXAMS`: đề trong phòng thi thử.

## 7. Lưu ý khi cập nhật
- **Tăng số phiên bản** `?v=2` → `?v=3` trong `index.html` (và `tools.js?v=` trong `assets/app.js`) mỗi khi sửa CSS/JS,
  để học sinh không bị trình duyệt giữ bản cũ.
- Bài muốn hiện ở thêm chuyên mục khác: thêm `alsoIn: ["toan-chuyen"]`.
- Khi có tên miền: thay `https://example.com` trong `index.html`, `robots.txt`, `sitemap.xml`.
- Phân tích chi tiết và hướng phát triển: xem `PHAN-TICH-TOI-UU.md`.

## 8. Đưa lên mạng
Tải cả thư mục lên GitHub Pages / Netlify / Vercel (trang tĩnh, không cần server).

## 9. Đăng nhập và bình luận cho lớp
Học sinh đăng nhập bằng tài khoản thầy cấp và bình luận dưới mỗi bài viết. Cách cài đặt (một lần, khoảng 15 phút) và cách cấp tài khoản: xem `HUONG-DAN-BINH-LUAN.md`.
