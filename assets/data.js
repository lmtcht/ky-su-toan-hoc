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
