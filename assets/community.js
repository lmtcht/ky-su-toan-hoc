/* GÓC TOÁN T1K36 — đăng nhập và bình luận cho lớp (Firebase Authentication + Cloud Firestore)
   - Tài khoản do thầy cấp ở trang #quan-tri; học sinh không tự đăng ký.
   - Chỉ thành viên đang hoạt động (members/<uid>.active) mới xem và viết bình luận (xem firestore.rules).
   - Khi assets/firebase-config.js chưa điền apiKey, tệp này không làm gì cả.
   Dữ liệu:
     members/<uid>   { username, name, role: "student" | "admin", active, createdAt }
     comments/<id>   { post, uid, name, text, createdAt, editedAt?, parent?, reactions? }
     parent = id của bình luận gốc khi đây là một trả lời (chỉ lồng một cấp)
     reactions = { <uid>: { e: "👍", n: "Tên" } } — mỗi người thả tối đa một cảm xúc cho mỗi bình luận
*/
import CFG from "./firebase-config.js";

const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const math = el => window.KS ? window.KS.math(el) : null;
const configured = !!(CFG.firebase && CFG.firebase.apiKey);
const ADMIN_HASH = String(CFG.adminEmailSha256 || "").trim().toLowerCase();
const MAX_LEN = 3000;
/* các cảm xúc được thả (phải trùng danh sách trong firestore.rules) */
const REACTS = [["👍", "Thích"], ["❤️", "Yêu thích"], ["😂", "Haha"], ["😮", "Wow"], ["🤔", "Còn thắc mắc"], ["💡", "Hay quá"]];

let fb = null;                 // các hàm Firebase sau khi tải
let auth, db, app;
const S = { user: null, admin: false, member: null, ready: false, failed: false, unsub: null, post: null, items: [], edit: null, reply: null, pick: null };

const isAdmin = () => !!(S.user && S.admin);
const sha256 = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))]
  .map(b => b.toString(16).padStart(2, "0")).join("");
const canUse = () => !!(S.member && S.member.active);
const toEmail = u => (u = u.trim().toLowerCase()).includes("@") ? u : `${u}@${CFG.userDomain}`;
const MSG = {
  "auth/invalid-credential": "Sai tên đăng nhập hoặc mật khẩu.",
  "auth/wrong-password": "Sai mật khẩu.",
  "auth/user-not-found": "Không có tài khoản này.",
  "auth/invalid-email": "Tên đăng nhập không hợp lệ.",
  "auth/too-many-requests": "Thử sai quá nhiều lần. Đợi vài phút rồi thử lại.",
  "auth/network-request-failed": "Mất kết nối mạng. Kiểm tra mạng rồi thử lại.",
  "auth/user-disabled": "Tài khoản đã bị khóa.",
  "auth/weak-password": "Mật khẩu cần ít nhất 6 ký tự.",
  "auth/email-already-in-use": "Tên đăng nhập này đã có.",
  "auth/requires-recent-login": "Hãy đăng xuất, đăng nhập lại rồi đổi mật khẩu.",
  "auth/operation-not-allowed": "Chưa bật đăng nhập Email/Password trong Firebase.",
  "permission-denied": "Không có quyền (tài khoản bị khóa hoặc firestore.rules chưa đúng).",
  "unavailable": "Mất kết nối tới máy chủ. Thử lại sau."
};
const errText = e => MSG[e && e.code] || (e && e.message) || String(e);

/* ---------- TẢI FIREBASE ---------- */
async function loadFirebase() {
  const base = `https://www.gstatic.com/firebasejs/${CFG.sdkVersion}/`;
  const [A, U, F] = await Promise.all([
    import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")
  ]);
  fb = { ...A, ...U, ...F };
  app = fb.initializeApp(CFG.firebase);
  auth = fb.getAuth(app);
  db = fb.getFirestore(app);
  if (CFG.emulator) {
    fb.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    fb.connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
}

async function loadMember(user) {
  const ref = fb.doc(db, "members", user.uid);
  let snap = await fb.getDoc(ref);
  /* tài khoản quản trị: tự tạo hồ sơ lần đầu đăng nhập */
  if (!snap.exists() && isAdmin()) {
    await fb.setDoc(ref, { username: "admin", name: "Giáo viên", role: "admin", active: true, createdAt: fb.serverTimestamp() });
    snap = await fb.getDoc(ref);
  }
  return snap.exists() ? snap.data() : null;
}

/* ---------- Ô TÀI KHOẢN Ở THANH BÊN ---------- */
function renderAuthBox() {
  const box = $("#authBox");
  if (!box) return;
  if (!S.ready) { box.innerHTML = ""; return; }
  if (!S.user) {
    box.innerHTML = `<button class="btn sm" data-auth="login">Đăng nhập lớp</button>`;
    return;
  }
  const name = S.member ? S.member.name : S.user.email;
  box.innerHTML = `<p class="who">Xin chào, <b>${esc(name)}</b>${S.member && !S.member.active ? ` <span class="bad-tag">đã khóa</span>` : ""}</p>
    <p class="acts">${isAdmin() ? `<a href="#quan-tri">Quản trị lớp</a> · ` : ""}<a href="#" data-auth="password">Đổi mật khẩu</a> · <a href="#" data-auth="logout">Đăng xuất</a></p>`;
}

/* ---------- HỘP THOẠI ---------- */
function dialog(html, bind) {
  let m = $("#authModal");
  if (!m) {
    m = document.createElement("div");
    m.className = "modal"; m.id = "authModal"; m.hidden = true;
    m.innerHTML = `<div class="modal-card auth-card"><button class="close" data-close>×</button><div class="auth-body"></div></div>`;
    document.body.appendChild(m);
  }
  $(".auth-body", m).innerHTML = html;
  m.hidden = false; document.body.style.overflow = "hidden";
  bind(m);
  const f = $("input", m); f && f.focus();
}
const closeDialog = () => { const m = $("#authModal"); if (m) { m.hidden = true; document.body.style.overflow = ""; } };

function loginDialog() {
  dialog(`<h2>Đăng nhập lớp</h2>
    <p class="page-sub">Dùng tài khoản thầy cô đã cấp. Trang này không cho tự đăng ký.</p>
    <form class="auth-form" id="loginForm">
      <label>Tên đăng nhập<input class="inp" name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="vd: hs01"></label>
      <label>Mật khẩu<input class="inp" name="p" type="password" autocomplete="current-password" required></label>
      <p class="auth-msg" aria-live="polite"></p>
      <button class="btn" type="submit">Đăng nhập</button>
    </form>`, m => {
    const f = $("#loginForm", m), msg = $(".auth-msg", m);
    f.onsubmit = async e => {
      e.preventDefault();
      const btn = $("button[type=submit]", f); btn.disabled = true; msg.className = "auth-msg"; msg.textContent = "Đang đăng nhập…";
      try {
        await fb.signInWithEmailAndPassword(auth, toEmail(f.u.value), f.p.value);
        closeDialog();
      } catch (err) { msg.className = "auth-msg bad"; msg.textContent = errText(err); btn.disabled = false; }
    };
  });
}

function passwordDialog() {
  dialog(`<h2>Đổi mật khẩu</h2>
    <form class="auth-form" id="pwForm">
      <label>Mật khẩu hiện tại<input class="inp" name="old" type="password" autocomplete="current-password" required></label>
      <label>Mật khẩu mới (ít nhất 6 ký tự)<input class="inp" name="n1" type="password" autocomplete="new-password" minlength="6" required></label>
      <label>Nhập lại mật khẩu mới<input class="inp" name="n2" type="password" autocomplete="new-password" minlength="6" required></label>
      <p class="auth-msg" aria-live="polite"></p>
      <button class="btn" type="submit">Lưu mật khẩu mới</button>
    </form>`, m => {
    const f = $("#pwForm", m), msg = $(".auth-msg", m);
    f.onsubmit = async e => {
      e.preventDefault();
      if (f.n1.value !== f.n2.value) { msg.className = "auth-msg bad"; msg.textContent = "Hai lần nhập mật khẩu mới không giống nhau."; return; }
      const btn = $("button[type=submit]", f); btn.disabled = true;
      try {
        const cred = fb.EmailAuthProvider.credential(S.user.email, f.old.value);
        await fb.reauthenticateWithCredential(S.user, cred);
        await fb.updatePassword(S.user, f.n1.value);
        msg.className = "auth-msg ok"; msg.textContent = "Đã đổi mật khẩu.";
        setTimeout(closeDialog, 1200);
      } catch (err) { msg.className = "auth-msg bad"; msg.textContent = errText(err); btn.disabled = false; }
    };
  });
}

/* ---------- BÌNH LUẬN DƯỚI BÀI VIẾT ---------- */
const fmtTime = ts => {
  const d = ts && ts.toDate ? ts.toDate() : new Date();
  const p = n => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())} ${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};
/* nội dung bình luận: chữ thường, xuống dòng giữ nguyên, công thức trong $…$ hiển thị bằng KaTeX */
const textHtml = t => esc(t).replace(/\n/g, "<br>");

function stopListening() { if (S.unsub) { S.unsub(); S.unsub = null; } S.items = []; S.edit = null; S.reply = null; S.pick = null; }

/* hàng cảm xúc dưới bình luận: các cảm xúc đã có (kèm số người, rê chuột xem tên) và nút mở bảng chọn */
function reactHtml(c) {
  const all = Object.entries(c.reactions || {}).filter(([, r]) => r && REACTS.some(([e]) => e === r.e));
  const mine = (c.reactions || {})[S.user.uid];
  const chips = REACTS.map(([e, label]) => {
    const who = all.filter(([, r]) => r.e === e);
    if (!who.length) return "";
    const names = who.map(([u, r]) => u === S.user.uid ? "Em" : r.n).join(", ");
    return `<button class="cm-chip${mine && mine.e === e ? " on" : ""}" data-react="${esc(c.id)}" data-emo="${e}" title="${esc(label)}: ${esc(names)}">${e} <span>${who.length}</span></button>`;
  }).join("");
  const open = S.pick === c.id;
  const pick = open ? `<span class="cm-pick" role="group" aria-label="Chọn cảm xúc">${REACTS.map(([e, label]) =>
    `<button class="${mine && mine.e === e ? "on" : ""}" data-react="${esc(c.id)}" data-emo="${e}" title="${esc(label)}">${e}</button>`).join("")}</span>` : "";
  return `<div class="cm-reacts">${chips}<button class="cm-chip cm-add${open ? " on" : ""}" data-pick="${esc(c.id)}" title="${mine ? "Đổi cảm xúc" : "Thả cảm xúc"}" aria-label="Thả cảm xúc">${open ? "✕" : "☺︎+"}</button>${pick}<small class="cm-rmsg bad"></small></div>`;
}

/* thả / đổi / gỡ cảm xúc của mình: bấm lại đúng cảm xúc đang chọn thì gỡ */
async function react(btn) {
  const id = btn.dataset.react, e = btn.dataset.emo;
  const c = S.items.find(x => x.id === id);
  if (!c || !REACTS.some(([x]) => x === e)) return;
  const cur = (c.reactions || {})[S.user.uid];
  const key = "reactions." + S.user.uid;
  S.pick = null;
  const row = btn.closest(".cm-reacts");
  try {
    await fb.updateDoc(fb.doc(db, "comments", id), { [key]: cur && cur.e === e ? fb.deleteField() : { e, n: S.member.name } });
  } catch (err) {
    drawComments();
    const m = $(`.cm[data-id="${CSS.escape(id)}"] .cm-rmsg`) || (row && $(".cm-rmsg", row));
    if (m) m.textContent = errText(err);
  }
}

function togglePick(id) { S.pick = S.pick === id ? null : id; drawComments(); }

/* một bình luận (hoặc một trả lời); bình luận đang sửa (S.edit) hiện ô soạn thảo thay cho nội dung */
function commentHtml(c, rootId) {
  const mine = c.uid === S.user.uid, editing = S.edit && S.edit.id === c.id;
  const acts = editing ? "" : `<button class="cm-del cm-edit" data-reply="${esc(rootId)}" data-to="${esc(c.id)}" title="Trả lời bình luận này">Trả lời</button>`
    + (mine ? `<button class="cm-del cm-edit" data-edit="${esc(c.id)}" title="Sửa bình luận">Sửa</button>` : "")
    + (mine || isAdmin() ? `<button class="cm-del" data-del="${esc(c.id)}" title="Xóa bình luận">Xóa</button>` : "");
  const edited = c.editedAt ? ` <span class="cm-edited" title="Sửa lúc ${fmtTime(c.editedAt)}">· đã sửa</span>` : "";
  const body = editing ? `<form class="cm-form cm-editform" data-id="${esc(c.id)}">
      <textarea class="inp nomath" name="t" rows="3" maxlength="${MAX_LEN}" required>${esc(S.edit.text)}</textarea>
      <div class="cm-prev box" hidden></div>
      <div class="cm-bar"><small class="cm-msg"></small><button class="btn ghost sm" type="button" data-cancel>Hủy</button><button class="btn ghost sm" type="button" data-prev>Xem trước</button><button class="btn sm" type="submit">Lưu</button></div>
    </form>` : `<div class="cm-text">${textHtml(c.text)}</div>${reactHtml(c)}`;
  return `<div class="cm${c.id !== rootId ? " cm-reply" : ""}" data-id="${esc(c.id)}">
      <div class="cm-head"><b>${esc(c.name)}</b><small>${fmtTime(c.createdAt)}${edited}</small>${acts ? `<span class="cm-acts">${acts}</span>` : ""}</div>
      ${body}</div>`;
}

/* vẽ danh sách: mỗi bình luận gốc, bên dưới là các trả lời của nó (cũ trước, mới sau) và ô trả lời nếu đang mở */
function drawComments() {
  const list = $("#binh-luan .cm-list");
  if (!list) return;
  const ids = new Set(S.items.map(c => c.id));
  /* trả lời mà bình luận gốc đã bị xóa thì hiện như bình luận thường */
  const roots = S.items.filter(c => !c.parent || !ids.has(c.parent));
  if (S.reply && !ids.has(S.reply.id)) S.reply = null;
  list.innerHTML = roots.length ? roots.map(r => {
    const reps = S.items.filter(c => c.parent === r.id);
    const open = S.reply && S.reply.id === r.id;
    const form = open ? `<form class="cm-form cm-replyform" data-id="${esc(r.id)}">
        <textarea class="inp nomath" name="t" rows="2" maxlength="${MAX_LEN}" placeholder="Trả lời ${esc(r.name)}: nhận xét, góp ý hoặc hỏi chỗ chưa hiểu…" required>${esc(S.reply.text)}</textarea>
        <div class="cm-prev box" hidden></div>
        <div class="cm-bar"><small class="cm-msg"></small><button class="btn ghost sm" type="button" data-cancel>Hủy</button><button class="btn ghost sm" type="button" data-prev>Xem trước</button><button class="btn sm" type="submit">Gửi trả lời</button></div>
      </form>` : "";
    const thread = reps.length || open ? `<div class="cm-replies">${reps.map(c => commentHtml(c, r.id)).join("")}${form}</div>` : "";
    return `<div class="cm-thread">${commentHtml(r, r.id)}${thread}</div>`;
  }).join("") : `<p class="empty">Chưa có bình luận. Em hãy mở đầu cuộc thảo luận nhé!</p>`;
  math(list);
  const f = $(".cm-editform", list);
  if (f) bindEditForm(f);
  const rf = $(".cm-replyform", list);
  if (rf) bindReplyForm(rf);
}

function bindReplyForm(f) {
  const parent = f.dataset.id, ta = f.t, msg = $(".cm-msg", f), prev = $(".cm-prev", f);
  ta.oninput = () => { if (S.reply) S.reply.text = ta.value; };
  $("[data-cancel]", f).onclick = () => { S.reply = null; drawComments(); };
  $("[data-prev]", f).onclick = () => { prev.hidden = !ta.value.trim(); prev.innerHTML = textHtml(ta.value); math(prev); };
  f.onsubmit = async e => {
    e.preventDefault();
    const text = ta.value.trim();
    if (!text) return;
    const btn = $("button[type=submit]", f); btn.disabled = true; msg.className = "cm-msg"; msg.textContent = "Đang gửi…";
    try {
      S.reply = null;
      await fb.addDoc(fb.collection(db, "comments"), {
        post: S.post, uid: S.user.uid, name: S.member.name, text, parent, createdAt: fb.serverTimestamp()
      });
      drawComments();
    } catch (err) { S.reply = { id: parent, text }; msg.className = "cm-msg bad"; msg.textContent = errText(err); btn.disabled = false; }
  };
}

/* mở ô trả lời dưới bình luận gốc; trả lời một trả lời thì ghi sẵn tên người được trả lời */
function startReply(rootId, toId) {
  const to = S.items.find(x => x.id === toId);
  const keep = S.reply && S.reply.id === rootId ? S.reply.text : "";
  const tag = to && to.id !== rootId && to.uid !== S.user.uid ? `@${to.name} ` : "";
  S.reply = { id: rootId, text: keep || tag };
  drawComments();
  const ta = $("#binh-luan .cm-replyform textarea");
  if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}

function bindEditForm(f) {
  const id = f.dataset.id, ta = f.t, msg = $(".cm-msg", f), prev = $(".cm-prev", f);
  ta.oninput = () => { if (S.edit) S.edit.text = ta.value; };
  $("[data-cancel]", f).onclick = () => { S.edit = null; drawComments(); };
  $("[data-prev]", f).onclick = () => { prev.hidden = !ta.value.trim(); prev.innerHTML = textHtml(ta.value); math(prev); };
  f.onsubmit = async e => {
    e.preventDefault();
    const text = ta.value.trim();
    if (!text) return;
    const old = S.items.find(c => c.id === id);
    if (old && old.text === text) { S.edit = null; drawComments(); return; }
    const btn = $("button[type=submit]", f); btn.disabled = true; msg.className = "cm-msg"; msg.textContent = "Đang lưu…";
    try {
      await fb.updateDoc(fb.doc(db, "comments", id), { text, editedAt: fb.serverTimestamp() });
      S.edit = null; drawComments();
    } catch (err) { msg.className = "cm-msg bad"; msg.textContent = errText(err); btn.disabled = false; }
  };
}

function startEdit(id) {
  const c = S.items.find(x => x.id === id);
  if (!c || c.uid !== S.user.uid) return;
  S.edit = { id, text: c.text };
  drawComments();
  const ta = $("#binh-luan .cm-editform textarea");
  if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}

function renderComments() {
  const sec = $("#binh-luan");
  stopListening();
  if (!sec) { S.post = null; return; }
  const post = S.post = sec.dataset.post;
  const head = `<h2 class="sec-title">Thảo luận của lớp</h2>`;
  if (S.failed) { sec.innerHTML = head + `<p class="empty">Không kết nối được máy chủ bình luận. Tải lại trang sau ít phút.</p>`; return; }
  if (!S.ready) { sec.innerHTML = head + `<p class="empty">Đang tải…</p>`; return; }
  if (!S.user) {
    sec.innerHTML = head + `<div class="cm-locked"><p>Đăng nhập bằng tài khoản lớp để xem và trao đổi về bài này.</p>
      <button class="btn sm" data-auth="login">Đăng nhập lớp</button></div>`;
    return;
  }
  if (!canUse()) {
    sec.innerHTML = head + `<div class="cm-locked"><p>${S.member ? "Tài khoản của em đang bị khóa." : "Tài khoản này chưa được thêm vào lớp."} Hãy báo thầy cô chủ nhiệm.</p></div>`;
    return;
  }
  sec.innerHTML = head + `<div class="cm-list" aria-live="polite"><p class="empty">Đang tải bình luận…</p></div>
    <form class="cm-form" id="cmForm">
      <textarea class="inp nomath" name="t" rows="3" maxlength="${MAX_LEN}" placeholder="Viết câu hỏi hoặc cách giải của em… Công thức gõ trong $…$, ví dụ $x^2+1$." required></textarea>
      <div class="cm-prev box" hidden></div>
      <div class="cm-bar"><small class="cm-msg"></small><button class="btn ghost sm" type="button" data-prev>Xem trước</button><button class="btn sm" type="submit">Gửi bình luận</button></div>
    </form>`;
  const list = $(".cm-list", sec), f = $("#cmForm", sec), msg = $(".cm-msg", f), prev = $(".cm-prev", f);
  const q = fb.query(fb.collection(db, "comments"), fb.where("post", "==", post));
  S.unsub = fb.onSnapshot(q, snap => {
    S.items = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.createdAt ? a.createdAt.toMillis() : Infinity) - (b.createdAt ? b.createdAt.toMillis() : Infinity));
    if (S.edit && !S.items.some(c => c.id === S.edit.id)) S.edit = null;
    if (S.pick && !S.items.some(c => c.id === S.pick)) S.pick = null;
    /* đang sửa hoặc đang trả lời thì giữ nguyên ô soạn thảo, chỉ vẽ lại khi không ai đang gõ trong đó */
    const typing = (S.edit || S.reply) && list.contains(document.activeElement) && document.activeElement.closest(".cm-editform,.cm-replyform");
    if (!typing) drawComments();
  }, err => { list.innerHTML = `<p class="bad">Không tải được bình luận: ${esc(errText(err))}</p>`; });

  $("[data-prev]", f).onclick = () => {
    prev.hidden = !f.t.value.trim();
    prev.innerHTML = textHtml(f.t.value); math(prev);
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const text = f.t.value.trim();
    if (!text) return;
    const btn = $("button[type=submit]", f); btn.disabled = true; msg.className = "cm-msg"; msg.textContent = "Đang gửi…";
    try {
      await fb.addDoc(fb.collection(db, "comments"), {
        post, uid: S.user.uid, name: S.member.name, text, createdAt: fb.serverTimestamp()
      });
      f.reset(); prev.hidden = true; msg.textContent = "";
    } catch (err) { msg.className = "cm-msg bad"; msg.textContent = errText(err); }
    btn.disabled = false;
  };
}

/* nút Xóa: bấm lần 1 hỏi lại, bấm lần 2 mới xóa */
async function deleteComment(btn, after) {
  if (!btn.classList.contains("sure")) {
    btn.classList.add("sure"); btn.textContent = "Chắc chắn xóa?";
    setTimeout(() => { btn.classList.remove("sure"); btn.textContent = "Xóa"; }, 4000);
    return;
  }
  btn.disabled = true;
  try { await fb.deleteDoc(fb.doc(db, "comments", btn.dataset.del)); after && after(); }
  catch (err) { btn.textContent = errText(err); }
}

/* ---------- TRANG QUẢN TRỊ (#quan-tri) ---------- */
const PW_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
const genPassword = () => [...crypto.getRandomValues(new Uint32Array(8))].map(n => PW_CHARS[n % PW_CHARS.length]).join("");
const USER_RE = /^[a-z0-9][a-z0-9._-]{2,29}$/;

/* mỗi dòng: "Họ tên" hoặc "tên_đăng_nhập, Họ tên" (dấu phẩy, chấm phẩy hoặc tab) */
function parseLines(text, taken) {
  const used = new Set(taken), rows = [];
  let n = 1;
  const nextUser = () => { while (used.has("hs" + String(n).padStart(2, "0"))) n++; return "hs" + String(n).padStart(2, "0"); };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^([^,;\t]+)[,;\t]\s*(.+)$/);
    let user, name;
    if (m && USER_RE.test(m[1].trim().toLowerCase())) { user = m[1].trim().toLowerCase(); name = m[2].trim(); }
    else { user = nextUser(); name = line; }
    used.add(user);
    rows.push({ user, name: name.slice(0, 60), error: USER_RE.test(user) ? "" : "Tên đăng nhập chỉ gồm chữ thường không dấu, số, . _ - (3–30 ký tự)" });
  }
  return rows;
}

async function renderAdmin() {
  const root = $("#adminRoot");
  if (!root) return;
  const head = `<nav class="crumb"><a href="#">Trang chủ</a> / Quản trị lớp</nav><h2 class="page-title">Quản trị lớp</h2>`;
  if (!configured) {
    root.innerHTML = head + `<p class="page-sub">Chưa cài đặt Firebase. Làm theo HUONG-DAN-BINH-LUAN.md rồi điền assets/firebase-config.js.</p>`;
    return;
  }
  if (!S.ready) { root.innerHTML = head + `<p class="empty">Đang tải…</p>`; return; }
  if (!isAdmin()) {
    root.innerHTML = head + `<p class="page-sub">Trang này chỉ dành cho tài khoản quản trị.</p>` +
      (S.user ? "" : `<button class="btn" data-auth="login">Đăng nhập</button>`);
    return;
  }
  root.innerHTML = head + `<p class="page-sub">Cấp tài khoản cho học sinh, khóa tài khoản và xem bình luận mới.</p>
    <section class="adm-box">
      <h3>1. Cấp tài khoản mới</h3>
      <p>Mỗi dòng một học sinh: chỉ <b>Họ tên</b> (trang tự đặt tên đăng nhập hs01, hs02…) hoặc <b>tên_đăng_nhập, Họ tên</b>.
        Mật khẩu được tạo ngẫu nhiên; hãy in hoặc chép bảng kết quả trước khi rời trang, vì sau đó không xem lại được.</p>
      <textarea class="inp" id="admNames" rows="8" placeholder="Nguyễn Văn An&#10;Trần Thị Bình&#10;hs.cuong, Lê Văn Cường"></textarea>
      <div class="btn-row" style="margin-top:10px"><button class="btn" id="admCreate">Tạo tài khoản</button></div>
      <div id="admResult"></div>
    </section>
    <section class="adm-box">
      <h3>2. Danh sách thành viên <small id="admCount"></small></h3>
      <div id="admMembers"><p class="empty">Đang tải…</p></div>
    </section>
    <section class="adm-box">
      <h3>3. Bình luận mới nhất</h3>
      <div id="admComments"><p class="empty">Đang tải…</p></div>
    </section>`;
  $("#admCreate").onclick = createAccounts;
  loadMembers(); loadRecent();
}

let membersCache = [];
async function loadMembers() {
  const el = $("#admMembers");
  if (!el) return;
  try {
    const snap = await fb.getDocs(fb.collection(db, "members"));
    membersCache = snap.docs.map(d => ({ uid: d.id, ...d.data() }))
      .sort((a, b) => (a.role === "admin") - (b.role === "admin") || a.username.localeCompare(b.username, "vi", { numeric: true }));
    $("#admCount").textContent = `· ${membersCache.filter(m => m.role !== "admin").length} học sinh`;
    el.innerHTML = `<table class="adm-table"><thead><tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Trạng thái</th><th></th></tr></thead><tbody>
      ${membersCache.map(m => `<tr class="${m.active ? "" : "off"}"><td><code>${esc(m.username)}</code></td><td>${esc(m.name)}</td>
        <td>${m.role === "admin" ? "Quản trị" : m.active ? "Đang dùng" : "Đã khóa"}</td>
        <td>${m.role === "admin" ? "" : `<button class="btn ghost sm" data-toggle="${esc(m.uid)}">${m.active ? "Khóa" : "Mở khóa"}</button>`}</td></tr>`).join("")}
      </tbody></table>`;
  } catch (err) { el.innerHTML = `<p class="bad">${esc(errText(err))}</p>`; }
}

async function loadRecent() {
  const el = $("#admComments");
  if (!el) return;
  try {
    const snap = await fb.getDocs(fb.query(fb.collection(db, "comments"), fb.orderBy("createdAt", "desc"), fb.limit(50)));
    const title = id => ((typeof POSTS !== "undefined" ? POSTS : []).find(p => p.id === id) || {}).title || id;
    el.innerHTML = snap.empty ? `<p class="empty">Chưa có bình luận nào.</p>` : snap.docs.map(d => {
      const c = d.data();
      return `<div class="cm"><div class="cm-head"><b>${esc(c.name)}</b><small>${fmtTime(c.createdAt)}${c.parent ? " · trả lời" : ""} · <a href="#bai-${esc(c.post)}">${title(c.post)}</a></small>
        <button class="cm-del" data-del="${esc(d.id)}">Xóa</button></div><div class="cm-text">${textHtml(c.text)}</div></div>`;
    }).join("");
    math(el);
  } catch (err) { el.innerHTML = `<p class="bad">${esc(errText(err))}</p>`; }
}

async function createAccounts() {
  const btn = $("#admCreate"), out = $("#admResult");
  const rows = parseLines($("#admNames").value, membersCache.map(m => m.username));
  if (!rows.length) { out.innerHTML = `<p class="bad">Chưa nhập tên học sinh nào.</p>`; return; }
  btn.disabled = true;
  /* tạo tài khoản bằng một bản Firebase phụ để thầy không bị đăng xuất */
  const sec = fb.initializeApp(CFG.firebase, "tao-tai-khoan-" + Date.now());
  const sAuth = fb.getAuth(sec);
  if (CFG.emulator) fb.connectAuthEmulator(sAuth, "http://127.0.0.1:9099", { disableWarnings: true });
  const draw = () => {
    out.innerHTML = `<table class="adm-table" id="admNew"><thead><tr><th>Họ tên</th><th>Tên đăng nhập</th><th>Mật khẩu</th><th></th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${esc(r.name)}</td><td><code>${esc(r.user)}</code></td><td><code>${r.ok ? esc(r.pw) : ""}</code></td>
        <td>${r.ok ? `<span class="ok-tag">Đã tạo</span>` : r.error ? `<span class="bad-tag">${esc(r.error)}</span>` : "Đang chờ…"}</td></tr>`).join("")}
      </tbody></table>
      <div class="btn-row" style="margin-top:10px"><button class="btn ghost sm" id="admCopy">Chép bảng (dán vào Excel)</button><button class="btn ghost sm" id="admPrint">In phiếu tài khoản</button></div>`;
    $("#admCopy").onclick = () => {
      const tsv = ["Họ tên\tTên đăng nhập\tMật khẩu", ...rows.filter(r => r.ok).map(r => `${r.name}\t${r.user}\t${r.pw}`)].join("\n");
      navigator.clipboard.writeText(tsv).then(() => { $("#admCopy").textContent = "Đã chép ✓"; });
    };
    $("#admPrint").onclick = () => printSlips(rows.filter(r => r.ok));
  };
  draw();
  for (const r of rows) {
    if (r.error) continue;
    r.pw = genPassword();
    try {
      const cred = await fb.createUserWithEmailAndPassword(sAuth, toEmail(r.user), r.pw);
      await fb.setDoc(fb.doc(db, "members", cred.user.uid), {
        username: r.user, name: r.name, role: "student", active: true, createdAt: fb.serverTimestamp()
      });
      await fb.signOut(sAuth);
      r.ok = true;
    } catch (err) { r.error = errText(err); }
    draw();
  }
  await fb.deleteApp(sec);
  btn.disabled = false;
  const okCount = rows.filter(r => r.ok).length;
  if (okCount) $("#admNames").value = rows.filter(r => !r.ok).map(r => `${r.user}, ${r.name}`).join("\n");
  loadMembers();
}

function printSlips(rows) {
  const w = open("", "_blank");
  if (!w) return;
  const url = location.href.split("#")[0];
  w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Phiếu tài khoản</title>
    <style>body{font:14px system-ui,sans-serif;margin:20px}.s{display:inline-block;width:46%;margin:0 2% 14px 0;padding:12px 14px;border:1px dashed #888;
    border-radius:6px;vertical-align:top;break-inside:avoid}b{font-size:15px}code{font-size:16px}</style></head><body>
    ${rows.map(r => `<div class="s"><b>${esc(r.name)}</b><br>Trang: ${esc(url)}<br>Tên đăng nhập: <code>${esc(r.user)}</code><br>Mật khẩu: <code>${esc(r.pw)}</code><br>
      <small>Đăng nhập xong, em hãy bấm "Đổi mật khẩu" ở thanh bên.</small></div>`).join("")}
    <script>print()<\/script></body></html>`);
  w.document.close();
}

async function toggleMember(btn) {
  const m = membersCache.find(x => x.uid === btn.dataset.toggle);
  if (!m) return;
  btn.disabled = true;
  try { await fb.updateDoc(fb.doc(db, "members", m.uid), { active: !m.active }); loadMembers(); }
  catch (err) { btn.textContent = errText(err); }
}

/* ---------- SỰ KIỆN ---------- */
function onPage() {
  renderAuthBox();
  renderComments();
  renderAdmin();
}

document.addEventListener("click", e => {
  const a = e.target.closest("[data-auth],[data-del],[data-toggle],[data-edit],[data-reply],[data-react],[data-pick]");
  if (!a || !fb) {
    /* bấm ra ngoài thì đóng bảng chọn cảm xúc */
    if (S.pick && !e.target.closest(".cm-reacts")) { S.pick = null; drawComments(); }
    return;
  }
  e.preventDefault();
  const act = a.dataset.auth;
  if (act === "login") loginDialog();
  else if (act === "password") passwordDialog();
  else if (act === "logout") fb.signOut(auth);
  else if (a.dataset.del) deleteComment(a, () => a.closest("#admComments") && loadRecent());
  else if (a.dataset.toggle) toggleMember(a);
  else if (a.dataset.edit) startEdit(a.dataset.edit);
  else if (a.dataset.reply) startReply(a.dataset.reply, a.dataset.to);
  else if (a.dataset.react) react(a);
  else if (a.dataset.pick) togglePick(a.dataset.pick);
});
addEventListener("ks:page", onPage);

if (configured) {
  try {
    await loadFirebase();
    fb.onAuthStateChanged(auth, async user => {
      S.user = user; S.member = null; S.admin = false;
      if (user) {
        S.admin = !!ADMIN_HASH && (await sha256((user.email || "").toLowerCase())) === ADMIN_HASH;
        try { S.member = await loadMember(user); }
        catch (err) { console.warn("Không đọc được hồ sơ thành viên:", err); }
      }
      S.ready = true;
      onPage();
    });
  } catch (err) {
    console.warn("Không tải được Firebase:", err);
    S.failed = true; onPage();
  }
}
renderAdmin();
