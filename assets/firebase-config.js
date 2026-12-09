/* Cấu hình đăng nhập và bình luận (Firebase).
   Cách lấy các giá trị: xem HUONG-DAN-BINH-LUAN.md, mục 1–3.
   Khi apiKey còn để trống, trang chạy như cũ: không hiện nút đăng nhập và khung bình luận. */
export default {
  firebase: {
    apiKey: "AIzaSyD6fsSge7m03GXq1yKHB6OzYFtqhq6tzLw",
    authDomain: "ky-su-toan-hoc.firebaseapp.com",
    projectId: "ky-su-toan-hoc",
    appId: "1:840935349277:web:370d02bd45df79fb863af4"
  },
  /* Mã SHA-256 của email quản trị (chữ thường), để không lộ email trên trang công khai.
     Email này phải trùng với email trong firestore.rules trên Firebase Console.
     Đổi email quản trị: tính lại mã, ví dụ trên Git Bash: printf '%s' 'email@vd.vn' | sha256sum */
  adminEmailSha256: "c0b52ff5174813b58806c1c1bfa41f984e09869c8512f900733b5e46612b471d",
  /* Học sinh đăng nhập bằng tên ngắn (vd: hs01); trang tự ghép thành hs01@<userDomain> cho Firebase.
     Đổi giá trị này sau khi đã tạo tài khoản sẽ làm các tài khoản cũ không đăng nhập được. */
  userDomain: "lop10.kysutoanhoc.vn",
  /* Phiên bản thư viện Firebase tải từ gstatic.com */
  sdkVersion: "13.4.0",
  /* Chỉ dùng khi chạy thử trên máy với Firebase Emulator */
  emulator: false
};
