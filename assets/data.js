/* =========================================================
   DỮ LIỆU TRANG — chỉnh sửa / thêm bài tại đây
   Công thức toán viết bằng LaTeX trong $...$ hoặc $$...$$
   (dùng R`...` để không phải gõ \\ hai lần)
   ========================================================= */
const R = String.raw;

/* KÝ HIỆU RIÊNG dùng chung cho MỌI bài viết (giống phần khai báo \newcommand, \def trong file .tex).
   Viết theo cú pháp KaTeX: "\\tên": "định nghĩa", #1 là đối số thứ nhất.
   Trang Soạn bài tự đọc phần khai báo trong file .tex dán vào và gợi ý dòng cần thêm ở đây. */
const MACROS = {
  "\\cung": "\\overgroup{#1}",          // cung tròn: $\cung{AB}$ (\DeclareMathAccent{\cung}… trong file .tex)
  "\\ge": "\\geqslant", "\\geq": "\\geqslant",
  "\\le": "\\leqslant", "\\leq": "\\leqslant"
};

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
    id: "dinh-li-fermat-euler-wilson-1", date: "2026-12-22", cat: "vmo", topic: "so-hoc", level: "VMO",
    title: R`Các định lí Fermat, Euler, Wilson (Phần 1): Kiến thức chuẩn bị`,
    excerpt: R`Quy tắc giản ước và nghịch đảo, hệ thặng dư, cấp của một số theo modulo $m$, ước chung của $a^m-1$ và $a^n-1$ (kèm chứng minh); 2 bài tập.`,
    problem: R`<p><b>Quy ước.</b> $\mathbb{N}^*$ là tập số nguyên dương; $(a,b)$ là ước chung lớn nhất, $[a,b]$ là bội chung nhỏ nhất; $\lfloor x\rfloor$ là phần nguyên của $x$; $v_p(n)$ là số mũ của số nguyên tố $p$ trong phân tích của $n$. Chữ $p,q,r$ khi không nói gì thêm là số nguyên tố.</p>
<p class="ws-sub">I. Lý thuyết</p>
<p><b>Định lí 1.1 (Quy tắc giản ước và nghịch đảo).</b></p>
<ol class="ws-p">
<li>$ac\equiv bc\pmod m\iff a\equiv b\pmod{\frac{m}{(c,m)}}$. Riêng khi $(c,m)=1$ thì giản ước được $c$.</li>
<li>$a\equiv b$ theo các modulo $m_1,\dots,m_k$ $\iff$ $a\equiv b\pmod{[m_1,\dots,m_k]}$.</li>
<li>Tồn tại $a'$ với $aa'\equiv1\pmod m$ khi và chỉ khi $(a,m)=1$. Số $a'$ duy nhất theo modulo $m$, kí hiệu $a^{-1}$ hoặc $\frac1a$.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>(a) Đặt $d=(c,m)$. Ta có $m\mid c(a-b)\iff\frac md\mid\frac cd(a-b)\iff\frac md\mid a-b$, vì $\left(\frac md,\frac cd\right)=1$.<br>
(b) Theo định nghĩa bội chung nhỏ nhất.<br>
(c) Thuận: Giả sử $(a,m)=d > 1$ khi đó $a=dx, m=dy$. Mà $aa'-1=dxa'-1$ chia hết cho $dy$ (vô lý) nên $d=1$. Đảo: Xét $\left \{ k_1, \ldots, k_m \right \}$ là hệ đầy đủ modulo $m$ thì $\left \{ ak_1, \ldots, ak_m \right \}$ là hệ đầy đủ modulo $m$ nên tồn tại $k_i$ sao cho $ak_i \equiv 1 \pmod m$. Nếu $aa'\equiv aa''\equiv1$ thì giản ước $a$ được $a'\equiv a''$.</p></details>
<p><b>Định nghĩa 1.1 (Hệ thặng dư).</b> $m$ số nguyên đôi một không đồng dư modulo $m$ gọi là một <i>hệ thặng dư đầy đủ</i> (HTDĐĐ) modulo $m$. Lấy trong đó các số nguyên tố cùng nhau với $m$, ta được một <i>hệ thặng dư thu gọn</i> (HTDTG). Số phần tử của HTDTG là $\varphi(m)$ (phi hàm Euler).</p>
<p><b>Định lí 1.2.</b> Cho $(a,m)=1$, $b\in\mathbb{Z}$.</p>
<ol class="ws-p">
<li>Nếu $r_1,\dots,r_m$ là HTDĐĐ modulo $m$ thì $ar_1+b,\dots,ar_m+b$ cũng vậy.</li>
<li>Nếu $r_1,\dots,r_{\varphi(m)}$ là HTDTG modulo $m$ thì $ar_1,\dots,ar_{\varphi(m)}$ cũng vậy.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>Nếu $ar_i+b\equiv ar_j+b$ thì giản ước được $r_i\equiv r_j$, nên $i=j$. Số phần tử đã đủ. Ở (b), thêm nhận xét $(ar_i,m)=1$.</p></details>
<p><b>Tính chất của $\varphi$.</b></p>
<ul>
<li>$\varphi(p^a)=p^{a-1}(p-1)$; $\varphi(mn)=\varphi(m)\varphi(n)$ khi $(m,n)=1$; $\varphi(n)=n\prod_{p\mid n}\left(1-\frac1p\right)$.</li>
<li>$\varphi(n)$ chẵn khi $n > 2$; $d\mid n\Rightarrow\varphi(d)\mid\varphi(n)$; $\varphi(n) < n$ khi $n > 1$; $\sum_{d\mid n}\varphi(d)=n$.</li>
</ul>
<p><b>Định nghĩa 1.2 (Cấp).</b> Cho $(a,m)=1$. Số nguyên dương $h$ nhỏ nhất thỏa mãn $a^h\equiv1\pmod m$ gọi là <i>cấp</i> của $a$ modulo $m$, kí hiệu $\operatorname{ord}_m(a)$.</p>
<p>(Cấp tồn tại: trong dãy $1,a,a^2,\dots$ có hai số $a^i\equiv a^j$, $i < j$, và giản ước được $a^{j-i}\equiv1$.)</p>
<p><b>Định lí 1.3.</b> Cho $h=\operatorname{ord}_m(a)$. Khi đó:</p>
<ol class="ws-p">
<li>$a^k\equiv1\pmod m\iff h\mid k$. Tổng quát, $a^i\equiv a^j\iff i\equiv j\pmod h$.</li>
<li>Nếu $a^k\equiv1$ và $a^l\equiv1\pmod m$ thì $a^{(k,l)}\equiv1\pmod m$.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>(a) Viết $k=hq+r$, $0\le r < h$. Khi đó $a^k\equiv a^r$, nên $a^k\equiv1\iff a^r\equiv1\iff r=0$ do tính nhỏ nhất của $h$. (b) $h\mid k$, $h\mid l$ nên $h\mid(k,l)$.</p></details>
<p><b>Định lí 1.4 (Ước chung của $a^m-1$ và $a^n-1$).</b> Với $a\ge2$ và $m,n\in\mathbb{N}^*$: $(a^m-1,\,a^n-1)=a^{(m,n)}-1$.</p>
<details><summary>Chứng minh</summary>
<p>Đặt $d=(m,n)$ và $D=(a^m-1,a^n-1)$. Vì $d\mid m$, $d\mid n$ nên $a^d-1\mid D$. Ngược lại $a^m\equiv a^n\equiv1\pmod D$ và $(a,D)=1$ nên theo Định lí 1.3(b), $a^d\equiv1\pmod D$.</p></details>
<p><i>Nhận xét.</i> Có thể chứng minh bằng thuật toán Euclid: $(a^m-1,a^n-1)=(a^{m-n}-1,a^n-1)$ khi $m > n$.</p>
<p class="ws-sub" style="margin-top:22px">II. Bài tập</p>
<ol class="ws">
<li>(AIME 2001) Có bao nhiêu bội dương của $1001$ viết được dưới dạng $10^j-10^i$ với $0\le i < j\le99$?</li>
<li><ol class="ws-p">
<li>Cho $a$ lẻ, $n\in\mathbb{N}^*$. Chứng minh $2^{n+2}\mid a^{2^n}-1$. Tìm số dư của $3^{2^n}$ khi chia cho $2^{n+3}$.</li>
<li>Chứng minh $\operatorname{ord}_{2^n}(3)=2^{n-2}$ với $n\ge3$, và $\operatorname{ord}_{3^n}(2)=2\cdot3^{n-1}$ với $n\ge1$.</li>
</ol></li>
</ol>`,
    hint: R`<b>Gợi ý chung cho các bài tập</b>
<ol>
<li>$10^3\equiv-1\pmod{1001}$ nên $\operatorname{ord}_{1001}(10)=6$; cần $6\mid j-i$. Đáp số $784$.</li>
<li>(a) Phân tích $a^{2^n}-1=(a-1)(a+1)(a^2+1)\cdots(a^{2^{n-1}}+1)$ và đếm số mũ của $2$. Đáp số: dư $2^{n+2}+1$. (b) Dùng câu (a) với $a=3$ để tính $v_2(3^{2^k}-1)$; với cấp của $2$ modulo $3^n$, chỉ ra cấp chẵn rồi tính $v_3(4^j-1)$.</li>
</ol>`,
    solution: ""
  },
  {
    id: "dinh-li-fermat-euler-wilson-2", date: "2026-12-22", cat: "vmo", topic: "so-hoc", level: "VMO",
    title: R`Các định lí Fermat, Euler, Wilson (Phần 2): Định lí Fermat nhỏ`,
    excerpt: R`Định lí Fermat nhỏ, dạng của ước nguyên tố, ước nguyên tố nhỏ nhất, số giả nguyên tố và số Carmichael (kèm chứng minh); 33 bài tập chia 5 dạng.`,
    problem: R`<p><b>Quy ước.</b> Chữ $p,q,r$ khi không nói gì thêm là số nguyên tố; HTDĐĐ, HTDTG là hệ thặng dư đầy đủ, hệ thặng dư thu gọn.</p>
<p class="ws-sub">I. Lý thuyết</p>
<p><b>Định lí 2.1 (Fermat nhỏ).</b> Cho $p$ nguyên tố và $a\in\mathbb{Z}$. Khi đó $a^p\equiv a\pmod p$. Nếu $p\nmid a$ thì $a^{p-1}\equiv1\pmod p$.</p>
<details><summary>Chứng minh</summary>
<p><i>Cách 1 (hệ thặng dư).</i> Cho $p\nmid a$. Theo <a href="#bai-dinh-li-fermat-euler-wilson-1">Định lí 1.2</a>, $a,2a,\dots,(p-1)a$ là một HTDTG modulo $p$, nên
$$a^{p-1}(p-1)!=a\cdot2a\cdots(p-1)a\equiv(p-1)!\pmod p.$$
Giản ước $(p-1)!$ được $a^{p-1}\equiv1$. Nhân với $a$ được $a^p\equiv a$, đúng cả khi $p\mid a$.</p>
<p><i>Cách 2 (quy nạp).</i> Với $1\le k\le p-1$ thì $p\mid\binom pk$, nên $(a+1)^p\equiv a^p+1\pmod p$. Từ $a^p\equiv a$ suy ra $(a+1)^p\equiv a+1$. Vậy khẳng định đúng với mọi $a\ge0$, do đó với mọi $a$.</p></details>
<p><b>Hệ quả 2.2.</b> Cho $p\nmid a$.</p>
<ol class="ws-p">
<li><i>(Rút gọn số mũ)</i> Nếu $m\equiv n\pmod{p-1}$, $m,n\ge0$, thì $a^m\equiv a^n\pmod p$.</li>
<li>$\operatorname{ord}_p(a)\mid p-1$.</li>
<li>Nếu $p\mid a^n-1$ thì $p\mid a^{(n,\,p-1)}-1$.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>(a), (b) suy ra ngay từ $a^{p-1}\equiv1$ và <a href="#bai-dinh-li-fermat-euler-wilson-1">Định lí 1.3</a>(a); (c) là <a href="#bai-dinh-li-fermat-euler-wilson-1">Định lí 1.3</a>(b).</p></details>
<p><b>Định lí 2.3 (Nâng lên $p^k$).</b> Nếu $a\equiv b\pmod{p^k}$, $k\ge1$, thì $a^p\equiv b^p\pmod{p^{k+1}}$. Nói riêng, nếu $a^p\equiv b^p\pmod p$ thì $a^p\equiv b^p\pmod{p^2}$.</p>
<details><summary>Chứng minh</summary>
<p>$a^p-b^p=(a-b)\sum_{i=0}^{p-1}a^{p-1-i}b^i$, và tổng này $\equiv pa^{p-1}\equiv0\pmod p$. Ý sau: $a\equiv a^p\equiv b^p\equiv b\pmod p$ rồi áp dụng ý đầu với $k=1$.</p></details>
<p><b>Định lí 2.4 (Dạng của ước nguyên tố).</b></p>
<ol class="ws-p">
<li>Cho $q$ nguyên tố, $a\ge2$. Nếu $p\mid\frac{a^q-1}{a-1}$ thì $p\equiv1\pmod q$, hoặc $p=q$ và $a\equiv1\pmod q$.</li>
<li>Nếu $p$ lẻ và $p\mid a^{2^n}+1$ ($n\ge0$) thì $p\equiv1\pmod{2^{n+1}}$.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>(a) Từ $a^q\equiv1\pmod p$, cấp của $a$ là $q$ hoặc $1$. Nếu là $q$ thì $q\mid p-1$. Nếu là $1$ thì $a\equiv1$, nên $0\equiv a^{q-1}+\dots+1\equiv q\pmod p$, tức $p=q$.</p>
<p>(b) $a^{2^n}\equiv-1\not\equiv1$ nhưng $a^{2^{n+1}}\equiv1$, nên cấp của $a$ là ước của $2^{n+1}$ mà không là ước của $2^n$, tức bằng $2^{n+1}$. Cấp này là ước của $p-1$.</p></details>
<p><b>Định lí 2.5 (Ước nguyên tố nhỏ nhất).</b> Cho $n > 1$ và $p$ là ước nguyên tố <i>nhỏ nhất</i> của $n$.</p>
<ol class="ws-p">
<li>Nếu $p\mid a^n-1$ thì $p\mid a-1$.</li>
<li>Nếu $p\mid a^n+1$ thì $p\mid a+1$.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>Mọi ước nguyên tố của $p-1$ nhỏ hơn $p$ nên $(n,p-1)=1$. (a) Theo Hệ quả 2.2(c), $p\mid a^{(n,p-1)}-1=a-1$. (b) $p\mid a^{2n}-1$ và $(2n,p-1)\mid2$ nên $p\mid a^2-1$. Nếu $p\mid a-1$ thì $0\equiv a^n+1\equiv2$, tức $p=2$ và $a$ lẻ, vẫn có $p\mid a+1$.</p></details>
<p><b>Định nghĩa 2.1 (Số giả nguyên tố, số Carmichael).</b> Hợp số $n$ gọi là <i>giả nguyên tố</i> (cơ số 2) nếu $n\mid2^n-2$. Hợp số $n$ gọi là <i>số Carmichael</i> nếu $n\mid a^n-a$ với mọi $a\in\mathbb{Z}$.</p>
<p>Như vậy <i>mệnh đề đảo của định lí Fermat nhỏ không đúng</i>: $341=11\cdot31$ là số giả nguyên tố nhỏ nhất, $561=3\cdot11\cdot17$ là số Carmichael nhỏ nhất.</p>
<p><b>Định lí 2.6.</b> Nếu $n=p_1p_2\cdots p_k$ ($k\ge2$, $p_i$ phân biệt) và $p_i-1\mid n-1$ với mọi $i$ thì $n$ là số Carmichael.</p>
<details><summary>Chứng minh</summary>
<p>Nếu $p_i\mid a$ thì $p_i\mid a^n-a$. Nếu $p_i\nmid a$ thì $a^{n-1}=(a^{p_i-1})^{\frac{n-1}{p_i-1}}\equiv1\pmod{p_i}$. Vậy $p_i\mid a^n-a$ với mọi $i$, và các $p_i$ đôi một nguyên tố cùng nhau.</p></details>
<p class="ws-sub" style="margin-top:22px">II. Bài tập</p>
<p>Dấu (★) chỉ bài khó.</p>
<p class="ws-sub" style="margin-top:18px">Dạng 1. Tính số dư, chứng minh chia hết</p>
<ol class="ws">
<li><ol class="ws-p">
<li>Tìm số dư của $73^{21}$ khi chia cho $11$.</li>
<li>Chứng minh $13\mid11^{12n+6}+1$ với mọi $n\ge0$.</li>
<li>Chứng minh $7\mid1835^{1910}+1986^{2061}$.</li>
</ol></li>
<li><ol class="ws-p">
<li>Cho $p$ là số nguyên tố. Chứng minh $p\mid ab^p-ba^p$ với mọi $a,b\in\mathbb{Z}$.</li>
<li>Cho $p\ge7$ là số nguyên tố. Chứng minh số $\underbrace{11\ldots1}_{p-1}$ chia hết cho $p$.</li>
<li>Chứng minh $p^4\equiv1\pmod{240}$ với mọi số nguyên tố $p > 5$.</li>
<li><i>(Bulgaria 2024)</i> Cho $p > q$ nguyên tố và $240\nmid p^4-q^4$. Tìm giá trị lớn nhất của $\frac qp$.</li>
</ol></li>
<li>Cho $p\ne q$ là hai số nguyên tố, $a\in\mathbb{Z}$. Chứng minh:
<ol class="ws-p">
<li>$pq\mid p^{q-1}+q^{p-1}-1$;</li>
<li>$pq\mid a^{pq}-a^p-a^q+a$.</li>
</ol></li>
<li>Cho $p > 7$ nguyên tố. Chứng minh $42p\mid3^p-2^p-1$.</li>
<li>Chứng minh với mọi $a\in\mathbb{Z}$:
<ol class="ws-p">
<li>$a^{37}\equiv a\pmod{1729}$;</li>
<li>$a^{13}\equiv a\pmod{2730}$;</li>
<li>$2^{15}-2^3\mid a^{15}-a^3$.</li>
</ol></li>
<li><ol class="ws-p">
<li>Cho $p$ là số nguyên tố và $p\mid a-b$. Chứng minh $p^2\mid a^p-b^p$ và $p^3\mid a^{p^2}-b^{p^2}$.</li>
<li>Chứng minh $343\mid2^{147}-1$.</li>
</ol></li>
<li>Cho $a_1=2$, $a_{n+1}=2^{a_n}$. Tìm số dư của $a_1+a_2+\dots+a_{254}$ khi chia cho $255$.</li>
<li>Cho $n\geq2$ sao cho $n\mid\binom nk$ với mọi $k=1,2,\dots,n-1$. Chứng minh $n$ là số nguyên tố.</li>
</ol>
<p class="ws-sub" style="margin-top:18px">Dạng 2. Chọn số mũ, chứng minh tồn tại</p>
<ol class="ws" style="counter-reset:bai 8">
<li>Chứng minh với mọi số nguyên tố $p$, tồn tại các số nguyên $a,b > 1$ không chia hết cho $p$ sao cho $p\mid a^b+b^a$.</li>
<li>Cho $a=2^{2019}-2$. Chứng minh $a\mid2^a-64$ và $a$ có ít nhất $4$ ước nguyên tố phân biệt.</li>
<li>Tìm một cấp số cộng vô hạn (khác hằng) gồm các số nguyên dương mà không số hạng nào là tổng của hai lập phương.</li>
<li><ol class="ws-p">
<li>(★) Cho $p=3k+2$ nguyên tố và $f(x)=3x^{\frac{2p-1}3}+3x^{\frac{p+1}3}+x+1$. Chứng minh $0,\ f(0),\ f(f(0)),\dots$ ($p$ số đầu tiên) là một HTDĐĐ modulo $p$.</li>
<li>Tìm số dư của $\displaystyle\prod_{x=1}^{37}(1+x+x^2+x^3+x^4)$ khi chia cho $37$.</li>
</ol></li>
</ol>
<p class="ws-sub" style="margin-top:18px">Dạng 3. Phương trình, số chính phương, lũy thừa</p>
<ol class="ws" style="counter-reset:bai 12">
<li><ol class="ws-p">
<li>Tìm số nguyên tố $p$ để $7^p+9^p+259$ là lập phương của một số nguyên.</li>
<li>Chứng minh $2^n+3^n+5^n+6^n$ không là lập phương với mọi $n\in\mathbb{N}^*$.</li>
</ol></li>
<li>Tìm số nguyên tố $p$ sao cho $5^p+12^p$ là lũy thừa (số mũ lớn hơn $1$) của một số nguyên.</li>
<li>Cho $p$ nguyên tố lẻ và đa thức $x^p+ax^2+bx+c$ (hệ số nguyên) có ba nghiệm nguyên $x_1,x_2,x_3$. Chứng minh $p\mid(a+b+c+1)(x_1-x_2)(x_2-x_3)(x_3-x_1)$.</li>
<li>Cho $p$ nguyên tố lẻ, $A=23p+3^p-4$. Chứng minh $A$ không là số chính phương và không là tích của hai số nguyên dương liên tiếp.</li>
<li><ol class="ws-p">
<li>Chứng minh $8^n+47$ là hợp số với mọi $n\in\mathbb{N}^*$.</li>
<li>Chứng minh $\frac{7^n-6^n}{6^n-1}$ không là số nguyên với mọi $n\in\mathbb{N}^*$.</li>
</ol></li>
<li>Cho $n$ lẻ, $n > 1$. Chứng minh phương trình $x^n+2^{n-1}=y^2$ không có nghiệm nguyên dương lẻ.</li>
</ol>
<p class="ws-sub" style="margin-top:18px">Dạng 4. Cấp và ước nguyên tố nhỏ nhất</p>
<ol class="ws" style="counter-reset:bai 18">
<li><ol class="ws-p">
<li>Cho $n > 1$ và $n\mid a^n+1$. Chứng minh $(a+1,n) > 1$.</li>
<li>Cho $a\in\mathbb{N}^*$ và $n\mid(a+1)^n-a^n$. Chứng minh $n=1$.</li>
</ol></li>
<li>(★) Tìm tất cả các cặp số nguyên dương $(m,n)$ thỏa mãn $n\mid2^{m-1}+1$ và $m\mid2^{n-1}+1$.</li>
<li>(★) (IMO 1990) Tìm tất cả $n\in\mathbb{N}^*$ sao cho $n^2\mid2^n+1$.</li>
<li>(★) <ol class="ws-p">
<li>Cho $p$ nguyên tố lẻ, $q,r$ nguyên tố và $p\mid q^r+1$. Chứng minh $2r\mid p-1$ hoặc $p\mid q^2-1$.</li>
<li>Tìm các bộ ba số nguyên tố $(p,q,r)$ thỏa mãn $p\mid q^r+1$, $q\mid r^p+1$, $r\mid p^q+1$.</li>
</ol></li>
<li>(★) Tìm bộ ba số nguyên lớn hơn $1$, đôi một nguyên tố cùng nhau $(a,b,c)$ thỏa mãn $b\mid2^a+1$, $c\mid2^b+1$, $a\mid2^c+1$.</li>
<li>Cho $a$ và $p=2^4+a^4$ là các số nguyên tố, trong đó $p-1$ không có ước nguyên tố nào ngoài $2$ và $a$. Chứng minh tồn tại $n\in\mathbb{N}^*$ để $p\mid2^n+1$.</li>
<li>Số $n\in\mathbb{N}^*$ có <i>tính chất P</i> nếu với mọi $a\in\mathbb{N}^*$, $n\mid a^n-1$ kéo theo $n^2\mid a^n-1$. Chứng minh có vô số hợp số có tính chất P.</li>
<li><ol class="ws-p">
<li>Chứng minh $3^k\mid2^{3^k}+1$.</li>
<li>Cho $k > 1$. Chứng minh có vô số $n$ để $n\mid k^n+1$.</li>
</ol></li>
<li>(★) <ol class="ws-p">
<li>Chứng minh có vô số $n$ sao cho $n^2\mid2^n+3^n$.</li>
<li>Chứng minh tồn tại $n$ có đúng $2013$ ước nguyên tố phân biệt và $n\mid2^n+1$.</li>
</ol></li>
<li>(★) Chứng minh có vô số $n\in\mathbb{N}^*$ sao cho $n\mid3^{n+1}-2^{n+1}$.</li>
</ol>
<p class="ws-sub" style="margin-top:18px">Dạng 5. Số Mersenne, số Fermat, số giả nguyên tố</p>
<ol class="ws" style="counter-reset:bai 28">
<li>Kí hiệu $M_n=2^n-1$ (số Mersenne) và $F_n=2^{2^n}+1$ (số Fermat).
<ol class="ws-p">
<li>Chứng minh nếu $M_n$ nguyên tố thì $n$ nguyên tố; nếu $2^k+1$ nguyên tố ($k\geq1$) thì $k$ là lũy thừa của $2$.</li>
<li>Chứng minh hai số Fermat khác nhau nguyên tố cùng nhau.</li>
<li>Chứng minh $641\mid F_5$.</li>
</ol></li>
<li>Kí hiệu $M_n=2^n-1$, $F_n=2^{2^n}+1$; $p$ là số nguyên tố.
<ol class="ws-p">
<li>Cho $q$ nguyên tố lẻ, $p\mid M_q$. Chứng minh $p\equiv1\pmod{2q}$.</li>
<li><i>(Lucas)</i> (★) Cho $n\ge2$, $p\mid F_n$. Chứng minh $p\equiv1\pmod{2^{n+2}}$.</li>
</ol></li>
<li>(★) Cho $p\equiv3\pmod4$ và $q=2p+1$ đều là số nguyên tố. Chứng minh $q\mid2^p-1$. Suy ra $M_{11}=2^{11}-1$, $M_{23}=2^{23}-1$ là hợp số.</li>
<li>Kí hiệu $M_n=2^n-1$, $F_n=2^{2^n}+1$. Chứng minh:
<ol class="ws-p">
<li>$F_n\mid2^{F_n}-2$;</li>
<li>$M_p\mid2^{M_p}-2$ với $p$ nguyên tố;</li>
<li>nếu $n$ là số giả nguyên tố lẻ thì $2^n-1$ cũng là số giả nguyên tố, do đó có vô số số giả nguyên tố.</li>
</ol></li>
<li>Cho $6k+1$, $12k+1$, $18k+1$ đều là số nguyên tố. Chứng minh tích của chúng là số Carmichael. Nêu ví dụ với $k=1$.</li>
</ol>`,
    hint: R`<b>Gợi ý chung cho các bài tập</b>
<p>LTE là <a href="#bai-bo-de-lte-ly-thuyet">bổ đề nâng lũy thừa</a>.</p>
<ol>
<li>Rút gọn cơ số trước, rồi rút gọn số mũ theo modulo $p-1$. (a) Đáp số: dư $7$.</li>
<li>(a) Đặt $ab$ làm nhân tử chung. (b) Số đó bằng $\frac{10^{p-1}-1}9$. (c) $240=16\cdot3\cdot5$. (d) Theo (c) phải có $q\in\{2,3,5\}$. Đáp số $\frac57$.</li>
<li>Xét riêng theo modulo $p$ và modulo $q$.</li>
<li>Các số $2,3,7,p$ đôi một nguyên tố cùng nhau; modulo $7$ xét $p\equiv1,5\pmod6$.</li>
<li>Phân tích modulo thành các lũy thừa nguyên tố: $1729=7\cdot13\cdot19$, $2730=2\cdot3\cdot5\cdot7\cdot13$, $2^{15}-2^3=8\cdot9\cdot5\cdot7\cdot13$.</li>
<li>(a) Áp dụng Định lí 2.3 hai lần. (b) $2^3\equiv1\pmod7$ và $147=3\cdot7^2$.</li>
<li>$2^8\equiv1\pmod{255}$, xét xem từ số hạng nào thì $8\mid a_n$. Đáp số: dư $18$.</li>
<li>Giả sử $n$ là hợp số, lấy $p$ là một ước nguyên tố của $n$ và tính $v_p\binom np$.</li>
<li>Với $p$ lẻ, chọn $a\equiv-1$, $b\equiv1\pmod p$ sao cho $b$ lẻ.</li>
<li>Đưa về chứng minh $2018\mid a-6$, chú ý $1009$ là số nguyên tố. Đếm ước nguyên tố: $\frac a2=(2^{1009}-1)(2^{1009}+1)$.</li>
<li>Tìm modulo mà lập phương có ít số dư, chẳng hạn modulo $7$.</li>
<li>Nếu $(k,p-1)=1$ thì $x\mapsto x^k$ là song ánh trên các lớp thặng dư modulo $p$. (a) Đặt $x\equiv u^3$. (b) Với $x\not\equiv1$, thừa số bằng $\frac{x^5-1}{x-1}$. Đáp số $5$.</li>
<li>Lập phương chỉ dư $0,\pm1$ khi chia cho $7$. (a) Đáp số $p=3$. (b) Xét $n$ theo modulo $6$.</li>
<li>Với $p$ lẻ, xét số mũ của $17$ trong $5^p+12^p$; trường hợp $p=17$ xét riêng. Đáp số $p=2$.</li>
<li>Dùng $x_i^p\equiv x_i$ để đưa về một tam thức bậc hai có ba nghiệm modulo $p$.</li>
<li>$A\equiv-1\pmod p$. Dùng <a href="#bai-dinh-li-fermat-euler-wilson-3">Định lí 3.1</a> cho ý đầu và <a href="#bai-dinh-li-fermat-euler-wilson-3">Định lí 3.2</a> cho ý sau.</li>
<li>(a) Xét $n$ theo modulo $4$, lần lượt với các ước $3$, $5$, $13$. (b) Từ $5\mid6^n-1$ suy ra $4\mid n$, rồi xét modulo $7$.</li>
<li>Đặt $n-1=2m$ và phân tích $x^n=(y-2^m)(y+2^m)$; hai thừa số nguyên tố cùng nhau.</li>
<li>Xét ước nguyên tố nhỏ nhất $p$ của $n$ và dùng Định lí 2.5. (b) Chuyển về lũy thừa của $c\equiv(a+1)a^{-1}\pmod p$.</li>
<li>Khi $m,n > 1$, so sánh $v_2(m-1)$ và $v_2(n-1)$ qua cấp của $2$ theo các ước nguyên tố. Đáp số $(1,1),(1,2),(2,1)$.</li>
<li>Ước nguyên tố nhỏ nhất của $n$ là $3$; dùng LTE để có $v_3(n)=1$, rồi xét ước nguyên tố nhỏ nhất của $\frac n3$. Đáp số $n=1$, $n=3$.</li>
<li>(a) Xét cấp của $q$ modulo $p$. (b) Áp dụng (a) cho cả ba điều kiện, xét riêng trường hợp có một số bằng $2$. Đáp số: $(2,5,3)$ và các hoán vị vòng quanh.</li>
<li>Xét ước nguyên tố nhỏ nhất của $abc$, chỉ ra nó bằng $3$; sau đó xét ước nguyên tố nhỏ nhất tiếp theo. Đáp số: không tồn tại.</li>
<li>Chỉ cần chứng minh cấp của $2$ modulo $p$ là số chẵn. Xét $a\nmid15$, $a=3$, $a=5$.</li>
<li>Thử $n=2p$ với $p$ nguyên tố lẻ và dùng Định lí 2.3.</li>
<li>(a) Định lí 2.3 với $a=2$, $b=-1$, $p=3$. (b) Tìm $n$ dạng $p^m$ với $p$ là ước nguyên tố lẻ của $k+1$; nếu $k+1$ là lũy thừa của $2$ thì dùng ước nguyên tố lẻ của $k^2+1$.</li>
<li>Cả hai ý dùng cách <i>nhân thêm ước nguyên tố</i>: từ $n$ đã có, chọn ước nguyên tố $p\nmid n$ của $2^n+3^n$ (hoặc $2^n+1$) rồi xét $np$. (a) Bắt đầu với $n=5$. (b) Bắt đầu với $n=9$.</li>
<li>Thử $n=3^t-2^t$ với $t=2\cdot3^k$ và chứng minh $t\mid n+1$.</li>
<li>(a) Chỉ ra một ước thực sự khi $n$ là hợp số, hoặc khi $k$ có ước lẻ lớn hơn $1$. (b) $F_0F_1\cdots F_{n-1}=F_n-2$. (c) $641=5\cdot2^7+1=5^4+2^4$.</li>
<li>(a) Định lí 2.4(a). (b) Tìm $x$ với $x^2\equiv2\pmod p$ rồi dùng Định lí 2.4(b); thử $x=2^{2^{n-2}}\left(2^{2^{n-1}}-1\right)$.</li>
<li>Cần $2^{\frac{q-1}2}\equiv1\pmod q$. Xét tích $2\cdot4\cdots(q-1)$ và thay mỗi thừa số $2i > \frac{q-1}2$ bởi $-(q-2i)$.</li>
<li>(a) $2^{n+1}\mid F_n-1$. (b) $p\mid M_p-1$. (c) $n\mid2^n-2$ kéo theo $2^n-1\mid2^{2^n-2}-1$; bắt đầu từ $341$.</li>
<li>Dùng Định lí 2.6. Với $k=1$: $7\cdot13\cdot19=1729$.</li>
</ol>`,
    solution: ""
  },
  {
    id: "dinh-li-fermat-euler-wilson-3", date: "2026-12-22", cat: "vmo", topic: "so-hoc", level: "VMO",
    title: R`Các định lí Fermat, Euler, Wilson (Phần 3): Ước nguyên tố của a² + b² và a² + ab + b²`,
    excerpt: R`Ước nguyên tố dạng $4k+3$ của $a^2+b^2$ và dạng $3k+2$ của $a^2+ab+b^2$ (kèm chứng minh); 7 bài tập.`,
    problem: R`<p><b>Quy ước.</b> Chữ $p,q,r$ khi không nói gì thêm là số nguyên tố.</p>
<p class="ws-sub">I. Lý thuyết</p>
<p><b>Định lí 3.1.</b> Cho $p$ là số nguyên tố dạng $4k+3$. Nếu $p\mid a^2+b^2$ thì $p\mid a$ và $p\mid b$.</p>
<details><summary>Chứng minh</summary>
<p>Giả sử $p\nmid a$, khi đó $p\nmid b$. Từ $a^2\equiv-b^2$, nâng lên lũy thừa $\frac{p-1}2=2k+1$ (lẻ) được $a^{p-1}\equiv-b^{p-1}$, tức $1\equiv-1\pmod p$, vô lí. Vậy $p\mid a$, suy ra $p\mid b$.</p></details>
<p><b>Định lí 3.2.</b> Cho $p$ là số nguyên tố dạng $3k+2$. Nếu $p\mid a^2+ab+b^2$ thì $p\mid a$ và $p\mid b$.</p>
<details><summary>Chứng minh</summary>
<p>Giả sử $p\nmid a$, khi đó $p\nmid b$. Từ $a^3-b^3=(a-b)(a^2+ab+b^2)$ có $a^3\equiv b^3$, nên $a^{3k}\equiv b^{3k}$. Theo định lí Fermat $a^{3k+1}\equiv b^{3k+1}\equiv1$. Suy ra $a\equiv b$, khi đó $3a^2\equiv0$, mâu thuẫn vì $p\ne3$ và $p\nmid a$.</p></details>
<p><b>Hệ quả 3.3.</b></p>
<ol class="ws-p">
<li>Mọi ước nguyên tố lẻ của $n^2+1$ có dạng $4k+1$. Mọi ước nguyên tố của $n^2+n+1$ bằng $3$ hoặc có dạng $3k+1$.</li>
<li>Nếu $p=4k+3$ nguyên tố và $a^2+b^2 > 0$ thì $v_p(a^2+b^2)$ chẵn.</li>
<li>Nếu $(a,b)=1$ thì mọi ước lẻ dương của $a^2+b^2$ đều $\equiv1\pmod4$. Nói riêng, $a^2+b^2$ không có ước dương nào $\equiv3\pmod4$.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>(a) Áp dụng hai định lí trên với $b=1$. (b) Nếu $p\mid a^2+b^2$ thì $a=pa_1$, $b=pb_1$ và $a^2+b^2=p^2(a_1^2+b_1^2)$, lặp lại. (c) Mọi ước nguyên tố lẻ đều dạng $4k+1$, nên tích của chúng cũng vậy.</p></details>
<p><i>Nhận xét.</i> Cách dùng: một số nguyên dương $\equiv3\pmod4$ luôn có ước nguyên tố dạng $4k+3$ với <i>số mũ lẻ</i>. Vì vậy, muốn chứng minh phương trình vô nghiệm, ta biến đổi để một thừa số $\equiv3\pmod4$ trở thành ước của một tổng hai bình phương.</p>
<p class="ws-sub" style="margin-top:22px">II. Bài tập</p>
<p>Dấu (★) chỉ bài khó.</p>
<p class="ws-sub" style="margin-top:18px">Dạng 1. Dùng trực tiếp</p>
<ol class="ws">
<li>(THPN 2018) Cho $x,y\in\mathbb{Z}$ thỏa mãn $11\mid x^4+x^2y^2+y^4$. Chứng minh $11^4\mid x^4+x^2y^2+y^4$.</li>
<li>Cho $n > 1$, $3\nmid n$ và $n\mid a^2+a+1$ với $a\in\mathbb{N}^*$. Chứng minh $n$ có ước nguyên tố dạng $3k+1$.</li>
<li>Cho $a,b,c\in\mathbb{N}^*$ và số nguyên tố $p$ thỏa mãn $p\mid a^2+ab+b^2$, $p\mid a^5+b^5+c^5$, $p\nmid a+b+c$. Chứng minh $p$ có dạng $6k+1$.</li>
</ol>
<p class="ws-sub" style="margin-top:18px">Dạng 2. Phương trình nghiệm nguyên</p>
<ol class="ws" style="counter-reset:bai 3">
<li>(Euler) Chứng minh phương trình $4xy-x-y=z^2$ không có nghiệm nguyên dương.</li>
<li>(★) Tìm $k$ lớn nhất sao cho tồn tại $n > 1$ để tất cả các số $n,n^2,\dots,n^k$ đều viết được dưới dạng $1+x^2+y^2$ ($x,y\in\mathbb{N}$).</li>
<li>(★) Cho $p=4k+3$ nguyên tố và $x,y,z,t\in\mathbb{N}^*$ thỏa mãn $x^{2p}+y^{2p}+z^{2p}=t^{2p}$. Chứng minh ít nhất một trong các số $x,y,z,t$ chia hết cho $p$.</li>
<li>(★) Cho $y\in\mathbb{N}^*$. Chứng minh có vô số số nguyên tố $p\equiv3\pmod4$ sao cho $p\mid2^ny+1$ với một $n\in\mathbb{N}^*$ nào đó.</li>
</ol>`,
    hint: R`<b>Gợi ý chung cho các bài tập</b>
<ol>
<li>$11\equiv2\pmod3$; áp dụng Định lí 3.2 cho $x^2$ và $y^2$.</li>
<li>Hệ quả 3.3(a).</li>
<li>Loại lần lượt các trường hợp $p=3k+2$ (kể cả $p=2$) và $p=3$.</li>
<li>Nhân hai vế với $4$ và đưa về $(4x-1)(4y-1)=(2z)^2+1$.</li>
<li>Thử $n=3$. Với $k\ge6$, dùng Hệ quả 3.3(b) cho các số $n^i-1$ để tìm số dư của $n^2+n+1$ và $n^2-n+1$ modulo $4$. Đáp số $k=5$.</li>
<li>Giả sử ước chung của bốn số bằng $1$, xét modulo $4$ rồi chuyển một số hạng để có $(y^p)^2+(z^p)^2=(t^2-x^2)T$. Chứng minh $T\equiv3\pmod4$.</li>
<li>Đưa về $y$ lẻ. Giả sử chỉ có hữu hạn số như vậy, dùng định lí Euler chọn $n\ge2$ để $2^ny+1$ và $2y+1$ có cùng số mũ của các số nguyên tố đó, rồi so sánh modulo $4$.</li>
</ol>`,
    solution: ""
  },
  {
    id: "dinh-li-fermat-euler-wilson-4", date: "2026-12-22", cat: "vmo", topic: "so-hoc", level: "VMO",
    title: R`Các định lí Fermat, Euler, Wilson (Phần 4): Định lí Wilson`,
    excerpt: R`Định lí Wilson và định lí đảo, các hệ quả, số nguyên tố dạng $4k+1$ và tổng hai bình phương (kèm chứng minh); 18 bài tập chia 3 dạng.`,
    problem: R`<p><b>Quy ước.</b> Chữ $p,q,r$ khi không nói gì thêm là số nguyên tố; HTDĐĐ, HTDTG là hệ thặng dư đầy đủ, hệ thặng dư thu gọn.</p>
<p class="ws-sub">I. Lý thuyết</p>
<p><b>Định lí 4.1 (Wilson).</b> Nếu $p$ nguyên tố thì $(p-1)!\equiv-1\pmod p$.</p>
<details><summary>Chứng minh</summary>
<p><i>Cách 1 (ghép cặp nghịch đảo).</i> Với $p=2,3$ kiểm tra trực tiếp. Cho $p\ge5$. Mỗi $a\in\{1,\dots,p-1\}$ có đúng một nghịch đảo $a'$ trong tập này. Ta có $a=a'\iff p\mid a^2-1\iff a\in\{1,p-1\}$. Các số $2,3,\dots,p-2$ chia được thành các cặp có tích $\equiv1$. Vậy $(p-1)!\equiv1\cdot(p-1)\equiv-1$.</p>
<p><i>Cách 2 (đa thức, dùng Fermat).</i> Đa thức $x^{p-1}-1-(x-1)(x-2)\cdots(x-p+1)$ có bậc nhỏ hơn $p-1$ nhưng có $p-1$ nghiệm $1,2,\dots,p-1$ modulo $p$, nên mọi hệ số chia hết cho $p$. Cho $x=0$ được $-1-(-1)^{p-1}(p-1)!\equiv0$, từ đó có kết quả.</p></details>
<p><b>Định lí 4.2 (Đảo của định lí Wilson).</b> Cho $n > 1$. Nếu $n\mid(n-1)!+1$ thì $n$ nguyên tố. Hơn nữa, nếu $n\ge6$ là hợp số thì $n\mid(n-1)!$.</p>
<details><summary>Chứng minh</summary>
<p>Nếu $n$ là hợp số, lấy ước nguyên tố $p < n$ của $n$. Khi đó $p\mid(n-1)!$ nên $p\nmid(n-1)!+1$, mâu thuẫn.</p>
<p>Cho $n\ge6$ là hợp số. Nếu $n=ab$ với $1 < a < b < n$ thì $a,b$ là hai thừa số khác nhau của $(n-1)!$. Nếu không, $n=p^2$ với $p\ge3$, khi đó $p$ và $2p$ là hai thừa số khác nhau của $(n-1)!$ vì $2p < p^2$.</p></details>
<p><i>Nhận xét.</i> Khác với định lí Fermat nhỏ, định lí Wilson cho điều kiện <i>cần và đủ</i>: với $n > 1$, $n$ nguyên tố $\iff n\mid(n-1)!+1$.</p>
<p><b>Hệ quả 4.3.</b> Cho $p$ nguyên tố.</p>
<ol class="ws-p">
<li>$(p-2)!\equiv1\pmod p$.</li>
<li>$(n-1)!\,(p-n)!\equiv(-1)^n\pmod p$ với $1\le n\le p$.</li>
<li>Nếu $p$ lẻ thì $\left(\left(\frac{p-1}2\right)!\right)^2\equiv(-1)^{\frac{p+1}2}\pmod p$.</li>
<li>Nếu $a_1,\dots,a_{p-1}$ là một HTDTG modulo $p$ thì $a_1a_2\cdots a_{p-1}\equiv-1\pmod p$.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>(a) Giản ước $p-1\equiv-1$. (b) Ta có $(p-1)!=(p-n)!\cdot(p-n+1)\cdots(p-1)\equiv(p-n)!\cdot(-1)^{n-1}(n-1)!$. (c) Thay $n=\frac{p+1}2$ vào (b). (d) Tích đó đồng dư với $(p-1)!$.</p></details>
<p><b>Định lí 4.4.</b> Cho $p$ nguyên tố lẻ. Tồn tại $x$ để $p\mid x^2+1$ khi và chỉ khi $p\equiv1\pmod4$. Khi đó có thể lấy $x=\left(\frac{p-1}2\right)!$.</p>
<details><summary>Chứng minh</summary>
<p>Nếu $p\equiv1\pmod4$ thì $\frac{p+1}2$ lẻ, dùng Hệ quả 4.3(c). Nếu $p\equiv3\pmod4$ thì không tồn tại do <a href="#bai-dinh-li-fermat-euler-wilson-3">Định lí 3.1</a>.</p></details>
<p><b>Định lí 4.5 (Fermat, về tổng hai bình phương).</b> Mọi số nguyên tố $p\equiv1\pmod4$ viết được dưới dạng $p=c^2+d^2$ với $c,d\in\mathbb{N}^*$.</p>
<details><summary>Chứng minh</summary>
<p>Lấy $x$ với $x^2\equiv-1\pmod p$ và $K=\lfloor \sqrt p\rfloor $. Có $(K+1)^2 > p$ cặp $(u,v)$ với $0\le u,v\le K$, nên theo nguyên lí Dirichlet có hai cặp khác nhau mà $u_1+xv_1\equiv u_2+xv_2$. Đặt $c=|u_1-u_2|$, $d=|v_1-v_2|$, không cùng bằng $0$ và đều nhỏ hơn $\sqrt p$. Khi đó $c^2\equiv x^2d^2\equiv-d^2$, nên $p\mid c^2+d^2$ và $0 < c^2+d^2 < 2p$. Vậy $c^2+d^2=p$, và $c,d\neq0$ vì $p$ không chính phương.</p></details>
<p class="ws-sub" style="margin-top:22px">II. Bài tập</p>
<p>Dấu (★) chỉ bài khó.</p>
<p class="ws-sub" style="margin-top:18px">Dạng 1. Tính toán với giai thừa theo modulo nguyên tố</p>
<ol class="ws">
<li><ol class="ws-p">
<li>Tìm số dư của $15!$ khi chia cho $17$, của $2\cdot26!$ khi chia cho $29$.</li>
<li>Chứng minh $18!\equiv-1\pmod{437}$.</li>
<li>Chứng minh $31\mid4\cdot29!+5!$.</li>
</ol></li>
<li>Cho $p$ nguyên tố lẻ. Chứng minh:
<ol class="ws-p">
<li>$k!\,(p-k-1)!\equiv(-1)^{k+1}\pmod p$ với $0\le k\le p-1$;</li>
<li>$\binom{p-1}k\equiv(-1)^k\pmod p$.</li>
</ol></li>
<li>Cho $p$ nguyên tố lẻ. Chứng minh:
<ol class="ws-p">
<li>$1^2\cdot3^2\cdots(p-2)^2\equiv2^2\cdot4^2\cdots(p-1)^2\equiv(-1)^{\frac{p+1}2}\pmod p$;</li>
<li>nếu $p=2q+1$ thì $p\mid(q!)^2+(-1)^q$.</li>
</ol></li>
<li>Cho $p$ nguyên tố lẻ.
<ol class="ws-p">
<li>Chứng minh $(p-1)!$ chia cho $p(p-1)$ dư $p-1$.</li>
<li>Suy ra $(p-1)!\equiv p-1\pmod{1+2+\dots+(p-1)}$.</li>
</ol></li>
<li>Cho $p$ nguyên tố, $n\in\mathbb{N}^*$. Chứng minh $\dfrac{(np)!}{n!\,p^n}\equiv(-1)^n\pmod p$.</li>
<li>Tìm $n\in\mathbb{N}^*$ sao cho $n!\left(1+\frac12+\dots+\frac1n+\frac1{n!}\right)$ chia hết cho $n$.</li>
<li><ol class="ws-p">
<li>Chứng minh $n+1$ nguyên tố thì $n+1\mid n!+1$.</li>
<li>Cho $n > 2$. Chứng minh $n$ nguyên tố khi và chỉ khi $(n-2)!\equiv1\pmod n$.</li>
<li>Cho $p$ là số nguyên tố. Chứng minh $p\mid a^p+(p-1)!\,a$ với mọi $a\in\mathbb{Z}$.</li>
</ol></li>
<li>(Clement, số nguyên tố sinh đôi) Cho $p$ và $p+2$ đều là số nguyên tố. Chứng minh $4\bigl((p-1)!+1\bigr)+p\equiv0\pmod{p(p+2)}$.</li>
</ol>
<p class="ws-sub" style="margin-top:18px">Dạng 2. Hệ thặng dư và tích các phần tử</p>
<ol class="ws" style="counter-reset:bai 8">
<li>Cho $p$ nguyên tố lẻ và $a_1,\dots,a_p$ là một HTDĐĐ modulo $p$. Chứng minh có chỉ số $i$ để $a_i+a_1a_2\cdots a_p\equiv0\pmod{p^2}$.</li>
<li>(Romania TST 1986) Cho $p\ge3$ nguyên tố và $\sigma$ là một hoán vị của $\{1,2,\dots,p-1\}$. Chứng minh có $i\ne j$ để $p\mid i\sigma(i)-j\sigma(j)$.</li>
<li>Cho $p$ nguyên tố dạng $4k+1$.
<ol class="ws-p">
<li>Chứng minh có $n\in\mathbb{N}^*$ để $p\mid n^2+1$.</li>
<li>Chứng minh có $n\in\mathbb{N}^*$ để $p\mid n^2+2^n$.</li>
</ol></li>
<li>Cho $p$ nguyên tố dạng $4k+1$. Có bao nhiêu cặp $(x,y)$, $x,y\in\{0,1,\dots,p-1\}$, thỏa mãn đồng thời $x^2+y^2\equiv4$ và $2xy\equiv5\pmod p$?</li>
<li>(★) Cho $p$ nguyên tố lẻ. Chứng minh có duy nhất số nguyên $k$, $0\le k < p^2$, sao cho $p^2\mid k(k+1)(k+2)\cdots(k+p-3)-1$.</li>
</ol>
<p class="ws-sub" style="margin-top:18px">Dạng 3. Ước chung, dãy số và phương trình chứa giai thừa</p>
<ol class="ws" style="counter-reset:bai 13">
<li>(Irish MO 1996) Với mỗi $n\in\mathbb{N}^*$, tìm $\bigl(n!+1,\,(n+1)!\bigr)$.</li>
<li>Cho $n > 3$ và $n+2$ là số nguyên tố. Chứng minh $n!-1$ là hợp số.</li>
<li>Cho dãy $x_0=3$, $x_{n+1}-x_n=n(x_n-1)$ với $n\ge0$.
<ol class="ws-p">
<li>Chứng minh $x_n=2\cdot n!+1$.</li>
<li>Tìm các số nguyên $k\ge2$ nguyên tố cùng nhau với mọi $x_n$.</li>
</ol></li>
<li>(Trại hè Hùng Vương 2019) Tìm $x,y\in\mathbb{N}^*$ thỏa mãn $y^x-1=(y-1)!$.</li>
<li>(★) (Áo – Ba Lan 1996) Chứng minh không có $k,m\in\mathbb{N}$ thỏa mãn $k!+48=48(k+1)^m$.</li>
</ol>`,
    hint: R`<b>Gợi ý chung cho các bài tập</b>
<ol>
<li>(a) Đáp số: $1$ và $28$. (b) $437=19\cdot23$. (c) $29!\equiv1\pmod{31}$.</li>
<li>(a) Hệ quả 4.3(b). (b) Dùng $p-i\equiv-i\pmod p$.</li>
<li>(a) So sánh $1\cdot3\cdots(p-2)$ với $2\cdot4\cdots(p-1)$, rồi dùng định lí Wilson. (b) Hệ quả 4.3(c).</li>
<li>(a) Xét riêng theo modulo $p$ và $p-1$. (b) $1+2+\dots+(p-1)=\frac{p(p-1)}2$.</li>
<li>Tách các bội của $p$ ra khỏi $(np)!$; phần còn lại gồm $n$ hệ thặng dư thu gọn.</li>
<li>Xét số hạng $\frac{n!}k$ với $k\le n-1$ và với $k=n$. Đáp số: $n=1$ hoặc $n$ nguyên tố.</li>
<li>(b) Nhân hai vế với $n-1$ và dùng Định lí 4.2. (c) Dùng Fermat và Wilson.</li>
<li>Xét riêng theo modulo $p$ và $p+2$; chú ý $p\equiv-2\pmod{p+2}$.</li>
<li>Chọn $a_i$ là số chia hết cho $p$.</li>
<li>Phản chứng: nếu không, các số $i\sigma(i)$ lập thành một hệ thặng dư thu gọn. Tính tích của chúng theo hai cách.</li>
<li>(a) Định lí 4.4. (b) Chọn $n$ là bội của $p-1$.</li>
<li>Đưa hệ về $(x+y)^2\equiv9$, $(x-y)^2\equiv-1\pmod p$. Đáp số: $4$ cặp.</li>
<li>Trước hết xét modulo $p$ để có $k\equiv1\pmod p$, sau đó đặt $k=1+pt$ và khai triển theo modulo $p^2$.</li>
<li>Ước nguyên tố của $n!+1$ đều lớn hơn $n$. Đáp số: $n+1$ nếu $n+1$ nguyên tố, ngược lại bằng $1$.</li>
<li>Hệ quả 4.3(a).</li>
<li>(a) $x_{n+1}-1=(n+1)(x_n-1)$. (b) Với $p$ lẻ, xét $x_{p-3}$. Đáp số: $k=2^m$, $m\ge1$.</li>
<li>$y$ phải là số nguyên tố. Với $y\ge7$, chia hai vế cho $y-1$ rồi xét modulo $y-1$. Đáp số $(x,y)\in\{(1,2),(1,3),(2,5)\}$.</li>
<li>$48\mid k!$ nên $k\ge6$. Xét riêng $k+1$ là hợp số và $k+1$ là số nguyên tố; trường hợp sau dẫn tới $k=46$, khi đó xét số mũ của $2$.</li>
</ol>`,
    solution: ""
  },
  {
    id: "dinh-li-fermat-euler-wilson-5", date: "2026-12-22", cat: "vmo", topic: "so-hoc", level: "VMO",
    title: R`Các định lí Fermat, Euler, Wilson (Phần 5): Định lí Euler`,
    excerpt: R`Định lí Euler, nghịch đảo và căn bậc $k$ theo modulo $m$, trường hợp không nguyên tố cùng nhau, ghép hai modulo (kèm chứng minh); 21 bài tập chia 3 dạng.`,
    problem: R`<p><b>Quy ước.</b> Chữ $p,q,r$ khi không nói gì thêm là số nguyên tố; HTDĐĐ, HTDTG là hệ thặng dư đầy đủ, hệ thặng dư thu gọn.</p>
<p class="ws-sub">I. Lý thuyết</p>
<p><b>Định lí 5.1 (Euler).</b> Cho $m\in\mathbb{N}^*$ và $(a,m)=1$. Khi đó $a^{\varphi(m)}\equiv1\pmod m$.</p>
<details><summary>Chứng minh</summary>
<p>Cho $r_1,\dots,r_{\varphi(m)}$ là một HTDTG modulo $m$. Theo <a href="#bai-dinh-li-fermat-euler-wilson-1">Định lí 1.2</a>, $ar_1,\dots,ar_{\varphi(m)}$ cũng là HTDTG. Nhân lại:
$$a^{\varphi(m)}r_1r_2\cdots r_{\varphi(m)}\equiv r_1r_2\cdots r_{\varphi(m)}\pmod m.$$
Giản ước tích $r_1\cdots r_{\varphi(m)}$ (nguyên tố cùng nhau với $m$) được điều phải chứng minh.</p></details>
<p><i>Nhận xét.</i> Với $m=p$, $\varphi(p)=p-1$, ta được định lí Fermat nhỏ. Ngược lại có thể suy ra Euler từ Fermat: từ $a^{p-1}\equiv1\pmod p$, dùng <a href="#bai-dinh-li-fermat-euler-wilson-2">Định lí 2.3</a> liên tiếp được $a^{p^{k-1}(p-1)}\equiv1\pmod{p^k}$, rồi ghép các lũy thừa nguyên tố trong $m$.</p>
<p><b>Hệ quả 5.2.</b> Cho $(a,m)=1$.</p>
<ol class="ws-p">
<li>$\operatorname{ord}_m(a)\mid\varphi(m)$. Nếu $k\equiv l\pmod{\varphi(m)}$, $k,l\ge0$, thì $a^k\equiv a^l\pmod m$.</li>
<li>Nghịch đảo của $a$ là $a^{\varphi(m)-1}$. Phương trình $ax\equiv b\pmod m$ có nghiệm duy nhất $x\equiv ba^{\varphi(m)-1}$.</li>
<li><i>(Căn bậc $k$)</i> Nếu $(k,\varphi(m))=1$ thì với mọi $N$ nguyên tố cùng nhau với $m$, tồn tại $n$ để $n^k\equiv N\pmod m$.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>(a) và (b) suy ra trực tiếp. (c) Chọn $e\in\mathbb{N}^*$ với $ke\equiv1\pmod{\varphi(m)}$ và lấy $n=N^e$.</p></details>
<p><b>Định lí 5.3 (Khi $a$ không nguyên tố cùng nhau với $m$).</b> Với mọi $a,m\in\mathbb{N}^*$ và mọi $n$ đủ lớn (chỉ cần $n\ge v_p(m)$ với mọi ước nguyên tố $p$ của $m$): $a^{n+\varphi(m)}\equiv a^n\pmod m$.</p>
<details><summary>Chứng minh</summary>
<p>Xét từng lũy thừa $p^k$, $k=v_p(m)$. Nếu $p\mid a$ thì hai vế đều chia hết cho $p^k$ khi $n\ge k$. Nếu $p\nmid a$ thì $a^{\varphi(p^k)}\equiv1\pmod{p^k}$ và $\varphi(p^k)\mid\varphi(m)$.</p></details>
<p><b>Định lí 5.4 (Ghép hai modulo).</b> Nếu $(a,b)=1$, $a,b\in\mathbb{N}^*$, thì $a^{\varphi(b)}+b^{\varphi(a)}\equiv1\pmod{ab}$. Tổng quát, cho $m_1,\dots,m_k$ đôi một nguyên tố cùng nhau, $M=m_1\cdots m_k$, $t_i=\frac M{m_i}$, thì
$$t_1^{\varphi(m_1)}+t_2^{\varphi(m_2)}+\dots+t_k^{\varphi(m_k)}\equiv1\pmod M.$$</p>
<details><summary>Chứng minh</summary>
<p>Theo modulo $m_i$: $t_i^{\varphi(m_i)}\equiv1$, còn $m_i\mid t_j$ khi $j\ne i$. Vậy tổng $\equiv1$ theo từng $m_i$, do đó theo $M$. Với $k=2$, $m_1=b$, $m_2=a$ ta được ý đầu.</p></details>
<p class="ws-sub" style="margin-top:22px">II. Bài tập</p>
<p>Dấu (★) chỉ bài khó.</p>
<p class="ws-sub" style="margin-top:18px">Dạng 1. Tính số dư, chữ số tận cùng</p>
<ol class="ws">
<li><ol class="ws-p">
<li>Chứng minh $109^{345}\equiv1\pmod{14}$.</li>
<li>Tìm số dư của $2^{100000}$ khi chia cho $77$.</li>
<li>Chứng minh $1776^{1492!}\equiv1376\pmod{2000}$.</li>
<li>Chứng minh $51\mid10^{32n+9}-7$.</li>
</ol></li>
<li>(★) Tìm hai chữ số tận cùng của $\left\lfloor \left(\sqrt{29}+\sqrt{21}\right)^{2000}\right\rfloor $.</li>
<li><ol class="ws-p">
<li>Chứng minh $n\mid(4-2)(4^2-2^2)\cdots(4^{n-1}-2^{n-1})$ với mọi $n\ge2$.</li>
<li>Cho $n\in\mathbb{N}^*$ chẵn. Chứng minh $n^2-1\mid2^{n!}-1$.</li>
</ol></li>
<li>Cho $p$ nguyên tố, $a\in\mathbb{N}^*$, $(a,p!)=1$. Chứng minh $p!\mid a^{(p-1)!}-1$.</li>
<li><ol class="ws-p">
<li>Cho $4n+1$ là số nguyên tố. Chứng minh $4n+1\mid n^{2n}-1$.</li>
<li>Cho $n > 1$ và $(a,n)=(a-1,n)=1$. Chứng minh $n\mid1+a+a^2+\dots+a^{\varphi(n)-1}$.</li>
</ol></li>
<li>Cho $n\ge2$. Chứng minh $n$ lẻ khi và chỉ khi $n\mid1^n+2^n+\dots+(n-1)^n$.</li>
<li><ol class="ws-p">
<li>Tìm hai cặp số nguyên dương $(x,y)$, $x,y < 30$, đều không chia hết cho $30$ và không nguyên tố cùng nhau với $30$, thỏa mãn $x^3+y^7\equiv1\pmod{30}$.</li>
<li>Chỉ ra $x,y$ không nguyên tố cùng nhau với $35$ để $x^{17}+y^{19}\equiv1\pmod{35}$.</li>
<li>Chỉ ra $x,y,z,t$ không chia hết cho $60$ để $x^4+y^4+z^4\equiv t^4\pmod{60}$.</li>
</ol></li>
</ol>
<p class="ws-sub" style="margin-top:18px">Dạng 2. Chọn số mũ để chứng minh tồn tại</p>
<ol class="ws" style="counter-reset:bai 7">
<li><ol class="ws-p">
<li>Cho $n$ lẻ, không chia hết cho $5$. Chứng minh $n$ có một bội gồm toàn chữ số $1$.</li>
<li>Chứng minh mọi $n\in\mathbb{N}^*$ có một bội với tổng các chữ số đúng bằng $n$.</li>
</ol></li>
<li><ol class="ws-p">
<li>Chứng minh dãy $2^n-3$ ($n\ge2$) chứa vô hạn số hạng đôi một nguyên tố cùng nhau.</li>
<li>Cho $a > 1$. Chứng minh điều tương tự cho dãy $a^{n+1}+a^n-1$ ($n\ge1$).</li>
</ol></li>
<li>Cho $a,b\in\mathbb{N}^*$. Chứng minh cấp số cộng $\{ak+b:\ k=0,1,2,\dots\}$ có vô hạn số hạng có cùng tập các ước nguyên tố.</li>
<li>Tìm các chữ số $z$ sao cho với mỗi $k\in\mathbb{N}^*$ tồn tại $n\in\mathbb{N}^*$ để $n^9$ có ít nhất $k$ chữ số tận cùng đều bằng $z$.</li>
<li>(IMO Shortlist 2003) Tìm $k$ nhỏ nhất để có các số nguyên $x_1,\dots,x_k$ thỏa mãn $x_1^3+\dots+x_k^3=2002^{2002}$.</li>
<li>Cho $m,n > 1$ và $(m,n-1)=(m,n)=1$. Xét dãy $n_1=mn+1$, $n_{k+1}=n\cdot n_k+1$. Chứng minh $m-1$ số hạng đầu không thể đều là số nguyên tố.</li>
<li>(★) (USA TST 2007) Có tồn tại hay không các số nguyên dương $a,b$ sao cho $a\nmid b^n-n$ với mọi $n\in\mathbb{N}^*$?</li>
<li>(★) Chứng minh có vô số $n\in\mathbb{N}^*$ sao cho $n\mid2^{\sigma(n)}-1$, với $\sigma(n)$ là tổng các ước dương của $n$.</li>
</ol>
<p class="ws-sub" style="margin-top:18px">Dạng 3. Cấp và các tính chất chia hết của phi hàm Euler</p>
<ol class="ws" style="counter-reset:bai 15">
<li>Cho $n > 1$. Chứng minh $n\mid\varphi(n^n-1)$ và $2n\mid\varphi(n^n+1)$.</li>
<li>(★) Cho $n\in\mathbb{N}^*$ và $p_1,\dots,p_k$ là tất cả các ước nguyên tố của $n^n+1$. Chứng minh $n\mid(p_1-1)(p_2-1)\cdots(p_k-1)$.</li>
<li>(Balkan Shortlist 2016) Tìm tất cả $n\in\mathbb{N}^*$ sao cho $1^{\varphi(n)}+2^{\varphi(n)}+\dots+n^{\varphi(n)}$ nguyên tố cùng nhau với $n$.</li>
<li>Tìm tất cả $n\in\mathbb{N}^*$ sao cho:
<ol class="ws-p">
<li>$\varphi(n)=2p$, với $p > 3$ là số nguyên tố cho trước;</li>
<li>$4\mid\varphi(n)$;</li>
<li>$\varphi(n)\mid n$;</li>
<li>$\varphi(n)$ là lũy thừa của $2$.</li>
</ol></li>
<li>(★) Cho $n > 1$. Chứng minh $n$ nguyên tố khi và chỉ khi $\varphi(n)\mid n-1$ và $n+1\mid\sigma(n)$.</li>
<li>(JBMO Shortlist 2024) Tìm các cặp số nguyên tố phân biệt $(p,q)$ sao cho $q^p\mid p+p^q+p^{q^p}$.</li>
</ol>`,
    hint: R`<b>Gợi ý chung cho các bài tập</b>
<ol>
<li>Tách modulo thành các thừa số nguyên tố cùng nhau. (b) Đáp số $23$. (c) $2000=16\cdot125$. (d) $51=3\cdot17$.</li>
<li>Đặt $\alpha=(\sqrt{29}+\sqrt{21})^2$, $\beta=(\sqrt{29}-\sqrt{21})^2$ và lập hệ thức truy hồi cho $u_k=\alpha^k+\beta^k$. Đáp số $51$.</li>
<li>(a) Viết $n=2^km$ với $m$ lẻ, chú ý thừa số ứng với $i=\varphi(m)$. (b) $\varphi(n\pm1)\le n$.</li>
<li>Xét từng lũy thừa nguyên tố $q^e$ trong $p!$ và chứng minh $\varphi(q^e)\mid(p-1)!$.</li>
<li>(a) Đặt $p=4n+1$, dùng $4n\equiv-1\pmod p$. (b) Nhân tổng với $a-1$.</li>
<li>$n$ lẻ: ghép $i^n+(n-i)^n$. $n$ chẵn: viết $n=2^km$ với $m$ lẻ và xét modulo $2^k$.</li>
<li>Tách modulo thành $ab$ với $(a,b)=1$, chọn $x\equiv1\pmod a$, $x\equiv0\pmod b$ và $y$ ngược lại (xem Định lí 5.4).</li>
<li>(a) Xét $10^{\varphi(9n)}-1$. (b) Lấy tổng của $n$ lũy thừa phân biệt của $10$ cùng dư $1$ theo phần nguyên tố cùng nhau với $10$ của $n$, rồi nhân với một lũy thừa của $10$.</li>
<li>Giả sử đã có $k$ số hạng với tích $M$; chọn $n$ là bội đủ lớn của $\varphi(M)$.</li>
<li>Đặt $d=(a,b)$, $a=da_1$, $b=db_1$ và xét các lũy thừa của $a_1+b_1$ theo modulo $a_1$.</li>
<li>Với $z\in\{1,3,7,9\}$ dùng Hệ quả 5.2(c); các chữ số khác xét số mũ của $2$ và $5$. Đáp số $z\in\{0,1,3,7,9\}$.</li>
<li>Xét modulo $9$, và chú ý $2002=10^3+10^3+1+1$. Đáp số $k=4$.</li>
<li>Tìm công thức của $n_k$. Lấy $p$ là một ước nguyên tố của $m$ và xét $n_{p-1}$.</li>
<li>Đáp số: không. Quy nạp mạnh theo $a$ rằng có vô hạn $n$ để $a\mid b^n-n$, dùng $\varphi(a) < a$ và Định lí 5.3.</li>
<li>Thử $n=2^{2^k}-1$, viết thành tích các số Fermat rồi chứng minh $2^k\mid\sigma(n)$.</li>
<li>Tìm cấp của $n$ theo modulo $n^n-1$ và $n^n+1$, rồi dùng Hệ quả 5.2(a).</li>
<li>Chứng minh cho từng lũy thừa nguyên tố $q^s$ trong $n$. Với $q=2$ dùng <a href="#bai-dinh-li-fermat-euler-wilson-2">Định lí 2.4</a>(b); với $q$ lẻ, đặt $x=n^{n/q^s}$ và tìm ước nguyên tố của $\frac{x^{q^j}+1}{x^{q^{j-1}}+1}$, $j=1,\dots,s$.</li>
<li>Với mỗi ước nguyên tố $p$ của $n$, tính tổng theo modulo $p$. Đáp số: các $n$ không có ước chính phương lớn hơn $1$.</li>
<li>Dùng công thức $\varphi(n)$ theo phân tích nguyên tố. Đáp số: (a) $n\in\{2p+1,4p+2\}$ nếu $2p+1$ nguyên tố, ngược lại không có. (b) Mọi $n$ trừ $1,2,4,q^a,2q^a$ với $q\equiv3\pmod4$ nguyên tố. (c) $n=1$, $n=2^a$, $n=2^a3^b$ ($a,b\ge1$). (d) $n=2^aq_1\cdots q_k$ với $q_i$ là các số nguyên tố Fermat phân biệt, $a,k\ge0$.</li>
<li>Chiều ngược: chỉ ra $n$ không có ước chính phương lớn hơn $1$ và lẻ (nếu $n\ne2$). Nếu $n$ có $k\ge2$ ước nguyên tố, chứng minh $\sigma(n)\ge2^{k-1}(n+1)$ rồi đánh giá $\frac{\sigma(n)}n$.</li>
<li>Xét modulo $q$ để có $q=3$, rồi dùng định lí Euler theo modulo $3^p$. Đáp số $(2,3)$.</li>
</ol>`,
    solution: ""
  },
  {
    id: "dinh-li-fermat-euler-wilson-6", date: "2026-12-22", cat: "vmo", topic: "so-hoc", level: "VMO",
    title: R`Các định lí Fermat, Euler, Wilson (Phần 6): Thương Fermat (nâng cao)`,
    excerpt: R`Thương Fermat $\frac{a^{p-1}-1}{p}$ và các đồng dư theo modulo $p^2$ (kèm chứng minh); 5 bài tập.`,
    problem: R`<p><b>Quy ước.</b> Chữ $p,q,r$ khi không nói gì thêm là số nguyên tố; HTDĐĐ, HTDTG là hệ thặng dư đầy đủ, hệ thặng dư thu gọn.</p>
<p class="ws-sub">I. Lý thuyết</p>
<p>Trong mục này $p$ là số nguyên tố lẻ. Kí hiệu $\frac1i$ là nghịch đảo của $i$ modulo $p$. Vì $i\mapsto\frac1i$ là hoán vị của HTDTG nên $\sum_{i=1}^{p-1}\frac1i\equiv0\pmod p$.</p>
<p><b>Định nghĩa 6.1.</b> Cho $p\nmid a$. Số nguyên $q_p(a)=\dfrac{a^{p-1}-1}p$ gọi là <i>thương Fermat</i> của $a$. (Tổng quát, với $(a,m)=1$, đặt $q_m(a)=\frac{a^{\varphi(m)}-1}m$.)</p>
<p><b>Định lí 6.1.</b> Cho $p\nmid ab$, $k\in\mathbb{Z}$. Khi đó theo modulo $p$:</p>
<ol class="ws-p">
<li>$q_p(ab)\equiv q_p(a)+q_p(b)$;</li>
<li>$q_p(a+kp)\equiv q_p(a)-\dfrac ka$.</li>
</ol>
<details><summary>Chứng minh</summary>
<p>(a) $(ab)^{p-1}-1=(a^{p-1}-1)(b^{p-1}-1)+(a^{p-1}-1)+(b^{p-1}-1)$ và số hạng đầu chia hết cho $p^2$. (b) $(a+kp)^{p-1}\equiv a^{p-1}+(p-1)kp\,a^{p-2}\pmod{p^2}$, và $(p-1)k\,a^{p-2}\equiv-\frac ka\pmod p$.</p></details>
<p><b>Định lí 6.2.</b> Với $1\le i\le p-1$: $\dfrac1p\dbinom pi\equiv\dfrac{(-1)^{i-1}}i\pmod p$.</p>
<details><summary>Chứng minh</summary>
<p>$\frac1p\binom pi=\frac1i\binom{p-1}{i-1}$ và $\binom{p-1}{i-1}\equiv(-1)^{i-1}\pmod p$.</p></details>
<p><b>Định lí 6.3.</b> Theo modulo $p$:</p>
<ol class="ws-p">
<li>$\dfrac{a^p-a}p\equiv\displaystyle\sum_{i=1}^{p-1}\frac1i\left\lfloor \frac{ia}p\right\rfloor $ với $a\in\mathbb{N}^*$, $p\nmid a$;</li>
<li>$\dfrac{2^p-2}p\equiv\displaystyle\sum_{i=1}^{p-1}\frac{(-1)^{i-1}}i\equiv-\sum_{i=1}^{\frac{p-1}2}\frac1i$;</li>
<li>$\dfrac{2^{p-1}-1}p\equiv-\dfrac13\displaystyle\sum_{0 < i < \frac p4}\frac1i$ và $\dfrac{3^p-3}p\equiv-2\displaystyle\sum_{0 < i < \frac p3}\frac1i$ (với $p > 3$).</li>
</ol>
<details><summary>Chứng minh</summary>
<p>(a) Viết $ia=p\left\lfloor \frac{ia}p\right\rfloor +r_i$. Khi $i$ chạy qua $1,\dots,p-1$ thì $r_i$ cũng vậy. Nhân lại, theo modulo $p^2$:
$$a^{p-1}(p-1)!=\prod_{i=1}^{p-1}\left(r_i+p\left\lfloor \tfrac{ia}p\right\rfloor \right)\equiv(p-1)!\left(1+p\sum_{i=1}^{p-1}\frac1{r_i}\left\lfloor \tfrac{ia}p\right\rfloor \right).$$
Vì $r_i\equiv ia$ nên $q_p(a)\equiv\sum\frac1{ia}\left\lfloor \frac{ia}p\right\rfloor $, nhân với $a$.</p>
<p>(b) Đồng dư đầu: $2^p-2=\sum_{i=1}^{p-1}\binom pi$ và Định lí 6.2. Đồng dư sau: tổng đan dấu bằng $\sum_{i=1}^{p-1}\frac1i-2\sum_{j=1}^{(p-1)/2}\frac1{2j}$.</p>
<p>(c) Đặt $A=\sum_{0 < i < p/4}\frac1i$, $B=\sum_{p/4 < i < p/2}\frac1i$. Thay $i$ bởi $p-i$, tổng các nghịch đảo trên $\left(\frac p2,\frac{3p}4\right)$ và $\left(\frac{3p}4,p\right)$ lần lượt là $-B$ và $-A$. Áp dụng (a) với $a=4$:
$$4q_p(4)\equiv B+2(-B)+3(-A)=-B-3A.$$
Mà $4q_p(4)\equiv8q_p(2)$, còn theo (b) thì $2q_p(2)\equiv-A-B$. Trừ vế: $6q_p(2)\equiv-2A$, suy ra công thức đầu. Công thức sau: áp dụng (a) với $a=3$, tổng nghịch đảo trên khoảng giữa $\left(\frac p3,\frac{2p}3\right)$ bằng $0$ do đối xứng, trên khoảng cuối nhân hệ số $2$.</p></details>
<p class="ws-sub" style="margin-top:22px">II. Bài tập</p>
<p>Dấu (★) chỉ bài khó.</p>
<ol class="ws">
<li>Cho $p$ nguyên tố lẻ. Chứng minh $p^2\mid2(2+p)^{p-1}-2^p+p$.</li>
<li>Cho $p$ nguyên tố lẻ. Chứng minh $\displaystyle\frac{2^p-2}p\equiv-\sum_{i=1}^{p-1}\frac{2^i}i\pmod p$.</li>
<li>(Putnam 1996) Cho $p > 3$ nguyên tố. Chứng minh $\displaystyle\sum_{0 < i < \frac{2p}3}\binom pi\equiv0\pmod{p^2}$.</li>
<li>(★) (ELMO 2009) Cho $p > 3$ nguyên tố, $a\in\mathbb{Z}$ với $p\mid a^3-1$, $p\nmid a-1$. Chứng minh $\displaystyle a-\frac{a^2}2+\frac{a^3}3-\dots-\frac{a^{p-1}}{p-1}\equiv0\pmod p$.</li>
<li>(★) (ELMO Shortlist 2011) Cho $p > 3$ nguyên tố. Chứng minh $\displaystyle\sum_{i=0}^{\frac{p-1}2}\binom pi3^i\equiv2^p-1\pmod{p^2}$.</li>
</ol>`,
    hint: R`<b>Gợi ý chung cho các bài tập</b>
<ol>
<li>Định lí 6.1(b) với $a=2$, $k=1$.</li>
<li>Khai triển $-1=(1-2)^p$ và dùng Định lí 6.2.</li>
<li>Dùng Định lí 6.2 để đưa về tổng các nghịch đảo, rồi dùng tính đối xứng $i\leftrightarrow p-i$.</li>
<li>Vế trái $\equiv\frac{(1+a)^p-1-a^p}p$. Có thể thay $a$ bởi $a^p$ để có $a^3\equiv1\pmod{p^2}$.</li>
<li>Đặt $s=\sqrt{-3}$ và đưa tổng về $\frac{2-(1-s)^p-(1+s)^p}p$; biểu diễn $1\pm s$ qua căn bậc ba của đơn vị.</li>
</ol>`,
    solution: ""
  },
  {
    id: "diem-humpty-dumpty-1", date: "2026-12-11", cat: "vmo", topic: "hinh-hoc", level: "VMO", puzzle: false,
    tex: "tai-lieu/diem-humpty-dumpty.tex",
    title: R`Điểm Humpty – Dumpty (Phần 1): Định nghĩa và tính chất`,
    excerpt: R`Định nghĩa điểm $A$-Humpty $P_A$ và điểm $A$-Dumpty $Q_A$ của tam giác $ABC$; 7 tính chất của điểm Humpty và 6 tính chất của điểm Dumpty kèm chứng minh.`,
    problem: R`<p style="font-size:14px;color:var(--muted)">Theo chuyên đề <i>Điểm Humpty – Dumpty và ứng dụng</i>. Phần 1 gồm định nghĩa và các tính chất (chứng minh để trong mục thu gọn); bài toán ứng dụng và bài tập ở <a href="#bai-diem-humpty-dumpty-2">Phần 2</a>.</p>
<p>Các đề thi học sinh giỏi gần đây rất hay khai thác những điểm đặc biệt của tam giác. Hai điểm Humpty và Dumpty xuất hiện ở VMO 2021, Việt Nam TST 2016, Iran TST 2018, Turkey TST 2019… Chẳng hạn <b>Bài 7, VMO 2021</b>: <i>Cho tam giác nhọn không cân $ABC$ nội tiếp đường tròn $(O)$. Gọi $D$ là giao điểm của hai tiếp tuyến của $(O)$ tại $B$ và $C$. Đường tròn đi qua $A$ và tiếp xúc với $BC$ tại $B$ cắt trung tuyến đi qua $A$ của tam giác $ABC$ tại $G$. Cho $BG$, $CG$ lần lượt cắt $CD$, $BD$ tại $E$, $F$. Đường thẳng đi qua trung điểm của $BE$ và $CF$ lần lượt cắt $BF$, $CE$ tại $M$, $N$. Chứng minh rằng các điểm $A$, $D$, $M$, $N$ cùng thuộc một đường tròn.</i></p>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h01.png" width="408" alt="Hình: Bài 7 VMO 2021" loading="lazy">
<p>Ở bài toán này, $G$ chính là điểm $A$-Humpty của tam giác $ABC$; dùng các tính chất của điểm Humpty, bài toán được giải gọn gàng.</p>

<p class="ws-sub">I. Điểm Humpty</p>
<p><b>Định nghĩa.</b> Cho tam giác $ABC$. Điểm $P_A$ nằm trong tam giác thỏa mãn $\angle P_AAB = \angle P_ABC$ và $\angle P_AAC = \angle P_ACB$ được gọi là <b>điểm $A$-Humpty</b> của tam giác $ABC$. Các điểm $B$-Humpty, $C$-Humpty được định nghĩa tương tự.</p>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h03.png" width="352" alt="Hình: Điểm A-Humpty" loading="lazy">

<p><b>Tính chất 1.</b> $P_A$ là giao điểm thứ hai của hai đường tròn $(\omega_1)$ đi qua $A$, tiếp xúc với $BC$ tại $B$ và $(\omega_2)$ đi qua $A$, tiếp xúc với $BC$ tại $C$.</p>
<details><summary>Chứng minh</summary>
<p>Gọi $P$ là giao điểm thứ hai của $(\omega_1)$ và $(\omega_2)$. Theo góc tạo bởi tiếp tuyến và dây cung, $\angle PAB = \angle PBC$ (cùng chắn cung $BP$ của $(\omega_1)$) và $\angle PAC = \angle PCB$ (cùng chắn cung $CP$ của $(\omega_2)$). Vậy $P \equiv P_A$.</p></details>

<p><b>Tính chất 2.</b> $P_A$ là giao điểm thứ hai của đường tròn $(BHC)$ và đường tròn đường kính $AH$ ($H$ là trực tâm tam giác $ABC$).</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h04.png" width="186" alt="Hình: Tính chất 2" loading="lazy">
<p>Gọi $P$ là giao điểm thứ hai của hai đường tròn, $E$ là giao điểm của $CH$ với $AB$ ($E$ thuộc đường tròn đường kính $AH$). Ta có
$$\angle PBC = \angle PHC = 180^\circ - \angle PHE = \angle PAE = \angle PAB.$$
Tương tự $\angle PCB = \angle PAC$, nên $P \equiv P_A$.</p></details>

<p><b>Tính chất 3.</b> $P_A$ thuộc trung tuyến $AM$ của tam giác $ABC$. Hơn nữa $HP_A \perp AM$.</p>
<p><i>Nhận xét.</i> Đường thẳng $AM$ cắt $(BHC)$ tại $A'$ với $ABA'C$ là hình bình hành, và $HA'$ là đường kính của $(BHC)$.</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h05.png" width="225" alt="Hình: Tính chất 3" loading="lazy">
<p>Gọi $A'$ là điểm sao cho $ABA'C$ là hình bình hành ($A'$ đối xứng với $A$ qua $M$). Ta có $\angle BA'C = \angle BAC = 180^\circ - \angle BHC$ nên $A' \in (BHC)$.</p>
<p>Vì $BH \perp AC$ và $BA' \parallel AC$ nên $\angle HBA' = 90^\circ$, do đó $HA'$ là đường kính của $(BHC)$, suy ra $\angle HP_AA' = 90^\circ$. Mặt khác $\angle AP_AH = 90^\circ$ (Tính chất 2). Vậy $\angle AP_AH + \angle HP_AA' = 180^\circ$, tức $P_A \in AA'$, hay $P_A$ thuộc $AM$.</p></details>

<p><b>Tính chất 4.</b> $P_A$, $P_B$, $P_C$ cùng nằm trên đường tròn đường kính $GH$ ($G$, $H$ là trọng tâm và trực tâm tam giác $ABC$).</p>
<details><summary>Chứng minh</summary>
<p>Theo Tính chất 3, $P_A$ nằm trên đường thẳng $AG$ và $HP_A \perp AG$, nên $\angle HP_AG = 90^\circ$. Tương tự với $P_B$, $P_C$.</p></details>

<p><b>Tính chất 5.</b> Gọi $AD$ ($D \in (O)$, $(O)$ là đường tròn ngoại tiếp tam giác $ABC$) là đường đối trung của góc $BAC$ và $P$ là trung điểm của $AD$. Khi đó</p>
<ol class="ws-p"><li>$BP$ và $BP_A$ là cặp đường đẳng giác của góc $ABC$;</li>
<li>$D$ và $P_A$ đối xứng với nhau qua $BC$.</li></ol>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h06.png" width="195" alt="Hình: Tính chất 5" loading="lazy">
<p>a) Vì $AD$ là đường đối trung nên $ABDC$ là tứ giác điều hòa; do đó $BC$ là đường đối trung của tam giác $ABD$, còn $BP$ là trung tuyến của tam giác đó. Suy ra $\angle ABP = \angle CBD$. Mặt khác, vì trung tuyến $AM$ và đường đối trung $AD$ đẳng giác,
$$\angle CBD = \angle CAD = \angle BAM = \angle BAP_A = \angle CBP_A.$$
Vậy $\angle ABP = \angle CBP_A$.</p>
<p>b) Theo a), $\angle CBD = \angle CBP_A$; tương tự $\angle BCD = \angle BCP_A$. Hai tam giác $BCD$ và $BCP_A$ bằng nhau (g.c.g) và nằm khác phía đối với $BC$, nên $BC$ là trung trực của $DP_A$.</p></details>

<p><b>Tính chất 6.</b> Phân giác trong của hai góc $BAC$ và $BP_AC$ cắt nhau tại một điểm trên $BC$; nói cách khác
$$\frac{P_AB}{P_AC} = \frac{AB}{AC}.$$</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h07.png" width="298" alt="Hình: Tính chất 6" loading="lazy">
<p>Gọi $K$, $X$, $Y$ lần lượt là tâm của $(BCP_A)$, $(\omega_1)$, $(\omega_2)$.</p>
<p>$KX$ là trung trực của $BP_A$ nên $\angle XKP_A = \tfrac12\angle BKP_A = \angle BCP_A$ và $\angle KXP_A = \tfrac12 \angle BXP_A = \angle BAP_A = \angle CBP_A$. Do đó $\triangle P_AXK \sim \triangle P_ABC$. Tương tự $\triangle P_AKY \sim \triangle P_ABC$. Từ hai cặp tam giác đồng dạng suy ra
$$\frac{KX}{KY} = \frac{P_AB}{P_AC}. \quad (*)$$</p>
<p>Mặt khác $\angle KXY = \tfrac12\angle AXB = \angle ABC$ và $\angle KYX = \tfrac12\angle AYC = \angle ACB$, nên $\triangle KXY \sim \triangle ABC$, suy ra $\dfrac{KX}{KY} = \dfrac{AB}{AC}$. Kết hợp với $(*)$ ta có điều phải chứng minh.</p></details>
<p><i>Nhận xét.</i> Gọi $R$, $R_1$, $R_2$ là bán kính của $(ABC)$, $(\omega_1)$, $(\omega_2)$ thì $R^2 = R_1R_2$. Điểm $P_A$ nằm trên đường tròn $A$-Apollonius của tam giác $ABC$.</p>

<p><b>Tính chất 7.</b> Cho tam giác $ABC$ có $AD$ là đường đối trung ($D \in BC$). Đường thẳng qua $D$ vuông góc với $BC$ cắt trung tuyến $AM$ tại $S$; đường thẳng qua $S$ song song với $BC$ cắt $AB$, $AC$ lần lượt tại $F$, $E$. Khi đó $BE$ và $CF$ cắt nhau tại $P_A$.</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h08.png" width="260" alt="Hình: Tính chất 7" loading="lazy">
<p>Làm ngược lại: gọi $E$, $F$ là giao điểm của $BP_A$ với $AC$ và $CP_A$ với $AB$; $S = EF \cap AM$; $D$ là hình chiếu của $S$ trên $BC$. Ta chứng minh $AD$ là đường đối trung.</p>
<p>Gọi $K$ là điểm đối xứng với $P_A$ qua $BC$; theo Tính chất 5, $AK$ là đường đối trung. Vì $BE$, $CF$, $AM$ đồng quy tại $P_A$ nên $(A, P_A; S, M) = -1$. Mà $DS \perp DM$ nên $DS$ là phân giác của góc $ADP_A$.</p>
<p>Gọi $K'$ là điểm trên $AD$ sao cho $K'P_A \parallel SD$. Từ $D(K', P_A; S, M) = -1$ và $K'P_A \parallel DS$ suy ra $DM$ đi qua trung điểm của $K'P_A$. Mà $K'P_A \perp BC$ nên $K'$ đối xứng với $P_A$ qua $BC$, tức $K' \equiv K$. Vậy $AD$ là đường đối trung.</p></details>

<p class="ws-sub">II. Điểm Dumpty</p>
<p><b>Định nghĩa.</b> Cho tam giác $ABC$. Điểm $Q_A$ thỏa mãn $\angle Q_AAB = \angle Q_ACA$ và $\angle Q_ABA = \angle Q_AAC$ được gọi là <b>điểm $A$-Dumpty</b> của tam giác $ABC$. Các điểm $B$-Dumpty, $C$-Dumpty được định nghĩa tương tự.</p>

<p><b>Tính chất 1.</b> $Q_A$ là giao điểm thứ hai của đường tròn $(\omega_1)$ đi qua $A$, $C$ và tiếp xúc với $AB$ tại $A$ với đường tròn $(\omega_2)$ đi qua $A$, $B$ và tiếp xúc với $AC$ tại $A$.</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h14.png" width="344" alt="Hình: Tính chất 1 điểm Dumpty" loading="lazy">
<p>Gọi $Q$ là giao điểm thứ hai của $(\omega_1)$ và $(\omega_2)$. Theo góc tạo bởi tiếp tuyến và dây cung, $\angle QAB = \angle QCA$ (chắn cung $AQ$ của $(\omega_1)$) và $\angle QBA = \angle QAC$ (chắn cung $AQ$ của $(\omega_2)$). Vậy $Q \equiv Q_A$.</p></details>

<p><b>Tính chất 2.</b> $AQ_A$ là đường đối trung của tam giác $ABC$.</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h15.png" width="272" alt="Hình: Tính chất 2 điểm Dumpty" loading="lazy">
<p>Qua $A$ kẻ đường thẳng song song với $BC$, cắt $(\omega_2)$, $(\omega_1)$ lần lượt tại $E$, $F$; gọi $P$ là giao điểm của $BE$ và $CF$. Ta chứng minh $PB$, $PC$ là tiếp tuyến của $(O)$ và $A$, $Q_A$, $P$ thẳng hàng.</p>
<p>Vì $EA \parallel BC$ và $AC$ tiếp xúc với $(\omega_2)$ nên $\angle PBC = \angle BEA = \angle BAC$, do đó $PB$ là tiếp tuyến của $(O)$. Tương tự $\angle PCB = \angle CFA = \angle BAC$ nên $PC$ là tiếp tuyến của $(O)$; tam giác $PBC$ cân tại $P$ và $BCFE$ là hình thang cân.</p>
<p>Áp dụng định lý Miquel cho tam giác $PEF$ với $B \in PE$, $C \in PF$, $A \in EF$: hai đường tròn $(EBA) = (\omega_2)$ và $(FCA) = (\omega_1)$ cắt nhau tại $Q_A$ nên $B, P, C, Q_A$ cùng thuộc một đường tròn. Khi đó
$$\angle BQ_AP = \angle BCP = \angle BEF = 180^\circ - \angle BQ_AA,$$
nên $A$, $Q_A$, $P$ thẳng hàng. Vậy $AQ_A$ đi qua giao điểm hai tiếp tuyến tại $B$, $C$, tức là đường đối trung.</p>
<p><i>Cách khác:</i> có thể chứng minh $A$, $Q_A$, $P$ thẳng hàng bằng định lý Reim cho hai đường tròn $(\omega_2)$, $(BPCQ_A)$ (dùng $AE \parallel BC$).</p></details>

<p><b>Tính chất 3.</b> $\dfrac{Q_AB}{Q_AC} = \dfrac{AB^2}{AC^2}$.</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h16.png" width="220" alt="Hình: Tính chất 3 điểm Dumpty" loading="lazy">
<p>Theo định nghĩa, $\triangle Q_ABA \sim \triangle Q_AAC$, nên
$$\frac{Q_AB}{Q_AA} = \frac{AB}{AC}, \qquad \frac{Q_AA}{Q_AC} = \frac{AB}{AC} \;\Rightarrow\; \frac{Q_AB}{Q_AC} = \frac{AB^2}{AC^2}.$$</p></details>
<p><i>Nhận xét.</i> Từ hai tam giác đồng dạng, $\angle AQ_AB = \angle AQ_AC$, nên đường thẳng $AQ_A$ chứa phân giác trong của góc $BQ_AC$ và $\angle BQ_AC = 2\angle BAC$.</p>

<p><b>Tính chất 4.</b> Gọi $Q$ là giao điểm thứ hai của $AQ_A$ với $(O)$. Khi đó $Q_A$ là trung điểm của $AQ$.</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h17.png" width="254" alt="Hình: Tính chất 4 điểm Dumpty" loading="lazy">
<p>Gọi $Q$ là điểm đối xứng với $A$ qua $Q_A$ (khi đó $Q$ nằm trên đường thẳng $AQ_A$); ta chứng minh $Q \in (O)$. Từ $\triangle Q_ABA \sim \triangle Q_AAC$ ta có $Q_AA^2 = Q_AB \cdot Q_AC$, tức $Q_AQ^2 = Q_AB \cdot Q_AC$. Theo nhận xét ở Tính chất 3, $\angle BQ_AQ = \angle QQ_AC = \angle BAC$. Do đó $\triangle Q_ABQ \sim \triangle Q_AQC$, suy ra $\angle Q_AQC = \angle Q_ABQ$. Khi đó
$$\angle BQC = \angle BQQ_A + \angle Q_ABQ = 180^\circ - \angle BQ_AQ = 180^\circ - \angle BAC,$$
nên $Q \in (O)$, tức $Q$ chính là giao điểm thứ hai của $AQ_A$ với $(O)$.</p></details>

<p><b>Tính chất 5.</b> $Q_A$ là giao điểm thứ hai của đường tròn $(BOC)$ và đường tròn đường kính $AO$ (tam giác $ABC$ nhọn).</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h18.png" width="308" alt="Hình: Tính chất 5 điểm Dumpty" loading="lazy">
<p>Theo Tính chất 4, $Q_A$ là trung điểm của dây $AQ$ nên $OQ_A \perp AQ_A$, tức $Q_A$ thuộc đường tròn đường kính $AO$.</p>
<p>Theo nhận xét ở Tính chất 3, $\angle BQ_AC = 2\angle BAC = \angle BOC$, nên $Q_A \in (BOC)$.</p></details>
<p><i>Nhận xét.</i> Gọi $Y$, $Z$ là trung điểm của $AB$, $AC$ thì $A$, $Q_A$, $O$, $Y$, $Z$ cùng nằm trên một đường tròn. Gọi $L$ là điểm Lemoine của tam giác $ABC$ thì $Q_A$, $Q_B$, $Q_C$ nằm trên đường tròn đường kính $OL$.</p>

<p><b>Tính chất 6.</b> Gọi $AD$ là đường cao của tam giác $ABC$ ($D \in BC$); $M$, $N$ lần lượt là trung điểm của $AB$, $AC$. Khi đó $DQ_A$ đi qua trung điểm của $MN$.</p>
<details><summary>Chứng minh</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h19.png" width="292" alt="Hình: Tính chất 6 điểm Dumpty" loading="lazy">
<p>Ký hiệu theo hình: $P$ là trung điểm của $BC$; $X$ là trung điểm của $MN$ (cũng là trung điểm của $AP$); $A'$ đối xứng với $A$ qua $D$; $A_1 \in (O)$ sao cho $AA_1 \parallel BC$ và $Y$ là trung điểm của $AA_1$; $K$ là giao điểm hai tiếp tuyến tại $B$, $C$ của $(O)$; đường đối trung $AK$ cắt $(O)$ lần thứ hai tại $E$, và $F$ là trung điểm của $AE$, tức $F \equiv Q_A$ (Tính chất 4).</p>
<p>$P$ nằm trên trung trực của $AA'$ (là $BC$) và trên trung trực của $AA_1$ (đi qua $O$, vuông góc với $BC$), nên $PA = PA' = PA_1$. Mà $\angle A'AA_1 = 90^\circ$ nên $A'$, $P$, $A_1$ thẳng hàng.</p>
<p>Tứ giác $ABEC$ điều hòa nên $A_1(A, E; B, C) = -1$; vì $A_1A \parallel BC$ nên $A_1E$ đi qua trung điểm $P$ của $BC$. Vậy $A'$, $E$, $P$, $A_1$ thẳng hàng.</p>
<p>Phép vị tự tâm $A$ tỉ số $\tfrac12$ biến $A'$, $E$, $P$, $A_1$ lần lượt thành $D$, $F$, $X$, $Y$. Vậy $D$, $F$, $X$ thẳng hàng, tức $DQ_A$ đi qua trung điểm $X$ của $MN$.</p></details>`
  },
  {
    id: "diem-humpty-dumpty-2", date: "2026-12-11", cat: "vmo", topic: "hinh-hoc", level: "VMO",
    tex: "tai-lieu/diem-humpty-dumpty.tex",
    title: R`Điểm Humpty – Dumpty (Phần 2): Bài toán ứng dụng và bài tập`,
    excerpt: R`10 bài toán ứng dụng (Romania, Brazil, ELMO, Iran TST, IMO 2014, USA TST…) có gợi ý ý chính và 11 bài tập tự luyện về điểm Humpty, Dumpty.`,
    problem: R`<p style="font-size:14px;color:var(--muted)">Định nghĩa và các tính chất xem ở <a href="#bai-diem-humpty-dumpty-1">Phần 1</a>. Ký hiệu: $P_A$ là điểm $A$-Humpty, $Q_A$ là điểm $A$-Dumpty, $H$ là trực tâm, $(O)$ là đường tròn ngoại tiếp tam giác $ABC$. Mỗi bài toán ứng dụng chỉ gợi ý ý chính; bấm “Gợi ý” để xem.</p>

<p class="ws-sub">I. Bài toán ứng dụng điểm Humpty</p>
<p><b>Bài toán 1</b> (Romania MO 2016). Cho hai đường tròn $(\omega_1)$ và $(\omega_2)$ cắt nhau tại $A$, $B$. Một tiếp tuyến chung của $(\omega_1)$ và $(\omega_2)$ (nằm về phía gần $B$) tiếp xúc với $(\omega_1)$, $(\omega_2)$ lần lượt tại $P$, $Q$. Gọi $C$ là điểm đối xứng của $B$ qua $PQ$. Chứng minh rằng $\angle CAP = \angle BAQ$.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h09.png" width="270" alt="Hình: Bài toán 1" loading="lazy">
<p>$B$ là điểm $A$-Humpty của tam giác $APQ$ (góc tạo bởi tiếp tuyến và dây cung). Theo Tính chất 5, điểm đối xứng $C$ của $B$ qua $PQ$ nằm trên đường đối trung từ $A$ của tam giác $APQ$, nên $AC$, $AB$ đẳng giác trong góc $PAQ$.</p></details>

<p><b>Bài toán 2</b> (Turkey Junior National Olympiad 2015). Cho tam giác $ABC$, $D$ là trung điểm của $BC$. Gọi $(\omega_1)$ là đường tròn đi qua $D$ và tiếp xúc với $AB$ tại $B$; $(\omega_2)$ là đường tròn đi qua $D$ và tiếp xúc với $AC$ tại $C$. Hai đường tròn cắt nhau tại $M$ (khác $D$). Gọi $M'$ là điểm đối xứng của $M$ qua $BC$. Chứng minh rằng $M'$ thuộc $AD$.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h10.png" width="296" alt="Hình: Bài toán 2" loading="lazy">
<p>Chứng minh $M \in (O)$ và $AM$ là đường đối trung của tam giác $ABC$ (tứ giác $ABMC$ điều hòa). Khi đó $M'$ là điểm $A$-Humpty (Tính chất 5b) nên nằm trên trung tuyến $AD$ (Tính chất 3).</p></details>

<p><b>Bài toán 3</b> (Brazil MO 2017). Cho tam giác nhọn $ABC$ có trực tâm $H$. Gọi $D$, $E$ lần lượt là giao điểm của $BH$ với $AC$, $CH$ với $AB$; $F$ là giao điểm thứ hai của $(ABC)$ với $(ADE)$. Chứng minh rằng phân giác trong của các góc $BFC$, $BHC$ và đường thẳng $BC$ đồng quy.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h11.png" width="404" alt="Hình: Bài toán 3" loading="lazy">
<p>Cần chứng minh $\dfrac{FB}{FC} = \dfrac{HB}{HC}$. Gọi $K = AF \cap BC$; khi đó $K$, $H$, $P_A$ thẳng hàng. Dùng các cặp tam giác đồng dạng $KBF \sim KAC$, $KCF \sim KAB$, $KBH \sim KP_AC$, $KCH \sim KP_AB$ cùng Tính chất 6 ($\frac{P_AB}{P_AC} = \frac{AB}{AC}$) để đưa cả hai tỉ số về $\dfrac{KB}{KC} \cdot \dfrac{P_AC}{P_AB}$.</p></details>

<p><b>Bài toán 4</b> (ELMO Shortlist 2013). Cho tam giác $ABC$, $D$ là điểm di động trên đường thẳng $BC$. Đường tròn $(ABD)$ cắt $AC$ tại $F$ (khác $A$); đường tròn $(ADC)$ cắt $AB$ tại $E$ (khác $A$). Chứng minh rằng $(AEF)$ luôn đi qua một điểm cố định khi $D$ di động.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h12.png" width="310" alt="Hình: Bài toán 4" loading="lazy">
<p>Điểm cố định là $P_A$. Gọi $K = BF \cap CE$ (điểm Miquel ứng với $D$, $E$, $F$) và $M$ là trung điểm $BC$. Chứng minh $K \in (BP_AC)$ (vì $\angle BKC = 180^\circ - A = \angle BHC$), rồi $D$, $M$, $K$, $P_A$ cùng thuộc một đường tròn; cộng góc suy ra $P_A \in (AEF)$.</p></details>

<p><b>Bài toán 5</b> (Iran TST 2018). Cho tam giác nhọn $ABC$ ($AB &lt; AC$) với $BE$, $CF$ là hai đường cao. Gọi $M$, $N$ lần lượt là giao điểm của phân giác trong góc $A$ với $EF$, $BC$; $P$ là điểm thỏa mãn $PM \perp EF$, $PN \perp BC$. Chứng minh rằng $AP$ đi qua trung điểm của $BC$.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h13.png" width="419" alt="Hình: Bài toán 5" loading="lazy">
<p>Quy về chứng minh $A$, $P$, $P_A$ thẳng hàng. Gọi $K = EF \cap BC$. Bổ đề: $K$, $H$, $P_A$ thẳng hàng ($K$ là tâm đẳng phương của đường tròn đường kính $AH$, đường tròn đường kính $BC$ và $(BHC)$), nên $\angle AP_AK = 90^\circ$. Tứ giác $AEP_AF$ điều hòa nên $P_AM$ là phân giác góc $EP_AF$; từ đó $P_A$ thuộc đường tròn đường kính $PK$ (đường tròn này đi qua $M$, $N$), nên $\angle KP_AP = 90^\circ$.</p></details>

<p class="ws-sub">II. Bài toán ứng dụng điểm Dumpty</p>
<p><b>Bài toán 6</b> (Macedonia National Olympiad 2017). Cho tam giác nhọn $ABC$ ($AB &lt; AC$) nội tiếp $(O)$. Gọi $D$ là hình chiếu vuông góc của $A$ lên $BC$, $M$ là trung điểm của $BC$. $BO$ và $CO$ lần lượt cắt $AD$ tại $E$, $F$. $P$ là giao điểm thứ hai của $(ABE)$ và $(ACF)$. Chứng minh rằng phân giác trong của góc $PAM$ đi qua tâm đường tròn nội tiếp tam giác $ABC$.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h20.png" width="366" alt="Hình: Bài toán 6" loading="lazy">
<p>Chứng minh $AB$ tiếp xúc với $(ACF)$ và $AC$ tiếp xúc với $(ABE)$ (cộng góc, dùng $\angle BAD = \angle OAC$). Khi đó $P$ là điểm $A$-Dumpty, nên $AP$ là đường đối trung, đẳng giác với trung tuyến $AM$.</p></details>

<p><b>Bài toán 7</b> (IMO 2014). Cho tam giác nhọn $ABC$ nội tiếp $(O)$. Lấy $P$, $Q$ thuộc cạnh $BC$ sao cho $\angle PAB = \angle BCA$ và $\angle CAQ = \angle ABC$. Lấy $M$ thuộc $AP$, $N$ thuộc $AQ$ sao cho $P$ là trung điểm của $AM$ và $Q$ là trung điểm của $AN$. Chứng minh rằng $BM$ và $CN$ cắt nhau tại một điểm nằm trên $(O)$.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h21.png" width="440" alt="Hình: Bài toán 7" loading="lazy">
<p>Gọi $K$, $L$ là trung điểm của $AB$, $AC$ và $X$ là điểm $A$-Dumpty; $K$, $L$, $X$ thuộc đường tròn đường kính $AO$. Vì $AB$ tiếp xúc với $(ACP)$ nên $P \in (ACX)$; tương tự $Q \in (ABX)$. Chứng minh $P$, $X$, $K$ thẳng hàng và $Q$, $X$, $L$ thẳng hàng, rồi dùng phép vị tự tâm $A$ tỉ số $2$.</p></details>

<p><b>Bài toán 8</b> (USA TST 2008). Cho tam giác $ABC$ có trọng tâm $G$. $P$ là điểm di động trên cạnh $BC$; $Q$, $R$ lần lượt thuộc $AC$, $AB$ sao cho $PQ \parallel AB$, $PR \parallel AC$. Chứng minh rằng đường tròn $(AQR)$ luôn đi qua một điểm cố định khi $P$ di động.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h22.png" width="292" alt="Hình: Bài toán 8" loading="lazy">
<p>$X$ là điểm $A$-Dumpty. Từ $\triangle XBA \sim \triangle XAC$ và $ARPQ$ là hình bình hành có $\dfrac{XB}{XA} = \dfrac{AB}{AC} = \dfrac{RB}{RP} = \dfrac{RB}{QA}$, cùng với $\angle XBR = \angle XAQ$, suy ra $\triangle XBR \sim \triangle XAQ$.</p></details>

<p><b>Bài toán 9</b> (Dutch IMO TST 2019). Cho tam giác nhọn $ABC$ nội tiếp $(O)$. $Q$ là điểm thuộc $(BOC)$ sao cho $OQ$ là đường kính. $M$ nằm trên $CQ$, $N$ nằm trên $BC$ sao cho $ANCM$ là hình bình hành. Chứng minh rằng giao điểm của $AQ$ và $MN$ nằm trên $(BOC)$.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h23.png" width="218" alt="Hình: Bài toán 9" loading="lazy">
<p>$Q$ là giao điểm hai tiếp tuyến tại $B$, $C$ của $(O)$ nên điểm $A$-Dumpty $X$ nằm trên $AQ$ và trên $(BOC)$. Chứng minh $X \in (ACM)$ và $X \in (ABN)$, rồi dùng hình bình hành để suy ra $X \in MN$.</p></details>

<p><b>Bài toán 10</b> (IMO Shortlist 2011). Cho tam giác $ABC$ cân tại $A$, $D$ là trung điểm của $AC$. Phân giác trong góc $BAC$ cắt $(BCD)$ tại $E$ ($E$ nằm trong tam giác $ABC$). Đường thẳng $BD$ cắt $(ABE)$ tại điểm thứ hai $F$. $AF$ cắt $BE$ tại $I$; $CI$ cắt $BD$ tại $K$. Chứng minh rằng $I$ là tâm đường tròn nội tiếp tam giác $KAB$.</p>
<details><summary>Gợi ý</summary>
<img class="fig" src="tai-lieu/hinh/humpty-dumpty/h24.png" width="311" alt="Hình: Bài toán 10" loading="lazy">
<p>Chứng minh $E$ là điểm $A$-Dumpty của tam giác $AIC$; khi đó với $A'$ đối xứng với $A$ qua $E$ thì $AIA'C$ nội tiếp (Tính chất 4). Tính góc để được $\angle AIK = 90^\circ + \tfrac12\angle ABK$, tức $I$ nằm trên phân giác góc $ABK$; làm tương tự với góc $BAK$.</p></details>

<p class="ws-sub">III. Bài tập — Điểm Humpty</p>
<ol class="ws">
<li>(Turkey EGMO TST 2019) Cho tam giác $ABC$ có $D$ là trung điểm của $BC$. $P$ là một điểm thuộc đoạn thẳng $AD$. Gọi $Q$ là giao điểm của phân giác trong hai góc $ABP$ và $ACP$. Chứng minh rằng nếu $BQ \perp CQ$ thì $Q$ nằm trên $AD$.</li>
<li>(IMO Shortlist 2008) Cho tam giác nhọn $ABC$ có $BE$, $CF$ là hai đường cao. Hai đường tròn cùng đi qua $A$, $F$ và tiếp xúc với $BC$ lần lượt tại $P$, $Q$ sao cho $B$ nằm giữa $C$ và $Q$. Chứng minh rằng hai đường thẳng $PE$ và $QF$ cắt nhau tại một điểm nằm trên đường tròn $(AEF)$.</li>
<li>(ELMO 2014) Cho tam giác $ABC$ nội tiếp $(O)$ và $H$ là trực tâm. Gọi $M$ là giao điểm thứ hai của đường tròn $(BOC)$ với đường tròn đường kính $AO$; $X$ là giao điểm thứ hai của $AM$ với $(BOC)$. Gọi $N$ là giao điểm thứ hai của $(BHC)$ với đường tròn đường kính $AH$; $Y$ là giao điểm thứ hai của $AN$ với $(BHC)$. Chứng minh rằng $MN \parallel XY$.</li>
<li>(USA TST 2005) Cho tam giác $ABC$ nội tiếp $(O)$. Điểm $P$ nằm trong tam giác thỏa mãn $\angle PCB = \angle PAC$, $\angle PBC = \angle PAB$. Gọi $Q$ là giao điểm của $BC$ với trung trực của đoạn $AP$. Chứng minh rằng $\angle AQP = 2\angle OQB$.</li>
<li>(Brazil MO 2015) Cho tam giác $ABC$ không đều có $H$, $G$ lần lượt là trực tâm và trọng tâm. Gọi $X$, $Y$, $Z$ lần lượt là các điểm nằm trên các cạnh $BC$, $CA$, $AB$ thỏa mãn $\angle AXB = \angle BYC = \angle CZA$. Gọi $P$ là giao điểm thứ hai của $(BXZ)$ và $(CXY)$. Chứng minh rằng $P$ nằm trên đường tròn đường kính $HG$.</li>
<li>(Sharygin 2015) Cho tam giác nhọn $ABC$ ($AB &lt; AC$) nội tiếp $(O)$. Gọi $A_1$, $B_1$, $C_1$ lần lượt là trung điểm của $BC$, $CA$, $AB$; $B_2$, $C_2$ lần lượt là trung điểm của $BA_1$, $CA_1$; $B_3$, $C_3$ lần lượt là điểm đối xứng của $C_1$ qua $B$ và của $B_1$ qua $C$. Chứng minh rằng hai đường tròn $(BB_2B_3)$ và $(CC_2C_3)$ cắt nhau tại một điểm nằm trên $(O)$.</li>
</ol>

<p class="ws-sub">IV. Bài tập — Điểm Dumpty</p>
<ol class="ws" style="counter-reset:bai 6">
<li>(Greece National Olympiad 2018) Cho tam giác nhọn $ABC$ ($AB &lt; AC &lt; BC$) nội tiếp $(O)$. Lấy $D$, $E$ lần lượt nằm trên cung nhỏ $AC$, $AB$. Gọi $K$ là giao điểm của $BD$ với $CE$; $N$ là giao điểm thứ hai của $(BKE)$ với $(CKD)$. Chứng minh rằng $A$, $K$, $N$ thẳng hàng khi và chỉ khi $K$ thuộc đường đối trung trong góc $A$ của tam giác $ABC$.</li>
<li>Cho tam giác $ABC$. $T$ là điểm nằm trong tam giác thỏa mãn $AT$, $BT$, $CT$ lần lượt là các đường đối trung của các tam giác $BTC$, $CTA$, $ATB$. Gọi $D$, $E$, $F$ nằm trên các tia $AT$, $BT$, $CT$ thỏa mãn $TD = 2AT$, $TE = 2BT$, $TF = 2CT$. Chứng minh rằng $T$ là tâm đẳng phương của ba đường tròn $(BCD)$, $(CAE)$, $(ABF)$.</li>
<li>(Iran TST 2019) Cho tam giác $ABC$ có $\angle A = 60^\circ$. Về phía ngoài tam giác dựng hai tam giác đều $ABK$ và $ACL$. $CK$ cắt $AB$ tại $S$, $BL$ cắt $AC$ tại $R$, $BL$ cắt $CK$ tại $T$. Chứng minh rằng tâm đẳng phương của ba đường tròn $(BSK)$, $(CLR)$, $(BTC)$ nằm trên trung tuyến xuất phát từ $A$ của tam giác $ABC$.</li>
<li>(Serbia National Olympiad 2013) Cho tam giác nhọn $ABC$ nội tiếp $(O)$. Gọi $M$, $N$, $P$ lần lượt là trung điểm của $BC$, $CA$, $AB$. Giả sử $(BOC)$ cắt $(MNP)$ tại hai điểm $X$, $Y$ nằm trong tam giác $ABC$. Chứng minh rằng $\angle BAX = \angle CAY$.</li>
<li>(Canada MO 2019) Cho tam giác nhọn $ABC$ nội tiếp $(O)$, có trực tâm $H$. Đường tròn $(I)$ có tâm nằm trên đường thẳng $AH$, đi qua $A$ và cắt $AB$, $AC$ lần lượt tại $P$, $Q$ (khác $A$) sao cho $AP \cdot AQ = BP \cdot CQ$. Chứng minh rằng $(I)$ tiếp xúc với $(BOC)$.</li>
</ol>`,
    hint: R`<ul>
<li><b>Điểm $A$-Humpty $P_A$:</b> $\angle P_AAB = \angle P_ABC$, $\angle P_AAC = \angle P_ACB$; là giao điểm thứ hai của hai đường tròn qua $A$ tiếp xúc $BC$ tại $B$ và tại $C$; cũng là giao điểm thứ hai của $(BHC)$ với đường tròn đường kính $AH$.</li>
<li>$P_A$ nằm trên trung tuyến $AM$ và $HP_A \perp AM$; điểm đối xứng của $P_A$ qua $BC$ nằm trên $(O)$ và trên đường đối trung từ $A$; $\dfrac{P_AB}{P_AC} = \dfrac{AB}{AC}$.</li>
<li><b>Điểm $A$-Dumpty $Q_A$:</b> $\angle Q_AAB = \angle Q_ACA$, $\angle Q_ABA = \angle Q_AAC$; là giao điểm thứ hai của đường tròn qua $A$, $C$ tiếp xúc $AB$ và đường tròn qua $A$, $B$ tiếp xúc $AC$.</li>
<li>$Q_A$ nằm trên đường đối trung từ $A$ và là trung điểm dây đối trung $AQ$ của $(O)$; $Q_A = (BOC) \cap$ đường tròn đường kính $AO$; $\dfrac{Q_AB}{Q_AC} = \dfrac{AB^2}{AC^2}$, $\angle BQ_AC = 2\angle A$.</li>
</ul>`
  },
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
  ,
  {
    id: "bo-de-lte-ly-thuyet", date: "2026-12-10", cat: "vmo", topic: "so-hoc", level: "VMO",
    tex: "tai-lieu/bo-de-lte-ly-thuyet.tex",
    title: R`Bổ đề nâng lũy thừa (LTE) — Lý thuyết`,
    excerpt: R`Định nghĩa $v_p$, hai bổ đề cơ sở, hai dạng của LTE và trường hợp $p = 2$ kèm chứng minh; 4 bài toán có lời giải và 33 bài thử thách.`,
    problem: R`<p style="font-size:14px;color:var(--muted)">Theo tài liệu <i>Lifting The Exponent Lemma (LTE)</i>, Version 6, Amir Hossein Parvardi (2011).</p>
<p>Bổ đề nâng lũy thừa là một phương pháp mạnh để giải các phương trình Diophantine dạng mũ. Nó khá quen thuộc trong giới Olympic, dù nguồn gốc khó truy lại; về mặt toán học, nó là họ hàng gần của bổ đề Hensel cổ điển (cả về phát biểu lẫn ý tưởng chứng minh). Bổ đề cho biết lũy thừa lớn nhất của một số nguyên tố $p$ (thường $p \ge 3$) chia hết $a^n \pm b^n$. Các chứng minh dưới đây đều sơ cấp; hiểu cách dùng và ý nghĩa của định lý quan trọng hơn việc nhớ chi tiết chứng minh.</p>
<p class="ws-sub">1. Định nghĩa và ký hiệu</p>
<p>Với hai số nguyên $a, b$, ta nói $a$ chia hết cho $b$ và viết $b \mid a$ khi và chỉ khi tồn tại số nguyên $q$ sao cho $a = qb$.</p>
<p>Ta định nghĩa $v_p(x)$ là số mũ lớn nhất của số nguyên tố $p$ chia hết $x$: nếu $v_p(x) = \alpha$ thì $p^{\alpha} \mid x$ nhưng $p^{\alpha+1} \nmid x$. Ta cũng viết $p^{\alpha} \parallel x$ khi và chỉ khi $v_p(x) = \alpha$. Khi đó
$$v_p(xy) = v_p(x) + v_p(y), \qquad v_p(x + y) \ge \min\{v_p(x), v_p(y)\}.$$</p>
<p><b>Ví dụ.</b> $3^2 = 9 \mid 63$ nhưng $3^3 = 27 \nmid 63$, nên $3^2 \parallel 63$, tức $v_3(63) = 2$. Nếu $p, q$ là hai số nguyên tố phân biệt thì $v_p(p^{\alpha} q^{\beta}) = \alpha$.</p>
<p><b>Chú ý.</b> Ta quy ước $v_p(0) = \infty$ với mọi số nguyên tố $p$.</p>

<p class="ws-sub">2. Hai bổ đề cơ sở</p>
<p><b>Bổ đề 1.</b> Cho $x, y$ là các số nguyên (không nhất thiết dương), $n$ nguyên dương và $p$ là số nguyên tố bất kỳ (có thể $p = 2$) sao cho $\gcd(n, p) = 1$, $p \mid x - y$, $p \nmid x$, $p \nmid y$. Khi đó
$$v_p(x^n - y^n) = v_p(x - y).$$</p>
<details><summary>Chứng minh</summary>
<p>Ta có $x^n - y^n = (x - y)(x^{n-1} + x^{n-2}y + \dots + y^{n-1})$. Vì $x \equiv y \pmod p$ nên
$$x^{n-1} + x^{n-2}y + \dots + y^{n-1} \equiv n x^{n-1} \not\equiv 0 \pmod p.$$
Do đó thừa số thứ hai không chia hết cho $p$, ta có điều phải chứng minh.</p></details>
<p><b>Bổ đề 2.</b> Với các giả thiết như Bổ đề 1 nhưng $n$ lẻ và $p \mid x + y$, ta có
$$v_p(x^n + y^n) = v_p(x + y).$$</p>
<details><summary>Chứng minh</summary>
<p>Áp dụng Bổ đề 1 cho $x$ và $-y$: $v_p\big(x^n - (-y)^n\big) = v_p\big(x - (-y)\big)$. Vì $n$ lẻ nên $(-y)^n = -y^n$, suy ra $v_p(x^n + y^n) = v_p(x + y)$.</p></details>

<p class="ws-sub">3. Bổ đề nâng lũy thừa (LTE)</p>
<p><b>Định lý 1 (Dạng thứ nhất).</b> Cho $x, y$ là các số nguyên, $n$ nguyên dương, $p$ là số nguyên tố <b>lẻ</b> sao cho $p \mid x - y$, $p \nmid x$, $p \nmid y$. Khi đó
$$v_p(x^n - y^n) = v_p(x - y) + v_p(n).$$</p>
<details><summary>Chứng minh</summary>
<p>Trước hết ta chứng minh
$$v_p(x^p - y^p) = v_p(x - y) + 1. \tag{1}$$
Muốn vậy, cần chỉ ra $S = x^{p-1} + x^{p-2}y + \dots + y^{p-1}$ thỏa mãn $p \mid S$ và $p^2 \nmid S$.</p>
<p>Vì $x \equiv y \pmod p$ nên $S \equiv p x^{p-1} \equiv 0 \pmod p$.</p>
<p>Đặt $y = x + kp$ với $k$ nguyên. Với $1 \le t < p$, theo khai triển nhị thức:
$$\begin{aligned} y^t x^{p-1-t} &= x^{p-1-t}(x + kp)^t \\ &\equiv x^{p-1-t}\big(x^t + t\,kp\,x^{t-1}\big) \\ &= x^{p-1} + t\,kp\,x^{p-2} \pmod{p^2}. \end{aligned}$$
Cộng lại với $t = 0, 1, \dots, p - 1$:
$$\begin{aligned} S &\equiv p x^{p-1} + (1 + 2 + \dots + (p-1))\,kp\,x^{p-2} \\ &= p x^{p-1} + \frac{p-1}{2}\,k p^2 x^{p-2} \\ &\equiv p x^{p-1} \not\equiv 0 \pmod{p^2}. \end{aligned}$$
(Ở đây cần $\frac{p-1}{2}$ nguyên, tức $p$ lẻ.) Vậy (1) đúng.</p>
<p>Bây giờ viết $n = p^{\alpha} b$ với $\gcd(p, b) = 1$. Vì $p \mid x - y$ nên $p \mid x^k - y^k$ với mọi $k$. Theo Bổ đề 1 và áp dụng (1) liên tiếp $\alpha$ lần:
$$\begin{aligned} v_p(x^n - y^n) &= v_p\big(x^{p^{\alpha}} - y^{p^{\alpha}}\big) = v_p\big(x^{p^{\alpha-1}} - y^{p^{\alpha-1}}\big) + 1 \\ &= \dots = v_p(x - y) + \alpha = v_p(x - y) + v_p(n). \end{aligned}$$</p></details>
<p><b>Định lý 2 (Dạng thứ hai).</b> Cho $x, y$ là các số nguyên, $n$ nguyên dương <b>lẻ</b>, $p$ là số nguyên tố lẻ sao cho $p \mid x + y$, $p \nmid x$, $p \nmid y$. Khi đó
$$v_p(x^n + y^n) = v_p(x + y) + v_p(n).$$</p>
<details><summary>Chứng minh</summary><p>Áp dụng Định lý 1 cho $x$ và $-y$, giống cách chứng minh Bổ đề 2.</p></details>

<p class="ws-sub">4. Trường hợp $p = 2$</p>
<p><b>Câu hỏi.</b> Vì sao ở trên phải giả sử $p$ lẻ? <i>Gợi ý:</i> $\frac{p-1}{2}$ chỉ là số nguyên khi $p > 2$.</p>
<p><b>Định lý 3.</b> Cho $x, y$ là hai số nguyên lẻ với $4 \mid x - y$. Khi đó với mọi số nguyên dương $n$:
$$v_2(x^n - y^n) = v_2(x - y) + v_2(n).$$</p>
<details><summary>Chứng minh</summary>
<p>Theo Bổ đề 1 (với $p = 2$, phần lẻ của $n$), chỉ cần chứng minh $v_2\big(x^{2^m} - y^{2^m}\big) = v_2(x - y) + m$ với mọi $m \ge 0$. Ta có
$$x^{2^m} - y^{2^m} = \big(x^{2^{m-1}} + y^{2^{m-1}}\big)\cdots\big(x^2 + y^2\big)(x + y)(x - y).$$
Vì $x, y$ lẻ nên $x^{2^k} \equiv y^{2^k} \equiv 1 \pmod 4$ với $k \ge 1$, do đó $x^{2^k} + y^{2^k} \equiv 2 \pmod 4$. Hơn nữa $x \equiv y \pmod 4$ nên $x + y \equiv 2y \equiv 2 \pmod 4$. Vậy mỗi thừa số (trừ $x - y$) chứa đúng một thừa số $2$, ta có điều phải chứng minh.</p></details>
<p><b>Định lý 4.</b> Cho $x, y$ là hai số nguyên lẻ và $n$ là số nguyên dương <b>chẵn</b>. Khi đó
$$v_2(x^n - y^n) = v_2(x - y) + v_2(x + y) + v_2(n) - 1.$$</p>
<details><summary>Chứng minh</summary>
<p>Bình phương số lẻ có dạng $4k + 1$ nên $4 \mid x^2 - y^2$. Viết $n = m \cdot 2^k$ với $m$ lẻ, $k \ge 1$. Theo Định lý 3:
$$\begin{aligned} v_2(x^n - y^n) &= v_2\big((x^2)^{m \cdot 2^{k-1}} - (y^2)^{m \cdot 2^{k-1}}\big) = v_2(x^2 - y^2) + k - 1 \\ &= v_2(x - y) + v_2(x + y) + v_2(n) - 1. \end{aligned}$$</p></details>

<p class="ws-sub">5. Tóm tắt</p>
<p>Cho $p$ là số nguyên tố, $x, y$ là các số nguyên không chia hết cho $p$.</p>
<ol class="ws-p">
<li>Với $n$ nguyên dương:
  <ul><li>nếu $p \ne 2$ và $p \mid x - y$ thì $v_p(x^n - y^n) = v_p(x - y) + v_p(n)$;</li>
  <li>nếu $p = 2$ và $4 \mid x - y$ thì $v_2(x^n - y^n) = v_2(x - y) + v_2(n)$;</li>
  <li>nếu $p = 2$ và $n$ chẵn thì $v_2(x^n - y^n) = v_2(x - y) + v_2(x + y) + v_2(n) - 1$.</li></ul></li>
<li>Với $n$ nguyên dương lẻ và $p \ne 2$, nếu $p \mid x + y$ thì $v_p(x^n + y^n) = v_p(x + y) + v_p(n)$.</li>
<li>Với $\gcd(p, n) = 1$: nếu $p \mid x - y$ thì $v_p(x^n - y^n) = v_p(x - y)$; nếu thêm $n$ lẻ và $p \mid x + y$ thì $v_p(x^n + y^n) = v_p(x + y)$.</li>
</ol>
<p><b>Lưu ý.</b> Sai lầm phổ biến nhất khi dùng LTE là quên kiểm tra điều kiện $p \mid x \pm y$ (và $p \nmid x$, $p \nmid y$). Thiếu bước này, lời giải sẽ sai hoàn toàn.</p>

<p class="ws-sub">6. Các bài toán có lời giải</p>
<p><b>Bài toán 1 (Nga 1996).</b> Tìm tất cả các số nguyên dương $n$ sao cho tồn tại các số nguyên dương $x, y, k$ thỏa mãn $\gcd(x, y) = 1$, $k > 1$ và $3^n = x^k + y^k$.</p>
<details><summary>Lời giải</summary>
<p>Nếu $k$ chẵn thì $x^k, y^k$ là số chính phương, mà $3 \mid a^2 + b^2$ kéo theo $3 \mid a$ và $3 \mid b$, trái với $\gcd(x, y) = 1$. Vậy $k$ lẻ.</p>
<p>Lấy ước nguyên tố $p$ bất kỳ của $x + y$; $p$ lẻ vì $x^k + y^k = 3^n$ lẻ. Theo Định lý 2, $v_p(3^n) = v_p(x + y) + v_p(k) > 0$, nên $p = 3$. Vậy $x + y = 3^m$ với $m \ge 1$ và $n = m + v_3(k)$.</p>
<ul><li><b>$m > 1$:</b> Bằng quy nạp, $3^a \ge a + 2$ với mọi $a \ge 1$, nên $3^{k-2} \ge k \ge 3^{v_3(k)}$, tức $v_3(k) \le k - 2$. Đặt $M = \max(x, y)$; vì $x + y \ge 9$ nên $M \ge 5$ và $M \ge \frac{3^m}{2}$. Khi đó
$$\begin{aligned} x^k + y^k &> M^k = M \cdot M^{k-1} \ge \frac{3^m}{2} \cdot 5^{k-1} \\ &> 3^m \cdot 5^{k-2} \ge 3^{m + k - 2} \ge 3^{m + v_3(k)} = 3^n, \end{aligned}$$
mâu thuẫn.</li>
<li><b>$m = 1$:</b> $x + y = 3$ nên $\{x, y\} = \{1, 2\}$ và $1 + 2^k = 3^{1 + v_3(k)} \le 3k$. Với $k$ lẻ, $k > 1$, bất đẳng thức $2^k + 1 \le 3k$ chỉ đúng khi $k = 3$, cho $1 + 8 = 9 = 3^2$.</li></ul>
<p>Đáp số: $n = 2$.</p></details>

<p><b>Bài toán 2 (Balkan 1993).</b> Cho $p$ là số nguyên tố và $m > 1$ là số nguyên dương. Chứng minh rằng nếu tồn tại các số nguyên dương $x > 1$, $y > 1$ sao cho
$$\frac{x^p + y^p}{2} = \left(\frac{x + y}{2}\right)^m$$
thì $m = p$.</p>
<details><summary>Lời giải</summary>
<p>Bằng quy nạp theo $p$, $\frac{x^p + y^p}{2} \ge \left(\frac{x + y}{2}\right)^p$, nên $m \ge p$. Đặt $d = \gcd(x, y)$, $x = dx_1$, $y = dy_1$ với $\gcd(x_1, y_1) = 1$. Ta được
$$2^{m-1}(x_1^p + y_1^p) = d^{m-p}(x_1 + y_1)^m.$$</p>
<p><b>$p$ lẻ.</b> Lấy ước nguyên tố $q$ của $x_1 + y_1$, đặt $v = v_q(x_1 + y_1) \ge 1$.
Nếu $q$ lẻ: vế trái có $v_q = v + v_q(p) \le v + 1$, vế phải có $v_q \ge mv$. Suy ra $(m - 1)v \le 1$, nên $m \le 2$, do đó $p \le m \le 2$, mâu thuẫn.
Vậy $x_1 + y_1$ là lũy thừa của $2$, và với $q = 2$ ($x_1, y_1$ lẻ, $p$ lẻ): $m - 1 + v \ge mv$, tức $(m-1)(v-1) \le 0$, nên $v = 1$, $x_1 + y_1 = 2$, $x = y$. Khi đó $x^p = x^m$ nên $m = p$.</p>
<p><b>$p = 2$.</b> Vì $x, y > 1$ nên $x + y \ge 4$, suy ra
$$\frac{x^2 + y^2}{2} < 2\left(\frac{x + y}{2}\right)^2 \le \left(\frac{x + y}{2}\right)^3.$$
Do đó $m < 3$, kết hợp $m \ge p = 2$ được $m = 2$.</p></details>

<p><b>Bài toán 3.</b> Tìm tất cả các số nguyên dương $a, b$ lớn hơn $1$ thỏa mãn $b^a \mid a^b - 1$.</p>
<details><summary>Lời giải</summary>
<p>Gọi $p$ là ước nguyên tố nhỏ nhất của $b$ và $m$ là số nguyên dương nhỏ nhất sao cho $p \mid a^m - 1$. Khi đó $m \mid b$ và $m \mid p - 1$, nên mọi ước nguyên tố của $m$ vừa là ước của $b$ vừa nhỏ hơn $p$. Vậy $m = 1$, tức $p \mid a - 1$.</p>
<p>Nếu $p$ lẻ: $a\,v_p(b) \le v_p(a^b - 1) = v_p(a - 1) + v_p(b)$, suy ra $(a - 1)v_p(b) \le v_p(a - 1)$, vô lý vì $p^{a-1} > a - 1$. Vậy $p = 2$: $b$ chẵn, $a$ lẻ, và theo Định lý 4:
$$\begin{aligned} &a\,v_2(b) \le v_2(a - 1) + v_2(a + 1) + v_2(b) - 1 \\ \implies\ &a \le (a-1)v_2(b) + 1 \le v_2(a - 1) + v_2(a + 1) = v_2(a^2 - 1). \end{aligned}$$
Điều này chỉ xảy ra khi $a = 3$ và $v_2(b) = 1$. Đặt $b = 2B$, $B$ lẻ, điều kiện thành $2^3 B^3 \mid 3^{2B} - 1$.</p>
<p>Nếu $B > 1$, gọi $q$ là ước nguyên tố nhỏ nhất của $B$ và $n$ là số nhỏ nhất sao cho $q \mid 3^n - 1$. Khi đó $n \mid 2B$, $n \mid q - 1$, nên $n \in \{1, 2\}$, tức $q \mid 2$ hoặc $q \mid 8$, vô lý. Vậy $B = 1$.</p>
<p>Đáp số: $(a, b) = (3, 2)$.</p></details>

<p><b>Bài toán 4.</b> Tìm tất cả các nghiệm nguyên dương của phương trình $x^{2009} + y^{2009} = 7^z$.</p>
<details><summary>Lời giải</summary>
<p>Ta có $2009 = 7^2 \cdot 41$. Nếu $7 \mid x$ thì $7 \mid y$ và $(x/7, y/7, z - 2009)$ cũng là nghiệm, nên có thể giả sử $7 \nmid x$, $7 \nmid y$. Vì $(x + y) \mid 7^z$ và $x + y > 1$ nên $x + y = 7^v$ với $v \ge 1$. Theo Định lý 2:
$$z = v_7(x^{2009} + y^{2009}) = v_7(x + y) + v_7(2009) = v + 2,$$
nên $x^{2009} + y^{2009} = 49(x + y)$. Nhưng nếu $\max(x, y) \ge 2$ thì vế trái lớn hơn vế phải rất nhiều, còn $(x, y) = (1, 1)$ không thỏa mãn. Vậy phương trình không có nghiệm nguyên dương.</p></details>

<p class="ws-sub">7. Các bài toán thử thách</p>
<ol class="ws">
<li>Cho $k$ là số nguyên dương. Tìm tất cả các số nguyên dương $n$ sao cho $3^k \mid 2^n - 1$.</li>
<li>(UNESCO 1995) Cho $a, n$ là hai số nguyên dương và $p$ là số nguyên tố lẻ sao cho $a^p \equiv 1 \pmod{p^n}$. Chứng minh rằng $a \equiv 1 \pmod{p^{n-1}}$.</li>
<li>(Iran vòng 2, 2008) Chứng minh rằng giá trị nguyên dương duy nhất của $a$ sao cho $4(a^n + 1)$ là lập phương đúng với mọi số nguyên dương $n$ là $a = 1$.</li>
<li>Cho $k > 1$ là số nguyên. Chứng minh rằng tồn tại vô số số nguyên dương $n$ sao cho $n \mid 1^n + 2^n + \dots + k^n$.</li>
<li>(Ireland 1996) Cho $p$ là số nguyên tố, $a$ và $n$ là các số nguyên dương. Chứng minh rằng nếu $2^p + 3^p = a^n$ thì $n = 1$.</li>
<li>(Nga 1996) Cho $x, y, p, n, k$ là các số nguyên dương, $n$ lẻ và $p$ là số nguyên tố lẻ. Chứng minh rằng nếu $x^n + y^n = p^k$ thì $n$ là một lũy thừa của $p$.</li>
<li>Tìm tổng tất cả các ước $d$ của $N = 19^{88} - 1$ có dạng $d = 2^a 3^b$ với $a, b$ là các số nguyên dương.</li>
<li>Cho $p$ là số nguyên tố. Giải phương trình $a^p - 1 = p^k$ trên tập các số nguyên dương.</li>
<li>Tìm tất cả các nghiệm nguyên dương của phương trình $(n - 1)! + 1 = n^m$.</li>
<li>(Bulgaria 1997) Với số nguyên dương $n$ nào đó, số $3^n - 2^n$ là lũy thừa của một số nguyên tố. Chứng minh rằng $n$ là số nguyên tố.</li>
<li>Cho $m, n, b$ là ba số nguyên dương với $m \ne n$ và $b > 1$. Chứng minh rằng nếu $b^n - 1$ và $b^m - 1$ có cùng tập ước nguyên tố thì $b + 1$ là một lũy thừa của $2$.</li>
<li>(IMO Shortlist 1991) Tìm số nguyên dương $k$ lớn nhất sao cho $1991^k$ chia hết số $$1990^{1991^{1992}} + 1992^{1991^{1990}}.$$</li>
<li>Chứng minh rằng với mọi số nguyên $a > 2$, số $a^{a-1} - 1$ luôn chia hết cho bình phương của một số nguyên tố nào đó.</li>
<li>(Séc – Slovakia 1996) Tìm tất cả các số nguyên dương $x, y$ và số nguyên tố $p$ sao cho $p^x - y^p = 1$.</li>
<li>Cho $x, y$ là hai số hữu tỉ dương sao cho $x^n - y^n$ là số nguyên dương với vô số số nguyên dương $n$. Chứng minh rằng $x, y$ đều là số nguyên dương.</li>
<li>(IMO 2000) Có tồn tại hay không số nguyên dương $n$ có đúng $2000$ ước nguyên tố phân biệt và $n \mid 2^n + 1$?</li>
<li>(Olympic Toán Tây Trung Quốc 2010) Cho $m, k$ là các số nguyên không âm và $p = 2^{2^m} + 1$ là số nguyên tố. Chứng minh rằng
  <ol class="ws-p"><li>$2^{2^{m+1} p^k} \equiv 1 \pmod{p^{k+1}}$;</li>
  <li>$2^{m+1} p^k$ là số nguyên dương $n$ nhỏ nhất thỏa mãn $2^n \equiv 1 \pmod{p^{k+1}}$.</li></ol></li>
<li>Cho $p \ge 5$ là số nguyên tố. Tìm số nguyên dương $k$ lớn nhất sao cho $p^k \mid (p - 2)^{2(p-1)} - (p - 4)^{p-1}$.</li>
<li>Cho $a, b$ là hai số thực phân biệt sao cho các số $a - b,\ a^2 - b^2,\ a^3 - b^3,\ \dots$ đều là số nguyên. Chứng minh rằng $a, b$ đều là số nguyên.</li>
<li>(MOSP 2001) Tìm tất cả các bộ bốn số nguyên dương $(x, r, p, n)$ sao cho $p$ là số nguyên tố, $n, r > 1$ và $x^r - 1 = p^n$.</li>
<li>(China TST 2009) Cho $a > b > 1$ là các số nguyên dương với $b$ lẻ, và $n$ là số nguyên dương. Chứng minh rằng nếu $b^n \mid a^n - 1$ thì $a^b > \dfrac{3^n}{n}$.</li>
<li>(Romania Junior Balkan TST 2008) Cho số nguyên tố $p \ne 3$ và các số nguyên $a, b$ sao cho $p \mid a + b$ và $p^2 \mid a^3 + b^3$. Chứng minh rằng $p^2 \mid a + b$ hoặc $p^3 \mid a^3 + b^3$.</li>
<li>Cho $m, n$ là các số nguyên dương và $b > 1$ là số nguyên lẻ. Chứng minh rằng nếu $a^n \equiv 1 \pmod{b^m}$ với mọi số nguyên $a$ nguyên tố cùng nhau với $b$ thì $b^{m-1} \mid n$.</li>
<li>(IMO 1990) Xác định tất cả các số nguyên $n > 1$ sao cho $\dfrac{2^n + 1}{n^2}$ là số nguyên.</li>
<li>Tìm tất cả các số nguyên dương $n$ sao cho $\dfrac{2^{n-1} + 1}{n}$ là số nguyên.</li>
<li>Tìm tất cả các số nguyên tố $p, q$ sao cho $\dfrac{(5^p - 2^p)(5^q - 2^q)}{pq}$ là số nguyên.</li>
<li>Với số tự nhiên $n$, gọi $a$ là số tự nhiên lớn nhất sao cho $2^a \mid 5^n - 3^n$ và $b$ là số tự nhiên lớn nhất sao cho $2^b \le n$. Chứng minh rằng $a \le b + 3$.</li>
<li>Tìm tất cả các bộ số nguyên không âm $(x, y, z)$ thỏa mãn $2^x + 3^y = z^2$.</li>
<li>(IMO Shortlist 2007) Tìm tất cả các toàn ánh $f: \mathbb{N} \to \mathbb{N}$ sao cho với mọi $m, n \in \mathbb{N}$ và mọi số nguyên tố $p$, $f(m + n)$ chia hết cho $p$ khi và chỉ khi $f(m) + f(n)$ chia hết cho $p$.</li>
<li>(Romania TST 1994) Cho $n$ là số nguyên dương lẻ. Chứng minh rằng $n(n - 1)^{(n-1)^n + 1} + n$ chia hết cho $\big((n - 1)^n + 1\big)^2$.</li>
<li>Tìm tất cả các số nguyên dương $n$ sao cho $3^n - 1$ chia hết cho $2^n$.</li>
<li>(Romania TST 2009) Cho $a, n \ge 2$ là hai số nguyên sao cho tồn tại số nguyên $k \ge 2$ để $(a - 1)^k$ chia hết cho $n$. Chứng minh rằng $a^{n-1} + a^{n-2} + \dots + a + 1$ chia hết cho $n$.</li>
<li>Tìm tất cả các số nguyên dương $a$ sao cho $\dfrac{5^a + 1}{3^a}$ là số nguyên.</li>
</ol>
<p class="ws-sub">Tài liệu tham khảo</p>
<p style="font-size:14px">S. G. Nezami, <i>Lifting The Exponent Lemma</i> (2009); S. Cuellar, J. A. Samper, <i>A nice and tricky lemma (lifting the exponent)</i>, Mathematical Reflections 3-2007; A. H. Parvardi, <i>Lifting The Exponent Lemma</i>, AoPS #393335; Hensel's lemma (Wikipedia); các chủ đề AoPS #214717, #268964, #57607, #220915, #368210.</p>`,
    hint: R`<b>Gợi ý và đáp số cho các bài thử thách:</b>
<ol>
<li value="1">$n = 2 \cdot 3^{k-1} s$ với $s$ nguyên dương.</li>
<li value="2">Chứng minh $v_p(a - 1) = v_p(a^p - 1) - 1 \ge n - 1$ (để ý $a^p \equiv a \pmod p$ nên $p \mid a - 1$).</li>
<li value="3">Nếu $a > 1$ thì $a^2 + 1$ không là lũy thừa của $2$ (lớn hơn $2$ và đồng dư $1$ hoặc $2$ modulo $4$). Chọn ước nguyên tố lẻ $p \mid a^2 + 1$, xét $n = 2m$ với $m$ lẻ: $v_p\big(4(a^n + 1)\big) = v_p(a^2 + 1) + v_p(m)$, mà $v_p(m)$ nhận giá trị tùy ý theo modulo $3$.</li>
<li value="5">$2^p + 3^p$ không là số chính phương, và $v_5(2^p + 3^p) = 1 + v_5(p) \le 2$.</li>
<li value="6">Xét ước nguyên tố của $x + y$ và dùng Định lý 2.</li>
<li value="7">$v_2(N) = 5$, $v_3(N) = 2$, nên tổng là $(2 + 4 + 8 + 16 + 32)(3 + 9) = 744$.</li>
<li value="8">Xét hai trường hợp $p = 2$ và $p$ lẻ; trường hợp $p$ lẻ không có nghiệm. Với $p = 2$: $(a, k) = (3, 3)$.</li>
<li value="9">$(n, m) = (2, 1), (3, 1), (5, 2)$. Với $n > 5$, chứng minh $n$ là số nguyên tố lẻ, $m$ chẵn rồi dùng LTE để dẫn tới mâu thuẫn.</li>
<li value="12">$k = 1991$.</li>
<li value="13">Lấy ước nguyên tố $p$ bất kỳ của $a - 1$ (tồn tại vì $a - 1 \ge 2$). Theo LTE, $v_p(a^{a-1} - 1) \ge 2$.</li>
<li value="14">$(p, x, y) = (2, 1, 1)$ và $(3, 2, 2)$.</li>
<li value="16">Có.</li>
<li value="17">Dùng LTE cho $p$ lẻ với $2^{2^{m+1}} - 1$.</li>
<li value="18">$k = 1$.</li>
<li value="19">Hãy thử chứng minh bài 15 trước.</li>
<li value="20">Chứng minh $p = 2$ và $r$ chẵn. Đáp số $(x, r, p, n) = (3, 2, 2, 3)$.</li>
<li value="21">Gọi $p$ là ước nguyên tố của $b$, dùng LTE ước lượng $v_p(a^n - 1)$.</li>
<li value="22">Nếu $p \mid a$ và $p \mid b$ thì $p^3 \mid a^3 + b^3$. Ngược lại, LTE áp dụng được và $v_p(a + b) = v_p(a^3 + b^3) \ge 2$.</li>
<li value="23">Chọn $a = b + 1$. Với mỗi ước nguyên tố $q$ của $b$, $v_q(a^n - 1) = v_q(b) + v_q(n) \ge m\,v_q(b)$.</li>
<li value="24">$n = 3$.</li>
<li value="25">$n = 1$.</li>
<li value="26">$(p, q) = (3, 3), (3, 13), (13, 3)$.</li>
<li value="27">Nếu $n$ lẻ thì $a = 1$. Nếu $n$ chẵn thì $a = v_2(5 - 3) + v_2(5 + 3) + v_2(n) - 1 = 3 + v_2(n)$, mà $b \ge v_2(n)$.</li>
<li value="28">$(x, y, z) = (0, 1, 2), (3, 0, 3), (4, 2, 5)$.</li>
<li value="29">$f(n) = n$.</li>
<li value="30">$n \mid (n-1)^n + 1$. Đặt $M = \frac{(n-1)^n + 1}{n}$ (lẻ). Với mọi $p \mid (n-1)^n + 1$:
$$\begin{aligned} v_p\big((n-1)^{(n-1)^n + 1} + 1\big) &= v_p\big((n-1)^n + 1\big) + v_p(M) \\ &= 2v_p\big((n-1)^n + 1\big) - v_p(n). \end{aligned}$$</li>
<li value="31">$n \le v_2(3^n - 1) \le 3 + v_2(n)$ nên $n \le 4$. Đáp số $n \in \{1, 2, 4\}$.</li>
<li value="32">Với mỗi ước nguyên tố $p$ của $n$ ta có $p \mid a - 1$; dùng LTE cho $\frac{a^n - 1}{a - 1}$.</li>
<li value="33">$a$ phải lẻ (nếu không tử số đồng dư $2$ theo modulo $3$). Khi đó $a \le v_3(5^a + 1) = 1 + v_3(a)$, nên $a = 1$.</li>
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
          { title: "Bổ đề nâng lũy thừa (LTE) — Lý thuyết", desc: R`Định nghĩa $v_p$, các dạng LTE kèm chứng minh, 4 bài mẫu có lời giải và 33 bài thử thách.`, post: "bo-de-lte-ly-thuyet" },
          { title: "Bổ đề nâng lũy thừa (LTE) — Bài tập", desc: R`19 bài: ước lượng số mũ, phương trình nghiệm nguyên, gọi ước nguyên tố và đánh giá.`, post: "bo-de-lte" }
        ] },
        { title: "Các định lí Fermat, Euler, Wilson", lessons: [
          { title: R`Phần 1: Kiến thức chuẩn bị`, desc: R`Quy tắc giản ước và nghịch đảo, hệ thặng dư, cấp của một số theo modulo $m$, ước chung của $a^m-1$ và $a^n-1$ (kèm chứng minh); 2 bài tập.`, post: "dinh-li-fermat-euler-wilson-1" },
          { title: R`Phần 2: Định lí Fermat nhỏ`, desc: R`Định lí Fermat nhỏ, dạng của ước nguyên tố, ước nguyên tố nhỏ nhất, số giả nguyên tố và số Carmichael (kèm chứng minh); 33 bài tập chia 5 dạng.`, post: "dinh-li-fermat-euler-wilson-2" },
          { title: R`Phần 3: Ước nguyên tố của a² + b² và a² + ab + b²`, desc: R`Ước nguyên tố dạng $4k+3$ của $a^2+b^2$ và dạng $3k+2$ của $a^2+ab+b^2$ (kèm chứng minh); 7 bài tập.`, post: "dinh-li-fermat-euler-wilson-3" },
          { title: R`Phần 4: Định lí Wilson`, desc: R`Định lí Wilson và định lí đảo, các hệ quả, số nguyên tố dạng $4k+1$ và tổng hai bình phương (kèm chứng minh); 18 bài tập chia 3 dạng.`, post: "dinh-li-fermat-euler-wilson-4" },
          { title: R`Phần 5: Định lí Euler`, desc: R`Định lí Euler, nghịch đảo và căn bậc $k$ theo modulo $m$, trường hợp không nguyên tố cùng nhau, ghép hai modulo (kèm chứng minh); 21 bài tập chia 3 dạng.`, post: "dinh-li-fermat-euler-wilson-5" },
          { title: R`Phần 6: Thương Fermat (nâng cao)`, desc: R`Thương Fermat $\frac{a^{p-1}-1}{p}$ và các đồng dư theo modulo $p^2$ (kèm chứng minh); 5 bài tập.`, post: "dinh-li-fermat-euler-wilson-6" }
        ] }
      ] },
      { name: "Hình học", modules: [
        { title: "Điểm và đường đặc biệt", lessons: [
          { title: "Điểm Humpty – Dumpty — Phần 1: Định nghĩa và tính chất", desc: R`Điểm $A$-Humpty $P_A$, điểm $A$-Dumpty $Q_A$ và 13 tính chất kèm chứng minh.`, post: "diem-humpty-dumpty-1" },
          { title: "Điểm Humpty – Dumpty — Phần 2: Bài toán ứng dụng và bài tập", desc: R`10 bài toán ứng dụng có gợi ý ý chính và 11 bài tập tự luyện.`, post: "diem-humpty-dumpty-2" }
        ] }
      ] },
      { name: "Tổ hợp", modules: [] },
      { name: "Luyện đề", modules: [] }
    ]
  }
};
