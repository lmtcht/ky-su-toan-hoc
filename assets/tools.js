/* =========================================================
   GÓC TOÁN T1K36 — CÔNG CỤ (mục Tool)
   Mỗi công cụ: { name, icon, tag, desc, html(), bind() }
   Dùng chung tiện ích từ app.js qua window.KS (có sau khi app.js chạy).
   ========================================================= */
const TOOLS = {};
{
  const K = () => window.KS;
  const tex = (s, display) => {
    if (!window.katex) return `<code>${K().esc(s)}</code>`;
    try { return katex.renderToString(s, { displayMode: !!display, throwOnError: false, strict: "ignore", macros: Object.assign({}, typeof MACROS !== "undefined" ? MACROS : {}) }); }
    catch (e) { return `<span class="bad">${K().esc(e.message)}</span>`; }
  };
  const copyBtn = (target, label = "Sao chép") => `<button class="btn ghost sm" data-copy="${target}">${label}</button>`;
  const head = (t, sub) => `<nav class="crumb"><a href="#">Trang chủ</a> / <a href="#tool">Tool</a> / ${t}</nav>
    <h2 class="page-title">${t}</h2><p class="page-sub">${sub}</p>`;
  const download = (name, text, type = "text/plain") => {
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
    } catch { /* trình xem không cho tải: dùng nút Sao chép */ }
  };
  // nút "Sao chép" dùng chung
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    e.preventDefault();
    const el = document.getElementById(b.dataset.copy);
    const text = el.value ?? el.textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = "Đã chép ✓"; }
    catch { if (el.select) el.select(); else getSelection().selectAllChildren(el); b.textContent = "Bấm Ctrl+C"; }
    setTimeout(() => b.textContent = "Sao chép", 1800);
  });

  /* ===================================================== 1. TRÌNH SOẠN THẢO LATEX */
  const DOC_TEMPLATES = {
    "Đề thi": String.raw`\documentclass[12pt]{article}
\usepackage[utf8]{vietnam}
\usepackage{amsmath,amssymb}
\begin{document}
\section*{ĐỀ THI THỬ VÀO 10 CHUYÊN TOÁN}
\textbf{Thời gian: 150 phút}

\textbf{Câu 1.} Cho phương trình $x^2 - 2(m+1)x + m^2 + 2 = 0$. Tìm $m$ để phương trình có hai nghiệm thỏa mãn $x_1^2 + x_2^2 = 10$.

\textbf{Câu 2.} Giải hệ phương trình
$$\begin{cases} x + y + xy = 5 \\ x^2 + y^2 + xy = 7 \end{cases}$$

\textbf{Câu 3.} Cho $a, b, c > 0$, $a + b + c = 3$. Chứng minh
\[ \frac{a}{1+b^2} + \frac{b}{1+c^2} + \frac{c}{1+a^2} \ge \frac32. \]
\end{document}`,
    "Bài giảng": String.raw`\documentclass{article}
\usepackage[utf8]{vietnam}
\usepackage{amsmath,amssymb}
\begin{document}
\section{Bất đẳng thức AM -- GM}
Với $a, b \ge 0$ ta có $\dfrac{a+b}{2} \ge \sqrt{ab}$. Dấu bằng xảy ra khi và chỉ khi $a = b$.

\subsection{Chứng minh}
\begin{align*}
a + b - 2\sqrt{ab} &= \left(\sqrt a - \sqrt b\right)^2 \\
&\ge 0.
\end{align*}

\subsection{Một số hệ quả}
\begin{enumerate}
\item $a^2 + b^2 \ge 2ab$.
\item $\dfrac{1}{a} + \dfrac{1}{b} \ge \dfrac{4}{a+b}$ với $a, b > 0$.
\item $(a+b)(b+c)(c+a) \ge 8abc$.
\end{enumerate}
\end{document}`
  };
  const SNIPPETS = [
    ["a/b", String.raw`\frac{}{}`], ["√", String.raw`\sqrt{}`], ["ⁿ√", String.raw`\sqrt[n]{}`], ["xⁿ", "^{}"], ["xₙ", "_{}"],
    ["∑", String.raw`\sum_{i=1}^{n}`], ["∫", String.raw`\int_{a}^{b}`], ["lim", String.raw`\lim_{n\to\infty}`],
    ["≤", String.raw`\le `], ["≥", String.raw`\ge `], ["≠", String.raw`\ne `], ["∞", String.raw`\infty`], ["α", String.raw`\alpha`],
    ["{ hệ", "\\begin{cases}\n  \\\\\n\\end{cases}"], ["align", "\\begin{align*}\n  &= \\\\\n  &=\n\\end{align*}"],
    ["ma trận", "\\begin{pmatrix}\n a & b \\\\\n c & d\n\\end{pmatrix}"], ["$ $", "$  $"], ["\\[ \\]", "\\[\n  \n\\]"]
  ];
  /* Chuyển văn bản LaTeX (tập con) sang HTML để xem trước */
  function latexToHtml(src) {
    const esc = K().esc;
    let body = src;
    const m = src.match(/\\begin\{document\}([\s\S]*?)(\\end\{document\}|$)/);
    if (m) body = m[1];
    body = body.replace(/(^|[^\\])%.*$/gm, "$1");                       // bỏ chú thích
    const store = [];                                                    // giữ chỗ công thức
    const keep = (t, d) => `\u0000${store.push(tex(t, d)) - 1}\u0000`;
    body = body
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => keep(t, true))
      .replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => keep(t, true))
      .replace(/\\begin\{(align\*?|equation\*?|gather\*?|multline\*?)\}([\s\S]+?)\\end\{\1\}/g,
        (_, env, t) => keep(`\\begin{${env.replace("multline", "gather")}}${t}\\end{${env.replace("multline", "gather")}}`, true))
      .replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => keep(t, false))
      .replace(/\$([^$]+?)\$/g, (_, t) => keep(t, false));
    body = esc(body);
    const cmd = (name, fn) => { body = body.replace(new RegExp(String.raw`\\${name}\*?\{([^{}]*)\}`, "g"), (_, a) => fn(a)); };
    cmd("section", a => `<h2>${a}</h2>`); cmd("subsection", a => `<h3>${a}</h3>`); cmd("subsubsection", a => `<h4>${a}</h4>`);
    cmd("textbf", a => `<b>${a}</b>`); cmd("textit", a => `<i>${a}</i>`); cmd("emph", a => `<em>${a}</em>`);
    cmd("underline", a => `<u>${a}</u>`); cmd("title", a => `<h1>${a}</h1>`); cmd("author", a => `<p class="au">${a}</p>`);
    body = body
      .replace(/\\begin\{(itemize|enumerate)\}/g, (_, e) => e === "itemize" ? "<ul>" : "<ol>")
      .replace(/\\end\{(itemize|enumerate)\}/g, (_, e) => e === "itemize" ? "</ul>" : "</ol>")
      .replace(/\\item\s*/g, "<li>")
      .replace(/\\begin\{center\}/g, '<div class="c">').replace(/\\end\{center\}/g, "</div>")
      .replace(/\\(maketitle|noindent|newpage|clearpage|bigskip|medskip|smallskip|centering)\b/g, "")
      .replace(/\\\\/g, "<br>").replace(/--/g, "–").replace(/~/g, "&nbsp;");
    body = body.split(/\n\s*\n/).map(p => p.trim() ? (/^\s*<(h\d|ul|ol|div)/.test(p) ? p : `<p>${p}</p>`) : "").join("\n");
    return body.replace(/\u0000(\d+)\u0000/g, (_, i) => store[i]);
  }
  TOOLS["latex"] = {
    name: "Trình Soạn Thảo LaTeX", icon: "📝", tag: "Công cụ",
    desc: "Gõ LaTeX trực tiếp trên trình duyệt: xem trước tức thì, chèn nhanh ký hiệu, mẫu đề thi / bài giảng, in PDF và mở trong Overleaf.",
    html() {
      const d = K().store.get("tool:latex", DOC_TEMPLATES["Đề thi"]);
      return head("Trình Soạn Thảo LaTeX", "Gõ bên trái, xem trước bên phải. Bản nháp tự lưu trên trình duyệt này.") + `
      <div class="tl-bar">
        ${SNIPPETS.map(([l], i) => `<button class="chip" data-snip="${i}">${K().esc(l)}</button>`).join("")}
      </div>
      <div class="tl-bar">
        <label class="muted">Mẫu:</label>${Object.keys(DOC_TEMPLATES).map(k => `<button class="chip" data-tpl="${k}">${k}</button>`).join("")}
        <span class="sp"></span>
        ${copyBtn("ltSrc", "Sao chép")}
        <button class="btn ghost sm" id="ltTex">Tải .tex</button>
        <button class="btn ghost sm" id="ltPrint">In / Lưu PDF</button>
        <form id="ltOv" action="https://www.overleaf.com/docs" method="post" target="_blank" class="inline">
          <input type="hidden" name="snip" id="ltOvSnip"><button class="btn sm">Mở trong Overleaf ↗</button></form>
      </div>
      <div class="split">
        <textarea id="ltSrc" class="code" spellcheck="false">${K().esc(d)}</textarea>
        <div id="ltOut" class="paper"></div>
      </div>`;
    },
    bind() {
      const src = document.getElementById("ltSrc"), out = document.getElementById("ltOut");
      const upd = () => { out.innerHTML = latexToHtml(src.value); K().store.set("tool:latex", src.value); };
      let t; src.addEventListener("input", () => { clearTimeout(t); t = setTimeout(upd, 150); }); upd();
      const insert = s => {
        const a = src.selectionStart, b = src.selectionEnd, sel = src.value.slice(a, b);
        const filled = sel && s.includes("{}") ? s.replace("{}", `{${sel}}`) : s;
        src.setRangeText(filled, a, b, "end");
        const brace = filled.indexOf("{}"); if (brace >= 0 && !sel) src.selectionStart = src.selectionEnd = a + brace + 1;
        src.focus(); upd();
      };
      document.querySelectorAll("[data-snip]").forEach(b => b.onclick = () => insert(SNIPPETS[b.dataset.snip][1]));
      document.querySelectorAll("[data-tpl]").forEach(b => b.onclick = () => { src.value = DOC_TEMPLATES[b.dataset.tpl]; upd(); });
      document.getElementById("ltTex").onclick = () => download("tai-lieu.tex", src.value, "application/x-tex");
      document.getElementById("ltPrint").onclick = () => { document.body.classList.add("print-paper"); try { print(); } catch {} setTimeout(() => document.body.classList.remove("print-paper"), 500); };
      document.getElementById("ltOv").onsubmit = () => { document.getElementById("ltOvSnip").value = src.value; };
    }
  };

  /* ===================================================== 2. MATHTYPE ⇄ TEX */
  const GREEK = { "α": "alpha", "β": "beta", "γ": "gamma", "δ": "delta", "ε": "varepsilon", "ϵ": "epsilon", "ζ": "zeta", "η": "eta", "θ": "theta", "ϑ": "vartheta",
    "ι": "iota", "κ": "kappa", "λ": "lambda", "μ": "mu", "ν": "nu", "ξ": "xi", "π": "pi", "ρ": "rho", "σ": "sigma", "τ": "tau", "υ": "upsilon",
    "φ": "varphi", "ϕ": "phi", "χ": "chi", "ψ": "psi", "ω": "omega", "Γ": "Gamma", "Δ": "Delta", "Θ": "Theta", "Λ": "Lambda", "Ξ": "Xi", "Π": "Pi",
    "Σ": "Sigma", "Φ": "Phi", "Ψ": "Psi", "Ω": "Omega" };
  const OPS = { "×": "\\times", "·": "\\cdot", "⋅": "\\cdot", "÷": "\\div", "≤": "\\le", "⩽": "\\le", "≥": "\\ge", "⩾": "\\ge", "≠": "\\ne", "±": "\\pm",
    "∓": "\\mp", "→": "\\to", "←": "\\leftarrow", "⇒": "\\Rightarrow", "⇐": "\\Leftarrow", "⇔": "\\Leftrightarrow", "↔": "\\leftrightarrow",
    "∞": "\\infty", "∑": "\\sum", "∏": "\\prod", "∫": "\\int", "∬": "\\iint", "∮": "\\oint", "∈": "\\in", "∉": "\\notin", "⊂": "\\subset",
    "⊆": "\\subseteq", "⊃": "\\supset", "∪": "\\cup", "∩": "\\cap", "∅": "\\varnothing", "∀": "\\forall", "∃": "\\exists", "∠": "\\angle",
    "△": "\\triangle", "∆": "\\triangle", "⊥": "\\perp", "∥": "\\parallel", "//": "\\parallel", "≈": "\\approx", "≡": "\\equiv", "∼": "\\sim",
    "≅": "\\cong", "∝": "\\propto", "…": "\\ldots", "⋯": "\\cdots", "⋮": "\\vdots", "⋱": "\\ddots", "−": "-", "∗": "*", "∘": "\\circ",
    "°": "^\\circ", "′": "'", "″": "''", "∣": "\\mid", "|": "|", "‖": "\\|", "⌊": "\\lfloor", "⌋": "\\rfloor", "⌈": "\\lceil", "⌉": "\\rceil",
    "{": "\\{", "}": "\\}", "⟨": "\\langle", "〈": "\\langle", "⟩": "\\rangle", "〉": "\\rangle", "∂": "\\partial", "∇": "\\nabla", "¬": "\\neg",
    "∧": "\\land", "∨": "\\lor", "⊕": "\\oplus", "⊗": "\\otimes", "\u2061": "", "\u2062": "", "\u2063": "", "\u2064": "+", "ℕ": "\\mathbb{N}",
    "ℤ": "\\mathbb{Z}", "ℚ": "\\mathbb{Q}", "ℝ": "\\mathbb{R}", "ℂ": "\\mathbb{C}", "⋮": "\\vdots", "⁝": "\\vdots" };
  const FUNCS = ["sin", "cos", "tan", "cot", "sec", "csc", "arcsin", "arccos", "arctan", "sinh", "cosh", "tanh", "log", "ln", "lg", "exp", "lim",
    "max", "min", "sup", "inf", "det", "gcd", "deg", "dim", "ker", "arg"];
  const ACCENTS = { "¯": "overline", "‾": "overline", "_": "overline", "→": "overrightarrow", "⃗": "vec", "^": "hat", "ˆ": "hat", "˙": "dot", "¨": "ddot",
    "~": "tilde", "˜": "tilde", "⌢": "overgroup", "⏜": "overgroup", "⌒": "overgroup", "←": "overleftarrow", "↔": "overleftrightarrow" };
  const brace = s => (s.length === 1 || /^\\[a-zA-Z]+$/.test(s)) ? s : `{${s}}`;
  const join = parts => parts.reduce((acc, p) => {
    if (!p) return acc;
    if (/\\[a-zA-Z]+$/.test(acc) && /^[a-zA-Z0-9]/.test(p)) return acc + " " + p;
    return acc + p;
  }, "");
  function mml2tex(node) {
    if (node.nodeType === 3) return node.textContent.trim();
    if (node.nodeType !== 1) return "";
    const tag = node.localName.replace(/^.*:/, "").toLowerCase();
    const kids = [...node.children];
    const all = () => join(kids.map(mml2tex));
    const txt = node.textContent.trim();
    const arg = i => mml2tex(kids[i] || document.createElement("mrow"));
    switch (tag) {
      case "math": case "mrow": case "mstyle": case "mpadded": case "mphantom": case "merror": {
        // phát hiện hệ "{ mtable" → cases
        const out = [];
        for (let i = 0; i < kids.length; i++) {
          const k = kids[i], kt = k.localName.replace(/^.*:/, "");
          const next = kids[i + 1], nt = next && next.localName.replace(/^.*:/, "");
          if (kt === "mo" && k.textContent.trim() === "{" && nt === "mtable" && !kids[i + 2]) {
            out.push(`\\begin{cases}${tableRows(next, "&")}\\end{cases}`); i++; continue;
          }
          if (kt === "mo" && /^[(\[|]$/.test(k.textContent.trim()) && nt === "mtable") {
            const env = { "(": "pmatrix", "[": "bmatrix", "|": "vmatrix" }[k.textContent.trim()];
            out.push(`\\begin{${env}}${tableRows(next, "&")}\\end{${env}}`); i += kids[i + 2] && /^[)\]|]$/.test(kids[i + 2].textContent.trim()) ? 2 : 1; continue;
          }
          out.push(mml2tex(k));
        }
        return join(out);
      }
      case "semantics": {
        const ann = kids.find(k => /annotation/.test(k.localName) && /tex/i.test(k.getAttribute("encoding") || ""));
        return ann ? ann.textContent.trim() : (kids[0] ? mml2tex(kids[0]) : "");
      }
      case "annotation": case "annotation-xml": return "";
      case "mi": {
        if (GREEK[txt]) return "\\" + GREEK[txt];
        if (FUNCS.includes(txt)) return "\\" + txt;
        if (OPS[txt] !== undefined) return OPS[txt];
        if (txt.length > 1) return `\\mathrm{${txt}}`;
        const v = node.getAttribute("mathvariant");
        if (v === "double-struck") return `\\mathbb{${txt}}`;
        if (v === "bold") return `\\mathbf{${txt}}`;
        return txt;
      }
      case "mn": return txt;
      case "mo": {
        if (OPS[txt] !== undefined) return OPS[txt];
        if (GREEK[txt]) return "\\" + GREEK[txt];
        if (FUNCS.includes(txt)) return "\\" + txt;
        return txt;
      }
      case "mtext": return txt ? (/^[\s\u00a0]+$/.test(node.textContent) ? "\\ " : `\\text{${txt}}`) : "\\ ";
      case "ms": return `\\text{"${txt}"}`;
      case "mspace": return "\\,";
      case "mfrac": return (node.getAttribute("linethickness") === "0" || node.getAttribute("linethickness") === "0px")
        ? `\\binom{${arg(0)}}{${arg(1)}}` : `\\frac{${arg(0)}}{${arg(1)}}`;
      case "msqrt": return `\\sqrt{${all()}}`;
      case "mroot": return `\\sqrt[${arg(1)}]{${arg(0)}}`;
      case "msup": return `${brace(arg(0))}^${brace(arg(1))}`.replace(/\^\{?\\circ\}?$/, "^\\circ").replace(/\^\^\\circ/, "^\\circ");
      case "msub": return `${brace(arg(0))}_${brace(arg(1))}`;
      case "msubsup": return `${brace(arg(0))}_${brace(arg(1))}^${brace(arg(2))}`;
      case "munderover": return `${arg(0)}_${brace(arg(1))}^${brace(arg(2))}`;
      case "munder": {
        const u = kids[1] && kids[1].textContent.trim();
        if (u === "_" || u === "¯" || u === "̲") return `\\underline{${arg(0)}}`;
        if (/^\\(sum|prod|lim|max|min|int|bigcup|bigcap|sup|inf)/.test(arg(0))) return `${arg(0)}_${brace(arg(1))}`;
        return `\\underset{${arg(1)}}{${arg(0)}}`;
      }
      case "mover": {
        const o = kids[1] && kids[1].textContent.trim();
        if (ACCENTS[o]) return `\\${ACCENTS[o]}{${arg(0)}}`;
        if (/^\\(sum|prod)/.test(arg(0))) return `${arg(0)}^${brace(arg(1))}`;
        return `\\overset{${arg(1)}}{${arg(0)}}`;
      }
      case "mfenced": {
        const o = node.getAttribute("open") ?? "(", c = node.getAttribute("close") ?? ")";
        const sep = (node.getAttribute("separators") ?? ",").trim()[0] || "";
        const m = x => x === "{" ? "\\{" : x === "}" ? "\\}" : x === "" ? "." : x;
        return `\\left${m(o)}${kids.map(mml2tex).join(sep)}\\right${m(c)}`;
      }
      case "menclose": {
        const n = node.getAttribute("notation") || "";
        if (/top/.test(n)) return `\\overline{${all()}}`;
        if (/bottom/.test(n)) return `\\underline{${all()}}`;
        if (/box|roundedbox/.test(n)) return `\\boxed{${all()}}`;
        if (/radical/.test(n)) return `\\sqrt{${all()}}`;
        return all();
      }
      case "mtable": return `\\begin{matrix}${tableRows(node, "&")}\\end{matrix}`;
      case "mtr": case "mlabeledtr": case "mtd": return all();
      default: return all();
    }
  }
  function tableRows(t, sep) {
    return [...t.children].map(tr => [...tr.children].map(td => mml2tex(td)).join(sep)).join("\\\\ ");
  }
  function parseMathML(src) {
    let s = src.trim().replace(/<(\/?)[a-zA-Z]+:/g, "<$1").replace(/\s+xmlns(:\w+)?="[^"]*"/g, "");
    if (!/<math[\s>]/.test(s)) s = `<math>${s}</math>`;
    const doc = new DOMParser().parseFromString(s, "text/html");
    const maths = [...doc.querySelectorAll("math")];
    if (!maths.length) throw new Error("Không tìm thấy thẻ <math>.");
    return maths.map(m => mml2tex(m).replace(/\s+/g, " ").trim());
  }
  function tex2mml(t) {
    const html = katex.renderToString(t, { output: "mathml", throwOnError: true, strict: "ignore" });
    const m = html.match(/<math[\s\S]*<\/math>/);
    return m ? (/^<math[^>]*xmlns=/.test(m[0]) ? m[0] : m[0].replace("<math", '<math xmlns="http://www.w3.org/1998/Math/MathML"')) : "";
  }
  const unwrapTex = s => s.trim().replace(/^\\\[|\\\]$/g, "").replace(/^\$\$?|\$\$?$/g, "").replace(/^\\\(|\\\)$/g, "").trim();
  TOOLS["mathtype"] = {
    name: "Chuyển Đổi MathType ⇄ TeX", icon: "⇄", tag: "Công cụ",
    desc: "Đổi công thức MathType (dạng MathML) sang mã LaTeX và ngược lại, xem trước tức thì để dán vào Word, Overleaf hay bài viết.",
    html() {
      const st = K().store.get("tool:mt", { mode: "m2t", input: "" });
      return head("Chuyển Đổi MathType ⇄ TeX", "Hai chiều: MathML của MathType → LaTeX, và LaTeX → MathML để dán lại vào MathType / Word.") + `
      <div class="tabs" id="mtMode">
        <a href="#" data-mode="m2t" class="${st.mode === "m2t" ? "on" : ""}">MathType → TeX</a>
        <a href="#" data-mode="t2m" class="${st.mode === "t2m" ? "on" : ""}">TeX → MathType</a>
      </div>
      <details class="howto"><summary>Cách lấy / dán công thức trong MathType</summary>
        <p><b>MathType → TeX:</b> trong MathType chọn <i>Preferences → Cut and Copy Preferences → MathML or TeX</i>, chọn <b>MathML 2.0 (namespace attr)</b>.
        Bôi đen công thức, Ctrl+C rồi dán vào ô bên dưới. Có thể dán nhiều công thức một lúc.</p>
        <p><b>TeX → MathType:</b> gõ mã LaTeX, bấm <i>Sao chép</i> ở ô MathML rồi dán (Ctrl+V) vào cửa sổ MathType hoặc vào Word (Word 2016+ nhận MathML trực tiếp thành công thức).</p>
      </details>
      <div class="split">
        <div><label class="lbl" id="mtInLbl"></label><textarea id="mtIn" class="code" spellcheck="false">${K().esc(st.input)}</textarea>
          <div class="tl-bar"><button class="btn ghost sm" id="mtEx">Dùng ví dụ</button><button class="btn ghost sm" id="mtClr">Xóa</button></div></div>
        <div><label class="lbl" id="mtOutLbl"></label><textarea id="mtOut" class="code" readonly></textarea>
          <div class="tl-bar">${copyBtn("mtOut")}<span id="mtErr" class="bad"></span></div>
          <label class="lbl">Xem trước</label><div id="mtPrev" class="paper small"></div></div>
      </div>`;
    },
    bind() {
      const st = K().store.get("tool:mt", { mode: "m2t", input: "" });
      const inp = document.getElementById("mtIn"), out = document.getElementById("mtOut"), prev = document.getElementById("mtPrev"), err = document.getElementById("mtErr");
      const EX = {
        m2t: `<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mi>x</mi><mo>=</mo><mfrac><mrow><mo>−</mo><mi>b</mi><mo>±</mo><msqrt><mrow><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><mi>a</mi><mi>c</mi></mrow></msqrt></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac></mrow></math>`,
        t2m: String.raw`\sum_{k=1}^{n} \frac{1}{k(k+1)} = 1 - \frac{1}{n+1}`
      };
      const run = () => {
        err.textContent = ""; st.input = inp.value; K().store.set("tool:mt", st);
        document.getElementById("mtInLbl").textContent = st.mode === "m2t" ? "Dán MathML từ MathType" : "Mã LaTeX";
        document.getElementById("mtOutLbl").textContent = st.mode === "m2t" ? "Mã LaTeX" : "MathML (dán vào MathType / Word)";
        inp.placeholder = st.mode === "m2t" ? "<math>…</math>" : String.raw`\frac{a}{b} + \sqrt{x}`;
        if (!inp.value.trim()) { out.value = ""; prev.innerHTML = ""; return; }
        try {
          if (st.mode === "m2t") {
            const list = parseMathML(inp.value);
            out.value = list.join("\n");
            prev.innerHTML = list.map(t => tex(t, true)).join("");
          } else {
            const lines = inp.value.split(/\n\s*\n/).map(unwrapTex).filter(Boolean);
            out.value = lines.map(tex2mml).join("\n\n");
            prev.innerHTML = lines.map(t => tex(t, true)).join("");
          }
        } catch (e) { err.textContent = "Lỗi: " + e.message; }
      };
      inp.addEventListener("input", run);
      document.querySelectorAll("#mtMode [data-mode]").forEach(a => a.onclick = e => {
        e.preventDefault(); st.mode = a.dataset.mode; inp.value = "";
        document.querySelectorAll("#mtMode a").forEach(x => x.classList.toggle("on", x === a)); run();
      });
      document.getElementById("mtEx").onclick = () => { inp.value = EX[st.mode]; run(); };
      document.getElementById("mtClr").onclick = () => { inp.value = ""; run(); };
      run();
    }
  };

  /* ===================================================== 3. GEOGEBRA → TIKZ */
  const fx = n => (Math.round(n * 1000) / 1000).toString();
  /* Hình học trung gian: { points: {A:{x,y,label}}, items: [{kind, ...}] } */
  function parseCommands(text) {
    const g = { points: {}, items: [] };
    const num = s => { const v = Number(s); if (!isNaN(v)) return v; throw new Error(`"${s}" không phải số`); };
    const P = n => { const p = g.points[n.trim()]; if (!p) throw new Error(`Chưa có điểm ${n.trim()}`); return p; };
    for (let raw of text.split("\n")) {
      const line = raw.replace(/#.*/, "").trim(); if (!line) continue;
      let m;
      try {
        if ((m = line.match(/^([A-Za-z][\w']*)\s*=\s*\(\s*([-\d.]+)\s*[,;]\s*([-\d.]+)\s*\)$/))) {
          g.points[m[1]] = { x: num(m[2]), y: num(m[3]), label: m[1], show: true };
        } else if ((m = line.match(/^(?:([A-Za-z][\w']*)\s*=\s*)?(\w+)\s*\((.*)\)$/))) {
          const [, name, cmd, argstr] = m, a = argstr.split(",").map(s => s.trim());
          const c = cmd.toLowerCase();
          if (c === "midpoint" || c === "trungdiem") { const p = P(a[0]), q = P(a[1]); g.points[name || "M"] = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, label: name || "M", show: true }; }
          else if (c === "segment" || c === "doanthang") g.items.push({ kind: "seg", a: P(a[0]), b: P(a[1]) });
          else if (c === "vector") g.items.push({ kind: "vec", a: P(a[0]), b: P(a[1]) });
          else if (c === "ray" || c === "tia") g.items.push({ kind: "ray", a: P(a[0]), b: P(a[1]) });
          else if (c === "line" || c === "duongthang") g.items.push({ kind: "line", a: P(a[0]), b: P(a[1]) });
          else if (c === "polygon" || c === "dagiac") g.items.push({ kind: "poly", pts: a.map(P) });
          else if (c === "circle" || c === "duongtron") {
            if (a.length === 3) g.items.push({ kind: "circle", ...circum(P(a[0]), P(a[1]), P(a[2])) });
            else { const o = P(a[0]); const r = g.points[a[1]] ? Math.hypot(P(a[1]).x - o.x, P(a[1]).y - o.y) : num(a[1]); g.items.push({ kind: "circle", c: o, r }); }
          } else throw new Error(`Lệnh ${cmd} chưa hỗ trợ`);
        } else throw new Error("Không hiểu dòng này");
      } catch (e) { throw new Error(`Dòng "${line}": ${e.message}`); }
    }
    return g;
  }
  function circum(A, B, C) {
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    if (Math.abs(d) < 1e-12) throw new Error("Ba điểm thẳng hàng");
    const s = p => p.x * p.x + p.y * p.y;
    const c = { x: (s(A) * (B.y - C.y) + s(B) * (C.y - A.y) + s(C) * (A.y - B.y)) / d, y: (s(A) * (C.x - B.x) + s(B) * (A.x - C.x) + s(C) * (B.x - A.x)) / d };
    return { c, r: Math.hypot(A.x - c.x, A.y - c.y) };
  }
  /* Đọc geogebra.xml (trong file .ggb) */
  function parseGgbXml(xml) {
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    const g = { points: {}, items: [] };
    const els = {};
    for (const el of doc.querySelectorAll("construction > element")) {
      const label = el.getAttribute("label"), type = el.getAttribute("type");
      const show = el.querySelector("show"), visible = !show || show.getAttribute("object") !== "false";
      const showLabel = !show || show.getAttribute("label") !== "false";
      els[label] = { type, el, visible };
      const co = el.querySelector("coords");
      if (type === "point" && co) {
        const z = +co.getAttribute("z") || 1;
        g.points[label] = { x: +co.getAttribute("x") / z, y: +co.getAttribute("y") / z, label, show: visible, showLabel };
      }
    }
    const used = new Set();
    for (const cmd of doc.querySelectorAll("construction > command")) {
      const name = cmd.getAttribute("name"), inp = cmd.querySelector("input"), out = cmd.querySelector("output");
      if (!inp || !out) continue;
      const ins = [...inp.attributes].map(a => a.value), outs = [...out.attributes].map(a => a.value);
      const o = els[outs[0]]; if (!o || !o.visible) { outs.forEach(x => used.add(x)); continue; }
      const P = n => g.points[n];
      if (name === "Polygon" && ins.every(P)) { g.items.push({ kind: "poly", pts: ins.map(P) }); outs.forEach(x => used.add(x)); }
      else if (name === "Segment" && P(ins[0]) && P(ins[1])) { g.items.push({ kind: "seg", a: P(ins[0]), b: P(ins[1]) }); used.add(outs[0]); }
      else if (name === "Ray" && P(ins[0]) && P(ins[1])) { g.items.push({ kind: "ray", a: P(ins[0]), b: P(ins[1]) }); used.add(outs[0]); }
      else if (name === "Vector" && P(ins[0]) && P(ins[1])) { g.items.push({ kind: "vec", a: P(ins[0]), b: P(ins[1]) }); used.add(outs[0]); }
      else if (name === "Line" && P(ins[0]) && P(ins[1])) { g.items.push({ kind: "line", a: P(ins[0]), b: P(ins[1]) }); used.add(outs[0]); }
    }
    // các đối tượng còn lại: đường thẳng theo phương trình, đường tròn theo ma trận conic
    for (const [label, { type, el, visible }] of Object.entries(els)) {
      if (!visible || used.has(label)) continue;
      if (type === "line") {
        const c = el.querySelector("coords"); const a = +c.getAttribute("x"), b = +c.getAttribute("y"), z = +c.getAttribute("z");
        g.items.push({ kind: "eqline", a, b, c: z });
      } else if (type === "conic" || type === "circle") {
        const m = el.querySelector("matrix"); if (!m) continue;
        const A = i => +m.getAttribute("A" + i);
        if (Math.abs(A(0) - A(1)) < 1e-9 && Math.abs(A(3)) < 1e-9 && A(0)) {
          const cx = -A(4) / A(0), cy = -A(5) / A(0), r2 = cx * cx + cy * cy - A(2) / A(0);
          if (r2 > 0) g.items.push({ kind: "circle", c: { x: cx, y: cy }, r: Math.sqrt(r2) });
        }
      }
    }
    if (!Object.keys(g.points).length && !g.items.length) throw new Error("Không đọc được đối tượng nào trong file.");
    return g;
  }
  function bbox(g) {
    const xs = [], ys = [];
    Object.values(g.points).forEach(p => { xs.push(p.x); ys.push(p.y); });
    g.items.forEach(i => { if (i.kind === "circle") { xs.push(i.c.x - i.r, i.c.x + i.r); ys.push(i.c.y - i.r, i.c.y + i.r); } });
    if (!xs.length) { xs.push(-5, 5); ys.push(-5, 5); }
    const pad = 0.8;
    return { x0: Math.min(...xs) - pad, x1: Math.max(...xs) + pad, y0: Math.min(...ys) - pad, y1: Math.max(...ys) + pad };
  }
  /* cắt đường thẳng ax + by + c = 0 theo khung */
  function clipLine(a, b, c, B) {
    const pts = [];
    const add = (x, y) => { if (x >= B.x0 - 1e-9 && x <= B.x1 + 1e-9 && y >= B.y0 - 1e-9 && y <= B.y1 + 1e-9) pts.push({ x, y }); };
    if (Math.abs(b) > 1e-12) { add(B.x0, -(a * B.x0 + c) / b); add(B.x1, -(a * B.x1 + c) / b); }
    if (Math.abs(a) > 1e-12) { add(-(b * B.y0 + c) / a, B.y0); add(-(b * B.y1 + c) / a, B.y1); }
    return pts.length >= 2 ? [pts[0], pts.reduce((m, p) => Math.hypot(p.x - pts[0].x, p.y - pts[0].y) > Math.hypot(m.x - pts[0].x, m.y - pts[0].y) ? p : m)] : null;
  }
  const lineThrough = (p, q) => ({ a: q.y - p.y, b: p.x - q.x, c: -(q.y - p.y) * p.x - (p.x - q.x) * p.y });
  function rayEnd(p, q, B) {
    const L = lineThrough(p, q), seg = clipLine(L.a, L.b, L.c, B); if (!seg) return q;
    const dir = { x: q.x - p.x, y: q.y - p.y };
    return seg.reduce((best, s) => ((s.x - p.x) * dir.x + (s.y - p.y) * dir.y) > ((best.x - p.x) * dir.x + (best.y - p.y) * dir.y) ? s : best);
  }
  function toTikz(g, o) {
    const B = bbox(g), L = [];
    const pt = p => `(${fx(p.x)},${fx(p.y)})`;
    const name = p => o.coords && /^[A-Za-z]\w*$/.test(p.label || "") ? `(${p.label})` : pt(p);
    L.push(`\\begin{tikzpicture}[scale=${o.scale}, line cap=round, line join=round, >=stealth]`);
    if (o.clip) L.push(`  \\clip (${fx(B.x0)},${fx(B.y0)}) rectangle (${fx(B.x1)},${fx(B.y1)});`);
    if (o.grid) L.push(`  \\draw[help lines, color=gray!30] (${Math.floor(B.x0)},${Math.floor(B.y0)}) grid (${Math.ceil(B.x1)},${Math.ceil(B.y1)});`);
    if (o.coords) Object.values(g.points).forEach(p => /^[A-Za-z]\w*$/.test(p.label) && L.push(`  \\coordinate (${p.label}) at ${pt(p)};`));
    for (const it of g.items) {
      if (it.kind === "poly") L.push(`  \\draw[thick${o.fill ? ", fill=cyan!8" : ""}] ${it.pts.map(name).join(" -- ")} -- cycle;`);
      else if (it.kind === "seg") L.push(`  \\draw[thick] ${name(it.a)} -- ${name(it.b)};`);
      else if (it.kind === "vec") L.push(`  \\draw[thick, ->] ${name(it.a)} -- ${name(it.b)};`);
      else if (it.kind === "ray") L.push(`  \\draw[thick] ${name(it.a)} -- ${pt(rayEnd(it.a, it.b, B))};`);
      else if (it.kind === "circle") L.push(`  \\draw[thick] ${pt(it.c)} circle (${fx(it.r)});`);
      else if (it.kind === "line" || it.kind === "eqline") {
        const l = it.kind === "line" ? lineThrough(it.a, it.b) : it, s = clipLine(l.a, l.b, l.c, B);
        if (s) L.push(`  \\draw[thick] ${pt(s[0])} -- ${pt(s[1])};`);
      }
    }
    for (const p of Object.values(g.points)) {
      if (!p.show) continue;
      L.push(`  \\fill ${name(p)} circle (1.5pt);`);
      if (o.labels && p.showLabel !== false) L.push(`  \\node[above right] at ${name(p)} {$${p.label.replace(/_(\w+)/, "_{$1}")}$};`);
    }
    L.push("\\end{tikzpicture}");
    return L.join("\n");
  }
  function toSvg(g, o) {
    const B = bbox(g), W = B.x1 - B.x0, H = B.y1 - B.y0, s = 40;
    const X = x => ((x - B.x0) * s).toFixed(1), Y = y => ((B.y1 - y) * s).toFixed(1);
    const out = [];
    if (o.grid) for (let x = Math.ceil(B.x0); x <= B.x1; x++) out.push(`<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${H * s}" class="gl"/>`);
    if (o.grid) for (let y = Math.ceil(B.y0); y <= B.y1; y++) out.push(`<line x1="0" y1="${Y(y)}" x2="${W * s}" y2="${Y(y)}" class="gl"/>`);
    const seg = (p, q, extra = "") => `<line x1="${X(p.x)}" y1="${Y(p.y)}" x2="${X(q.x)}" y2="${Y(q.y)}" ${extra}/>`;
    for (const it of g.items) {
      if (it.kind === "poly") out.push(`<polygon points="${it.pts.map(p => X(p.x) + "," + Y(p.y)).join(" ")}" class="${o.fill ? "fl" : ""}"/>`);
      else if (it.kind === "seg") out.push(seg(it.a, it.b));
      else if (it.kind === "vec") out.push(seg(it.a, it.b, 'marker-end="url(#arr)"'));
      else if (it.kind === "ray") out.push(seg(it.a, rayEnd(it.a, it.b, B)));
      else if (it.kind === "circle") out.push(`<circle cx="${X(it.c.x)}" cy="${Y(it.c.y)}" r="${(it.r * s).toFixed(1)}"/>`);
      else { const l = it.kind === "line" ? lineThrough(it.a, it.b) : it, sg = clipLine(l.a, l.b, l.c, B); if (sg) out.push(seg(sg[0], sg[1])); }
    }
    for (const p of Object.values(g.points)) if (p.show) {
      out.push(`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3" class="pt"/>`);
      if (o.labels && p.showLabel !== false) out.push(`<text x="${+X(p.x) + 6}" y="${+Y(p.y) - 6}">${K().esc(p.label)}</text>`);
    }
    return `<svg viewBox="0 0 ${(W * s).toFixed(0)} ${(H * s).toFixed(0)}" class="geo"><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10z"/></marker></defs>${out.join("")}</svg>`;
  }
  const GEO_EX = `# Tam giác ABC, đường tròn ngoại tiếp và trung tuyến
A = (0, 4)
B = (-2, 0)
C = (4, 0)
Polygon(A, B, C)
Circle(A, B, C)
M = Midpoint(B, C)
Segment(A, M)`;
  TOOLS["geogebra"] = {
    name: "GeoGebra → TikZ", icon: "📐", tag: "Công cụ",
    desc: "Mở file .ggb hoặc gõ lệnh kiểu GeoGebra (điểm, đoạn, đa giác, đường tròn…), nhận ngay mã TikZ để chèn vào LaTeX / Overleaf.",
    html() {
      const st = K().store.get("tool:geo", { text: GEO_EX, scale: 1, labels: true, grid: false, fill: false, coords: true, clip: false });
      return head("GeoGebra → TikZ", "Nguồn hình: tải file .ggb (lưu từ GeoGebra Classic / geogebra.org) hoặc gõ lệnh. Mã TikZ dùng gói tikz thuần, không cần tkz-euclide.") + `
      <div class="split">
        <div>
          <label class="lbl">Tải file GeoGebra (.ggb)</label>
          <input type="file" id="geoFile" accept=".ggb,.xml" class="file">
          <label class="lbl">…hoặc gõ lệnh (mỗi dòng một lệnh)</label>
          <textarea id="geoTxt" class="code" spellcheck="false">${K().esc(st.text)}</textarea>
          <p class="muted small">Hỗ trợ: <code>A=(x,y)</code>, <code>Midpoint(A,B)</code>, <code>Segment</code>, <code>Line</code>, <code>Ray</code>, <code>Vector</code>, <code>Polygon(A,B,C,…)</code>, <code>Circle(O,A)</code>, <code>Circle(O,r)</code>, <code>Circle(A,B,C)</code>.</p>
          <div class="opts">
            <label>Tỉ lệ <input type="number" id="geoScale" step="0.1" min="0.1" value="${st.scale}"></label>
            <label><input type="checkbox" id="geoLabels" ${st.labels ? "checked" : ""}> Nhãn điểm</label>
            <label><input type="checkbox" id="geoCoords" ${st.coords ? "checked" : ""}> Dùng \\coordinate</label>
            <label><input type="checkbox" id="geoFill" ${st.fill ? "checked" : ""}> Tô đa giác</label>
            <label><input type="checkbox" id="geoGrid" ${st.grid ? "checked" : ""}> Lưới</label>
            <label><input type="checkbox" id="geoClip" ${st.clip ? "checked" : ""}> \\clip khung</label>
          </div>
        </div>
        <div>
          <label class="lbl">Xem trước</label><div id="geoPrev" class="paper geo-box"></div>
          <label class="lbl">Mã TikZ</label><textarea id="geoOut" class="code" readonly></textarea>
          <div class="tl-bar">${copyBtn("geoOut")}<button class="btn ghost sm" id="geoDl">Tải .tex</button><span id="geoErr" class="bad"></span></div>
        </div>
      </div>`;
    },
    bind() {
      const $ = id => document.getElementById(id);
      let source = null; // hình đọc từ file .ggb
      const opts = () => ({ scale: +$("geoScale").value || 1, labels: $("geoLabels").checked, coords: $("geoCoords").checked, fill: $("geoFill").checked, grid: $("geoGrid").checked, clip: $("geoClip").checked });
      const run = () => {
        $("geoErr").textContent = "";
        const o = opts();
        K().store.set("tool:geo", { text: $("geoTxt").value, ...o });
        try {
          const g = source || parseCommands($("geoTxt").value);
          $("geoOut").value = toTikz(g, o); $("geoPrev").innerHTML = toSvg(g, o);
        } catch (e) { $("geoErr").textContent = e.message; }
      };
      $("geoTxt").addEventListener("input", () => { source = null; run(); });
      document.querySelectorAll(".opts input").forEach(i => i.addEventListener("input", run));
      $("geoDl").onclick = () => download("hinh.tex", $("geoOut").value, "application/x-tex");
      $("geoFile").onchange = async () => {
        const f = $("geoFile").files[0]; if (!f) return;
        $("geoErr").textContent = "Đang đọc file…";
        try {
          let xml;
          if (/\.xml$/i.test(f.name)) xml = await f.text();
          else {
            if (!window.JSZip) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"; s.onload = ok; s.onerror = () => no(new Error("Không tải được thư viện JSZip")); document.head.appendChild(s); });
            const zip = await JSZip.loadAsync(f); const x = zip.file("geogebra.xml");
            if (!x) throw new Error("File .ggb không có geogebra.xml");
            xml = await x.async("string");
          }
          source = parseGgbXml(xml); run();
          $("geoErr").textContent = ""; $("geoErr").className = "ok"; $("geoErr").textContent = `Đã đọc ${f.name}`;
          setTimeout(() => { const el = $("geoErr"); if (el) el.className = "bad"; }, 2500);
        } catch (e) { $("geoErr").textContent = e.message; }
      };
      run();
    }
  };

  /* ===================================================== 4. LATEX-OCR (cần máy chủ) */
  TOOLS["ocr"] = {
    name: "LaTeX-OCR — Nhận Diện Công Thức Từ Ảnh", icon: "📷", tag: "Sắp có", soon: true,
    desc: "Dán ảnh chụp công thức để nhận về mã LaTeX. Cần mô hình nhận dạng chạy trên máy chủ nên chưa có ở bản trang tĩnh.",
    html() {
      return head("LaTeX-OCR", "Nhận diện công thức toán từ ảnh.") + `
      <div class="paper"><p>Công cụ này cần một <b>mô hình học máy</b> (ví dụ pix2tex hoặc dịch vụ Mathpix) chạy trên máy chủ để đọc ảnh,
      nên chưa thể hoạt động trên bản trang tĩnh hiện tại.</p>
      <p>Khi website có máy chủ (hoặc khóa API của một dịch vụ OCR), công cụ sẽ được bật tại đây. Trong lúc chờ, bạn có thể dùng
      <a href="#tool-mathtype">Chuyển đổi MathType ⇄ TeX</a> hoặc <a href="#tool-latex">Trình soạn thảo LaTeX</a>.</p></div>`;
    },
    bind() {}
  };

  /* ===================================================== 5. LATEX QUICK VIEWER */
  const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "ⁿ": "n", "ˣ": "x", "⁺": "+", "⁻": "-", "⁽": "(", "⁾": ")" };
  const SUB = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9", "ₙ": "n", "ₖ": "k", "ᵢ": "i", "ₓ": "x" };
  const FRAC = { "½": "\\frac12", "⅓": "\\frac13", "⅔": "\\frac23", "¼": "\\frac14", "¾": "\\frac34" };
  /* Chuẩn hóa ký hiệu thô (Facebook, Zalo…) trong một đoạn công thức */
  function normalizeMath(s) {
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿˣ⁺⁻⁽⁾]+/g, m => `^{${[...m].map(c => SUP[c]).join("")}}`)
         .replace(/[₀₁₂₃₄₅₆₇₈₉ₙₖᵢₓ]+/g, m => `_{${[...m].map(c => SUB[c]).join("")}}`)
         .replace(/[½⅓⅔¼¾]/g, m => FRAC[m]);
    // √(...) , √x , sqrt(...), căn(...)
    const paren = (str, i) => { let d = 0; for (let j = i; j < str.length; j++) { if (str[j] === "(") d++; else if (str[j] === ")" && --d === 0) return j; } return -1; };
    for (let guard = 0; guard < 50; guard++) {
      const m = s.match(/(√|\bsqrt|\bcăn)\s*\(/i); if (!m) break;
      const open = m.index + m[0].length - 1, close = paren(s, open); if (close < 0) break;
      s = s.slice(0, m.index) + `\\sqrt{${s.slice(open + 1, close)}}` + s.slice(close + 1);
    }
    s = s.replace(/(\d*)√\s*([A-Za-z0-9]+)/g, (_, k, x) => `${k}\\sqrt{${x}}`)
         .replace(/\^\s*\(([^()]*)\)/g, "^{$1}").replace(/_\s*\(([^()]*)\)/g, "_{$1}")
         .replace(/\^\s*([A-Za-z0-9]{2,})/g, (m, x) => /^\d+$/.test(x) ? `^{${x}}` : m)
         .replace(/<=|=</g, "\\le ").replace(/>=|=>/g, "\\ge ").replace(/!=|=\/=|<>/g, "\\ne ").replace(/\+-/g, "\\pm ")
         .replace(/\*/g, "\\cdot ").replace(/\bpi\b/g, "\\pi").replace(/\binf\b/g, "\\infty");
    for (const [u, t] of Object.entries(OPS)) if (u.length === 1 && t && !/[{}|]/.test(u) && u !== "−") s = s.split(u).join(t + " ");
    s = s.replace(/−/g, "-");
    for (const [u, t] of Object.entries(GREEK)) s = s.split(u).join("\\" + t + " ");
    return s.replace(/\s+/g, " ").trim();
  }
  /* Tự tìm các đoạn công thức trong văn bản chưa có dấu $ */
  function autoWrap(line) {
    const isMathTok = w => /[=<>^_\\√²³⁴ⁿ₀-₉≤≥≠±×÷·∞π∑∫()|+*/]|^-|\w-\w/.test(w) || /^[A-Za-z]$/.test(w) || /^\d+([.,]\d+)?$/.test(w) || /^[A-Za-z]?\d+[A-Za-z]+$|^\d*[A-Za-z]\d*$/.test(w) || /^([A-Za-z0-9]+,)+[A-Za-z0-9]+$/.test(w);
    const toks = line.split(/(\s+)/);
    let out = "", buf = [];
    const flush = () => {
      if (!buf.length) return;
      const raw = buf.join("").trim();
      const words = buf.filter(t => t.trim());
      // chỉ một số đứng riêng thì để nguyên
      if (words.length === 1 && /^\d+([.,]\d+)?[.,:;]?$/.test(words[0])) out += buf.join("");
      else { const trail = raw.match(/[.,:;]+$/); const core = trail ? raw.slice(0, -trail[0].length) : raw;
        out += (buf[0].match(/^\s+/) ? " " : "") + `$${normalizeMath(core)}$` + (trail ? trail[0] : "") + (buf[buf.length - 1].match(/\s+$/) ? " " : ""); }
      buf = [];
    };
    for (const t of toks) {
      if (!t.trim()) { if (buf.length) buf.push(t); else out += t; continue; }
      const w = t.replace(/[.,:;?!]+$/, "");
      if (isMathTok(w) && !/[À-ỹ]/.test(w)) buf.push(t);
      else { const sp = buf.length && !buf[buf.length - 1].trim() ? buf.pop() : ""; flush(); out += sp + t; }
    }
    flush();
    return out;
  }
  function quickConvert(text, auto) {
    return text.split("\n").map(line => {
      if (/\$|\\\(|\\\[/.test(line)) return line.replace(/\$([^$]+)\$/g, (_, m) => `$${normalizeMath(m)}$`);
      return auto ? autoWrap(line) : line;
    }).join("\n");
  }
  const QV_EX = `Bài toán: Cho a,b,c > 0 thỏa mãn a+b+c = 3. Chứng minh rằng a²+b²+c² ≥ 3.
Gợi ý: dùng (a-b)² + (b-c)² + (c-a)² >= 0, suy ra 3(a²+b²+c²) ≥ (a+b+c)² = 9.
Bạn A hỏi: tính √(x+3) + √(6-x) = 3 thì x bằng bao nhiêu? Đáp số x = -3 hoặc x = 6.`;
  TOOLS["viewer"] = {
    name: "LaTeX Quick Viewer", icon: "👁", tag: "Công cụ",
    desc: "Dán bài toán thô từ mạng xã hội (x², √(x+1), >=, ≤…), công cụ tự nhận diện công thức, chuẩn hóa sang LaTeX và hiển thị đẹp.",
    html() {
      const st = K().store.get("tool:qv", { text: QV_EX, auto: true });
      return head("LaTeX Quick Viewer", "Dịch nhanh bài toán, bình luận viết bằng ký hiệu thô sang công thức hiển thị chuẩn. Đoạn đã có $…$ sẽ được giữ và chuẩn hóa.") + `
      <div class="split">
        <div><label class="lbl">Văn bản gốc</label>
          <textarea id="qvIn" class="code" spellcheck="false">${K().esc(st.text)}</textarea>
          <div class="tl-bar"><label><input type="checkbox" id="qvAuto" ${st.auto ? "checked" : ""}> Tự nhận diện công thức</label>
            <button class="btn ghost sm" id="qvClr">Xóa</button></div></div>
        <div><label class="lbl">Hiển thị</label><div id="qvOut" class="paper"></div>
          <label class="lbl">Văn bản LaTeX đã chuẩn hóa</label><textarea id="qvTex" class="code short" readonly></textarea>
          <div class="tl-bar">${copyBtn("qvTex")}</div></div>
      </div>`;
    },
    bind() {
      const $ = id => document.getElementById(id);
      const run = () => {
        const t = quickConvert($("qvIn").value, $("qvAuto").checked);
        K().store.set("tool:qv", { text: $("qvIn").value, auto: $("qvAuto").checked });
        $("qvTex").value = t;
        $("qvOut").innerHTML = t.split("\n").map(l => `<p>${K().esc(l)}</p>`).join("");
        K().math($("qvOut"));
      };
      $("qvIn").addEventListener("input", run); $("qvAuto").addEventListener("input", run);
      $("qvClr").onclick = () => { $("qvIn").value = ""; run(); };
      run();
    }
  };

  /* ===================================================== 6. EXTRA LATEX — BẢNG TỰ DO */
  const EX_DEFAULT = { items: [
    { id: 1, x: 40, y: 30, t: String.raw`\textbf{Định lý Pythagore}`, size: 22, color: "#1d1f1b" },
    { id: 2, x: 60, y: 100, t: "a^2 + b^2 = c^2", size: 28, color: "#0e8a96" },
    { id: 3, x: 360, y: 90, t: String.raw`\cos\widehat{A} = \frac{b^2+c^2-a^2}{2bc}`, size: 22, color: "#1d1f1b" },
    { id: 4, x: 120, y: 200, t: String.raw`\text{Ghi chú: kéo thả để đổi vị trí}`, size: 16, color: "#9a7420" }
  ], snap: true };
  TOOLS["extra"] = {
    name: "Extra LaTeX — Định Vị & Định Dạng Tự Do", icon: "✥", tag: "Công cụ mới",
    desc: "Soạn toán kiểu bảng vẽ: kéo thả công thức tới vị trí bất kỳ, đổi cỡ chữ và màu, rồi xuất thành mã TikZ giữ nguyên bố cục.",
    html() {
      return head("Extra LaTeX — Định Vị & Định Dạng Tự Do", "Kéo thả để sắp xếp, bấm vào một khối để sửa. Bố cục tự lưu trên trình duyệt.") + `
      <div class="tl-bar">
        <button class="btn sm" id="exAdd">+ Thêm công thức</button>
        <button class="btn ghost sm" id="exAddText">+ Thêm chữ</button>
        <button class="btn ghost sm" id="exDup">Nhân bản</button>
        <button class="btn ghost sm" id="exDel">Xóa khối</button>
        <label><input type="checkbox" id="exSnap"> Bắt lưới</label>
        <span class="sp"></span><button class="btn ghost sm" id="exReset">Mẫu ban đầu</button>
      </div>
      <div class="ex-wrap">
        <div id="exBoard" class="ex-board" tabindex="0"></div>
        <div class="ex-side">
          <label class="lbl">Nội dung LaTeX của khối đang chọn</label>
          <textarea id="exEdit" class="code short" spellcheck="false" placeholder="Chọn một khối trên bảng"></textarea>
          <div class="opts"><label>Cỡ <input type="number" id="exSize" min="8" max="80"></label>
            <label>Màu <input type="color" id="exColor"></label></div>
          <label class="lbl">Mã TikZ</label><textarea id="exOut" class="code short" readonly></textarea>
          <div class="tl-bar">${copyBtn("exOut")}<button class="btn ghost sm" id="exDl">Tải .tex</button></div>
        </div>
      </div>`;
    },
    bind() {
      const $ = id => document.getElementById(id);
      let st = K().store.get("tool:extra", null) || JSON.parse(JSON.stringify(EX_DEFAULT));
      let sel = null;
      const board = $("exBoard"), save = () => K().store.set("tool:extra", st);
      const render = () => {
        board.innerHTML = st.items.map(it => `<div class="ex-item${sel === it.id ? " on" : ""}" data-id="${it.id}"
          style="left:${it.x}px;top:${it.y}px;font-size:${it.size}px;color:${it.color}">${tex(it.t, false)}</div>`).join("");
        const cur = st.items.find(i => i.id === sel);
        $("exEdit").value = cur ? cur.t : ""; $("exEdit").disabled = !cur;
        $("exSize").value = cur ? cur.size : ""; $("exColor").value = cur ? cur.color : "#1d1f1b";
        $("exSnap").checked = st.snap;
        $("exOut").value = tikz(); save();
      };
      const hex = c => c.replace("#", "").toUpperCase();
      const tikz = () => {
        const cols = [...new Set(st.items.map(i => i.color))];
        return [`% Cần: \\usepackage{tikz,xcolor,amsmath}`, ...cols.map((c, i) => `\\definecolor{ks${i}}{HTML}{${hex(c)}}`),
          "\\begin{tikzpicture}[x=1pt, y=-1pt]",
          ...st.items.map(i => `  \\node[anchor=north west, inner sep=0, text=ks${cols.indexOf(i.color)}, font=\\fontsize{${i.size * 0.75}}{${i.size * 0.9}}\\selectfont] at (${Math.round(i.x * 0.75)}, ${Math.round(i.y * 0.75)}) {$${i.t}$};`),
          "\\end{tikzpicture}"].join("\n");
      };
      // kéo thả
      let drag = null;
      board.onpointerdown = e => {
        const el = e.target.closest(".ex-item");
        if (!el) { sel = null; render(); return; }
        const it = st.items.find(i => i.id === +el.dataset.id); sel = it.id;
        drag = { it, dx: e.clientX - it.x, dy: e.clientY - it.y, el };
        board.querySelectorAll(".ex-item").forEach(x => x.classList.toggle("on", x === el));
        $("exEdit").value = it.t; $("exEdit").disabled = false; $("exSize").value = it.size; $("exColor").value = it.color;
        el.setPointerCapture(e.pointerId); e.preventDefault();
      };
      board.onpointermove = e => {
        if (!drag) return;
        let x = e.clientX - drag.dx, y = e.clientY - drag.dy;
        if (st.snap) { x = Math.round(x / 10) * 10; y = Math.round(y / 10) * 10; }
        drag.it.x = Math.max(0, x); drag.it.y = Math.max(0, y);
        drag.el.style.left = drag.it.x + "px"; drag.el.style.top = drag.it.y + "px";
      };
      board.onpointerup = () => { if (drag) { drag = null; $("exOut").value = tikz(); save(); } };
      board.onkeydown = e => {
        const it = st.items.find(i => i.id === sel); if (!it || e.target !== board) return;
        const d = e.shiftKey ? 10 : 1, k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
        if (k) { it.x = Math.max(0, it.x + k[0]); it.y = Math.max(0, it.y + k[1]); render(); e.preventDefault(); }
        if (e.key === "Delete") $("exDel").click();
      };
      const cur = () => st.items.find(i => i.id === sel);
      $("exEdit").oninput = () => { const c = cur(); if (c) { c.t = $("exEdit").value; const el = board.querySelector(`[data-id="${c.id}"]`); el.innerHTML = tex(c.t, false); $("exOut").value = tikz(); save(); } };
      $("exSize").oninput = () => { const c = cur(); if (c) { c.size = Math.min(80, Math.max(8, +$("exSize").value || 16)); render(); } };
      $("exColor").oninput = () => { const c = cur(); if (c) { c.color = $("exColor").value; render(); } };
      const add = t => { const id = Math.max(0, ...st.items.map(i => i.id)) + 1; st.items.push({ id, x: 40 + st.items.length * 12 % 200, y: 40 + st.items.length * 24 % 240, t, size: 22, color: "#1d1f1b" }); sel = id; render(); $("exEdit").focus(); $("exEdit").select(); };
      $("exAdd").onclick = () => add(String.raw`\frac{a}{b}`);
      $("exAddText").onclick = () => add(String.raw`\text{Văn bản}`);
      $("exDup").onclick = () => { const c = cur(); if (c) { const id = Math.max(...st.items.map(i => i.id)) + 1; st.items.push({ ...c, id, x: c.x + 20, y: c.y + 20 }); sel = id; render(); } };
      $("exDel").onclick = () => { st.items = st.items.filter(i => i.id !== sel); sel = null; render(); };
      $("exSnap").oninput = () => { st.snap = $("exSnap").checked; save(); };
      $("exReset").onclick = () => { st = JSON.parse(JSON.stringify(EX_DEFAULT)); sel = null; render(); };
      $("exDl").onclick = () => download("bo-cuc.tex", $("exOut").value, "application/x-tex");
      render();
    }
  };
}
