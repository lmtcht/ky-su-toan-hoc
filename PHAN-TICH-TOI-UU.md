# Phân tích & tối ưu — GÓC TOÁN T1K36

So sánh mã hai trang SMP (trang chủ, trang Chuyên mục) với trang GÓC TOÁN T1K36, rút ra những gì nên học,
những gì không cần, và những gì đã được làm trong bản này.

## 1. Những điểm SMP làm tốt — đã áp dụng

| SMP | GÓC TOÁN T1K36 (bản này) |
|---|---|
| Thẻ SEO đầy đủ: `description`, Open Graph, Twitter card | Đã thêm. Khi chia sẻ link lên Facebook/Zalo sẽ có tiêu đề, mô tả và ảnh xem trước (`assets/icons/og.png`). |
| `manifest.json`, `theme-color`, `apple-touch-icon`, favicon sáng/tối | Đã thêm manifest + biểu tượng 192/512/180 px + favicon SVG. Học sinh có thể "Thêm vào màn hình chính" trên điện thoại. |
| Mỗi trang có `<title>` riêng | Trang dùng một file nên tiêu đề tab và mô tả được **cập nhật theo từng trang con** (bài viết, chuyên mục, lộ trình, công cụ). |
| Thêm `?v=104` vào CSS/JS để trình duyệt không dùng bản cũ | Đã thêm `?v=2`. **Mỗi lần sửa file CSS/JS, tăng số này** trong `index.html` (và `tools.js?v=` trong `app.js`). |
| Bài thuộc nhiều chuyên mục (`data-category="vmo thcs"`) | Thêm trường `alsoIn`, ví dụ bài AH = 2OM hiện ở cả Olympic và Toán Chuyên. |
| Đường dẫn giữ trạng thái lọc (`?filter=vmo&sub=so-hoc`), nút Back hoạt động | Đã có từ trước bằng `#muc-vmo-so-hoc`. Bản này thêm **nhớ vị trí cuộn**: bấm Back từ bài viết quay về đúng chỗ trong danh sách. |
| Thẻ bài cố định kích thước, cắt dòng | Đã có (bản trước). |
| `aria-hidden`, nhãn cho nút | Bổ sung: nút menu có `aria-expanded`, link "Bỏ qua menu", viền focus khi dùng bàn phím, đóng menu bằng Esc hoặc chạm ra ngoài. |

## 2. Những điểm trang của bạn đã tốt hơn — giữ nguyên

| Vấn đề ở SMP | GÓC TOÁN T1K36 |
|---|---|
| Dùng **MathJax 3** (~1 MB, hiển thị chậm, phải gọi `typesetPromise` lại sau mỗi lần lọc) | Dùng **KaTeX** (~280 KB), nhanh hơn nhiều lần, hiển thị gần như tức thì. |
| Toàn bộ ~200 thẻ bài viết viết tay trong HTML, lọc bằng cách ẩn/hiện | Bài viết là dữ liệu trong `data.js`, trang tự dựng → thêm bài chỉ sửa một chỗ, không lệch số đếm. |
| Màn hình chờ (splash) chặn nội dung tới 3 giây | Không có splash: nội dung hiện ngay. |
| ~1500 dòng CSS chỉ để hỗ trợ 3 chế độ màu (`!important` dày đặc) | Một giao diện, CSS gọn. Đúng với mong muốn "web đơn giản". |
| Biểu mẫu gửi lời giải phụ thuộc máy chủ riêng (`mailbox.js`) | Dùng Formspree hoặc email, không cần máy chủ (xem HUONG-DAN mục 5). |

## 3. Tối ưu đã làm thêm trong bản này

1. **Tải công cụ theo nhu cầu**: `tools.js` (~52 KB) chỉ tải khi mở một công cụ. Trang chủ nhẹ hơn khoảng 1/4 lượng JavaScript.
2. **Tìm kiếm không dấu**: gõ `bat dang thuc`, `vi et`, `tu giac noi tiep` vẫn ra kết quả; nhiều từ thì khớp tất cả các từ.
3. **Trang "Không tìm thấy"** khi link sai hoặc bài đã đổi tên, thay vì im lặng về trang chủ.
4. **In bài viết đẹp**: in (Ctrl+P) một bài sẽ ẩn menu, nút, chỉ giữ đề, gợi ý và lời giải — dùng làm phiếu bài tập.
5. **`robots.txt`, `sitemap.xml`** sẵn sàng cho Google.
6. **Chịu lỗi**: nếu CDN KaTeX không tải được, công cụ vẫn chạy (hiện mã thô thay vì báo lỗi); có thông báo khi trình duyệt tắt JavaScript.
7. Tôn trọng cài đặt "giảm chuyển động" của hệ điều hành.

## 4. Không làm (cố ý)

- Chế độ tối / giấy cũ, splash screen, hiệu ứng `fade-up`: không cần cho web đơn giản, làm nặng CSS.
- Forum, đăng nhập, thông báo: cần máy chủ và cơ sở dữ liệu.

## 5. Gợi ý bước tiếp theo (khi web lớn lên)

1. **Khi có tên miền**: thay `https://example.com` trong `index.html`, `robots.txt`, `sitemap.xml`.
2. **SEO cho từng bài**: trang dùng đường dẫn `#bai-...` nên Google chủ yếu thấy trang chủ. Khi có trên ~50 bài
   và muốn từng bài lên Google, nên tạo một bước "xuất trang tĩnh" sinh `bai/<id>.html` cho mỗi bài (có thể nhờ tôi viết).
3. **Khi `data.js` vượt ~300 KB**: tách bài viết ra file JSON theo chuyên mục và chỉ tải khi mở chuyên mục.
4. **Hosting**: GitHub Pages / Netlify / Cloudflare Pages đều miễn phí, tự nén gzip và có HTTPS.
