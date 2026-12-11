# Đăng nhập và bình luận cho lớp — hướng dẫn cài đặt

Trang là web tĩnh trên GitHub Pages nên không tự lưu được tài khoản hay bình luận. Phần này dùng **Firebase** của Google
(gói miễn phí Spark, đủ cho vài lớp học) để lưu tài khoản và bình luận.

- Thầy cấp tài khoản cho học sinh ở trang `#quan-tri` (nhập danh sách họ tên, trang tự tạo tên đăng nhập `hs01, hs02…` và mật khẩu ngẫu nhiên, có nút in phiếu).
- Học sinh đăng nhập ở thanh bên trái ("Đăng nhập lớp"), bình luận dưới mỗi bài viết, gõ công thức trong `$…$`, tự đổi mật khẩu.
- Chỉ tài khoản trong lớp mới **xem** và **viết** được bình luận; người ngoài chỉ thấy lời mời đăng nhập.
- Học sinh xóa được bình luận của mình; thầy xóa được mọi bình luận và khóa/mở khóa tài khoản.
- Khi `assets/firebase-config.js` còn để trống, trang chạy như cũ, không hiện gì thêm.

## 1. Tạo dự án Firebase
1. Vào https://console.firebase.google.com, đăng nhập bằng tài khoản Google của thầy, bấm **Create a project** (Tạo dự án), đặt tên ví dụ `ky-su-toan-hoc`. Có thể tắt Google Analytics.
2. Trong trang dự án, bấm biểu tượng **Web `</>`** (Add app → Web), đặt tên `web`, **không** chọn Firebase Hosting, bấm Register.
3. Firebase hiện một đoạn `const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "...", ... }`. Giữ trang này để chép ở bước 4.

## 2. Bật đăng nhập bằng email/mật khẩu
1. Menu trái **Build → Authentication → Get started**.
2. Thẻ **Sign-in method** → **Email/Password** → bật dòng đầu (Email/Password), **không** bật "Email link". Lưu.
3. Thẻ **Users → Add user**: tạo tài khoản quản trị cho thầy, ví dụ email `thay.lop10@gmail.com` (email thật hay không đều được) và một mật khẩu mạnh.
4. Thẻ **Settings → Authorized domains**: thêm `lmtcht.github.io` (nếu chưa có).

## 3. Tạo cơ sở dữ liệu và dán quy tắc bảo mật
1. Menu trái **Build → Firestore Database → Create database**. Chọn bản **Standard**, vị trí `asia-southeast1 (Singapore)`, chế độ **production mode**.
2. Mở thẻ **Rules**, xóa hết nội dung cũ, dán toàn bộ tệp `firestore.rules` trong kho mã.
3. Sửa dòng `function adminEmail() { return 'email-cua-thay@example.com'; }` thành email tài khoản quản trị ở bước 2.3 (**chữ thường**), bấm **Publish**.

## 4. Điền cấu hình vào trang
Sửa `assets/firebase-config.js`:
```js
firebase: {
  apiKey: "AIza...",                         // chép từ bước 1.3
  authDomain: "ky-su-toan-hoc.firebaseapp.com",
  projectId: "ky-su-toan-hoc",
  appId: "1:...:web:..."
},
adminEmailSha256: "…",                      // mã SHA-256 của email quản trị (không ghi email thật lên trang công khai)
```
Đưa lên GitHub (commit vào `main`). Các khóa này được phép công khai; dữ liệu được bảo vệ bằng `firestore.rules`.

## 5. Cấp tài khoản cho học sinh
1. Mở trang web, bấm **Đăng nhập lớp** ở thanh bên, gõ **email** quản trị và mật khẩu.
2. Bấm **Quản trị lớp** (hoặc mở `…/#quan-tri`).
3. Dán danh sách lớp, mỗi dòng một em:
   ```
   Nguyễn Văn An
   Trần Thị Bình
   hs.cuong, Lê Văn Cường
   ```
   Dòng chỉ có họ tên được đặt tên đăng nhập tự động `hs01, hs02, …`; dòng có dấu phẩy dùng tên đăng nhập thầy chọn (chữ thường không dấu, số, `. _ -`).
4. Bấm **Tạo tài khoản**. Bảng kết quả có mật khẩu của từng em: bấm **In phiếu tài khoản** hoặc **Chép bảng** ngay, vì mật khẩu không xem lại được sau khi rời trang.
5. Học sinh đăng nhập bằng **tên đăng nhập** (vd `hs01`, không cần đuôi email) và mật khẩu trên phiếu, rồi nên bấm **Đổi mật khẩu**.

## 6. Quản lý hằng ngày
- **Khóa** tài khoản (ở `#quan-tri`): em đó không xem và không viết được bình luận nữa; bấm **Mở khóa** để cho dùng lại.
- **Trả lời bình luận**: dưới mỗi bình luận có nút **Trả lời**; các trả lời hiện lùi vào, ngay dưới bình luận gốc, để các em nhận xét bài làm, góp ý chỗ thiếu hoặc hỏi chỗ chưa hiểu. Trả lời một trả lời thì trang tự ghi sẵn `@Tên bạn`. Nếu bình luận gốc bị xóa, các trả lời vẫn còn và hiện như bình luận thường. **Lưu ý:** tính năng này cần quy tắc mới, nên thầy dán lại toàn bộ `firestore.rules` vào Firebase Console → Rules (nhớ thay email) rồi bấm Publish.
- **Thả cảm xúc**: dưới mỗi bình luận và trả lời có nút ☺︎+ để thả một trong 6 cảm xúc 👍 ❤️ 😂 😮 🤔 💡. Mỗi em thả tối đa một cảm xúc cho mỗi bình luận; bấm cảm xúc khác để đổi, bấm lại cảm xúc đang chọn để gỡ. Rê chuột lên một cảm xúc để xem những bạn đã thả. **Lưu ý:** cần quy tắc mới, nên thầy dán lại toàn bộ `firestore.rules` vào Firebase Console → Rules (nhớ thay email) rồi bấm Publish; nếu chưa dán, bấm thả cảm xúc sẽ báo "Không có quyền".
- **Sửa bình luận**: mỗi em bấm **Sửa** cạnh bình luận của chính mình, sửa rồi bấm **Lưu**; bình luận hiện chữ "đã sửa". Không ai sửa được bình luận của người khác (kể cả quản trị, chỉ xóa được).
- **Xóa bình luận**: ở mục "Bình luận mới nhất" của `#quan-tri` hoặc ngay dưới bài viết (bấm Xóa hai lần).
- **Em quên mật khẩu**: tài khoản không có email thật nên không gửi được thư đặt lại. Thầy vào Firebase Console:
  Authentication → Users → tìm `hs05@lop10.kysutoanhoc.vn` → ⋮ → **Delete account**; Firestore Database → `members` → xóa tài liệu có `username` là `hs05`.
  Sau đó ở `#quan-tri` nhập `hs05, Họ tên` để cấp lại với mật khẩu mới. Các bình luận cũ của em vẫn giữ nguyên.
- Đổi tên hiển thị của em: Firestore Database → `members` → sửa trường `name` (bình luận viết sau đó sẽ dùng tên mới).

## 7. Giới hạn của gói miễn phí
Mỗi ngày 50.000 lượt đọc và 20.000 lượt ghi bình luận, dư cho một lớp 30–40 em. Không cần nhập thẻ thanh toán.

## Ghi chú kỹ thuật
- Mã: `assets/community.js` (tải Firebase từ gstatic.com), cấu hình `assets/firebase-config.js`, quy tắc `firestore.rules`.
- Dữ liệu: `members/<uid>` {username, name, role, active} và `comments/<id>` {post, uid, name, text, createdAt, editedAt?}.
- Tài khoản học sinh thực chất là email `<tên đăng nhập>@lop10.kysutoanhoc.vn` (đổi ở `userDomain` trong cấu hình, chỉ đổi trước khi cấp tài khoản).
- Người lạ có thể tự tạo tài khoản qua API của Firebase, nhưng không có hồ sơ trong `members` nên quy tắc bảo mật chặn mọi thao tác đọc/viết bình luận.
