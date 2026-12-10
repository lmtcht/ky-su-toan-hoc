/* =========================================================
   DỮ LIỆU TRANG — chỉnh sửa / thêm bài tại đây
   Công thức toán viết bằng LaTeX trong $...$ hoặc $$...$$
   (dùng R`...` để không phải gõ \\ hai lần)
   ========================================================= */
const R = String.raw;

const SITE = {
  // Đặt false khi đã thay toàn bộ bài mẫu bằng tài liệu của bạn
  sample: false,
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
      { id: "trac-nghiem", name: "Trắc Nghiệm" },
      { id: "dai-so",      name: "Đại Số" },
      { id: "so-hoc",      name: "Số Học" },
      { id: "hinh-hoc",    name: "Hình Học" },
      { id: "to-hop",      name: "Tổ Hợp" },
      { id: "de-thi",      name: "Luyện Đề" }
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
  { id: "tuyen-sinh-chuyen", name: "Tuyển sinh chuyên", items: [] },
  { id: "vmo", name: "VMO", items: [] }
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
  }
  ,
  {
    id: "bo-de-lte", date: "2026-12-09", cat: "vmo", topic: "so-hoc", level: "VMO",
    tex: "tai-lieu/bo-de-lte.tex",
    title: R`Bổ đề nâng lũy thừa (LTE)`,
    excerpt: R`19 bài tập dùng bổ đề LTE $v_p(a^n - b^n) = v_p(a - b) + v_p(n)$: ước lượng số mũ, giải phương trình nghiệm nguyên và gọi ước nguyên tố nhỏ nhất để đánh giá.`,
    problem: R`<p class="ws-sub">I. Sử dụng LTE để ước lượng</p>
<ol class="ws">
<li>Tìm số tự nhiên $n$ lớn nhất sao cho $5^n \mid 7^{1000} - 2^{1000}$.</li>
<li>Tìm tất cả số nguyên dương $n$ thỏa mãn $v_2(n^{n-1} - 1) = 2025$.</li>
<li>Cho $n$ là số nguyên dương. Chứng minh rằng tồn tại số nguyên dương $k$ sao cho $2^n \mid 51^k - 17$.</li>
</ol>
<p class="ws-sub">II. Giải phương trình nghiệm nguyên</p>
<ol class="ws" style="counter-reset:bai 3">
<li>Tìm tất cả các số nguyên dương $n$ sao cho $\dfrac{10^n}{n^3 + n^2 + n + 1}$ là số nguyên.</li>
<li>Tìm tất cả các số nguyên tố $p > 3$, số nguyên dương lẻ $k$ và số nguyên dương $a$ sao cho $(p - 1)! + a^{p-1} = p^k$.</li>
<li>Tìm tất cả các bộ ba số nguyên dương $(p, n, k)$, trong đó $p$ là số nguyên tố Fermat (tức $p = 2^{2^m} + 1$ với $m$ là số tự nhiên), thỏa mãn $$p^n + n = (n + 1)^k.$$</li>
<li>Tìm tất cả số nguyên dương $k$ sao cho với $k$ số nguyên tố đầu tiên $p_1, p_2, \dots, p_k$ tồn tại các số tự nhiên $a, n$ ($n > 1$) thỏa mãn <span style="white-space:nowrap">$p_1p_2\cdots p_k - 1 = a^n$.</span></li>
<li>Tìm tất cả các bộ bốn số nguyên dương $(x, r, p, n)$ sao cho $p$ là số nguyên tố, $n, r > 1$ và $x^r - 1 = p^n$.</li>
</ol>
<p class="ws-sub">III. Gọi ước nguyên tố và dùng LTE đánh giá</p>
<ol class="ws" style="counter-reset:bai 8">
<li><ol class="ws-p"><li>Tìm tất cả số nguyên dương $n$ thỏa mãn $n^3 \mid 3^n - 1$.</li>
  <li>Tìm tất cả số nguyên dương $n$ thỏa mãn $n(2n + 1)^2 \mid 7^n + 1$.</li></ol></li>
<li>Xác định tất cả các số nguyên $n > 1$ sao cho $\dfrac{2^n + 1}{n^2}$ là số nguyên.</li>
<li>Tìm tất cả các số nguyên $a, b > 1$ thỏa mãn $b^a \mid a^b - 1$.</li>
<li><ol class="ws-p"><li>Tìm tất cả các số nguyên dương $a$ sao cho có vô hạn số nguyên dương $n$ thỏa mãn $n \mid a^n - 1$.</li>
  <li>Cho số nguyên dương $n$ thỏa mãn: với mọi số nguyên dương lẻ $a$ nguyên tố cùng nhau với $n$ thì $2n^2 \mid a^n - 1$. Chứng minh rằng $n$ không chia hết cho bình phương của số nguyên tố nào.</li></ol></li>
<li>Cho $a, b$ là hai số thực phân biệt sao cho các số $a - b,\ a^2 - b^2,\ a^3 - b^3,\ \dots$ đều là số nguyên. Chứng minh rằng $a, b$ đều là số nguyên.</li>
<li>Cho các số nguyên dương $a > b > 1$ với $b$ lẻ, và số nguyên dương $n$. Chứng minh rằng nếu $b^n \mid a^n - 1$ thì $a^b > \dfrac{3^n}{n}$.</li>
<li>Cho số nguyên tố $p \ne 3$ và các số nguyên $a, b$ sao cho $p \mid a + b$ và $p^2 \mid a^3 + b^3$. Chứng minh rằng $p^2 \mid a + b$ hoặc $p^3 \mid a^3 + b^3$.</li>
<li>Cho $m, n$ là các số nguyên dương và $b > 1$ là số nguyên lẻ. Chứng minh rằng nếu $a^n \equiv 1 \pmod{b^m}$ với mọi số nguyên $a$ nguyên tố cùng nhau với $b$ thì $b^{m-1} \mid n$.</li>
<li>Tìm tất cả các số nguyên $b \ge 9$ sao cho với mọi số nguyên dương $n$, số
$$\underbrace{11\dots1}_{n-1 \text{ chữ số } 1}\,0\,\underbrace{77\dots7}_{n-1 \text{ chữ số } 7}\,8\,\underbrace{11\dots1}_{n-1 \text{ chữ số } 1}$$
(viết trong hệ cơ số $b$) là lập phương của một số nguyên.</li>
<li>Cho số nguyên dương $n$ không chia hết cho bình phương của số nguyên tố nào. Chứng minh rằng không tồn tại cặp số nguyên dương $(x, y)$ nguyên tố cùng nhau sao cho $(x + y)^3 \mid x^n + y^n$.</li>
<li>Tìm các số nguyên dương $a, m, n$ với $a > 1$, $m > n$ sao cho mọi ước nguyên tố của $a^m - 1$ đều là ước của $a^n - 1$.</li>
</ol>`,
    hint: R`<b>Bổ đề LTE.</b> Cho $p$ là số nguyên tố lẻ, $a, b$ nguyên, $p \mid a - b$, $p \nmid ab$. Khi đó với mọi $n \ge 1$:
$$v_p(a^n - b^n) = v_p(a - b) + v_p(n),$$
và nếu $n$ lẻ, $p \mid a + b$ thì $v_p(a^n + b^n) = v_p(a + b) + v_p(n)$. Với $p = 2$, $a, b$ lẻ: $v_2(a^n - b^n) = v_2(a - b)$ khi $n$ lẻ, và $v_2(a^n - b^n) = v_2(a - b) + v_2(a + b) + v_2(n) - 1$ khi $n$ chẵn.
<p><b>Gợi ý và đáp số:</b></p>
<ol>
<li>$v_5 = v_5(7 - 2) + v_5(1000) = 1 + 3$, nên $n = 4$.</li>
<li>$n$ lẻ, $n - 1$ chẵn: $v_2 = 2v_2(n-1) + v_2(n+1) - 1$. Đáp số $n = 2^{2024}m - 1$ với $m$ lẻ.</li>
<li>$v_2(51^2 - 1) = 3$, nên các lũy thừa của $51^2$ cho mọi số dư $\equiv 1 \pmod 8$ theo modulo $2^n$; chọn $k$ chẵn.</li>
<li>Mẫu bằng $(n + 1)(n^2 + 1)$. Đáp số $n \in \{1, 3, 7\}$.</li>
<li>Không có bộ số nào (bộ duy nhất với $p > 3$ là $p = 5, a = 1, k = 2$ nhưng $k$ chẵn).</li>
<li>$(p, n, k) = (3, 1, 2)$ và $(5, 2, 3)$.</li>
<li>Chỉ có $k = 1$ ($2 - 1 = 1^n$).</li>
<li>$(x, r, p, n) = (3, 2, 2, 3)$.</li>
<li>a) $n \in \{1, 2\}$; b) $n = 2$. Xét ước nguyên tố nhỏ nhất của $n$.</li>
<li>$n = 3$ (IMO 1990).</li>
<li>$(a, b) = (3, 2)$.</li>
<li>a) Mọi $a \ne 2$ (với $a \ge 3$ chọn $n = q^t$, $q$ là ước nguyên tố của $a - 1$).</li>
<li>Xét $a^n - b^n$ với $n = 1, 2$ để có $a + b$, $ab$ hữu tỉ rồi dùng LTE cho mẫu số.</li>
<li>Gọi $p$ là ước nguyên tố của $b$, dùng LTE ước lượng $v_p(a^n - 1)$.</li>
<li>$a^2 - ab + b^2 \equiv 3a^2 \pmod p$.</li>
<li>Chọn $a = b + 1$. Với mỗi ước nguyên tố $q$ của $b$, LTE cho $v_q(a^n - 1) = v_q(b) + v_q(n) \ge m\,v_q(b)$, nên $v_q(n) \ge (m-1)\,v_q(b)$.</li>
<li>Không có $b$ nào. Đặt $t = b^n$, $N_n$ là số đã cho thì $b(b-1)N_n = t^3 - (b-7)t^2 + (b-7)t - b$. Giả sử $N_n = y_n^3$ với mọi $n$, khi đó $y_n = c\big(t - \tfrac{b-7}{3}\big) + O(\tfrac1t)$ với $c = \frac{1}{\sqrt[3]{b(b-1)}}$, nên dãy số nguyên $y_{n+1} - b\,y_n$ dần tới $\frac{c(b-1)(b-7)}{3} \ne 0$, tức là bằng hằng số này khi $n$ đủ lớn. Suy ra $\sqrt[3]{b(b-1)}$ hữu tỉ, nên $b$ và $b - 1$ (nguyên tố cùng nhau) đều là lập phương: vô lý.</li>
<li>Xét riêng $n$ chẵn, $n$ lẻ; với ước nguyên tố lẻ $p$ của $x + y$ dùng LTE.</li>
<li>$a = 2^s - 1$ ($s \ge 2$), $m = 2$, $n = 1$.</li>
</ol>`,
    solution: ""
  }
];

/* ---------- CÂU ĐỐ TRONG TUẦN ----------
   Mỗi thứ Hai, trang tự chọn ngẫu nhiên một câu cho mỗi mục (cố định cả tuần, không lặp tới khi dùng hết):
   - THCS: từ từng bài trong các bài viết Toán Chuyên (trừ Luyện Đề, Trắc Nghiệm) + kho PUZZLES dưới đây.
   - Olympic (THPT): từ các bài viết chuyên mục Olympic + kho PUZZLES_OLYMPIC.
   Bài viết đăng giữa tuần được bốc từ thứ Hai tuần sau. Không muốn lấy bài viết nào làm câu đố: thêm puzzle: false.
   Kho riêng (tuỳ chọn) — mỗi câu: date (ngày đưa vào, "YYYY-MM-DD"), topic (chủ đề), q (đề),
   a (đáp số dạng số — có thì hiện ô kiểm tra đáp số), why (giải thích khi đúng), hint (gợi ý).
   Bài nào cũng có nút "Gửi lời giải". */
const PUZZLES = [
  { date: "2026-12-07", topic: "Hình Học",
    q: R`Cho $\triangle ABC$ nhọn, trực tâm $H$. Đường phân giác góc ngoài tại đỉnh $H$ của $\triangle BHC$ cắt các cạnh $AB, AC$ lần lượt tại $M$ và <span style="white-space:nowrap">$N$.</span> Đường phân giác của $\widehat{BAC}$ cắt đường tròn đi qua $3$ đỉnh của $\triangle AMN$ ở $P$ (khác $A$). Gọi $F$ là trung điểm của đoạn thẳng <span style="white-space:nowrap">$BC$.</span>
<ol type="a"><li>Chứng minh $BM \cdot CH = CN \cdot BH$.</li><li>Chứng minh $3$ điểm $H, P, F$ thẳng hàng.</li></ol>`,
    hint: R`<p><b>a)</b> $\widehat{MBH} = \widehat{NCH} = 90^\circ - \widehat{A}$ và $\widehat{BHM} = \widehat{CHN}$ (tính chất phân giác ngoài), nên $\triangle BHM \backsim \triangle CHN$.</p>
<p><b>b)</b> Từ câu a, $\widehat{AMN} = \widehat{ANM}$ nên $AP$ là đường kính của $(AMN)$, suy ra $PM \parallel CH$ (cùng vuông góc $AB$), $PN \parallel BH$. Gọi $U = PM \cap BH$, $V = PN \cap CH$ thì $HUPV$ là hình bình hành, nên $HP$ đi qua trung điểm $UV$. Chứng minh $\triangle HMU \backsim \triangle HNV$ để có $\dfrac{HU}{HV} = \dfrac{HM}{HN} = \dfrac{HB}{HC}$, tức $UV \parallel BC$.</p>` }
];

const PUZZLES_OLYMPIC = [
  { date: "2026-12-07", topic: "Hình Học",
    q: R`Cho tam giác $ABC$ có hai đường cao $BE, CF$ cắt nhau tại trực tâm $H$. Trên $BC$ lấy $D$ sao cho $HD \parallel EF$. Dựng hình bình hành $AKHL$ ($K \in AC$, $L \in AB$). Chứng minh rằng $D, K, L$ thẳng hàng.`,
    hint: R`So sánh phương tích của $D, K, L$ đối với đường tròn $(BCEF)$ và đối với "đường tròn điểm" $H$. Vì $HK \parallel AB$ nên $HK \perp HC$, tam giác $HKC$ vuông tại $H$ có đường cao $HE$: $KH^2 = KE \cdot KC$; tương tự $LH^2 = LF \cdot LB$. Với $D$: $E, F$ là chân đường cao của $\triangle HBC$ nên $EF$ song song tiếp tuyến tại $H$ của $(HBC)$, do đó $DH$ tiếp xúc $(HBC)$ và $DH^2 = DB \cdot DC$. Vậy $D, K, L$ nằm trên trục đẳng phương.` }
];

/* ---------- PHÒNG THI THỬ ---------- */

const EXAMS = {
};

const ROADMAP = [];   // các mốc ở ô "Lộ trình ôn thi" trang chủ: { when, title, text }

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
    desc: "<b>Tóm tắt.</b> Do đặc thù đề thi của tỉnh Hà Tĩnh nên cấu trúc sẽ có 2 phần chính là trắc nghiệm và tự luận. Phần trắc nghiệm là phần tổng hợp các kiến thức chung (Ví dụ: Xác suất, hình học không gian, Parabol, … ). Phần tự luận là phần kiến thức nâng cao.",
    numbering: "chapter",   // mục nhỏ đánh số lại 01, 02… trong từng chuyên đề
    chapters: [
      { part: "Phần I. Trắc nghiệm trả lời ngắn", modules: [] },
      { part: "Phần II. Tự luận", label: "Chuyên đề 1", name: "Đại số", modules: [
        { title: "Hằng đẳng thức và biến đổi đại số", lessons: [] },
        { title: "Biến đổi căn thức", lessons: [] },
        { title: "Phương trình đại số và định lý Viete", lessons: [] },
        { title: "Phương trình vô tỷ", lessons: [] },
        { title: "Hệ phương trình", lessons: [] },
        { title: "Bất đẳng thức và cực trị", lessons: [] }
      ]},
      { label: "Chuyên đề 2", name: "Số học", modules: [
        { title: "Phép chia hết và đồng dư thức", lessons: [] },
        { title: "Số nguyên tố", lessons: [] },
        { title: "Số chính phương và số lập phương", lessons: [] },
        { title: "Phương trình nghiệm nguyên", lessons: [] }
      ]},
      { label: "Chuyên đề 3", name: "Hình học", modules: [
        { title: "Định lý Thales và tam giác đồng dạng", lessons: [] },
        { title: "Đường tròn", lessons: [] },
        { title: "Tứ giác nội tiếp", lessons: [] },
        { title: "Mô hình tâm nội tiếp và bàng tiếp", lessons: [
          { title: "Mô hình đường tròn nội tiếp (Phần 1)", desc: R`11 bài về tâm nội tiếp: $MI = MB = MC$, phân giác cắt đường nối tiếp điểm, góc $60^\circ$.`, post: "mo-hinh-duong-tron-noi-tiep-1" }
        ] },
        { title: "Mô hình bài toán đường cao", lessons: [] },
        { title: "Mô hình bài toán tiếp tuyến", lessons: [] },
        { title: "Một số định lý hình học", lessons: [] }
      ]},
      { label: "Chuyên đề 4", name: "Tổ hợp", modules: [
        { title: "Nguyên lý Dirichlet", lessons: [] },
        { title: "Nguyên lý cực hạn", lessons: [] },
        { title: "Nguyên lý đơn biến - bất biến", lessons: [] },
        { title: "Bài toán về bảng ô vuông", lessons: [] },
        { title: "Bài toán tô màu", lessons: [] },
        { title: "Bài toán đếm", lessons: [] },
        { title: "Bài toán trò chơi", lessons: [] }
      ]},
      { label: "Chuyên đề 5", name: "Luyện đề", modules: [] }
    ]
  }
  ,
  "vmo": {
    kicker: "THPT · Olympic",
    title: "Lộ Trình Toán Olympic (VMO)",
    desc: "Bồi dưỡng đội tuyển HSG tỉnh, VMO và TST.",
    chapters: [
      { name: "Đại số", modules: [] },
      { name: "Giải tích", modules: [] },
      { name: "Số học", modules: [
        { title: "Bổ đề nâng lũy thừa (LTE)", lessons: [
          { title: "Bổ đề nâng lũy thừa (LTE)", desc: R`19 bài: ước lượng số mũ, phương trình nghiệm nguyên, gọi ước nguyên tố và đánh giá.`, post: "bo-de-lte" }
        ] }
      ] },
      { name: "Hình học", modules: [] },
      { name: "Tổ hợp", modules: [] },
      { name: "Luyện đề", modules: [] }
    ]
  }
};
