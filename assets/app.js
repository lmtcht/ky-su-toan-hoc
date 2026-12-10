/* GÓC TOÁN T1K36 — logic giao diện
   Các trang (điều hướng bằng #):
     (trống)            trang chủ
     #muc-<id>          chuyên mục           #chuoi-<id>   chuỗi bài
     #bai-<id>          bài viết             #tuyen-tap-<id> tuyển tập đề
     #tool, #tool-<id>  công cụ            #soan-bai     soạn bài     #lo-trinh     lộ trình (trên trang chủ)
*/
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem("thtc:" + k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem("thtc:" + k, JSON.stringify(v)); } catch {} }
  };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const catOf = id => CATEGORIES.find(c => c.id === id);
  const catName = id => (catOf(id) || {}).name || id;
  const topicName = (cat, t) => ((catOf(cat)?.topics || []).find(x => x.id === t) || {}).name || "";
  const tags = p => `<span class="tag">${catName(p.cat)}</span>${topicName(p.cat, p.topic) ? `<span class="tag tp">${topicName(p.cat, p.topic)}</span>` : ""}`;
  /* "#muc-toan-chuyen" hoặc "#muc-toan-chuyen-hinh-hoc" → { c, t } */
  const parseMuc = h => {
    for (const c of CATEGORIES) {
      if (h === "muc-" + c.id) return { c, t: null };
      const t = c.topics.find(t => h === `muc-${c.id}-${t.id}`);
      if (t) return { c, t };
    }
    return null;
  };
  const localDay = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  const fmtDate = s => String(s).split("-").reverse().join("/");
  const MACRO = () => Object.assign({}, typeof MACROS !== "undefined" ? MACROS : {}, extraMacros);   // bản sao mới mỗi lần
  let extraMacros = {};                                                                                // ký hiệu tạm từ trang Soạn bài
  const math = el => window.renderMathInElement && renderMathInElement(el, {
    delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
    throwOnError: false, ignoredClasses: ["nomath"], macros: MACRO()
  });

  const sorted = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
  /* bỏ dấu tiếng Việt để tìm "vi et", "bat dang thuc" vẫn ra kết quả */
  const fold = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  const SYM = { cdot: "·", times: "×", le: "≤", ge: "≥", ne: "≠", perp: "⊥", parallel: "∥", pm: "±", infty: "∞", pi: "π", alpha: "α", to: "→", sqrt: "√", sum: "∑", int: "∫", vdots: "⋮" };
  const SUPS = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", n: "ⁿ" };
  const plain = t => String(t || "").replace(/<[^>]+>/g, "").replace(/\$+/g, "")
    .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2").replace(/\\frac(\d)(\d)/g, "$1/$2")
    .replace(/\^\{?([0-9n])\}?/g, (_, c) => SUPS[c]).replace(/\\([a-zA-Z]+)/g, (_, w) => SYM[w] ?? " ")
    .replace(/[{}^_]/g, "").replace(/\s+/g, " ").trim();
  const SEARCH = new Map(POSTS.map(p => [p.id, fold([p.title, p.excerpt, p.level, p.problem].map(plain).join(" "))]));
  /* bài thuộc chuyên mục c: chuyên mục chính hoặc có trong alsoIn */
  const inCatOf = (p, c) => p.cat === c || (p.alsoIn || []).includes(c);

  /* Danh sách công cụ (chỉ thông tin để hiện thẻ). Mã công cụ ở assets/tools.js, chỉ tải khi mở. */
  const TOOL_LIST = [
    { id: "latex", name: "Trình Soạn Thảo LaTeX", icon: "📝", tag: "Công cụ", desc: "Gõ LaTeX trực tiếp trên trình duyệt: xem trước tức thì, chèn nhanh ký hiệu, mẫu đề thi / bài giảng, in PDF và mở trong Overleaf." },
    { id: "mathtype", name: "Chuyển Đổi MathType ⇄ TeX", icon: "⇄", tag: "Công cụ", desc: "Đổi công thức MathType (dạng MathML) sang mã LaTeX và ngược lại, xem trước tức thì để dán vào Word, Overleaf hay bài viết." },
    { id: "geogebra", name: "GeoGebra → TikZ", icon: "📐", tag: "Công cụ", desc: "Mở file .ggb hoặc gõ lệnh kiểu GeoGebra (điểm, đoạn, đa giác, đường tròn…), nhận ngay mã TikZ để chèn vào LaTeX / Overleaf." },
    { id: "ocr", name: "LaTeX-OCR — Nhận Diện Công Thức Từ Ảnh", icon: "📷", tag: "Sắp có", soon: true, desc: "Dán ảnh chụp công thức để nhận về mã LaTeX. Cần mô hình nhận dạng chạy trên máy chủ nên chưa có ở bản trang tĩnh." },
    { id: "viewer", name: "LaTeX Quick Viewer", icon: "👁", tag: "Công cụ", desc: "Dán bài toán thô từ mạng xã hội (x², √(x+1), >=, ≤…), công cụ tự nhận diện công thức, chuẩn hóa sang LaTeX và hiển thị đẹp." },
    { id: "extra", name: "Extra LaTeX — Định Vị & Định Dạng Tự Do", icon: "✥", tag: "Công cụ mới", desc: "Soạn toán kiểu bảng vẽ: kéo thả công thức tới vị trí bất kỳ, đổi cỡ chữ và màu, rồi xuất thành mã TikZ giữ nguyên bố cục." }
  ];
  let toolsLoading = null;
  const toolsReady = () => typeof TOOLS !== "undefined";
  const loadTools = () => toolsLoading || (toolsLoading = new Promise((ok, no) => {
    const sc = document.createElement("script"); sc.src = "assets/tools.js?v=5";
    sc.onload = ok; sc.onerror = () => { toolsLoading = null; no(new Error("Không tải được assets/tools.js")); };
    document.head.appendChild(sc);
  }));
  const state = { query: "", shown: 6 };

  /* ---------- THANH BÊN ---------- */
  function renderSidebar(route) {
    const m = parseMuc(route), post = route.startsWith("bai-") && POSTS.find(p => "bai-" + p.id === route);
    const openCat = m ? m.c.id : post ? post.cat : route.startsWith("lo-trinh-") ? route.slice(9) : null;
    const n = (c, t) => POSTS.filter(p => inCatOf(p, c) && (!t || p.topic === t)).length;
    $("#catNav").innerHTML = CATEGORIES.map(c => `
      <a href="#muc-${c.id}" class="${openCat === c.id ? "active" : ""}">${c.name} <small>${n(c.id) || ""}</small></a>
      ${openCat === c.id ? `<div class="sub">${RM[c.id] ? `<a href="#lo-trinh-${c.id}" class="rm-link ${route === "lo-trinh-" + c.id ? "on" : ""}">◆ Lộ trình học <small>${RM[c.id].flat.length}</small></a>` : ""}${c.topics.map(t =>
        `<a href="#muc-${c.id}-${t.id}" class="${(m && m.t === t) || (post && post.topic === t.id) ? "on" : ""}">${t.name} <small>${n(c.id, t.id) || ""}</small></a>`).join("")}</div>` : ""}`
    ).join("") + toolNav(route);
    $("#seriesNav").innerHTML = SERIES.map(s => `<a href="#chuoi-${s.id}">${s.name}</a>`).join("") +
      (EXAMS.chuyen ? `<a href="#" data-exam="chuyen">Thi Thử 10 Chuyên</a>` : "") + (EXAMS.vmo ? `<a href="#" data-exam="vmo">Thi Thử VMO</a>` : "");
    $("#mobileCollect").innerHTML = COLLECTIONS.map(c => `<a href="#tuyen-tap-${c.id}">${c.name}</a>`).join('<i>•</i>');
    $("#collectLinks").innerHTML = COLLECTIONS.map(c =>
      `<a href="#tuyen-tap-${c.id}" class="${route === "tuyen-tap-" + c.id ? "on" : ""}">${c.name}</a>`).join("");
  }

  /* mục Tool ở thanh bên: mở danh sách công cụ khi đang ở trang công cụ */
  function toolNav(route) {
    const open = route === "tool" || route === "soan-bai" || route.startsWith("tool-");
    const list = [["soan-bai", "Soạn Bài"], ...TOOL_LIST.map(t => ["tool-" + t.id, t.name.split(" — ")[0]])];
    return `<a href="#tool" class="${open ? "active" : ""}">Tool <small>${list.length}</small></a>` + (open
      ? `<div class="sub">${list.map(([h, n]) => `<a href="#${h}" class="${route === h ? "on" : ""}">${n}</a>`).join("")}</div>` : "");
  }

  /* trang danh sách công cụ */
  function toolsPage() {
    const fav = store.get("toolFav", []);
    const cards = [["soan-bai", { name: "Soạn Bài Mới", icon: "✎", tag: "Công cụ", desc: "Soạn bài viết cho trang: điền đề, gợi ý, lời giải, xem trước công thức rồi chép mã vào data.js." }],
      ...TOOL_LIST.map(t => ["tool-" + t.id, t])]
      .sort((a, b) => fav.includes(b[0]) - fav.includes(a[0]));
    return `<nav class="crumb"><a href="#">Trang chủ</a> / Tool</nav>
      ${mainTabs("tool")}
      <h2 class="page-title">Công Cụ Toán Học</h2>
      <p class="page-sub">Các tiện ích chạy ngay trên trình duyệt để soạn, chuyển đổi và trình bày công thức. Bấm ☆ để ghim công cụ hay dùng lên đầu.</p>
      <div class="tool-grid">${cards.map(([h, t]) => `
        <article class="tool-card${t.soon ? " soon" : ""}">
          <span class="tag ${t.soon ? "lvl" : ""}">${t.tag}</span>
          <h4><span class="ti">${t.icon}</span> ${t.name}</h4>
          <p>${t.desc}</p>
          <div class="tool-foot"><a href="#${h}" class="go">${t.soon ? "Xem chi tiết →" : "Mở công cụ →"}</a>
            <button class="star${fav.includes(h) ? " on" : ""}" data-fav="${h}" aria-label="Ghim">${fav.includes(h) ? "★" : "☆"}</button></div>
        </article>`).join("")}</div>`;
  }

  function renderProgress() {
    const done = store.get("done", []).filter(id => POSTS.some(p => p.id === id));
    $("#progBar").style.width = (done.length / POSTS.length * 100) + "%";
    $("#progText").textContent = `${done.length}/${POSTS.length} bài đã giải`;
  }

  /* ---------- THẺ BÀI VIẾT ---------- */
  function card(p) {
    const done = store.get("done", []).includes(p.id);
    return `<a class="post" href="#bai-${p.id}">
      <div class="meta">${fmtDate(p.date)} ${tags(p)}<span class="tag lvl">${p.level}</span>
        ${p.pdf ? '<span class="tag pdf">PDF</span>' : ""}${done ? '<span class="done">✓ đã giải</span>' : ""}</div>
      <h4>${p.title}</h4><p>${p.excerpt}</p></a>`;
  }

  /* ---------- TRANG CHỦ ---------- */
  function renderHomePosts() {
    const words = fold(state.query).split(/\s+/).filter(Boolean);
    const list = sorted.filter(p => {
      if (!words.length) return true;
      const hay = SEARCH.get(p.id) + " " + fold(catName(p.cat) + " " + topicName(p.cat, p.topic));
      return words.every(w => hay.includes(w));
    });
    $("#filterLabel").textContent = state.query ? `· “${state.query}”` : "";
    $("#postList").innerHTML =
      (SITE.sample ? `<p class="sample-note">Đang hiển thị bài mẫu — sẽ được thay bằng tài liệu của bạn.</p>` : "") +
      (list.slice(0, state.query ? 50 : 3).map(card).join("") || `<p class="empty">Không tìm thấy bài phù hợp.</p>`);
    $("#moreBtn").hidden = !!state.query;
    math($("#postList"));
  }

  /* ---------- TRANG DANH SÁCH (chuyên mục / chuỗi) ---------- */
  function listPage(title, sub, list, tabs = "") {
    return `<nav class="crumb"><a href="#">Trang chủ</a> / ${title}</nav>
      <h2 class="page-title">${title}</h2><p class="page-sub">${sub}</p>${tabs}
      <div class="post-list cols">${list.map(card).join("") || `<p class="empty">Chuyên mục chưa có bài — sẽ cập nhật sớm.</p>`}</div>`;
  }

  /* ---------- TRANG CHUYÊN MỤC (thanh tab + nút chủ đề có ký hiệu) ---------- */
  const SVG_GEO = '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><circle cx="10" cy="10" r="7.5"/><polygon points="8,2.8 3.8,14.3 16.5,13.8"/></svg>';
  const SVG_EXAM = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
  const TOPIC_ICON = { "all": "\\sum", "trac-nghiem": "x = ?", "dai-so": "P(x)", "so-hoc": "\\mathbb{Z}", "hinh-hoc": "svg:geo", "bdt": "\\ge", "to-hop": "C_n^k",
    "de-thi": "svg:exam", "pth": "f(x)", "giai-tich": "\\int", "lo-trinh": "\\to", "phuong-phap": "\\checkmark", "chia-se": "\\heartsuit" };
  const iconHtml = ic => ic === "svg:geo" ? SVG_GEO : ic === "svg:exam" ? SVG_EXAM
    : (window.katex ? katex.renderToString(ic, { throwOnError: false, macros: MACRO() }) : esc(ic));
  function mainTabs(active) {
    return `<nav class="mnav">${[["tat-ca", "Tất Cả"], ...CATEGORIES.map(c => ["muc-" + c.id, c.name]), ["tool", "Tool"]]
      .map(([h, n]) => `<a href="#${h}" class="${active === h ? "on" : ""}">${n}</a>`).join("")}</nav>`;
  }
  function gridCard(p) {
    const done = store.get("done", []).includes(p.id), tn = topicName(p.cat, p.topic);
    return `<a class="gcard" href="#bai-${p.id}">
      <div class="gdate">${fmtDate(p.date)}${done ? '<span class="done">✓</span>' : ""}</div>
      <div class="gtags">${tn ? `<span class="tag tp gtopic">${tn}</span>` : ""}<span class="tag lvl">${p.level}</span>${p.pdf ? '<span class="tag pdf">PDF</span>' : ""}</div>
      <h4>${p.title}</h4><p>${p.excerpt}</p><span class="go">Đọc bài →</span></a>`;
  }
  function catPage(c, t) {
    const inCat = sorted.filter(p => inCatOf(p, c.id)), list = t ? inCat.filter(p => p.topic === t.id) : inCat;
    const chip = (id, name, ic, on, n) => `<a href="#muc-${c.id}${id === "all" ? "" : "-" + id}" class="chip2${on ? " on" : ""}" title="${name}">
      <span class="ci">${iconHtml(ic)}</span><span class="cl">${name} <small>${n}</small></span></a>`;
    const chips = [chip("all", "Tất Cả", TOPIC_ICON.all, !t, inCat.length)];
    c.topics.forEach(x => {
      if (x.id === "de-thi") chips.push('<span class="cdiv"></span>');
      chips.push(chip(x.id, x.name, x.icon || TOPIC_ICON[x.id] || "\\bullet", t === x, inCat.filter(p => p.topic === x.id).length));
    });
    const banner = RM[c.id] && !t ? `<a class="rm-banner" href="#lo-trinh-${c.id}"><span class="kicker">Lộ trình học tập</span>
      <b>${RM[c.id].title}</b><span>${RM[c.id].chapters.filter(ch => ch.name).length} chuyên đề · ${RM[c.id].flat.length} bài học — học theo thứ tự từ cơ bản đến nâng cao →</span></a>` : "";
    return `<div class="cat-head"><h2 class="page-title">Chuyên Mục Toán Học</h2>
        <p class="quote">“Nơi lưu giữ hành trình chinh phục Toán Chuyên và Olympic — từng chuyên đề, từng bài toán.”</p></div>
      ${mainTabs("muc-" + c.id)}
      <div class="chips-wrap"><div class="chips">${chips.join("")}</div></div>
      <div class="cur-topic"><span>Chuyên mục:</span> <b>${t ? t.name : c.name}</b><small>${list.length} bài viết</small></div>
      ${banner}
      <div class="post-grid${t ? " by-topic" : ""}">${list.map(gridCard).join("") || `<p class="empty">Chủ đề này chưa có bài — sẽ cập nhật sớm.</p>`}</div>`;
  }
  function allPage() {
    return `<div class="cat-head"><h2 class="page-title">Chuyên Mục Toán Học</h2>
        <p class="quote">“Nơi lưu giữ hành trình chinh phục Toán Chuyên và Olympic — từng chuyên đề, từng bài toán.”</p></div>
      ${mainTabs("tat-ca")}
      <div class="post-grid">${sorted.map(p => gridCard(p).replace('<div class="gtags">', `<div class="gtags"><span class="tag">${catName(p.cat)}</span>`)).join("")}</div>`;
  }

  /* ---------- TRANG BÀI VIẾT ---------- */
  function postPage(p) {
    const done = store.get("done", []).includes(p.id);
    const i = sorted.indexOf(p), newer = sorted[i - 1], older = sorted[i + 1];
    const same = sorted.filter(x => x.cat === p.cat && x !== p);
    const related = [...same.filter(x => x.topic === p.topic), ...same.filter(x => x.topic !== p.topic)].slice(0, 3);
    const tn = topicName(p.cat, p.topic);
    return `<nav class="crumb"><a href="#">Trang chủ</a> / <a href="#muc-${p.cat}">${catName(p.cat)}</a>${tn ? ` / <a href="#muc-${p.cat}-${p.topic}">${tn}</a>` : ""}</nav>
      ${rmBox(p)}
      <article class="article">
        <div class="meta">${fmtDate(p.date)} ${tags(p)}<span class="tag lvl">${p.level}</span></div>
        <h2 class="page-title">${p.title}</h2>
        <div class="box">${p.problem}</div>
        ${p.pdf || p.tex ? `<p class="dl-row">${p.pdf ? `<a class="btn" href="${esc(p.pdf)}" target="_blank" rel="noopener">Mở file PDF ↗</a>` : ""}
          ${p.tex ? `<a class="btn ghost" href="${esc(p.tex)}" download>Tải mã LaTeX (.tex)</a>` : ""}</p>` : ""}
        ${p.exam ? `<p><button class="btn" data-exam="${p.exam}">Vào phòng thi ↗</button></p>` : ""}
        ${p.hint ? `<details><summary>${p.solution ? "Gợi ý" : "Gợi ý · Bổ đề cần nhớ"}</summary><div class="box hint">${p.hint}</div></details>` : ""}
        ${p.solution ? `<details><summary>Lời giải</summary><div>${p.solution}</div></details>` : ""}
        <button class="btn ${done ? "ghost" : ""}" data-mark="${p.id}">${done ? "✓ Đã giải — bỏ đánh dấu" : "Đánh dấu đã giải"}</button>
      </article>
      <nav class="pager">
        ${older ? `<a href="#bai-${older.id}"><small>← Bài trước</small>${older.title}</a>` : "<span></span>"}
        ${newer ? `<a class="r" href="#bai-${newer.id}"><small>Bài sau →</small>${newer.title}</a>` : "<span></span>"}
      </nav>
      ${related.length ? `<h2 class="sec-title">Cùng chuyên mục</h2><div class="post-list cols">${related.map(card).join("")}</div>` : ""}
      <section class="comments" id="binh-luan" data-post="${p.id}"></section>`;
  }

  /* ---------- LỘ TRÌNH HỌC TẬP ---------- */
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
  const pad2 = n => String(n).padStart(2, "0");
  /* Đánh số module liên tục qua các chuyên đề; tạo chỉ mục bài viết → vị trí trong lộ trình */
  const RM = {};
  for (const [cat, rm] of Object.entries(typeof ROADMAPS === "object" ? ROADMAPS : {})) {
    /* numbering: "chapter" → mục nhỏ đánh số lại 01, 02… trong từng chuyên đề (bài học: 3.4.1) */
    let mNo = 0, chNo = 0; const flat = [];
    rm.chapters.forEach((ch, ci) => {
      if (ch.name) ch.no = ++chNo;
      ch.modules.forEach((m, mi) => {
        m.no = ++mNo; m.chapter = ci;
        const byCh = rm.numbering === "chapter";
        m.disp = pad2(byCh ? mi + 1 : m.no);
        m.lessons.forEach((l, li) => { l.label = byCh ? `${ch.no}.${mi + 1}.${li + 1}` : `${m.no}.${li + 1}`; l.module = m; flat.push(l); });
      });
    });
    RM[cat] = { ...rm, flat };
  }
  const rmOfPost = (id, prefer) => {
    const order = Object.entries(RM).sort(([a], [b]) => (b === prefer) - (a === prefer));
    for (const [cat, rm] of order) {
      const i = rm.flat.findIndex(l => l.post === id);
      if (i >= 0) return { cat, rm, i, l: rm.flat[i] };
    }
    return null;
  };
  let pendingScroll = null;
  /* tên chuyên đề: "Chuyên đề 1. Đại số" (có label) hoặc "Chuyên đề I · Đại số" */
  const chTitle = (ch, ci) => ch.label ? `${ch.label}. ${ch.name}` : `Chuyên đề ${ROMAN[ci]} · ${ch.name}`;
  const SOON = `<p class="rm-soon">Sắp cập nhật</p>`;

  function lessonCard(l) {
    const done = l.post && store.get("done", []).includes(l.post);
    const inner = `<span class="no">${l.label}</span>${done ? '<span class="ck">✓</span>' : ""}
      <h5>${l.title}</h5><p>${l.desc || ""}</p>
      <span class="go">${l.post ? "Đọc bài →" : l.exam ? "Vào phòng thi →" : "Sắp cập nhật"}</span>`;
    return l.post ? `<a class="lesson${done ? " done" : ""}" href="#bai-${l.post}">${inner}</a>`
         : l.exam ? `<a class="lesson" href="#" data-exam="${l.exam}">${inner}</a>`
                  : `<div class="lesson soon">${inner}</div>`;
  }

  function roadmapPage(cat) {
    const rm = RM[cat], view = store.get("rmView", "detail");
    const done = store.get("done", []);
    const ready = rm.flat.filter(l => l.post || l.exam).length, solved = rm.flat.filter(l => l.post && done.includes(l.post)).length;
    const toc = rm.chapters.map((ch, ci) => `
      ${ch.part ? `<h3 class="rm-part">${ch.part}</h3>` : ""}
      ${ch.name ? `<div class="toc-ch"><h3 class="sec-title">${chTitle(ch, ci)}</h3>
        ${ch.modules.map(m => `<a href="#" class="toc-row" data-scroll="m-${m.no}"><b>${m.disp}</b><span>${m.title}</span><i></i>
          <small>${m.lessons.length} bài</small></a>`).join("") || SOON}</div>` : ch.modules.length ? "" : SOON}`).join("");
    const detail = rm.chapters.map((ch, ci) => `
      ${ch.part ? `<h3 class="rm-part">${ch.part}</h3>` : ""}
      ${ch.name ? `<h3 class="sec-title rm-ch">${chTitle(ch, ci)}</h3>` : ""}
      ${ch.modules.map(m => `
        <section class="rm-mod" id="m-${m.no}">
          <span class="rm-dot">${m.disp}</span>
          <h4>${m.title} <small>${m.lessons.filter(l => l.post && done.includes(l.post)).length}/${m.lessons.length}</small></h4>
          <div class="lessons">${m.lessons.map(lessonCard).join("") || `<div class="lesson soon"><h5>Sắp cập nhật</h5></div>`}</div>
        </section>`).join("") || SOON}`).join("");
    let side = 0;
    const mind = `<div class="mm"><div class="mm-root">GÓC TOÁN T1K36 · ${rm.title.replace("Lộ Trình ", "")}</div>
      ${rm.chapters.map((ch, ci) => `
        ${ch.part ? `<div class="mm-ch mm-part">${ch.part}</div>` : ""}
        ${ch.name ? `<div class="mm-ch"><small>${ch.label || "Chuyên đề " + ROMAN[ci]}</small>${ch.name}</div>` : ""}
        ${ch.modules.map(m => {
          const right = side++ % 2 === 1;
          const leaves = `<div class="mm-leaves">${m.lessons.length ? "" : `<span class="mm-leaf soon">Sắp cập nhật</span>`}${m.lessons.map(l => l.post
            ? `<a href="#bai-${l.post}" class="mm-leaf${done.includes(l.post) ? " done" : ""}">${l.title}</a>`
            : l.exam ? `<a href="#" data-exam="${l.exam}" class="mm-leaf">${l.title}</a>`
            : `<span class="mm-leaf soon">${l.title}</span>`).join("")}</div>`;
          return `<div class="mm-row ${right ? "r" : "l"}" id="m-${m.no}">
            ${right ? "<div></div>" : leaves}
            <a href="#" class="mm-node" data-view="detail" data-scroll="m-${m.no}"><small>${m.disp}</small>${m.title}</a>
            ${right ? leaves : "<div></div>"}</div>`;
        }).join("")}`).join("")}</div>`;
    return `<nav class="crumb"><a href="#">Trang chủ</a> / <a href="#muc-${cat}">${catName(cat)}</a> / Lộ trình</nav>
      <div class="rm-head">
        <div><span class="kicker dark">${rm.kicker}</span><h2 class="page-title">${rm.title}</h2></div>
        <a class="btn ghost" href="#muc-${cat}">Danh sách bài viết →</a>
      </div>
      <p class="page-sub rm-desc">${rm.desc}</p>
      <div class="rm-bar">
        <div class="view-switch"><span>Chế độ xem:</span>
          <button data-view="detail" class="${view === "detail" ? "on" : ""}">☰ Chi tiết</button>
          <button data-view="mind" class="${view === "mind" ? "on" : ""}">⑂ Mindmap</button></div>
        <div class="rm-stat">${ready}/${rm.flat.length} bài học đã có nội dung · ${solved} bài đã giải</div>
      </div>
      ${view === "mind" ? `<p class="mm-hint">Bấm vào bài để đọc · bấm vào chủ đề để xem chi tiết</p>${mind}`
        : `<div class="toc">${toc}</div>${detail}`}`;
  }

  /* hộp "thuộc lộ trình" trong trang bài viết */
  function rmBox(p) {
    const r = rmOfPost(p.id, p.cat);
    if (!r) return "";
    const near = (d) => { for (let j = r.i + d; j >= 0 && j < r.rm.flat.length; j += d) if (r.rm.flat[j].post) return r.rm.flat[j]; };
    const prev = near(-1), next = near(1);
    return `<div class="rm-box">
      <div><span class="kicker dark">${r.rm.title}</span>
        <div>Bài <b>${r.l.label}</b> · Chủ đề ${r.l.module.disp}: ${r.l.module.title}</div></div>
      <div class="rm-box-links">
        ${prev ? `<a href="#bai-${prev.post}">← ${prev.label} ${prev.title}</a>` : ""}
        <a href="#" data-rm="${r.cat}" data-scroll="m-${r.l.module.no}">Về lộ trình</a>
        ${next ? `<a href="#bai-${next.post}">${next.label} ${next.title} →</a>` : ""}
      </div></div>`;
  }

  /* ---------- TRANG TUYỂN TẬP ---------- */
  function collectionPage(c) {
    const rows = c.items.map(it => {
      const links = [
        it.post && `<a href="#bai-${it.post}">Xem đề</a>`,
        it.pdf && `<a href="${esc(it.pdf)}" target="_blank" rel="noopener">PDF ↗</a>`,
        it.exam && `<a href="#" data-exam="${it.exam}">Thi thử ↗</a>`
      ].filter(Boolean).join(" · ") || `<span class="muted">sắp cập nhật</span>`;
      return `<tr><td class="yr">${esc(it.year)}</td><td>${it.title}${it.source ? `<div class="src">${esc(it.source)}</div>` : ""}</td><td class="lk">${links}</td></tr>`;
    }).join("");
    return `<nav class="crumb"><a href="#">Trang chủ</a> / Tuyển tập đề thi</nav>
      <h2 class="page-title">Tuyển tập đề thi: ${c.name}</h2>
      <div class="tabs">${COLLECTIONS.map(x => `<a href="#tuyen-tap-${x.id}" class="${x === c ? "on" : ""}">${x.name} <small>${x.items.length}</small></a>`).join("")}</div>
      ${rows ? `<table class="exam-table"><thead><tr><th>Năm</th><th>Đề thi</th><th>Tài liệu</th></tr></thead><tbody>${rows}</tbody></table>`
             : `<p class="empty">Tuyển tập này chưa có đề — sẽ cập nhật sớm.</p>`}`;
  }

  /* ---------- CÔNG CỤ SOẠN BÀI ---------- */
  const FIELDS = [
    ["title", "Tiêu đề", "input", R`Ví dụ: Tìm GTNN của $x^2 - 6x + 2026$`],
    ["excerpt", "Tóm tắt (hiện ở thẻ bài)", "input", "Một hai câu giới thiệu bài."],
    ["problem", "Đề bài", "textarea", R`Viết LaTeX trong $...$ hoặc $$...$$ (xuống dòng dùng <br>), hoặc dán cả file .tex: phần mở đầu sẽ được bỏ đi.`],
    ["hint", "Gợi ý", "textarea", ""],
    ["solution", "Lời giải", "textarea", ""]
  ];
  const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d")
    .replace(/\$[^$]*\$/g, " ").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "bai-moi";
  const raw = s => "R`" + String(s).replace(/`/g, "'").replace(/\$\{/g, "$ {") + "`";

  /* Ô nhập là mã LaTeX (dán cả file .tex hoặc có \section, \begin{...}, \item…) thay vì HTML + $...$ */
  const ENV_LABEL = { bai: "Bài", baitap: "Bài", vd: "Ví dụ", vidu: "Ví dụ", ex: "Ví dụ", example: "Ví dụ", dl: "Định lý", dinhly: "Định lý",
    theorem: "Định lý", bd: "Bổ đề", bode: "Bổ đề", lemma: "Bổ đề", hq: "Hệ quả", hequa: "Hệ quả", corollary: "Hệ quả", dn: "Định nghĩa",
    dinhnghia: "Định nghĩa", definition: "Định nghĩa", nx: "Nhận xét", nhanxet: "Nhận xét", remark: "Nhận xét", chuy: "Chú ý", note: "Chú ý",
    loigiai: "Lời giải", giai: "Lời giải", solution: "Lời giải", proof: "Chứng minh", cm: "Chứng minh", chungminh: "Chứng minh" };
  const MATH_ENV = "align|equation|gather|multline|eqnarray|displaymath";
  const isTexSource = s => {
    if (!s || /\\documentclass|\\begin\{document\}/.test(s)) return !!s;
    if (/<\/?(p|br|b|i|ol|ul|li|div|details|summary|table|h\d)\b/i.test(s)) return false;      // người dùng đang viết HTML
    const text = s.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, "");
    return /\\((sub)*section|paragraph|textbf|textit|emph|underline|item|par|noindent|vspace|hfill)\b|\\begin\{(?!(?:aligned|cases|array|[pbvBV]?matrix)\})/.test(text);
  };
  /* Đọc phần khai báo \newcommand, \def, \DeclareMathOperator, \DeclareMathAccent trong file .tex */
  const group = (s, i) => {                                       // nội dung {…} bắt đầu tại s[i] === "{"
    let d = 0;
    for (let j = i; j < s.length; j++) { if (s[j] === "\\") { j++; continue; } if (s[j] === "{") d++; else if (s[j] === "}" && !--d) return [s.slice(i + 1, j), j + 1]; }
    return null;
  };
  const SKIP_MACRO = /^\\(dfrac|tfrac|headrulewidth|thepage|cmss|proofname)$/;   // \dfrac→\frac chỉ hợp khi in giấy có \everymath{\displaystyle}
  function texMacros(src) {
    const out = {}, s = src.replace(/(^|[^\\])%.*$/gm, "$1");
    const re = /\\(?:(re)?newcommand\*?|providecommand\*?)\s*(?:\{(\\[a-zA-Z]+)\}|(\\[a-zA-Z]+))\s*(?:\[(\d)\])?\s*(?:\[[^\]]*\])?\s*(?=\{)|\\def\s*(\\[a-zA-Z]+)\s*((?:#\d)*)\s*(?=\{)|\\DeclareMathOperator(\*?)\s*\{(\\[a-zA-Z]+)\}\s*(?=\{)|\\DeclareMathAccent\s*\{(\\[a-zA-Z]+)\}/g;
    let m;
    while ((m = re.exec(s))) {
      if (m[9]) { out[m[9]] = m[9] === "\\cung" ? "\\overgroup{#1}" : "\\overset{\\frown}{#1}"; continue; }
      const g = group(s, re.lastIndex); if (!g) continue;
      re.lastIndex = g[1];
      const name = m[2] || m[3] || m[5] || m[8];
      if (SKIP_MACRO.test(name)) continue;
      out[name] = m[8] ? `\\operatorname${m[7] ? "*" : ""}{${g[0]}}` : g[0];
    }
    if (!window.katex) return out;
    for (const [k, v] of Object.entries(out)) {                   // chỉ giữ ký hiệu KaTeX hiểu được
      try { katex.renderToString(`${k}{A}{B}{C}`, { throwOnError: true, strict: "ignore", macros: { [k]: v } }); } catch { delete out[k]; }
    }
    return out;
  }
  const FONT_SW = "bf|bfseries|it|itshape|em|sl|slshape|sc|scshape|sf|sffamily|rm|rmfamily|tt|ttfamily|cmss|upshape|mdseries|normalfont|tiny|scriptsize|footnotesize|small|normalsize|large|Large|LARGE|huge|Huge|centering|raggedright|raggedleft|selectfont";
  function texToHtml(src) {
    const textMacros = {};                                        // \newcommand{\dd}{\textquotedblleft} → dùng trong chữ
    src.replace(/\\newcommand\*?\s*\{(\\[a-zA-Z]+)\}\s*\{([^{}#]*)\}/g, (_, k, v) => { textMacros[k] = v; });
    let body = src;
    const doc = body.match(/\\begin\{document\}([\s\S]*?)(\\end\{document\}|$)/);
    if (doc) body = doc[1];
    else body = body.replace(/^\s*\\(documentclass|usepackage|usetikzlibrary|newtheorem|theoremstyle|newcommand|renewcommand|def|Declare\w+|NewTasksEnvironment|newcounter|pagestyle|pagenumbering|geometry|setlength|parindent|everymath|[lrc](head|foot)|title|author|date)\b.*$/gm, "");
    body = body.replace(/(^|[^\\])%.*$/gm, "$1");                                      // bỏ chú thích
    for (const [k, v] of Object.entries(textMacros))
      if (!/\\(usefont|fontfamily|fontseries)/.test(v)) body = body.replace(new RegExp(k.replace(/\\/g, "\\\\") + "(?![a-zA-Z])\\s*", "g"), v);
    const store = [];                                                                    // giữ nguyên công thức
    const keep = t => `\u0000${store.push(t) - 1}\u0000`;
    body = body
      .replace(/\\begin\{(tikzpicture|pspicture|figure)\}[\s\S]*?\\end\{\1\}/g, () => `\n\n${keep(`<p class="muted">[Hình vẽ: hãy chèn ảnh hoặc file PDF riêng]</p>`)}\n\n`)
      .replace(/\\includegraphics(\[[^\]]*\])?\{[^}]*\}/g, () => `\n\n${keep(`<p class="muted">[Hình ảnh: hãy chèn riêng]</p>`)}\n\n`)
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => keep(`$$${esc(t.trim())}$$`))
      .replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => keep(`$$${esc(t.trim())}$$`))
      .replace(new RegExp(String.raw`\\begin\{(${MATH_ENV})(\*?)\}([\s\S]+?)\\end\{\1\*?\}`, "g"), (_, env, star, t) => {
        const e = env === "multline" || env === "displaymath" ? "gather*" : env === "eqnarray" ? "align*" : env + "*";
        return keep(`$$\\begin{${e}}${esc(t.replace(/\\(label|tag)\{[^}]*\}/g, ""))}\\end{${e}}$$`);
      })
      .replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => keep(`$${esc(t)}$`))
      .replace(/\$([^$]+?)\$/g, (_, t) => keep(`$${esc(t)}$`));
    body = esc(body)
      .replace(/\\textquotedblleft\s*|``/g, "“").replace(/\\textquotedblright\s*|''/g, "”")
      .replace(/\\rule(\[[^\]]*\])?\{[^{}]*\}\{[^{}]*\}/g, "")                            // đường kẻ trang trí
      .replace(/\\(framebox|fbox|parbox|makebox|mbox|shadowbox|doublebox|ovalbox|raisebox)\*?(\s*\[[^\]]*\])*/g, "")
      .replace(/\\(colorbox|textcolor|color)\s*(\[[^\]]*\])?\{[^{}]*\}/g, "")
      .replace(/\{\s*-?[\d.]*\s*(cm|mm|pt|em|ex|in|bp|\\(text|line|column)width|\\hsize)\s*\}/g, "")
      .replace(/\\fontsize\{[^{}]*\}\{[^{}]*\}/g, "");
    for (let i = 0; i < 4; i++) {                                                         // {\bf …}, {\it …}, lệnh lồng nhau
      body = body.replace(new RegExp(String.raw`\{((?:\s*\\(?:${FONT_SW})(?![a-zA-Z]))+)\s*([^{}]*)\}`, "g"), (_, sw, t) =>
        /\\(bf|bfseries)\b/.test(sw) ? `<b>${t}</b>` : /\\(it|itshape|em|sl|slshape)\b/.test(sw) ? `<i>${t}</i>` : t);
      const cmd = (name, fn) => { body = body.replace(new RegExp(String.raw`\\(?:${name})\*?\{([^{}]*)\}`, "g"), (_, a) => fn(a)); };
      cmd("textbf", a => `<b>${a}</b>`); cmd("textit|textsl", a => `<i>${a}</i>`); cmd("emph", a => `<em>${a}</em>`);
      cmd("underline|uline", a => `<u>${a}</u>`); cmd("text|textrm|textnormal|textsf|texttt|textsc|textup", a => a);
      cmd("section|chapter", a => `\n\n<h3>${a}</h3>\n\n`); cmd("subsection|subsubsection|paragraph", a => `\n\n<h4>${a}</h4>\n\n`);
      cmd("label|vspace|hspace|setcounter|addtocounter|ref|cite|pagebreak|thispagestyle|pagestyle", () => "");
    }
    const count = {};
    const olType = opt => /alph|^\[?\s*\(?a\b/.test(opt || "") ? ' type="a"' : /roman|^\[?\s*\(?i\b/.test(opt || "") ? ' type="i"' : "";
    body = body
      .replace(/\\begin\{(itemize|enumerate)\}(\[[^\]]*\])?/g, (_, e, o) => `\n\n${e === "itemize" ? "<ul>" : `<ol${olType(o && o.slice(1))}>`}`)
      .replace(/\\begin\{(tasks|task)\}(\[[^\]]*\])?(\(\d\))?/g, (_, e) => `\n\n<ol${e === "tasks" ? ' type="a"' : ""}>`)
      .replace(/\\end\{(itemize|enumerate|tasks|task)\}/g, (_, e) => `${e === "itemize" ? "</ul>" : "</ol>"}\n\n`)
      .replace(/\\item\s*\[([^\]]*)\]\s*/g, (_, l) => `<li style="list-style:none"><b>${l}</b> `).replace(/\\(item|task)(?![a-zA-Z])\*?\s*/g, "<li>")
      .replace(/\\begin\{center\}/g, '\n\n<div style="text-align:center">').replace(/\\end\{center\}/g, "</div>\n\n")
      .replace(/\\begin\{(\w+)\*?\}(?:\[([^\]]*)\])?/g, (_, e, opt) => {
        const label = ENV_LABEL[e.toLowerCase()];
        if (!label) return "\n\n";
        const n = /^(bai|baitap|vd|vidu|ex|example)$/i.test(e) ? ` ${count[label] = (count[label] || 0) + 1}` : "";
        return `\n\n<b>${label}${n}${opt ? ` (${opt})` : ""}.</b> `;
      })
      .replace(/\\end\{\w+\*?\}/g, "\n\n")
      .replace(/\\(par|qquad|quad|newline|linebreak)(?![a-zA-Z])\s*/g, (_, c) => c === "par" ? "\n\n" : c.endsWith("quad") ? "&nbsp;&nbsp;" : "<br>")
      .replace(/\\\\(\[[^\]]*\])?/g, "<br>").replace(/---/g, "—").replace(/--/g, "–").replace(/~/g, "&nbsp;")
      .replace(/\\[a-zA-Z]+\*?\{([^{}]*)\}/g, "$1")                                    // lệnh lạ có đối số: giữ chữ
      .replace(/\\[a-zA-Z]+\*?(?![a-zA-Z])\s*/g, "")                                    // lệnh lạ không đối số: bỏ
      .replace(/(^|[^\\])[{}]/g, "$1").replace(/(^|[^\\])[{}]/g, "$1")                   // ngoặc nhóm còn sót
      .replace(/\\([%&#_{}$ ])/g, "$1");
    body = body.split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, " ").replace(/^(<br>\s*)+|(\s*<br>)+$/g, "").trim()).filter(Boolean)
      .map(p => /^<(h\d|ul|ol|div|p)\b/.test(p) || /^\u0000\d+\u0000$/.test(p) ? p : `<p>${p}</p>`).join("\n");
    return body.replace(/\u0000(\d+)\u0000/g, (_, i) => store[i]);
  }

  const postId = t => { const b = slug(t); let id = b, i = 2; while (POSTS.some(p => p.id === id)) id = `${b}-${i++}`; return id; };
  /* thêm phần tử vào CUỐI mảng có dấu "[" ngay trước vị trí at (bỏ qua chuỗi "…" và `…`) */
  const appendTo = (src, at, entry, indent) => {
    let depth = 1, i = at;
    for (; i < src.length && depth; i++) {
      const c = src[i];
      if (c === '"' || c === "`") { for (i++; i < src.length && src[i] !== c; i++) if (src[i] === "\\") i++; }
      else if ("[{(".includes(c)) depth++;
      else if ("]})".includes(c)) depth--;
    }
    const close = i - 1;                                           // vị trí "]"
    if (!src.slice(at, close).trim()) return src.slice(0, at) + `\n${indent}${entry}\n${indent.slice(2)}` + src.slice(close);
    let end = close; while (/\s/.test(src[end - 1])) end--;
    return src.slice(0, end) + `,\n${indent}${entry}` + src.slice(end);
  };
  const nthIndex = (src, needle, from, n) => { let i = from - 1; for (let k = 0; k <= n; k++) { i = src.indexOf(needle, i + 1); if (i < 0) return -1; } return i; };
  function buildDataJs(src, d, postCode, fresh, rmSel, newMod) {
    const id = (postCode.match(/id: "([^"]+)"/) || [])[1];
    // 1) ký hiệu riêng mới
    if (fresh.length) {
      const i = src.indexOf("const MACROS = {");
      if (i >= 0) src = src.slice(0, i + 16) + fresh.map(([k, v]) => `\n  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("") + src.slice(i + 16);
    }
    // 2) lộ trình
    if (rmSel) {
      const [ci, mi] = rmSel.split(":");
      const rmAt = src.indexOf(`"${d.cat}": {`, src.indexOf("const ROADMAPS"));
      const chAt = rmAt < 0 ? -1 : nthIndex(src, "modules: [", rmAt, +ci);
      if (chAt < 0) throw new Error("không tìm thấy chuyên đề trong ROADMAPS");
      const lesson = `{ title: ${raw(d.title)}, desc: ${raw(d.excerpt)}, post: "${id}" }`;
      if (mi === "new") {
        if (!newMod) throw new Error("hãy điền tên mục mới");
        src = appendTo(src, chAt + 10, `{ title: ${JSON.stringify(newMod)}, lessons: [\n          ${lesson}\n        ] }`, "        ");
      } else {
        const mAt = nthIndex(src, "lessons: [", chAt, +mi);
        if (mAt < 0) throw new Error("không tìm thấy mục trong ROADMAPS");
        src = appendTo(src, mAt + 10, lesson, "          ");
      }
    }
    // 3) bài viết: đầu mảng POSTS
    const pAt = src.indexOf("const POSTS = [");
    if (pAt < 0) throw new Error("không tìm thấy POSTS trong data.js");
    src = src.slice(0, pAt + 15) + "\n" + postCode.replace(/,\s*$/, ",") + src.slice(pAt + 15);
    return src;
  }

  function editorPage() {
    const d = store.get("draft", {});
    return `<nav class="crumb"><a href="#">Trang chủ</a> / <a href="#tool">Tool</a> / Soạn bài</nav>
      <h2 class="page-title">Soạn bài mới</h2>
      <p class="page-sub">Điền nội dung, chọn mục lộ trình, xem trước, rồi bấm <b>Tạo file data.js</b> ở cuối trang để đăng. Bản nháp tự lưu trên trình duyệt này.</p>
      <div class="editor">
        <form id="edForm" class="ed-form">
          <div class="row4">
            <label>Ngày<input type="date" name="date" value="${esc(d.date || localDay(new Date()))}"></label>
            <label>Chuyên mục<select name="cat">${CATEGORIES.map(c => `<option value="${c.id}" ${d.cat === c.id ? "selected" : ""}>${c.name}</option>`).join("")}</select></label>
            <label>Chủ đề<select name="topic"></select></label>
            <label>Mục (lộ trình)<select name="rm"></select></label>
          </div>
          <label id="edNewModRow" style="display:none">Tên mục mới (sẽ thêm vào cuối chuyên đề)<input name="newmod" value="${esc(d.newmod)}" placeholder="Ví dụ: Tỷ số kép - hàng điểm điều hoà"></label>
          ${FIELDS.map(([k, label, tag, ph]) => `<label>${label}${tag === "input"
            ? `<input name="${k}" value="${esc(d[k])}" placeholder="${esc(ph)}">`
            : `<textarea name="${k}" rows="${k === "solution" ? 7 : 4}" placeholder="${esc(ph)}">${esc(d[k])}</textarea>`}</label>`).join("")}
          <label>File PDF (tùy chọn)<input name="pdf" value="${esc(d.pdf)}" placeholder="tai-lieu/ten-file.pdf"></label>
          <div class="btn-row"><button type="button" class="btn ghost" id="edClear">Xóa nháp</button></div>
        </form>
        <div class="ed-side">
          <h2 class="sec-title">Xem trước</h2><div id="edPreview" class="article"></div>
          <h2 class="sec-title">Mã để chép</h2>
          <pre id="edCode"></pre>
          <button class="btn" id="edCopy">Sao chép mã</button> <small id="edMsg" class="muted"></small>
          <div style="margin-top:28px">
            <h2 class="sec-title">Đăng bài</h2>
            <ol class="ed-steps">
              <li>Bấm <b>Tạo file data.js</b>: trang lấy <code>data.js</code> hiện tại, thêm bài này vào <code>POSTS</code>, gắn vào mục lộ trình đã chọn${typeof MACROS !== "undefined" ? " và thêm ký hiệu riêng mới vào <code>MACROS</code>" : ""}.</li>
              <li>Bấm <b>Chép cả file</b>, rồi <b>Mở data.js trên GitHub</b>: xóa hết nội dung cũ (Ctrl+A), dán (Ctrl+V), bấm <b>Commit changes</b>.</li>
              <li>Khoảng 1–2 phút sau bài hiện trên web (tải lại bằng Ctrl+F5).</li>
            </ol>
            <button class="btn" id="edBuild" type="button">Tạo file data.js</button> <small id="edBuildMsg" class="muted"></small>
            <div id="edBuilt" hidden style="margin-top:10px">
              <button class="btn" id="edCopyAll" type="button">Chép cả file</button>
              <a class="btn ghost" href="https://github.com/lmtcht/ky-su-toan-hoc/edit/main/assets/data.js" target="_blank" rel="noopener">Mở data.js trên GitHub ↗</a>
              <button class="btn ghost" id="edDownload" type="button">Tải data.js</button>
            </div>
          </div>
          <div id="edMacroBox" style="margin-top:28px" hidden>
            <h2 class="sec-title">Ký hiệu riêng mới</h2>
            <p class="muted">Phần khai báo của file .tex có ký hiệu trang chưa biết. Chép các dòng dưới vào <code>MACROS</code> ở đầu <code>assets/data.js</code> thì mọi bài viết đều dùng được.</p>
            <pre id="edMacro"></pre>
          </div>
        </div>
      </div>`;
  }

  function bindEditor() {
    const f = $("#edForm");
    const fillTopics = sel => {
      f.topic.innerHTML = catOf(f.cat.value).topics.map(t => `<option value="${t.id}" ${sel === t.id ? "selected" : ""}>${t.name}</option>`).join("");
    };
    fillTopics(store.get("draft", {}).topic);
    /* ô thứ tư: các mục của chủ đề đang chọn, lấy từ lộ trình (chuyên đề có tên trùng chủ đề) */
    const chapterOf = () => {
      const rm = ROADMAPS[f.cat.value], t = catOf(f.cat.value).topics.find(t => t.id === f.topic.value);
      if (!rm || !t) return -1;
      const tn = fold(t.name);
      return rm.chapters.findIndex(ch => { const n = fold([ch.name, ch.part].filter(Boolean).join(" ")); return n && (n.includes(tn) || tn.includes(fold(ch.name || "-"))); });
    };
    const showNew = () => { $("#edNewModRow").style.display = /:new$/.test(f.rm.value) ? "" : "none"; };
    const fillRoadmap = sel => {
      const ci = chapterOf(), ch = ci >= 0 && ROADMAPS[f.cat.value].chapters[ci];
      f.rm.innerHTML = `<option value="">(chưa xếp mục)</option>` + (ch ? ch.modules.map((m, mi) =>
        `<option value="${ci}:${mi}">${String(mi + 1).padStart(2, "0")}. ${esc(m.title)}</option>`).join("") + `<option value="${ci}:new">+ Thêm mục mới…</option>` : "");
      if (sel && [...f.rm.options].some(o => o.value === sel)) f.rm.value = sel;
      showNew();
    };
    fillRoadmap(store.get("draft", {}).rm);
    f.cat.addEventListener("input", () => { fillTopics(); fillRoadmap(); });
    f.topic.addEventListener("input", () => fillRoadmap());
    f.rm.addEventListener("input", showNew); f.rm.addEventListener("change", showNew);
    let last = null;                                               // bài đã chuyển, dùng khi tạo data.js
    const update = () => {
      const d = Object.fromEntries(new FormData(f));
      store.set("draft", d);
      d.level = d.cat === "vmo" ? "VMO" : "Chuyên";                // mức độ suy ra từ chuyên mục
      const conv = ["problem", "hint", "solution"].filter(k => isTexSource(d[k]));
      const found = Object.assign({}, ...conv.map(k => texMacros(d[k])));
      const base = typeof MACROS !== "undefined" ? MACROS : {};
      const fresh = Object.entries(found).filter(([k, v]) => base[k] !== v);
      extraMacros = found;
      conv.forEach(k => { d[k] = texToHtml(d[k]); });
      $("#edPreview").innerHTML = `${conv.length ? `<p class="muted ed-note">Đã tự chuyển mã LaTeX (${conv.map(k => FIELDS.find(x => x[0] === k)[1]).join(", ")}) sang dạng hiển thị trên web; đoạn mã bên dưới dùng bản đã chuyển.</p>` : ""}<div class="meta">${fmtDate(d.date)} ${tags(d)}<span class="tag lvl">${esc(d.level)}</span></div>
        <h2 class="page-title">${d.title || "<span class='muted'>(chưa có tiêu đề)</span>"}</h2>
        <p>${d.excerpt}</p><div class="box">${d.problem || "…"}</div>
        ${d.hint ? `<div class="box hint">${d.hint}</div>` : ""}${d.solution ? `<div>${d.solution}</div>` : ""}`;
      math($("#edPreview")); extraMacros = {};
      $("#edMacroBox").hidden = !fresh.length;
      $("#edMacro").textContent = fresh.map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n");
      last = { d, fresh };
      $("#edCode").textContent = `  {
    id: "${postId(d.title)}", date: "${d.date}", cat: "${d.cat}", topic: "${d.topic}", level: "${d.level}",${d.pdf ? `\n    pdf: "${d.pdf.replace(/"/g, "")}",` : ""}
    title: ${raw(d.title)},
    excerpt: ${raw(d.excerpt)},
    problem: ${raw(d.problem)},
    hint: ${raw(d.hint)},
    solution: ${raw(d.solution)}
  },`;
    };
    f.addEventListener("input", update); update();
    $("#edCopy").onclick = async () => {
      try { await navigator.clipboard.writeText($("#edCode").textContent); $("#edMsg").textContent = "Đã sao chép."; }
      catch { getSelection().selectAllChildren($("#edCode")); $("#edMsg").textContent = "Hãy bấm Ctrl+C để chép."; }
    };
    $("#edClear").onclick = () => { store.set("draft", {}); route(); };
    let built = "";
    $("#edBuild").onclick = async () => {
      const msg = $("#edBuildMsg"); msg.textContent = "Đang tạo…"; $("#edBuilt").hidden = true;
      try {
        const res = await fetch("assets/data.js?t=" + Date.now(), { cache: "no-store" });
        if (!res.ok) throw new Error("không tải được data.js");
        built = buildDataJs(await res.text(), last.d, $("#edCode").textContent, last.fresh, f.rm.value, (f.newmod.value || "").trim());
        msg.textContent = "Xong. Làm tiếp bước 2."; $("#edBuilt").hidden = false;
      } catch (e) { msg.textContent = "Lỗi: " + e.message; }
    };
    $("#edCopyAll").onclick = async () => {
      try { await navigator.clipboard.writeText(built); $("#edBuildMsg").textContent = "Đã chép cả file. Mở GitHub, Ctrl+A rồi Ctrl+V."; }
      catch { $("#edBuildMsg").textContent = "Trình duyệt chặn chép, hãy bấm Tải data.js."; }
    };
    $("#edDownload").onclick = () => {
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([built], { type: "text/javascript" }));
      a.download = "data.js"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  }

  /* ---------- ĐIỀU HƯỚNG ---------- */
  /* nhớ vị trí cuộn của từng trang để khi bấm "quay lại" trở về đúng chỗ */
  const scrollMem = {};
  let lastHash = decodeURIComponent(location.hash.slice(1));
  const metaDesc = document.querySelector('meta[name="description"]'), baseDesc = metaDesc ? metaDesc.content : "";
  function setMeta(title, desc) {
    document.title = title ? `${plain(title)} — GÓC TOÁN T1K36` : "GÓC TOÁN T1K36 — Ôn thi Chuyên Toán lớp 9 & Olympic";
    if (metaDesc) metaDesc.content = desc ? plain(desc).slice(0, 160) : baseDesc;
  }
  function route() {
    scrollMem[lastHash] = scrollY;
    const h = decodeURIComponent(location.hash.slice(1));
    const isBack = h in scrollMem && h !== lastHash;
    lastHash = h;
    if (/^tool-./.test(h) && !toolsReady()) {
      renderSidebar(h); $("#home").hidden = true; $("#page").hidden = false;
      $("#page").innerHTML = `<p class="empty" style="margin-top:30px">Đang tải công cụ…</p>`;
      loadTools().then(route, e => { $("#page").innerHTML = `<p class="bad" style="margin-top:30px">${esc(e.message)}. Hãy tải lại trang.</p>`; });
      return;
    }
    renderSidebar(h);
    $("#sidebar").classList.remove("open"); $("#menuToggle").setAttribute("aria-expanded", "false");
    let html = null, after = null, title = "", desc = "";
    let m;
    if ((m = parseMuc(h))) {
      html = catPage(m.c, m.t); title = m.t ? `${m.c.name} · ${m.t.name}` : m.c.name; desc = m.c.desc;
    } else if (h === "tat-ca") {
      html = allPage(); title = "Tất cả bài viết";
    } else if ((m = h.match(/^chuoi-(.+)/)) && SERIES.some(s => s.id === m[1])) {
      const s = SERIES.find(s => s.id === m[1]);
      const list = sorted.filter(p => (!s.cat || p.cat === s.cat) && (!s.topic || p.topic === s.topic) && (!s.level || p.level === s.level));
      html = listPage(s.name, `Chuỗi bài · ${list.length} bài`, list);
    } else if ((m = h.match(/^bai-(.+)/)) && POSTS.some(p => p.id === m[1])) {
      const p = POSTS.find(p => p.id === m[1]); html = postPage(p); title = p.title; desc = p.excerpt;
    } else if ((m = h.match(/^tuyen-tap-(.+)/)) && COLLECTIONS.some(c => c.id === m[1])) {
      const c = COLLECTIONS.find(c => c.id === m[1]); html = collectionPage(c); title = "Tuyển tập đề thi " + c.name;
    } else if ((m = h.match(/^lo-trinh-(.+)/)) && RM[m[1]]) {
      html = roadmapPage(m[1]); title = RM[m[1]].title; desc = RM[m[1]].desc;
    } else if (h === "tool") {
      html = toolsPage(); title = "Công cụ toán học";
    } else if ((m = h.match(/^tool-(.+)/)) && TOOLS[m[1]]) {
      const t = TOOLS[m[1]]; html = `<div class="nomath">${t.html()}</div>`; after = () => t.bind();
      title = t.name; desc = t.desc;
    } else if (h === "quan-tri") {
      html = `<div id="adminRoot"><p class="empty" style="margin-top:30px">Đang tải trang quản trị…</p></div>`; title = "Quản trị lớp";
    } else if (h === "soan-bai") {
      html = editorPage(); after = bindEditor; title = "Soạn bài mới";
    } else if (h && !["lo-trinh", "main"].includes(h)) {
      html = `<div class="notfound"><h2 class="page-title">Không tìm thấy trang</h2>
        <p class="page-sub">Đường dẫn <code>#${esc(h)}</code> không tồn tại hoặc bài viết đã được đổi tên.</p>
        <p><a class="btn" href="#">Về trang chủ</a> <a class="btn ghost" href="#tat-ca">Xem tất cả bài viết</a></p></div>`;
      title = "Không tìm thấy trang";
    }
    setMeta(title, desc);
    $("#home").hidden = html !== null;
    $("#page").hidden = html === null;
    if (html !== null) {
      $("#page").innerHTML = html; math($("#page")); after && after();
      const target = pendingScroll && document.getElementById(pendingScroll);
      pendingScroll = null;
      if (target) target.scrollIntoView({ block: "start" });
      else if (isBack) scrollTo(0, scrollMem[h]);
      else $(".hero").scrollIntoView();
    } else {
      renderHomePosts();
      if (h === "lo-trinh") $("#lo-trinh").scrollIntoView({ behavior: "smooth" });
      else if (isBack) scrollTo(0, scrollMem[h]);
      else if (!h) scrollTo(0, 0);
    }
    /* báo cho assets/community.js (đăng nhập, bình luận) biết trang vừa đổi */
    dispatchEvent(new CustomEvent("ks:page", { detail: { hash: h } }));
  }

  /* ---------- VIDEO, CÂU ĐỐ, ĐẾM NGƯỢC, LỘ TRÌNH ---------- */
  /* Câu đố trong tuần: hai mục THCS / Olympic, đổi câu vào thứ Hai hằng tuần.
     Nguồn câu: (1) từng bài trong các bài viết đã đăng (THCS: Toán Chuyên, Olympic: chuyên mục vmo),
     (2) kho riêng PUZZLES / PUZZLES_OLYMPIC trong data.js. */
  const weekStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7);
  const PZ_SKIP_TOPICS = ["de-thi", "trac-nghiem"];       // đề thi trọn bộ, trắc nghiệm: không lấy làm câu đố
  function postPuzzles(cat) {
    const out = [];
    POSTS.filter(p => p.cat === cat && p.puzzle !== false && !PZ_SKIP_TOPICS.includes(p.topic) && p.problem).forEach(p => {
      const t = document.createElement("template"); t.innerHTML = p.problem;
      const topic = topicName(p.cat, p.topic);
      const items = t.content.querySelectorAll("ol.ws > li");
      if (items.length) items.forEach((li, i) => out.push({ key: `${p.id}#${i + 1}`, date: p.date, q: li.innerHTML.trim(), topic,
        src: { id: p.id, title: p.title, n: i + 1 } }));
      else out.push({ key: p.id, date: p.date, q: p.problem, topic, src: { id: p.id, title: p.title } });
    });
    return out;
  }
  const ownPuzzles = (list, id) => (list || []).map((z, i) => ({ ...z, key: z.key || `${id}:${i + 1}`, date: z.date || "" }));
  const PZ_SETS = [
    { id: "thcs", name: "THCS", sub: "Chuyên Toán lớp 9",
      list: [...ownPuzzles(PUZZLES, "thcs"), ...postPuzzles("toan-chuyen")],
      solvedKey: k => "pzw:" + k, streakKey: "streakw" },
    { id: "olympic", name: "Olympic", sub: "THPT · VMO",
      list: [...ownPuzzles(typeof PUZZLES_OLYMPIC !== "undefined" ? PUZZLES_OLYMPIC : [], "olympic"), ...postPuzzles("vmo")],
      solvedKey: k => "pzw:olympic:" + k, streakKey: "streakw:olympic" }
  ].filter(s => s.list.length);
  function weekInfo() {
    const mon = weekStart(new Date()), key = localDay(mon);
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
    const prev = localDay(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() - 7));
    return { key, prev, label: `${fmtDate(key).slice(0, 5)} – ${fmtDate(localDay(sun))}`, idx: Math.round(Date.parse(key) / 6048e5) };
  }
  /* Chọn ngẫu nhiên nhưng cố định theo tuần. Đi lần lượt từng tuần kể từ PZ_START: mỗi tuần chỉ xét các câu
     có ngày đăng không muộn hơn thứ Hai tuần đó, bốc ngẫu nhiên (hạt giống = mục + tuần) một câu chưa dùng;
     dùng hết thì bắt đầu vòng mới. Bài đăng giữa tuần chỉ vào kho từ tuần sau, nên câu của tuần đang chạy
     và các tuần trước không bị đổi khi thêm bài. */
  const PZ_START = "2026-12-07";
  function seededRandom(seed) {
    let h = 2166136261;
    for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
    for (let k = 0; k < 4; k++) rnd();
    return rnd;
  }
  function pickWeekly(set, weekKey) {
    const used = new Set();
    let pick = null;
    for (let d = new Date(PZ_START + "T00:00"); localDay(d) <= weekKey; d.setDate(d.getDate() + 7)) {
      const wk = localDay(d);
      let pool = set.list.filter(z => z.date <= wk);
      if (!pool.length) continue;
      let fresh = pool.filter(z => !used.has(z.key));
      if (!fresh.length) { used.clear(); fresh = pool; }
      pick = fresh[Math.floor(seededRandom(set.id + ":" + wk)() * fresh.length)];
      used.add(pick.key);
    }
    return pick || set.list[0];
  }
  function renderPuzzle() {
    if (!PZ_SETS.length) { $("#puzzle").style.display = $("#puzzle").previousElementSibling.style.display = "none"; return; }
    const w = weekInfo();
    const tab = store.get("pzTab", "thcs");
    const set = PZ_SETS.find(s => s.id === tab) || PZ_SETS[0];
    const pz = pickWeekly(set, w.key);
    const solved = store.get(set.solvedKey(w.key), false);
    const streak = store.get(set.streakKey, { n: 0, last: "" });
    const sent = store.get(`solSent:${set.id}:${w.key}`, false);
    $("#puzzle").innerHTML = `
      <div class="pz-tabs" role="tablist">${PZ_SETS.map(s => {
        const done = store.get(s.solvedKey(w.key), false) || store.get(`solSent:${s.id}:${w.key}`, false);
        return `<button role="tab" aria-selected="${s === set}" class="${s === set ? "on" : ""}" data-pz="${s.id}">
          <b>${s.name}</b><small>${s.sub}</small>${done ? '<i title="Đã làm">✓</i>' : ""}</button>`; }).join("")}</div>
      <div class="top"><span class="kicker">✦ Câu đố tuần · ${set.name}</span><span class="badge">${w.label}</span></div>
      ${pz.topic || pz.src ? `<p class="streak">${pz.topic ? "Chủ đề: " + esc(pz.topic) : ""}${pz.topic && pz.src ? " · " : ""}${pz.src
        ? `Trích từ <a href="#bai-${pz.src.id}">${pz.src.n ? "Bài " + pz.src.n + ", " : ""}${pz.src.title}</a>` : ""}</p>` : ""}
      <div class="q">${pz.q}</div>
      ${pz.a ? `
        <form id="pzForm"><input id="pzIn" placeholder="Nhập đáp số..." autocomplete="off" inputmode="decimal" aria-label="Đáp số" ${solved ? "disabled" : ""}>
          <button class="btn" ${solved ? "disabled" : ""}>Kiểm tra</button></form>
        <div class="fb" id="pzFb">${solved ? `<span class="ok">✓ Chính xác! ${pz.why || ""}</span>` : ""}</div>
        <div class="streak">Chuỗi tuần giải đúng (${set.name}): ${streak.n} · Câu mới vào thứ Hai</div>`
      : `<p class="streak">Bài chứng minh — gửi lời giải để được nhận xét. Câu mới vào thứ Hai.</p>
        ${pz.hint ? `<details class="pz-hint"><summary>Gợi ý</summary><div>${pz.hint}</div></details>` : ""}`}
      ${sent ? `<p class="ok small">✓ Bạn đã gửi lời giải câu này. Có thể gửi thêm bản sửa.</p>` : ""}
      <button class="btn sol-toggle" id="solToggle" type="button">＋ Gửi lời giải của bạn</button>
      <div id="solWrap" hidden>${solutionForm()}</div>`;
    math($("#puzzle"));
    document.querySelectorAll("[data-pz]").forEach(b => b.onclick = () => { store.set("pzTab", b.dataset.pz); renderPuzzle(); });
    if (pz.a) $("#pzForm").onsubmit = e => {
      e.preventDefault();
      const v = $("#pzIn").value.replace(/\s/g, "").replace(",", ".");
      if (!v) return;
      if (Number(v) === Number(pz.a) || v === pz.a) {
        store.set(set.streakKey, { n: streak.last === w.prev ? streak.n + 1 : (streak.last === w.key ? streak.n : 1), last: w.key });
        store.set(set.solvedKey(w.key), true);
        renderPuzzle();
      } else $("#pzFb").innerHTML = `<span class="bad">✗ Chưa đúng, thử lại nhé!</span>`;
    };
    bindSolution(w, pz, set);
  }

  /* ---------- GỬI LỜI GIẢI (câu đố trong tuần) ---------- */
  function solutionForm() {
    const d = store.get("solDraft", {});
    return `<div class="sol-box">
      <div class="sol-head"><b>✉ Gửi lời giải của bạn</b><button type="button" class="sol-x" id="solClose" aria-label="Đóng">✕</button></div>
      <form id="solForm">
        <div class="sol-row">
          <label>Tên / biệt danh *<input name="name" required maxlength="80" value="${esc(d.name)}" placeholder="Ví dụ: Minh Anh"></label>
          <label>Email *<input name="email" type="email" required maxlength="120" value="${esc(d.email)}" placeholder="Để nhận phản hồi"></label>
        </div>
        <label>Lời giải *<textarea name="solution" required rows="6" maxlength="20000" placeholder="Viết lời giải, công thức đặt trong $...$">${esc(d.solution)}</textarea></label>
        <button type="button" class="sol-prev-t" id="solPrevT">▸ Xem trước công thức</button>
        <div class="sol-prev" id="solPrev" hidden></div>
        <div class="sol-bottom">
          <label class="sol-attach">📎 Đính kèm ảnh / PDF<input type="file" name="attachment" accept="image/*,.pdf"></label>
          <button class="btn" id="solSend">Gửi lời giải</button>
        </div>
        <div class="small muted" id="solFiles"></div>
        <input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="fb small" id="solMsg" role="status"></div>
      </form></div>`;
  }
  function bindSolution(w, pz, set) {
    const wrap = $("#solWrap"), f = $("#solForm"), tg = $("#solToggle");
    const toggle = () => { wrap.hidden = !wrap.hidden; tg.textContent = wrap.hidden ? "＋ Gửi lời giải của bạn" : "Đóng biểu mẫu"; tg.classList.toggle("ghost", !wrap.hidden); };
    tg.onclick = toggle; $("#solClose").onclick = toggle;
    const prev = $("#solPrev");
    const showPrev = () => { prev.textContent = f.solution.value; prev.innerHTML = prev.innerHTML.replace(/\n/g, "<br>"); math(prev); };
    $("#solPrevT").onclick = () => { prev.hidden = !prev.hidden; $("#solPrevT").textContent = (prev.hidden ? "▸" : "▾") + " Xem trước công thức"; if (!prev.hidden) showPrev(); };
    f.addEventListener("input", () => {
      store.set("solDraft", { name: f.elements.name.value, email: f.email.value, solution: f.solution.value });
      if (!prev.hidden) showPrev();
    });
    const MAX = 5 * 1024 * 1024;
    f.attachment.onchange = () => {
      const file = f.attachment.files[0];
      if (file && file.size > MAX) { f.attachment.value = ""; $("#solFiles").textContent = "File quá 5 MB, hãy chọn file nhỏ hơn."; return; }
      $("#solFiles").textContent = file ? "Đính kèm: " + file.name : "";
    };
    const msg = (cls, html) => { const m = $("#solMsg"); m.className = "fb small " + cls; m.innerHTML = html; };
    const done = withFile => {
      store.set(`solSent:${set.id}:${w.key}`, true);
      store.set("solDraft", { name: f.elements.name.value, email: f.email.value, solution: "" });
      msg("ok", withFile ? "✓ Đã gửi đi lời giải kèm file. Cảm ơn bạn! Thầy cô sẽ phản hồi qua email."
                         : "✓ Đã gửi lời giải. Cảm ơn bạn! Thầy cô sẽ phản hồi qua email.");
      f.solution.value = ""; f.attachment.value = ""; $("#solFiles").textContent = "";
    };
    f.onsubmit = async e => {
      e.preventDefault();
      if (f._honey.value) return;                       // chống spam tự động
      const cfg = SITE.solution || {};
      const subject = `Lời giải câu đố tuần ${w.label} — ${set.name}`;
      const problem = plain(pz.q);
      const btn = $("#solSend"); btn.disabled = true;
      try {
        if (cfg.endpoint) {                              // Formspree / Getform / Apps Script
          const fd = new FormData(f); fd.delete("_honey");
          fd.append("muc", set.name); fd.append("tuan", w.label); fd.append("problem", problem); fd.append("_subject", subject);
          msg("", "Đang gửi…");
          const r = await fetch(cfg.endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
          if (!r.ok) throw new Error("máy chủ trả lỗi " + r.status);
          done();
        } else if (cfg.email) {                          // FormSubmit
          const to = encodeURIComponent(cfg.email.trim());
          if (f.attachment.files.length) {
            // có file: gửi biểu mẫu thường (multipart) qua khung ẩn, FormSubmit nhận file đính kèm
            msg("", "Đang gửi kèm file…");
            let frame = document.getElementById("solFrame");
            if (!frame) { frame = document.createElement("iframe"); frame.name = frame.id = "solFrame"; frame.hidden = true; document.body.appendChild(frame); }
            const extra = { _subject: subject, _captcha: "false", _template: "table", muc: set.name, tuan: w.label, problem };
            const added = Object.entries(extra).map(([k, v]) => { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; f.appendChild(i); return i; });
            f.action = `https://formsubmit.co/${to}`; f.method = "POST"; f.enctype = "multipart/form-data"; f.target = "solFrame";
            await new Promise((ok, no) => {
              const t = setTimeout(() => no(new Error("quá thời gian chờ")), 30000);
              frame.onload = () => { clearTimeout(t); ok(); };
              HTMLFormElement.prototype.submit.call(f);
            });
            added.forEach(i => i.remove());
            done(true);
          } else {
            msg("", "Đang gửi…");
            const r = await fetch(`https://formsubmit.co/ajax/${to}`, {
              method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({ _subject: subject, _template: "table", "Mục": set.name, "Tuần": w.label, "Đề bài": problem,
                "Tên": f.elements.name.value, "Email": f.email.value, "Lời giải": f.solution.value })
            });
            const j = await r.json().catch(() => ({}));
            if (!r.ok || String(j.success) !== "true") {
              if (/activat/i.test(j.message || "")) throw new Error("biểu mẫu chưa được kích hoạt — chủ trang cần mở email và bấm \"Activate Form\" của FormSubmit");
              throw new Error(j.message || "máy chủ trả lỗi " + r.status);
            }
            done();
          }
        } else {
          msg("bad", "Trang chưa cấu hình nơi nhận lời giải (SITE.solution trong assets/data.js). Bản nháp đã được lưu trên máy bạn.");
        }
      } catch (err) {
        let why = esc(err.message);
        if (err instanceof TypeError || /fetch/i.test(err.message)) {
          let framed = false; try { framed = window.top !== window; } catch { framed = true; }
          why = location.protocol === "file:"
            ? "trang đang được mở trực tiếp từ máy tính (file://). Lời giải chỉ gửi được khi trang đã đưa lên mạng (GitHub Pages, Netlify…)"
            : framed
              ? "trang đang chạy trong khung xem thử, nơi kết nối ra ngoài bị chặn. Hãy mở trang trên địa chỉ web thật của bạn"
              : "không kết nối được tới máy chủ nhận lời giải (formsubmit.co). Kiểm tra mạng, hoặc mạng trường có thể đang chặn trang này";
        }
        msg("bad", "Chưa gửi được: " + why + ". Bản nháp vẫn được lưu.");
      } finally { btn.disabled = false; }
    };
  }

  function renderCountdown() {
    const now = new Date();
    $("#countdown").innerHTML = SITE.exams.map(x => {
      const d = Math.ceil((new Date(x.date + "T07:00:00") - now) / 864e5);
      return `<div class="cd"><div class="name">${x.name}</div>
        <div class="days">${d > 0 ? d : "—"}</div><small>${d > 0 ? "ngày" : "đã diễn ra"} · ${fmtDate(x.date)} (${x.note})</small></div>`;
    }).join("");
  }

  function renderRoadmap() {
    if (!ROADMAP.length) { $("#roadmap").style.display = "none"; return; }
    $("#roadmap").innerHTML = ROADMAP.map((r, i) =>
      `<li class="${i === 2 ? "now" : ""}"><span class="when">${r.when}</span><b>${r.title}</b><p>${r.text}</p></li>`).join("");
  }

  /* ---------- PHÒNG THI ---------- */
  let timerId = null;
  const stopTimer = () => { clearInterval(timerId); timerId = null; };
  function openModal(id) { $(id).hidden = false; document.body.style.overflow = "hidden"; }
  function closeModal(m) { m.hidden = true; document.body.style.overflow = ""; stopTimer(); }

  function openExam(kind) {
    const ex = EXAMS[kind], saved = store.get("exam:" + kind, null);
    if (!ex) return;
    $("#examBody").innerHTML = `
      <span class="kicker">Phòng thi thử</span><h2>${ex.title}</h2>
      <p>Thời gian: <b>${ex.minutes} phút</b> · ${ex.questions.length} câu · Bài làm được tự động lưu trên trình duyệt.</p>
      <label>Họ và tên thí sinh: <input id="exName" class="inp" value="${esc(saved?.name)}"></label>
      <div style="margin-top:16px"><button class="btn" id="exStart">${saved && !saved.submitted ? "Tiếp tục làm bài" : "Bắt đầu tính giờ"}</button></div>`;
    openModal("#examModal");
    $("#exStart").onclick = () => startExam(kind, $("#exName").value.trim() || "Thí sinh");
  }

  function startExam(kind, name) {
    const ex = EXAMS[kind];
    let s = store.get("exam:" + kind, null);
    if (!s || s.submitted) s = { name, start: Date.now(), answers: [], submitted: false };
    s.name = name; store.set("exam:" + kind, s);
    const end = s.start + ex.minutes * 60e3;
    $("#examBody").innerHTML = `
      <div class="exam-head"><div><span class="kicker">${ex.title}</span><div>${esc(name)}</div></div>
        <div class="timer" id="timer">--:--:--</div><button class="btn" id="exSubmit">Nộp bài</button></div>
      ${ex.questions.map((q, i) => `
        <div class="exam-q"><b>Câu ${i + 1}</b> <span class="pts">(${q.pts} điểm)</span><div>${q.q}</div>
          <textarea data-i="${i}" placeholder="Trình bày lời giải / ý chính...">${esc(s.answers[i])}</textarea></div>`).join("")}`;
    math($("#examBody"));
    $$("#examBody textarea").forEach(t => t.oninput = () => { s.answers[t.dataset.i] = t.value; store.set("exam:" + kind, s); });
    $("#exSubmit").onclick = e => {
      const b = e.currentTarget;
      if (b.dataset.sure) return submitExam(kind, s);
      b.dataset.sure = 1; b.textContent = "Bấm lần nữa để nộp";
      setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = "Nộp bài"; } }, 4000);
    };
    const tick = () => {
      const left = Math.max(0, end - Date.now()), el = $("#timer");
      if (!el) return stopTimer();
      el.textContent = [left / 36e5, left / 6e4 % 60, left / 1e3 % 60].map(n => String(Math.floor(n)).padStart(2, "0")).join(":");
      el.classList.toggle("low", left < 10 * 60e3);
      if (left === 0) submitExam(kind, s, true);
    };
    stopTimer(); tick(); timerId = setInterval(tick, 1000);
  }

  function submitExam(kind, s, timeout) {
    stopTimer();
    const ex = EXAMS[kind];
    s.submitted = true; store.set("exam:" + kind, s);
    const used = Math.min(ex.minutes, Math.round((Date.now() - s.start) / 6e4));
    const total = ex.questions.reduce((a, q) => a + q.pts, 0);
    $("#examBody").innerHTML = `
      <span class="kicker">${timeout ? "Hết giờ — bài làm đã được nộp tự động" : "Đã nộp bài"}</span>
      <h2>Hướng dẫn chấm — tự đánh giá</h2>
      <p>Đối chiếu bài làm với đáp án, nhập điểm cho từng câu.</p>
      ${ex.questions.map((q, i) => `
        <div class="exam-q"><b>Câu ${i + 1}</b> <span class="pts">(${q.pts} điểm)</span>
          <div class="box hint"><b>Bài làm:</b> ${s.answers[i] ? esc(s.answers[i]).replace(/\n/g, "<br>") : "<i>(bỏ trống)</i>"}</div>
          <div class="box"><b>Đáp án:</b> ${q.key}</div>
          <label>Điểm tự chấm: <input class="inp" type="number" min="0" max="${q.pts}" step="0.25" value="0" data-pts style="width:90px"> / ${q.pts}</label></div>`).join("")}
      <button class="btn" id="exCert">Xem kết quả</button><div id="certBox"></div>`;
    math($("#examBody"));
    $("#exCert").onclick = () => {
      const score = $$("[data-pts]").reduce((a, i) => a + Math.min(+i.max, Math.max(0, +i.value || 0)), 0);
      $("#certBox").innerHTML = `<div class="cert"><span class="kicker">Giấy chứng nhận</span>
        <h3>${esc(s.name)}</h3><p>đã hoàn thành <b>${ex.title}</b></p>
        <p class="score">${score} / ${total}</p>
        <small>Thời gian làm bài: ${used} phút · ${new Date().toLocaleDateString("vi-VN")}</small></div>`;
    };
  }

  /* ---------- SỰ KIỆN ---------- */
  document.addEventListener("click", e => {
    const f = e.target.closest("[data-fav]");
    if (f) {
      const fav = store.get("toolFav", []), id = f.dataset.fav;
      store.set("toolFav", fav.includes(id) ? fav.filter(x => x !== id) : [...fav, id]); route(); return;
    }
    const v = e.target.closest("[data-view],[data-scroll],[data-rm]");
    if (v) {
      e.preventDefault();
      if (v.dataset.view) store.set("rmView", v.dataset.view);
      if (v.dataset.rm) { pendingScroll = v.dataset.scroll; location.hash = "lo-trinh-" + v.dataset.rm; return; }
      if (v.dataset.view) { pendingScroll = v.dataset.scroll || null; route(); return; }
      document.getElementById(v.dataset.scroll)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const t = e.target.closest("[data-exam],[data-mark],[data-close]");
    if (!t) { if (e.target.classList.contains("modal")) closeModal(e.target); return; }
    if (t.dataset.exam) { e.preventDefault(); openExam(t.dataset.exam); }
    else if (t.dataset.mark) {
      const done = store.get("done", []), id = t.dataset.mark;
      store.set("done", done.includes(id) ? done.filter(x => x !== id) : [...done, id]);
      renderProgress(); route();
    }
    else if ("close" in t.dataset) closeModal(t.closest(".modal"));
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") $$(".modal").forEach(m => !m.hidden && closeModal(m)); });
  $("#searchBox").addEventListener("input", e => {
    state.query = e.target.value; state.shown = 6;
    if (location.hash) location.hash = ""; else renderHomePosts();
  });
  const setMenu = open => { $("#sidebar").classList.toggle("open", open); $("#menuToggle").setAttribute("aria-expanded", open); };
  $("#menuToggle").onclick = e => { e.stopPropagation(); setMenu(!$("#sidebar").classList.contains("open")); };
  document.addEventListener("click", e => { if ($("#sidebar").classList.contains("open") && !e.target.closest("#sidebar")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  $(".skip").onclick = e => { e.preventDefault(); $("#main").focus(); $("#main").scrollIntoView(); };
  const toTop = $("#toTop");
  addEventListener("scroll", () => toTop.classList.toggle("show", scrollY > 600), { passive: true });
  toTop.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  addEventListener("hashchange", route);

  /* ---------- KHỞI TẠO ---------- */
  window.KS = { $, $$, esc, store, math };
  $("#year").textContent = new Date().getFullYear();
  renderProgress(); renderPuzzle(); renderCountdown(); renderRoadmap();
  route();
}
