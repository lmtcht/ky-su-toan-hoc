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
const PUZZLES_OLYMPIC = [];

const EXAMS = {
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
    desc: "Hệ thống chuyên đề bồi dưỡng đội tuyển HSG tỉnh, VMO và TST, gồm Đại số, Giải tích, Số học, Hình học, Tổ hợp và luyện đề hai ngày thi.",
    chapters: [
      { name: "Đại số", modules: [
        { title: "Đa thức", lessons: [] },
        { title: "Bất đẳng thức Olympic", lessons: [] },
        { title: "Phương trình hàm", lessons: [] }
      ]},
      { name: "Giải tích", modules: [
        { title: "Dãy số & Giới hạn", lessons: [] },
        { title: "Hàm số liên tục", lessons: [] },
        { title: "Đạo hàm & Ứng dụng", lessons: [] }
      ]},
      { name: "Số học", modules: [
        { title: "Đồng dư nâng cao", lessons: [] },
        { title: "Số nguyên tố & Lũy thừa", lessons: [] },
        { title: "Phương trình Diophant", lessons: [] }
      ]},
      { name: "Hình học", modules: [
        { title: "Điểm & Đường đặc biệt", lessons: [] },
        { title: "Phương tích & Đẳng phương", lessons: [] },
        { title: "Phép biến hình", lessons: [] },
        { title: "Hàng điểm điều hòa & Cực đối cực", lessons: [] }
      ]},
      { name: "Tổ hợp", modules: [
        { title: "Phép đếm nâng cao", lessons: [] },
        { title: "Bất biến, Tô màu & Trò chơi", lessons: [] },
        { title: "Đồ thị & Cực hạn", lessons: [] }
      ]},
      { name: "Luyện đề", modules: [
        { title: "Đề thi VMO", lessons: [] }
      ]}
    ]
  }
};
