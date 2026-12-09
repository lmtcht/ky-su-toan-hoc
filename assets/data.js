/* =========================================================
   DỮ LIỆU TRANG — chỉnh sửa / thêm bài tại đây
   Công thức toán viết bằng LaTeX trong $...$ hoặc $$...$$
   (dùng R`...` để không phải gõ \\ hai lần)
   ========================================================= */
const R = String.raw;

const SITE = {
  // Đặt false khi đã thay toàn bộ bài mẫu bằng tài liệu của bạn
  sample: true,
  /* NƠI NHẬN "GỬI LỜI GIẢI" (câu đố trong tuần) — chọn MỘT trong hai cách:
     1) email: điền email của bạn. Trang gửi qua dịch vụ miễn phí FormSubmit (formsubmit.co), không cần tài khoản.
        Lần gửi đầu tiên, FormSubmit gửi tới email này một thư "Activate Form" → bấm kích hoạt một lần là xong.
        Sau khi kích hoạt, FormSubmit cho một mã ngẫu nhiên (dạng "a1b2c3...") — nên thay email bằng mã đó
        để email không lộ trong mã nguồn trang.
     2) endpoint: địa chỉ biểu mẫu Formspree / Getform / Google Apps Script (nếu bạn đã có).
     Để trống cả hai thì biểu mẫu chỉ lưu nháp trên máy học sinh. */
  solution: { email: "huu@thptchuyenhatinh.edu.vn", endpoint: "" },
  // Ngày thi dự kiến — sửa lại theo lịch chính thức của Sở/Bộ
  exams: [
    { name: "Thi vào 10 Chuyên", date: "2027-06-05", note: "dự kiến" },
    { name: "VMO 2027", date: "2027-01-07", note: "dự kiến" }
  ]
};

/* 3 chuyên mục lớn ở thanh bên (Tool là trang công cụ, luôn có sẵn).
   Mỗi chuyên mục có danh sách chủ đề riêng; bài viết ghi cat + topic tương ứng.
   icon (tùy chọn): ký hiệu LaTeX hiện trên nút chủ đề, ví dụ icon: String.raw`\int`.
   Không ghi thì dùng ký hiệu mặc định theo id chủ đề. */
const CATEGORIES = [
  { id: "toan-chuyen", name: "Toán Chuyên", desc: "Ôn thi vào 10 Chuyên Toán — chương trình lớp 9 và nâng cao THCS.",
    topics: [
      { id: "dai-so",   name: "Đại Số" },
      { id: "so-hoc",   name: "Số Học" },
      { id: "hinh-hoc", name: "Hình Học" },
      { id: "bdt",      name: "Bất Đẳng Thức" },
      { id: "to-hop",   name: "Tổ Hợp" },
      { id: "de-thi",   name: "Đề Thi" }
    ] },
  { id: "vmo", name: "Olympic", desc: "Toán Olympic THPT — bồi dưỡng đội tuyển HSG tỉnh, VMO và TST.",
    topics: [
      { id: "dai-so",    name: "Đại Số" },
      { id: "pth",       name: "Phương Trình Hàm" },
      { id: "giai-tich", name: "Giải Tích" },
      { id: "so-hoc",    name: "Số Học", icon: String.raw`\varphi(n)` },
      { id: "hinh-hoc",  name: "Hình Học" },
      { id: "to-hop",    name: "Tổ Hợp" },
      { id: "de-thi",    name: "Đề Thi" }
    ] },
  { id: "kinh-nghiem", name: "Kinh Nghiệm", desc: "Lộ trình, phương pháp học và chia sẻ từ người đi trước.",
    topics: [
      { id: "lo-trinh",    name: "Lộ Trình Ôn Thi" },
      { id: "phuong-phap", name: "Phương Pháp Học" },
      { id: "chia-se",     name: "Chia Sẻ" }
    ] }
];

/* Chuỗi bài nổi bật (các link màu xanh ở thanh bên) — lọc theo chuyên mục / chủ đề / mức độ */
const SERIES = [
  // Để trống: thanh bên chỉ hiện 2 link phòng thi thử. Có thể thêm lại, ví dụ:
  // { id: "olympic", name: "Olympic", cat: "vmo" }
];

/* Tuyển tập đề thi — 2 mục: Tuyển sinh chuyên và VMO.
   Mỗi đề: year (năm), source (trường/tỉnh, tùy chọn), title, và có thể trỏ tới:
   - post: id một bài trên trang (đề + lời giải dạng chữ)
   - pdf:  đường dẫn file PDF, ví dụ "tai-lieu/vao10-hatinh-2025.pdf"
   - exam: "chuyen" hoặc "vmo" để mở phòng thi thử
   Đề chưa có post/pdf/exam sẽ hiện "sắp cập nhật". */
const COLLECTIONS = [
  { id: "tuyen-sinh-chuyen", name: "Tuyển sinh chuyên", items: [
    { year: "Đề luyện", source: "Ký Sự Toán Học", title: "Đề luyện thi vào 10 Chuyên Toán — Số 01", post: "de-luyen-1", exam: "chuyen" }
  ]},
  { id: "vmo", name: "VMO", items: [
    { year: "Đề luyện", source: "Ký Sự Toán Học", title: "Đề luyện phong cách VMO — Mức khởi động", exam: "vmo" }
  ]}
];

/* level: "Lớp 9" | "Chuyên" | "VMO"
   alsoIn (tùy chọn): hiện bài ở thêm chuyên mục khác, ví dụ alsoIn: ["toan-chuyen"] */
const POSTS = [
  {
    id: "mo-hinh-duong-tron-noi-tiep-1", date: "2026-12-09", cat: "toan-chuyen", topic: "hinh-hoc", level: "Chuyên",
    tex: "tai-lieu/mo-hinh-duong-tron-noi-tiep-1.tex",
    title: R`Mô hình đường tròn nội tiếp (Phần 1)`,
    excerpt: R`11 bài tập về nhà xoay quanh tâm nội tiếp $I$: điểm chính giữa cung $MI = MB = MC$, phân giác cắt đường nối tiếp điểm tạo góc vuông, góc $60^\circ$ và tứ giác ngoại tiếp.`,
    problem: R`<p class="ws-sub">Bài tập về nhà · Toán Chuyên 9</p>
<ol class="ws">
<li>Cho $\triangle ABC$ nội tiếp $(O)$, $I$ là tâm đường tròn nội tiếp. Đường thẳng $AI$ cắt $(O)$ tại điểm thứ hai $M$ và cắt $BC$ tại $D$.
  <ol class="ws-p"><li>Chứng minh $MI = MB = MC$.</li><li>Chứng minh $MI^2 = MD \cdot MA$.</li>
  <li>Lấy $E$ thuộc tia đối của tia $CB$; $ME$ cắt $(O)$ tại điểm thứ hai $F$. Chứng minh $MC^2 = ME \cdot MF$.</li></ol></li>
<li>Cho tứ giác $ABCD$ nội tiếp đường tròn $(O)$ đường kính $AB$, với $AD > BC$. Gọi $(\omega)$ là đường tròn đi qua $C$ và tiếp xúc với $AB$ tại $O$; $E$ là giao điểm thứ hai của $OD$ với $(\omega)$. Tia phân giác của góc $\widehat{COD}$ cắt $BD$ tại $I$.
  <ol class="ws-p"><li>Chứng minh tứ giác $BCIO$ nội tiếp.</li><li>Chứng minh $I$ là tâm đường tròn nội tiếp $\triangle OCE$.</li></ol></li>
<li>Cho $\triangle ABC$ nội tiếp $(O)$; đường tròn $(I)$ nội tiếp tam giác, tiếp xúc với $BC, CA, AB$ lần lượt tại $D, E, F$. Đường thẳng $BI$ cắt $EF$ tại $K$.
  <ol class="ws-p"><li>Chứng minh $\widehat{BKC} = 90^\circ$.</li><li>Gọi $M, N$ lần lượt là trung điểm của $BC, CA$. Chứng minh $M, N, K$ thẳng hàng.</li></ol></li>
<li>Cho $\triangle ABC$ có $AB < BC < CA$; đường tròn $(I)$ nội tiếp tam giác, tiếp xúc với $BC, CA, AB$ lần lượt tại $D, E, F$. Đường thẳng $CI$ cắt $EF$ tại $Q$.
  <ol class="ws-p"><li>Chứng minh $\widehat{BQC} = 90^\circ$.</li><li>Lấy $P$ thuộc cạnh $AC$ sao cho $BP = BA$. Gọi $K$ là tâm đường tròn nội tiếp $\triangle BPC$; $AK$ cắt $EF$ tại $M$. Chứng minh $MA = MK$.</li></ol></li>
<li>Cho $\triangle ABC$ nội tiếp $(O)$. Phân giác góc $A$ cắt $(O)$ tại điểm thứ hai $M$. Đường tròn $(I)$ nội tiếp tam giác tiếp xúc với $BC, CA, AB$ lần lượt tại $D, E, F$. Đường thẳng $MD$ cắt $(O)$ tại điểm thứ hai $T$.
  <ol class="ws-p"><li>Chứng minh $\widehat{ATI} = 90^\circ$.</li><li>Đường cao $AH$ của $\triangle ABC$ cắt $MD$ tại $K$. Chứng minh $IK \parallel BC$.</li>
  <li>Lấy $Q$ thuộc $AB$ sao cho $DQ \parallel AM$. Chứng minh $\widehat{FTQ} = 90^\circ$.</li></ol></li>
<li>Cho $\triangle ABC$ có $AB < AC < BC$; đường tròn $(I)$ nội tiếp tam giác, tiếp xúc với $BC, CA, AB$ lần lượt tại $D, E, F$. Các đường thẳng $AI, BI$ cắt $DE$ lần lượt tại $P, Q$.
  <ol class="ws-p"><li>Chứng minh các tứ giác $AIQE$, $BIPD$, $ABPQ$ nội tiếp.</li><li>Gọi $M, N$ lần lượt là trung điểm của $AB, AC$. Chứng minh $M, Q, N$ thẳng hàng.</li>
  <li>Chứng minh $\dfrac{EP + DQ + PQ}{AB + BC + CA} = \dfrac{IE}{IC}$.</li></ol></li>
<li>Cho $\triangle ABC$ nội tiếp $(O)$ với $\widehat{BAC} = 60^\circ$; $I$ là tâm đường tròn nội tiếp.
  <ol class="ws-p"><li>Chứng minh bốn điểm $B, O, I, C$ cùng thuộc một đường tròn.</li><li>Đường thẳng $OI$ cắt $BC$ tại $T$. Chứng minh $OB^2 = OI \cdot OT$.</li><li>Chứng minh $TA = TI$.</li></ol></li>
<li>Cho $\triangle ABC$ nội tiếp $(O)$, đường cao $AH$. Phân giác $AD$ ($D \in BC$) cắt $(O)$ tại điểm thứ hai $E$. Đường thẳng $EH$ cắt $(O)$ tại điểm thứ hai $F$; $FD$ cắt $(O)$ tại điểm thứ hai $K$. Chứng minh $AK$ là đường kính của $(O)$.</li>
<li>Cho $\triangle ABC$ nội tiếp $(O)$, $I$ là tâm đường tròn nội tiếp; $AI$ cắt $(O)$ tại điểm thứ hai $M$. Gọi $F$ là hình chiếu của $I$ trên $AB$; đường thẳng $IF$ cắt $BC$ tại $K$. Đường thẳng $MK$ cắt $(O)$ tại điểm thứ hai $T$; $IT$ cắt $(O)$ tại điểm thứ hai $P$. Chứng minh $CP$ là đường kính của $(O)$.</li>
<li>Cho $\triangle ABC$ nhọn nội tiếp $(O)$. Gọi $I, J$ lần lượt là tâm đường tròn nội tiếp và tâm đường tròn bàng tiếp góc $A$; $AI$ cắt $BC$ tại $D$. Gọi $P$ là điểm chính giữa cung $BAC$; $JP$ cắt $(O)$ tại điểm thứ hai $Q$; $DQ$ cắt $(O)$ tại điểm thứ hai $E$. Chứng minh $\widehat{AEI} = 90^\circ$.</li>
<li>Cho tứ giác $ABCD$ ngoại tiếp đường tròn $(I)$; $M, N, P, Q$ lần lượt là tiếp điểm của $(I)$ với $AB, BC, CD, DA$. Đường thẳng $NQ$ cắt $IA, ID$ lần lượt tại $K, L$.
  <ol class="ws-p"><li>Chứng minh $\widehat{BKI} = \widehat{CLI} = 90^\circ$.</li><li>Đường thẳng qua $B$ song song với $ID$ cắt đường thẳng qua $C$ song song với $IA$ tại $Z$. Chứng minh $NQ$ đi qua trung điểm của $IZ$.</li></ol></li>
</ol>`,
    hint: R`<b>Ba bổ đề cần nhớ trước khi làm:</b>
<ol class="ws-p">
<li><b>Điểm chính giữa cung:</b> $AI$ cắt $(O)$ tại $M$ thì $MB = MC = MI$ (vì $\widehat{MBI} = \widehat{MIB} = \tfrac{\widehat{A} + \widehat{B}}{2}$). Dùng cho các bài 1, 5, 8, 9.</li>
<li><b>Phân giác và đường nối tiếp điểm:</b> $BI$ cắt $EF$ tại $K$ thì $\widehat{BKC} = 90^\circ$, đồng thời $K$ nằm trên đường trung bình song song với $AB$. Dùng cho các bài 3, 4, 6, 11.</li>
<li><b>Góc $60^\circ$:</b> $\widehat{A} = 60^\circ \Rightarrow \widehat{BOC} = \widehat{BIC} = 120^\circ$ nên $B, O, I, C$ đồng viên. Dùng cho bài 7.</li>
</ol>`,
    solution: ""
  },
  {
    id: "day-can-long", date: "2026-12-09", cat: "vmo", topic: "giai-tich", level: "VMO",
    title: R`Dãy căn lồng nhau $u_{n+1} = \sqrt{2 + u_n}$`,
    excerpt: R`Bài mở đầu chuyên đề dãy số: dãy đơn điệu và bị chặn thì hội tụ (định lý Weierstrass).`,
    problem: R`Cho dãy số $(u_n)$ xác định bởi $u_1 = \sqrt2$ và $u_{n+1} = \sqrt{2 + u_n}$ với mọi $n \ge 1$. Chứng minh dãy có giới hạn hữu hạn và tìm giới hạn đó.`,
    hint: R`Chứng minh $0 < u_n < 2$ bằng quy nạp, rồi xét $u_{n+1}^2 - u_n^2$.`,
    solution: R`<b>Bị chặn.</b> $u_1 = \sqrt2 < 2$; nếu $0 < u_n < 2$ thì $0 < u_{n+1} = \sqrt{2+u_n} < \sqrt4 = 2$. Vậy $0 < u_n < 2$ với mọi $n$.<br>
<b>Tăng.</b> $u_{n+1}^2 - u_n^2 = 2 + u_n - u_n^2 = (2 - u_n)(1 + u_n) > 0$, nên $u_{n+1} > u_n$.<br>
Dãy tăng và bị chặn trên nên hội tụ về $L$ với $0 < L \le 2$. Chuyển qua giới hạn: $L = \sqrt{2+L} \iff L^2 - L - 2 = 0 \iff L = 2$ (loại $L=-1$).<br>
Vậy <b>$\lim u_n = 2$</b>.`
  },
  {
    id: "vi-et-tham-so", date: "2026-12-08", cat: "toan-chuyen", topic: "dai-so", level: "Lớp 9",
    title: "Vi-ét và bài toán tìm tham số $m$",
    excerpt: "Dạng toán chắc chắn có trong đề vào 10: điều kiện có nghiệm + hệ thức Vi-ét. Sai lầm hay gặp là quên đối chiếu điều kiện.",
    problem: R`Cho phương trình $x^2 - 2(m+1)x + m^2 + 2 = 0$. Tìm $m$ để phương trình có hai nghiệm $x_1, x_2$ thỏa mãn $x_1^2 + x_2^2 = 10$.`,
    hint: R`Tính $\Delta'$ để có điều kiện của $m$, sau đó viết $x_1^2+x_2^2 = (x_1+x_2)^2 - 2x_1x_2$.`,
    solution: R`$\Delta' = (m+1)^2 - (m^2+2) = 2m - 1 \ge 0 \iff m \ge \tfrac12$.<br>
Theo Vi-ét: $x_1 + x_2 = 2(m+1)$, $x_1x_2 = m^2+2$. Khi đó
$$x_1^2+x_2^2 = 4(m+1)^2 - 2(m^2+2) = 2m^2 + 8m.$$
Do đó $2m^2+8m = 10 \iff m^2+4m-5=0 \iff m = 1$ hoặc $m=-5$.<br>
Đối chiếu điều kiện $m \ge \tfrac12$ ta được <b>$m = 1$</b>.`
  },
  {
    id: "can-bac-ba", date: "2026-12-06", cat: "toan-chuyen", topic: "dai-so", level: "Chuyên",
    title: "Số nguyên ẩn sau căn bậc ba",
    excerpt: "Kỹ thuật lập phương hai vế với hằng đẳng thức $(a+b)^3 = a^3+b^3+3ab(a+b)$.",
    problem: R`Chứng minh rằng $x = \sqrt[3]{2+\sqrt5} + \sqrt[3]{2-\sqrt5}$ là một số nguyên.`,
    hint: R`Đặt $a = \sqrt[3]{2+\sqrt5}$, $b=\sqrt[3]{2-\sqrt5}$, tính $a^3+b^3$ và $ab$.`,
    solution: R`Ta có $a^3 + b^3 = 4$, $ab = \sqrt[3]{(2+\sqrt5)(2-\sqrt5)} = \sqrt[3]{-1} = -1$. Do đó
$$x^3 = a^3 + b^3 + 3ab(a+b) = 4 - 3x \iff x^3 + 3x - 4 = 0 \iff (x-1)(x^2+x+4) = 0.$$
Vì $x^2+x+4 = \left(x+\tfrac12\right)^2 + \tfrac{15}{4} > 0$ nên <b>$x = 1$</b>.`
  },
  {
    id: "pt-vo-ti", date: "2026-12-04", cat: "toan-chuyen", topic: "dai-so", level: "Lớp 9",
    title: "Phương trình vô tỉ: bình phương có kiểm soát",
    excerpt: "Hai căn có tổng các biểu thức dưới căn là hằng số — dấu hiệu nên bình phương trực tiếp.",
    problem: R`Giải phương trình $\sqrt{x+3} + \sqrt{6-x} = 3$.`,
    hint: R`Để ý $(x+3) + (6-x) = 9$.`,
    solution: R`Điều kiện $-3 \le x \le 6$. Bình phương hai vế (hai vế không âm):
$$9 + 2\sqrt{(x+3)(6-x)} = 9 \iff (x+3)(6-x) = 0 \iff x = -3 \text{ hoặc } x = 6.$$
Cả hai đều thỏa mãn. Vậy <b>$S = \{-3;\ 6\}$</b>.`
  },
  {
    id: "he-doi-xung", date: "2026-12-01", cat: "toan-chuyen", topic: "dai-so", level: "Chuyên",
    title: R`Hệ đối xứng loại I: đặt $S = x+y,\ P = xy$`,
    excerpt: R`Đưa hệ hai ẩn về hệ theo $S, P$ rồi nhớ điều kiện $S^2 \ge 4P$.`,
    problem: R`Giải hệ phương trình $\begin{cases} x + y + xy = 5 \\ x^2 + y^2 + xy = 7 \end{cases}$`,
    hint: R`$x^2+y^2+xy = S^2 - P$.`,
    solution: R`Đặt $S=x+y$, $P=xy$: $S + P = 5$, $S^2 - P = 7$. Cộng lại: $S^2 + S - 12 = 0 \Rightarrow S = 3$ hoặc $S = -4$.<br>
• $S=3, P=2$: $x, y$ là nghiệm của $t^2 - 3t + 2 = 0$ nên $(x;y) \in \{(1;2),(2;1)\}$.<br>
• $S=-4, P=9$: $S^2 - 4P = -20 < 0$, loại.<br>
Vậy hệ có nghiệm <b>$(1;2), (2;1)$</b>.`
  },
  {
    id: "chinh-phuong", date: "2026-11-29", cat: "toan-chuyen", topic: "so-hoc", level: "Chuyên",
    title: "Kẹp giữa hai số chính phương và phân tích nhân tử",
    excerpt: "Khi biểu thức bậc hai bằng $k^2$, hãy đưa về hiệu hai bình phương.",
    problem: R`Tìm tất cả số nguyên dương $n$ sao cho $n^2 + 2n + 12$ là số chính phương.`,
    hint: R`$n^2+2n+12 = (n+1)^2 + 11$.`,
    solution: R`Đặt $n^2+2n+12 = k^2$ ($k \in \mathbb{N}$). Khi đó $k^2 - (n+1)^2 = 11$, tức
$$(k - n - 1)(k + n + 1) = 11.$$
Vì $k+n+1 > 0$ và $11$ nguyên tố nên $k+n+1 = 11$, $k-n-1 = 1$, suy ra $k = 6$, <b>$n = 4$</b>. Thử lại: $16+8+12 = 36 = 6^2$.`
  },
  {
    id: "n5-n", date: "2026-11-26", cat: "toan-chuyen", topic: "so-hoc", level: "Lớp 9",
    title: "Chứng minh $n^5 - n$ chia hết cho $30$",
    excerpt: R`Tách $30 = 2\cdot 3\cdot 5$ và xử lý từng thừa số nguyên tố cùng nhau.`,
    problem: R`Chứng minh rằng với mọi số nguyên $n$, $n^5 - n$ chia hết cho $30$.`,
    hint: R`$n^5 - n = (n-1)n(n+1)(n^2+1)$ và $n^2 + 1 = (n^2 - 4) + 5$.`,
    solution: R`$n^5 - n = (n-1)n(n+1)(n^2+1)$ chứa tích ba số nguyên liên tiếp nên chia hết cho $6$.<br>
Mặt khác $n^5 - n = (n-1)n(n+1)(n^2-4) + 5(n-1)n(n+1) = (n-2)(n-1)n(n+1)(n+2) + 5(n-1)n(n+1)$.
Số hạng đầu là tích 5 số nguyên liên tiếp nên chia hết cho $5$, số hạng sau chia hết cho $5$.<br>
Vì $(5, 6) = 1$ nên $n^5 - n \ \vdots\ 30$. $\blacksquare$`
  },
  {
    id: "nghiem-nguyen", date: "2026-11-22", cat: "toan-chuyen", topic: "so-hoc", level: "Lớp 9",
    title: "Phương trình nghiệm nguyên: thêm bớt để phân tích",
    excerpt: "Dạng $axy + bx + cy = d$ luôn đưa được về tích hai thừa số.",
    problem: R`Tìm các cặp số nguyên dương $(x; y)$ thỏa mãn $xy - 2x - 3y = 1$.`,
    hint: R`Cộng $6$ vào hai vế.`,
    solution: R`$xy - 2x - 3y + 6 = 7 \iff (x-3)(y-2) = 7$. Vì $x \ge 1, y \ge 1$ nên $x - 3 \ge -2$, $y - 2 \ge -1$, các trường hợp âm $(-1;-7), (-7;-1)$ đều loại.<br>
• $x-3 = 1, y-2 = 7 \Rightarrow (4; 9)$ &nbsp; • $x-3=7, y-2=1 \Rightarrow (10; 3)$.<br>
Đáp số: <b>$(4;9), (10;3)$</b>.`
  },
  {
    id: "tiep-tuyen-cat-tuyen", date: "2026-11-20", cat: "toan-chuyen", topic: "hinh-hoc", level: "Lớp 9",
    title: R`Hệ thức tiếp tuyến – cát tuyến $MA^2 = MC\cdot MD$`,
    excerpt: "Bổ đề nền tảng xuất hiện ở câu b) của gần như mọi đề hình vào 10.",
    problem: R`Từ điểm $M$ nằm ngoài đường tròn $(O)$ kẻ tiếp tuyến $MA$ ($A$ là tiếp điểm) và cát tuyến $MCD$ ($C$ nằm giữa $M$ và $D$). Chứng minh $MA^2 = MC \cdot MD$.`,
    hint: R`Góc tạo bởi tiếp tuyến và dây cung: $\widehat{MAC} = \widehat{ADC}$.`,
    solution: R`Xét $\triangle MAC$ và $\triangle MDA$: chung $\widehat{M}$; $\widehat{MAC} = \widehat{MDA}$ (góc tạo bởi tiếp tuyến và dây cung bằng góc nội tiếp cùng chắn cung $AC$).<br>
Suy ra $\triangle MAC \sim \triangle MDA$ (g.g) $\Rightarrow \dfrac{MA}{MD} = \dfrac{MC}{MA} \Rightarrow MA^2 = MC\cdot MD$. $\blacksquare$`
  },
  {
    id: "oa-vuong-ef", date: "2026-11-17", cat: "toan-chuyen", topic: "hinh-hoc", level: "Chuyên",
    title: R`Vì sao $OA \perp EF$?`,
    excerpt: "Tiếp tuyến tại $A$ song song với $EF$ — một ý cực kỳ hay dùng trong hình chuyên.",
    problem: R`Tam giác nhọn $ABC$ nội tiếp $(O)$, các đường cao $BE, CF$. Chứng minh $OA \perp EF$.`,
    hint: R`Kẻ tiếp tuyến $Ax$ của $(O)$ tại $A$. So sánh $\widehat{xAB}$ với $\widehat{AFE}$.`,
    solution: R`Tứ giác $BCEF$ nội tiếp (vì $\widehat{BEC} = \widehat{BFC} = 90^\circ$) nên $\widehat{AFE} = \widehat{ACB}$.<br>
Gọi $Ax$ là tiếp tuyến tại $A$ (lấy $x$ khác phía $C$ đối với $AB$), có $\widehat{xAB} = \widehat{ACB}$ (cùng chắn cung $AB$).<br>
Do đó $\widehat{xAB} = \widehat{AFE}$, hai góc ở vị trí so le trong nên $Ax \parallel EF$. Mà $OA \perp Ax$ nên $OA \perp EF$. $\blacksquare$`
  },
  {
    id: "ah-2om", date: "2026-11-13", cat: "vmo", topic: "hinh-hoc", level: "VMO",
    alsoIn: ["toan-chuyen"],   // bài hiện ở cả mục Toán Chuyên
    title: R`Bổ đề $AH = 2\,OM$ và đường thẳng Euler`,
    excerpt: "Điểm đối xứng $A'$ của $A$ qua $O$ giúp tạo hình bình hành $BHCA'$.",
    problem: R`Tam giác $ABC$ có trực tâm $H$, tâm ngoại tiếp $O$, $M$ là trung điểm $BC$. Chứng minh $\vec{AH} = 2\,\vec{OM}$, từ đó suy ra $O, G, H$ thẳng hàng ($G$ là trọng tâm).`,
    hint: R`Gọi $A'$ là điểm đối xứng của $A$ qua $O$. Chứng minh $BHCA'$ là hình bình hành.`,
    solution: R`$AA'$ là đường kính nên $A'B \perp AB$, mà $CH \perp AB$ nên $A'B \parallel CH$. Tương tự $A'C \parallel BH$. Vậy $BHCA'$ là hình bình hành, do đó $M$ là trung điểm $HA'$.<br>
Trong $\triangle AHA'$, $OM$ là đường trung bình nên $\vec{AH} = 2\vec{OM}$.<br>
Gọi $G = AM \cap OH$. Do $AH \parallel OM$ và $AH = 2OM$ nên $\dfrac{GA}{GM} = \dfrac{AH}{OM} = 2$, tức $G$ là trọng tâm. Vậy $O, G, H$ thẳng hàng và $GH = 2GO$. $\blacksquare$`
  },
  {
    id: "bdt-cosi-nguoc", date: "2026-11-10", cat: "toan-chuyen", topic: "bdt", level: "Chuyên",
    title: "Kỹ thuật Cô-si ngược dấu",
    excerpt: "Không thể Cô-si trực tiếp ở mẫu? Hãy tách phân thức rồi đánh giá phần bị trừ.",
    problem: R`Cho $a, b, c > 0$ và $a + b + c = 3$. Chứng minh $$\frac{a}{1+b^2} + \frac{b}{1+c^2} + \frac{c}{1+a^2} \ge \frac32.$$`,
    hint: R`$\dfrac{a}{1+b^2} = a - \dfrac{ab^2}{1+b^2}$ và $1 + b^2 \ge 2b$.`,
    solution: R`$\dfrac{a}{1+b^2} = a - \dfrac{ab^2}{1+b^2} \ge a - \dfrac{ab^2}{2b} = a - \dfrac{ab}{2}$. Cộng ba bất đẳng thức tương tự:
$$VT \ge (a+b+c) - \frac{ab+bc+ca}{2} \ge 3 - \frac{(a+b+c)^2}{6} = 3 - \frac32 = \frac32.$$
Dấu bằng khi $a = b = c = 1$. $\blacksquare$`
  },
  {
    id: "min-tich", date: "2026-11-07", cat: "toan-chuyen", topic: "bdt", level: "Lớp 9",
    title: R`Tìm GTNN của $(1+\tfrac1a)(1+\tfrac1b)$`,
    excerpt: R`Bài nhập môn: khai triển, dùng $a + b = 1$ và $ab \le \frac14$.`,
    problem: R`Cho $a, b > 0$, $a + b = 1$. Tìm giá trị nhỏ nhất của $P = \left(1+\dfrac1a\right)\left(1+\dfrac1b\right)$.`,
    hint: R`$P = 1 + \dfrac{a+b}{ab} + \dfrac{1}{ab}$.`,
    solution: R`$P = 1 + \dfrac{a+b+1}{ab} = 1 + \dfrac{2}{ab}$. Vì $ab \le \dfrac{(a+b)^2}{4} = \dfrac14$ nên $P \ge 1 + 8 = 9$.<br>
Dấu bằng khi $a = b = \tfrac12$. Vậy <b>$\min P = 9$</b>.`
  },
  {
    id: "dirichlet-51", date: "2026-11-03", cat: "toan-chuyen", topic: "to-hop", level: "Chuyên",
    title: "Nguyên lý Dirichlet: 51 số trong 100 số đầu tiên",
    excerpt: "Phân loại theo phần lẻ của mỗi số — một ý tưởng ngắn gọn mà đẹp.",
    problem: R`Chọn ra $51$ số bất kỳ từ tập $\{1, 2, \dots, 100\}$. Chứng minh trong các số được chọn có hai số mà số này chia hết cho số kia.`,
    hint: R`Mỗi số viết được duy nhất dưới dạng $2^k \cdot m$ với $m$ lẻ.`,
    solution: R`Viết mỗi số đã chọn thành $2^k m$ với $m$ lẻ, $m \in \{1, 3, \dots, 99\}$ — chỉ có $50$ giá trị.<br>
Theo Dirichlet, có hai số $2^{k_1} m$ và $2^{k_2} m$ cùng phần lẻ $m$. Giả sử $k_1 < k_2$ thì số thứ hai chia hết cho số thứ nhất. $\blacksquare$`
  },
  {
    id: "ban-co-domino", date: "2026-10-30", cat: "vmo", topic: "to-hop", level: "VMO",
    title: "Tô màu bàn cờ và quân domino",
    excerpt: "Bất biến tô màu — công cụ số 1 cho các bài phủ hình.",
    problem: R`Bỏ đi hai ô ở hai góc đối diện của bàn cờ $8 \times 8$. Có thể phủ kín $62$ ô còn lại bằng $31$ quân domino $1 \times 2$ được không?`,
    hint: R`Hai ô góc đối diện có cùng màu.`,
    solution: R`Tô bàn cờ đen trắng xen kẽ. Hai ô góc đối diện cùng màu (giả sử trắng), nên còn lại $32$ ô đen và $30$ ô trắng.<br>
Mỗi domino luôn phủ đúng một ô đen và một ô trắng, nên $31$ domino phủ $31$ đen, $31$ trắng — mâu thuẫn. <b>Không thể</b>.`
  },
  {
    id: "nguyen-to-2p", date: "2026-10-26", cat: "vmo", topic: "so-hoc", level: "VMO",
    title: "Số nguyên tố $p$ để $2^p + p^2$ nguyên tố",
    excerpt: "Xét số dư theo modulo 3 — mẹo kinh điển của số học olympic.",
    problem: R`Tìm tất cả số nguyên tố $p$ sao cho $2^p + p^2$ cũng là số nguyên tố.`,
    hint: R`Với $p > 3$ thì $p^2 \equiv 1 \pmod 3$ và $2^p \equiv 2 \pmod 3$.`,
    solution: R`• $p = 2$: $4 + 4 = 8$, loại. • $p = 3$: $8 + 9 = 17$ nguyên tố, thỏa mãn.<br>
• $p > 3$: $p$ lẻ nên $2^p \equiv (-1)^p \equiv 2 \pmod 3$; $p \not\equiv 0$ nên $p^2 \equiv 1 \pmod 3$. Do đó $3 \mid 2^p + p^2 > 3$, loại.<br>
Đáp số <b>$p = 3$</b>.`
  },
  {
    id: "pth-co-ban", date: "2026-10-22", cat: "vmo", topic: "pth", level: "VMO",
    title: "Phương trình hàm: thế $x = 0$, $y = 0$",
    excerpt: "Bước đầu tiên của mọi bài phương trình hàm — thế các giá trị đặc biệt.",
    problem: R`Tìm tất cả hàm $f:\mathbb{R}\to\mathbb{R}$ thỏa mãn $f(x)f(y) - f(xy) = x + y$ với mọi $x, y \in \mathbb{R}$.`,
    hint: R`Thế $x = y = 0$ để tìm $f(0)$.`,
    solution: R`$x=y=0$: $f(0)^2 - f(0) = 0 \Rightarrow f(0) \in \{0; 1\}$.<br>
$y = 0$: $f(x)f(0) - f(0) = x$. Nếu $f(0) = 0$ thì $0 = x$ với mọi $x$, vô lí. Vậy $f(0) = 1$ và $f(x) = x + 1$.<br>
Thử lại: $(x+1)(y+1) - (xy+1) = x + y$ ✓. Đáp số <b>$f(x) = x + 1$</b>.`
  },
  {
    id: "de-luyen-1", date: "2026-10-18", cat: "toan-chuyen", topic: "de-thi", level: "Chuyên",
    title: "Đề luyện thi vào 10 Chuyên Toán — Số 01",
    excerpt: "Đề 150 phút, 5 câu, bám sát cấu trúc đề chuyên các tỉnh. Có thể làm trực tiếp trong Phòng thi thử.",
    problem: R`Đề gồm 5 câu: Đại số (căn thức, Vi-ét) · Phương trình & hệ · Số học · Hình học phẳng · Bất đẳng thức. Bấm nút bên dưới để vào phòng thi có đồng hồ đếm ngược.`,
    hint: R`Phân bổ thời gian gợi ý: Câu 1–2: 45 phút, Câu 3: 25 phút, Câu 4: 50 phút, Câu 5: 20 phút, dò lại: 10 phút.`,
    solution: R`Hướng dẫn chấm hiển thị sau khi nộp bài trong phòng thi.`,
    exam: "chuyen"
  },
  {
    id: "lo-trinh-6-thang", date: "2026-10-12", cat: "kinh-nghiem", topic: "lo-trinh", level: "Lớp 9",
    title: "Lộ trình 6 tháng nước rút thi chuyên Toán",
    excerpt: "Học gì, làm bao nhiêu đề, khi nào bắt đầu luyện hình — kinh nghiệm từ các anh chị khóa trước.",
    problem: R`<b>Tháng 12–1:</b> Chắc chắn toàn bộ chương trình lớp 9 (căn thức, hàm số, Vi-ét, hệ phương trình, đường tròn).<br>
<b>Tháng 2–3:</b> Chuyên đề nâng cao: phương trình vô tỉ, nghiệm nguyên, chia hết, Cô-si & Bunhiacopxki, các mô hình hình học (tứ giác nội tiếp, hệ thức lượng).<br>
<b>Tháng 4:</b> Tổ hợp – Dirichlet, cực hạn, bất biến; mỗi tuần 2 đề chuyên các tỉnh.<br>
<b>Tháng 5:</b> Mỗi tuần 3 đề bấm giờ 150 phút, ghi sổ lỗi sai, ôn lại bổ đề hình.<br>
<b>Tuần cuối:</b> Không học mới — làm lại các bài từng sai, giữ sức khỏe.`,
    hint: R`Mẹo: luôn viết lời giải đầy đủ như khi thi, đừng chỉ "nghĩ ra" là bỏ qua.`,
    solution: R`Sau khi đỗ chuyên, hãy bắt đầu sớm với hình học olympic, số học (đồng dư, Fermat nhỏ) và phương trình hàm để chuẩn bị cho đội tuyển HSG tỉnh và VMO.`
  }
];

/* ---------- CÂU ĐỐ TRONG TUẦN ----------
   Hai mục: PUZZLES (THCS) và PUZZLES_OLYMPIC. Mỗi tuần lấy lần lượt một câu của mỗi mục.
   Mỗi câu: q (đề), a (đáp số dạng số — có thì hiện ô kiểm tra đáp số), why (giải thích khi đúng),
   hint (gợi ý, cho bài chứng minh không có đáp số). Bài nào cũng có nút "Gửi lời giải". */
const PUZZLES = [
  { q: R`Tìm số dư khi chia $2^{2026}$ cho $7$.`, a: "2", why: R`$2^3 \equiv 1 \pmod 7$, $2026 = 3\cdot 675 + 1$ nên $2^{2026} \equiv 2$.` },
  { q: R`Tổng các chữ số của $10^{2026} - 2026$ bằng bao nhiêu?`, a: "18225", why: R`Số đó gồm $2022$ chữ số $9$ rồi đến $7974$: $9\cdot 2022 + 27 = 18225$.` },
  { q: R`Giá trị nhỏ nhất của $x^2 - 6x + 2026$ là?`, a: "2017", why: R`$(x-3)^2 + 2017 \ge 2017$.` },
  { q: R`Đa giác lồi $12$ cạnh có bao nhiêu đường chéo?`, a: "54", why: R`$\frac{12\cdot 9}{2} = 54$.` },
  { q: R`Cho $a + b = 5$, $ab = 3$. Tính $a^3 + b^3$.`, a: "80", why: R`$(a+b)^3 - 3ab(a+b) = 125 - 45 = 80$.` },
  { q: R`Số $2026$ có bao nhiêu ước nguyên dương?`, a: "4", why: R`$2026 = 2 \cdot 1013$ với $1013$ nguyên tố, nên có $2\cdot2 = 4$ ước.` },
  { q: R`Có bao nhiêu số nguyên dương $n \le 100$ để $n^2 + n$ chia hết cho $6$?`, a: "66", why: R`$n(n+1)$ luôn chẵn; cần $n \equiv 0$ hoặc $2 \pmod 3$: $33 + 33 = 66$ số.` }
];

/* ---------- PHÒNG THI THỬ ---------- */
const PUZZLES_OLYMPIC = [
  { q: R`Tìm tất cả số nguyên dương $n$ sao cho $n^4 + 4$ là số nguyên tố.`, a: "1",
    why: R`Hằng đẳng thức Sophie Germain: $n^4 + 4 = (n^2 - 2n + 2)(n^2 + 2n + 2)$. Thừa số nhỏ bằng $1$ khi và chỉ khi $n = 1$, khi đó $n^4+4 = 5$.` },
  { q: R`Chứng minh rằng với mọi số thực dương $a, b, c$: $$\frac{a}{b+c} + \frac{b}{c+a} + \frac{c}{a+b} \ge \frac32.$$`,
    hint: R`Viết $\frac{a}{b+c} = \frac{a^2}{ab+ac}$ rồi dùng bất đẳng thức Cauchy – Schwarz dạng Engel, sau đó $(a+b+c)^2 \ge 3(ab+bc+ca)$.` },
  { q: R`Tìm số dư khi chia $3^{2026}$ cho $100$.`, a: "29",
    why: R`$3^{20} \equiv 1 \pmod{100}$ và $2026 = 20\cdot 101 + 6$ nên $3^{2026} \equiv 3^6 = 729 \equiv 29$.` },
  { q: R`Tìm tất cả hàm liên tục $f:\mathbb{R}\to\mathbb{R}$ thỏa mãn $f(x+y) = f(x) + f(y) + 2xy$ với mọi $x, y$.`,
    hint: R`Đặt $g(x) = f(x) - x^2$, chứng minh $g$ cộng tính và liên tục, từ đó $g(x) = cx$. Đáp số $f(x) = x^2 + cx$.` },
  { q: R`Có bao nhiêu cách lát kín bảng $2 \times 10$ bằng các quân domino $1\times 2$?`, a: "89",
    why: R`Gọi $T_n$ là số cách lát bảng $2\times n$: $T_n = T_{n-1} + T_{n-2}$, $T_1 = 1$, $T_2 = 2$, suy ra $T_{10} = 89$.` },
  { q: R`Cho dãy $u_1 = 1$, $u_{n+1} = u_n + \dfrac{1}{u_n}$. Chứng minh $u_{2026} > 63$.`,
    hint: R`Bình phương: $u_{n+1}^2 = u_n^2 + 2 + \frac{1}{u_n^2} > u_n^2 + 2$, suy ra $u_n^2 > 2n - 1$ với $n \ge 2$, và $63^2 = 3969 < 4051$.` },
  { q: R`Có bao nhiêu số nguyên dương $n \le 1000$ sao cho $n^2 + 1$ chia hết cho $5$?`, a: "400",
    why: R`$n^2 \equiv -1 \equiv 4 \pmod 5 \iff n \equiv 2$ hoặc $3 \pmod 5$: mỗi $5$ số liên tiếp có $2$ số, nên có $400$ số.` }
];

const EXAMS = {
  chuyen: {
    title: "Đề thi thử vào 10 Chuyên Toán — Số 01", minutes: 150,
    questions: [
      { pts: 2, q: R`a) Chứng minh $x = \sqrt[3]{2+\sqrt5} + \sqrt[3]{2-\sqrt5}$ là số nguyên.<br>b) Tìm $m$ để $x^2 - 2(m+1)x + m^2 + 2 = 0$ có hai nghiệm thỏa $x_1^2 + x_2^2 = 10$.`,
        key: R`a) $x^3 = 4 - 3x \Rightarrow x = 1$. b) $m \ge \tfrac12$, $2m^2 + 8m = 10 \Rightarrow m = 1$.` },
      { pts: 2, q: R`a) Giải phương trình $\sqrt{x+3} + \sqrt{6-x} = 3$.<br>b) Giải hệ $\begin{cases} x+y+xy = 5\\ x^2+y^2+xy = 7\end{cases}$`,
        key: R`a) $x \in \{-3; 6\}$. b) $(1;2), (2;1)$.` },
      { pts: 2, q: R`a) Chứng minh $n^5 - n$ chia hết cho $30$ với mọi số nguyên $n$.<br>b) Tìm các số nguyên dương $x, y$ thỏa $xy - 2x - 3y = 1$.`,
        key: R`a) Tích 5 số liên tiếp + $5(n-1)n(n+1)$. b) $(x-3)(y-2) = 7$: $(4;9), (10;3)$.` },
      { pts: 3, q: R`Tam giác nhọn $ABC$ ($AB < AC$) nội tiếp $(O)$, các đường cao $BE, CF$ cắt nhau tại $H$; $M$ là trung điểm $BC$.<br>a) Chứng minh tứ giác $BCEF$ nội tiếp.<br>b) Chứng minh $OA \perp EF$.<br>c) Chứng minh $AH = 2\,OM$.`,
        key: R`a) $\widehat{BEC} = \widehat{BFC} = 90^\circ$. b) Tiếp tuyến tại $A$ song song $EF$. c) Lấy $A'$ đối xứng $A$ qua $O$, $BHCA'$ là hình bình hành, $OM$ là đường trung bình của $\triangle AHA'$.` },
      { pts: 1, q: R`Cho $a, b, c > 0$, $a+b+c = 3$. Chứng minh $\dfrac{a}{1+b^2} + \dfrac{b}{1+c^2} + \dfrac{c}{1+a^2} \ge \dfrac32$.`,
        key: R`Cô-si ngược dấu: $\dfrac{a}{1+b^2} \ge a - \dfrac{ab}{2}$, rồi $ab+bc+ca \le 3$.` }
    ]
  },
  vmo: {
    title: "Đề luyện phong cách VMO — Mức khởi động", minutes: 180,
    questions: [
      { pts: 5, q: R`Tìm tất cả số nguyên tố $p$ sao cho $2^p + p^2$ là số nguyên tố.`, key: R`Xét mod 3: $p = 3$.` },
      { pts: 5, q: R`Tìm tất cả hàm $f:\mathbb{R}\to\mathbb{R}$ thỏa $f(x)f(y) - f(xy) = x + y$ với mọi $x, y$.`, key: R`$f(0) = 1$, $f(x) = x + 1$.` },
      { pts: 5, q: R`Tam giác $ABC$ có trực tâm $H$, tâm ngoại tiếp $O$, trọng tâm $G$. Chứng minh $O, G, H$ thẳng hàng và $GH = 2GO$.`, key: R`$\vec{AH} = 2\vec{OM}$ qua hình bình hành $BHCA'$.` },
      { pts: 5, q: R`Chọn $51$ số từ $\{1, 2, \dots, 100\}$. Chứng minh có hai số mà số này chia hết cho số kia. Kết luận còn đúng không nếu chỉ chọn $50$ số?`,
        key: R`Dirichlet theo phần lẻ. Với 50 số: chọn $\{51, 52, \dots, 100\}$ thì không có cặp nào — kết luận sai.` }
    ]
  }
};

const ROADMAP = [
  { when: "Hè lớp 8 → 9", title: "Nền tảng", text: "Hằng đẳng thức, phân tích nhân tử, chia hết cơ bản, tam giác đồng dạng." },
  { when: "Lớp 9 · HK1", title: "Chương trình chính khóa vững", text: "Căn thức, hàm số bậc nhất, hệ thức lượng, đường tròn." },
  { when: "Lớp 9 · HK2", title: "Chuyên đề nâng cao", text: "Vi-ét, phương trình vô tỉ, nghiệm nguyên, BĐT Cô-si – Bunhiacopxki, tứ giác nội tiếp." },
  { when: "Tháng 5 – 6", title: "Luyện đề vào 10 Chuyên", text: "Đề bấm giờ 150 phút, sổ lỗi sai, bổ đề hình học." },
  { when: "Lớp 10", title: "Đội tuyển HSG tỉnh", text: "Đồng dư, Fermat nhỏ, phương trình hàm, hình học olympic, tổ hợp đếm." },
  { when: "Lớp 11 – 12", title: "VMO & TST", text: "Luyện đề VMO, APMO, ISL; tham gia các kỳ thi thử Ngày 1 – Ngày 2." }
];

/* =========================================================
   LỘ TRÌNH HỌC TẬP THEO CHUYÊN MỤC  (trang #lo-trinh-<id chuyên mục>)
   chapters → modules (đánh số 01, 02…) → lessons (1.1, 1.2…)
   Mỗi bài học: title, desc, post (id bài viết trên trang).
   Bài chưa có `post` sẽ hiện "Sắp cập nhật". Khi đăng bài mới,
   chỉ cần điền post: "id-bai" vào đúng bài học tương ứng.
   ========================================================= */
const ROADMAPS = {
  "toan-chuyen": {
    kicker: "THCS · Chuyên Toán",
    title: "Lộ Trình Chuyên Toán THCS",
    desc: "Hệ thống chuyên đề và bài tập chọn lọc ôn thi vào lớp 10 Chuyên Toán và HSG lớp 9, đi qua Đại số, Số học, Hình học, Tổ hợp và kết thúc bằng luyện đề.",
    chapters: [
      { name: "Đại số", modules: [
        { title: "Hằng đẳng thức & Biến đổi đại số", lessons: [
          { title: "Hằng đẳng thức & Phân tích nhân tử", desc: R`Bảy hằng đẳng thức đáng nhớ, hằng đẳng thức $a^3+b^3+c^3-3abc$ và các kỹ thuật thêm bớt, đặt nhân tử chung.` },
          { title: "Tỉ lệ thức & Dãy tỉ số bằng nhau", desc: "Đặt tỉ số chung bằng k, tính chất dãy tỉ số và ứng dụng chứng minh đẳng thức." },
          { title: "Đẳng thức có điều kiện", desc: R`Khai thác giả thiết $a+b+c=0$, $abc=1$, biến đổi phân thức đối xứng.` }
        ]},
        { title: "Căn thức", lessons: [
          { title: "Rút gọn biểu thức chứa căn", desc: "Căn lồng nhau, trục căn thức, tìm giá trị nguyên và cực trị của biểu thức rút gọn." },
          { title: "Căn bậc ba & Số nguyên ẩn sau căn", desc: R`Lập phương hai vế với $(a+b)^3 = a^3+b^3+3ab(a+b)$.`, post: "can-bac-ba" }
        ]},
        { title: "Phương trình & Hệ phương trình", lessons: [
          { title: "Phương trình vô tỉ", desc: "Bình phương có kiểm soát, đặt ẩn phụ, nhân liên hợp và đánh giá.", post: "pt-vo-ti" },
          { title: "Hệ phương trình đối xứng", desc: R`Đặt $S = x+y$, $P = xy$ và điều kiện $S^2 \ge 4P$.`, post: "he-doi-xung" },
          { title: "Phương trình bậc cao", desc: "Phương trình trùng phương, đối xứng, đặt ẩn phụ đưa về bậc hai." }
        ]},
        { title: "Phương trình bậc hai & Vi-ét", lessons: [
          { title: "Vi-ét & Bài toán tham số", desc: "Điều kiện có nghiệm, hệ thức đối xứng giữa hai nghiệm, đối chiếu điều kiện.", post: "vi-et-tham-so" },
          { title: "Dấu và so sánh nghiệm", desc: "Hai nghiệm cùng dấu, trái dấu, so sánh nghiệm với một số cho trước." },
          { title: "Parabol & Đường thẳng", desc: R`Tương giao giữa $(P): y = ax^2$ và $(d)$, bài toán tọa độ giao điểm.` }
        ]},
        { title: "Bất đẳng thức & Cực trị", lessons: [
          { title: "AM – GM cơ bản & Tìm GTNN", desc: "Chọn điểm rơi, áp dụng cho tổng và tích.", post: "min-tich" },
          { title: "Kỹ thuật Cô-si ngược dấu", desc: "Tách phân thức rồi đánh giá phần bị trừ.", post: "bdt-cosi-nguoc" },
          { title: "Bunhiacopxki & Dạng cộng mẫu", desc: R`Bất đẳng thức Cauchy – Schwarz dạng $\sum \frac{a^2}{x} \ge \frac{(\sum a)^2}{\sum x}$.` }
        ]}
      ]},
      { name: "Số học", modules: [
        { title: "Chia hết & Đồng dư", lessons: [
          { title: "Chia hết & Tích số nguyên liên tiếp", desc: R`Tách số chia thành thừa số nguyên tố cùng nhau, ví dụ $n^5 - n \ \vdots\ 30$.`, post: "n5-n" },
          { title: "ƯCLN, BCNN & Thuật toán Euclid", desc: "Tính chất ước chung, phân số tối giản, bài toán tìm n." },
          { title: "Đồng dư thức", desc: "Xét số dư theo modulo, chữ số tận cùng, lũy thừa bậc cao." }
        ]},
        { title: "Số nguyên tố & Số chính phương", lessons: [
          { title: "Số nguyên tố", desc: "Xét modulo 3, 6 để loại trừ, bài toán tìm số nguyên tố p." },
          { title: "Số chính phương", desc: "Kẹp giữa hai số chính phương liên tiếp, số dư khi chia 3, 4, 8.", post: "chinh-phuong" },
          { title: "Số vô tỉ", desc: R`Chứng minh phản chứng: $\sqrt2$, $\sqrt[3]{2}$ là số vô tỉ.` }
        ]},
        { title: "Phương trình nghiệm nguyên", lessons: [
          { title: "Đưa về phương trình tích", desc: "Thêm bớt hằng số để phân tích thành tích, xét ước.", post: "nghiem-nguyen" },
          { title: "Phương pháp kẹp & Đánh giá", desc: "Chặn miền giá trị của ẩn bằng bất đẳng thức." },
          { title: "Dùng biệt thức Δ", desc: "Coi là phương trình bậc hai theo một ẩn, Δ là số chính phương." },
          { title: "Ẩn ở số mũ", desc: "Xét tính chẵn lẻ của số mũ, đồng dư khống chế." }
        ]}
      ]},
      { name: "Hình học", modules: [
        { title: "Thales & Tam giác đồng dạng", lessons: [
          { title: "Định lý Thales & Tỉ số", desc: "Tỉ số đoạn thẳng, đường song song, tính chất đường phân giác." },
          { title: "Tam giác đồng dạng", desc: "Các trường hợp đồng dạng và hệ thức tích đoạn thẳng." }
        ]},
        { title: "Đường tròn & Tiếp tuyến", lessons: [
          { title: "Hệ thức tiếp tuyến – cát tuyến", desc: R`Chứng minh $MA^2 = MC\cdot MD$ bằng tam giác đồng dạng.`, post: "tiep-tuyen-cat-tuyen" },
          { title: "Hai tiếp tuyến cắt nhau", desc: "Tính chất hai tiếp tuyến, đường tròn nội tiếp, bàng tiếp." },
          { title: "Mô hình đường tròn nội tiếp (Phần 1)", desc: R`11 bài về tâm nội tiếp: $MI = MB = MC$, phân giác cắt đường nối tiếp điểm, góc $60^\circ$.`, post: "mo-hinh-duong-tron-noi-tiep-1" }
        ]},
        { title: "Tứ giác nội tiếp & Phương tích", lessons: [
          { title: "Chứng minh tứ giác nội tiếp", desc: "Các dấu hiệu nhận biết và cách chọn góc." },
          { title: "Tiếp tuyến song song EF", desc: R`Mô hình ba đường cao và kết quả $OA \perp EF$.`, post: "oa-vuong-ef" },
          { title: "Phương tích & Trục đẳng phương", desc: "Phương tích của một điểm, chứng minh thẳng hàng, đồng quy." }
        ]},
        { title: "Bổ đề hình học thường gặp", lessons: [
          { title: "Trực tâm & Tâm ngoại tiếp", desc: R`Bổ đề $AH = 2\,OM$ và đường thẳng Euler.`, post: "ah-2om" },
          { title: "Đường thẳng Simson", desc: "Chân ba đường vuông góc thẳng hàng và ứng dụng." },
          { title: "Cực trị hình học", desc: "Tìm vị trí điểm để độ dài, diện tích lớn nhất, nhỏ nhất." }
        ]}
      ]},
      { name: "Tổ hợp", modules: [
        { title: "Nguyên lý Dirichlet", lessons: [
          { title: "Dirichlet cơ bản", desc: "Chọn “lồng” và “thỏ” phù hợp.", post: "dirichlet-51" },
          { title: "Dirichlet trong hình học", desc: "Chia hình thành các phần để áp dụng nguyên lý." }
        ]},
        { title: "Bất biến & Tô màu", lessons: [
          { title: "Tô màu bàn cờ", desc: "Tô màu để chứng minh không thể phủ, không thể đạt trạng thái.", post: "ban-co-domino" },
          { title: "Bất biến & Đơn biến", desc: "Tìm đại lượng không đổi qua mỗi bước biến đổi." },
          { title: "Trò chơi", desc: "Chiến thuật thắng, đối xứng, vị trí thắng – thua." }
        ]},
        { title: "Đếm & Cực hạn", lessons: [
          { title: "Quy tắc đếm", desc: "Quy tắc cộng, nhân, đếm phần bù." },
          { title: "Nguyên lý cực hạn", desc: "Xét phần tử lớn nhất, nhỏ nhất để tạo mâu thuẫn." }
        ]}
      ]},
      { name: "Luyện đề", modules: [
        { title: "Đề thi vào 10 Chuyên", lessons: [
          { title: "Đề luyện số 01", desc: "Đề 150 phút, 5 câu, có phòng thi bấm giờ và hướng dẫn chấm.", post: "de-luyen-1" },
          { title: "Đề luyện số 02", desc: "Đề tổng hợp theo cấu trúc đề chuyên các tỉnh." }
        ]}
      ]}
    ]
  }
  ,
  "vmo": {
    kicker: "THPT · Olympic",
    title: "Lộ Trình Toán Olympic (VMO)",
    desc: "Hệ thống chuyên đề bồi dưỡng đội tuyển HSG tỉnh, VMO và TST, gồm Đại số, Giải tích, Số học, Hình học, Tổ hợp và luyện đề hai ngày thi.",
    chapters: [
      { name: "Đại số", modules: [
        { title: "Đa thức", lessons: [
          { title: "Nghiệm & Định lý Vi-ét tổng quát", desc: "Định lý Bézout, đa thức đối xứng, Vi-ét cho đa thức bậc n." },
          { title: "Đa thức hệ số nguyên", desc: R`Tính chất $a - b \mid P(a) - P(b)$, tiêu chuẩn Eisenstein, đa thức bất khả quy.` },
          { title: "Nội suy Lagrange", desc: "Xây dựng đa thức qua các điểm cho trước và ước lượng hệ số." }
        ]},
        { title: "Bất đẳng thức Olympic", lessons: [
          { title: "AM – GM & Cauchy – Schwarz nâng cao", desc: "Chọn điểm rơi, cân bằng hệ số, dạng Engel và Hölder." },
          { title: "Kỹ thuật SOS & Schur", desc: R`Phân tích tổng bình phương, bất đẳng thức Schur bậc $t$.` },
          { title: "Dồn biến & Phương pháp pqr", desc: "Đưa về trường hợp hai biến bằng nhau, đổi biến theo p, q, r." }
        ]},
        { title: "Phương trình hàm", lessons: [
          { title: "Thế biến & Giá trị đặc biệt", desc: "Thế x = 0, y = 0, x = y để thu thông tin ban đầu.", post: "pth-co-ban" },
          { title: "Hàm cộng tính Cauchy", desc: R`Phương trình $f(x+y) = f(x) + f(y)$ trên $\mathbb{Q}$, điều kiện đơn điệu, liên tục.` },
          { title: "Đơn ánh, toàn ánh & Điểm bất động", desc: "Khai thác tính chất ánh xạ để giải phương trình hàm." },
          { title: "Phương trình hàm trên tập số nguyên", desc: R`Hàm $f: \mathbb{N} \to \mathbb{N}$, quy nạp và kẹp giá trị.` }
        ]}
      ]},
      { name: "Giải tích", modules: [
        { title: "Dãy số & Giới hạn", lessons: [
          { title: "Dãy đơn điệu & bị chặn", desc: "Định lý Weierstrass, quy nạp chứng minh tính bị chặn.", post: "day-can-long" },
          { title: "Dãy truy hồi tuyến tính", desc: "Phương trình đặc trưng, công thức số hạng tổng quát." },
          { title: "Dãy sinh bởi hàm số", desc: R`Dãy $u_{n+1} = f(u_n)$, điểm bất động, ánh xạ co.` },
          { title: "Định lý Stolz & Trung bình Cesàro", desc: R`Tìm giới hạn dạng $\frac{a_n}{b_n}$ và tốc độ hội tụ.` }
        ]},
        { title: "Hàm số liên tục", lessons: [
          { title: "Giới hạn & Liên tục", desc: "Giới hạn hàm số, tính liên tục trên đoạn." },
          { title: "Định lý giá trị trung gian", desc: "Chứng minh phương trình có nghiệm, bài toán tồn tại." }
        ]},
        { title: "Đạo hàm & Ứng dụng", lessons: [
          { title: "Định lý Rolle & Lagrange", desc: "Số nghiệm của phương trình, đánh giá hiệu hai giá trị." },
          { title: "Hàm lồi & Bất đẳng thức Jensen", desc: "Tiếp tuyến, hàm lồi và bất đẳng thức tổng quát." },
          { title: "Khảo sát hàm số trong bất đẳng thức", desc: "Đạo hàm một biến sau khi dồn biến hoặc chuẩn hóa." }
        ]}
      ]},
      { name: "Số học", modules: [
        { title: "Đồng dư nâng cao", lessons: [
          { title: "Định lý Fermat nhỏ, Euler & Wilson", desc: R`Tính $a^{p-1} \equiv 1 \pmod p$ và ứng dụng.` },
          { title: "Cấp của phần tử & Căn nguyên thủy", desc: R`Cấp của $a$ modulo $n$, ước của $p-1$.` },
          { title: "Định lý thặng dư Trung Hoa", desc: "Giải hệ đồng dư và bài toán tồn tại." }
        ]},
        { title: "Số nguyên tố & Lũy thừa", lessons: [
          { title: "Số nguyên tố trong bài toán Olympic", desc: "Xét số dư để loại trừ, tìm số nguyên tố thỏa mãn.", post: "nguyen-to-2p" },
          { title: "Bổ đề nâng lũy thừa (LTE)", desc: R`Số mũ của $p$ trong $a^n - b^n$.` },
          { title: "Thặng dư bình phương", desc: "Ký hiệu Legendre, luật thuận nghịch bình phương." }
        ]},
        { title: "Phương trình Diophant", lessons: [
          { title: "Phương trình Pell", desc: R`Nghiệm của $x^2 - dy^2 = 1$ và dãy nghiệm.` },
          { title: "Phương pháp lùi vô hạn", desc: "Chứng minh vô nghiệm bằng nghiệm nhỏ nhất." },
          { title: "Bước nhảy Viète", desc: "Kỹ thuật sinh nghiệm mới từ nghiệm cũ." }
        ]}
      ]},
      { name: "Hình học", modules: [
        { title: "Điểm & Đường đặc biệt", lessons: [
          { title: "Trực tâm, tâm ngoại tiếp & Đường thẳng Euler", desc: R`Bổ đề $AH = 2\,OM$, đường tròn Euler.`, post: "ah-2om" },
          { title: "Tâm nội tiếp & Bàng tiếp", desc: "Bổ đề cái lá (trillium), điểm chính giữa cung." }
        ]},
        { title: "Phương tích & Đẳng phương", lessons: [
          { title: "Trục đẳng phương & Tâm đẳng phương", desc: "Chứng minh thẳng hàng, đồng quy qua phương tích." },
          { title: "Đường tròn tiếp xúc", desc: "Bổ đề Sawayama – Thébault và các mô hình tiếp xúc." }
        ]},
        { title: "Phép biến hình", lessons: [
          { title: "Vị tự & Vị tự quay", desc: "Tâm vị tự, điểm Miquel." },
          { title: "Phép nghịch đảo", desc: "Biến đường tròn thành đường thẳng, giữ góc." }
        ]},
        { title: "Hàng điểm điều hòa & Cực đối cực", lessons: [
          { title: "Tỉ số kép & Hàng điều hòa", desc: "Chùm điều hòa, tứ giác toàn phần." },
          { title: "Cực & Đối cực", desc: "Định lý Brocard, đường đối cực." }
        ]}
      ]},
      { name: "Tổ hợp", modules: [
        { title: "Phép đếm nâng cao", lessons: [
          { title: "Song ánh & Đếm hai cách", desc: "Thiết lập song ánh, đếm một đại lượng theo hai cách." },
          { title: "Công thức truy hồi", desc: "Đặt dãy đếm và tìm quan hệ truy hồi." },
          { title: "Hàm sinh", desc: "Biểu diễn dãy đếm bằng chuỗi lũy thừa." }
        ]},
        { title: "Bất biến, Tô màu & Trò chơi", lessons: [
          { title: "Tô màu & Phủ hình", desc: "Bất biến tô màu cho bài toán phủ bàn cờ.", post: "ban-co-domino" },
          { title: "Bất biến & Đơn biến", desc: "Đại lượng không đổi hoặc đơn điệu qua mỗi bước." },
          { title: "Trò chơi tổ hợp", desc: "Vị trí thắng – thua, chiến thuật đối xứng." }
        ]},
        { title: "Đồ thị & Cực hạn", lessons: [
          { title: "Lý thuyết đồ thị cơ bản", desc: "Bậc, đường đi, chu trình, cây, định lý Turán." },
          { title: "Nguyên lý cực hạn & Dirichlet nâng cao", desc: "Chọn phần tử cực biên để tạo mâu thuẫn." }
        ]}
      ]},
      { name: "Luyện đề", modules: [
        { title: "Đề thi VMO", lessons: [
          { title: "Đề luyện phong cách VMO — Mức khởi động", desc: "4 bài, 180 phút, có phòng thi bấm giờ và hướng dẫn chấm.", exam: "vmo" },
          { title: "Đề luyện VMO — Ngày 1 & Ngày 2", desc: "Đề hai ngày theo cấu trúc kỳ thi chọn HSG Quốc gia." }
        ]}
      ]}
    ]
  }
};
