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
  /* Email tài khoản quản trị của thầy (chữ thường), phải trùng với email trong firestore.rules */
  adminEmail: "",
  /* Học sinh đăng nhập bằng tên ngắn (vd: hs01); trang tự ghép thành hs01@<userDomain> cho Firebase.
     Đổi giá trị này sau khi đã tạo tài khoản sẽ làm các tài khoản cũ không đăng nhập được. */
  userDomain: "lop10.kysutoanhoc.vn",
  /* Phiên bản thư viện Firebase tải từ gstatic.com */
  sdkVersion: "13.4.0",
  /* Chỉ dùng khi chạy thử trên máy với Firebase Emulator */
  emulator: false
};
