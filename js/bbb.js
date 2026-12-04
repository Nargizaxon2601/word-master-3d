"use strict";

/* =========================================
   3-HUDUD 23-BOSQICH: BBB METODI (Bilaman — Bilishni xohlayman — Bilib oldim)
   1) Bilaman: jamoa Word haqida to‘g‘ri deb biladigan 3 ta fikrni tanlaydi (tekshiriladi)
   2) Bilishni xohlayman: jamoa o‘rganmoqchi bo‘lgan 3 ta savolni tanlaydi
   3) Amaliy topshiriqlar (Word mashq oynasi, har biri tekshiriladi):
      matn kiritish → xatolarni tuzatish → formatlash → jadval → rasm va saqlash
   4) Bilib oldim: har bir jamoa 3 ta savolga javob beradi
========================================= */

const BB_XP = 60;

const bbTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#c8323c", icon: "🔴" },
];

const BB_PHASES = ["Bilaman", "Bilishni xohlayman", "Amaliy topshiriqlar", "Bilib oldim"];

/* Bilaman: to‘g‘ri (ok) va noto‘g‘ri fikrlar */
const bbKnow = [
  [
    { t: "Ctrl+B matnni qalin qiladi", s: "Ctrl+B — qalin", ok: true },
    { t: "Ctrl+S hujjatni saqlaydi", s: "Ctrl+S — saqlash", ok: true },
    { t: "Jadval «Qo‘shish» (Insert) tabidan qo‘shiladi", s: "Jadval — Qo‘shish tabi", ok: true },
    { t: "Ctrl+P matnni pushti rangga bo‘yaydi", s: "", ok: false, fix: "Ctrl+P — hujjatni chop etish (Print)." },
    { t: "Word hujjatining kengaytmasi — .xlsx", s: "", ok: false, fix: "Word hujjati .docx kengaytmali; .xlsx — Excel fayli." },
    { t: "Shrift o‘lchami «Bosh sahifa» tabida o‘zgartiriladi", s: "Shrift o‘lchami — Bosh sahifa", ok: true },
  ],
  [
    { t: "Ctrl+Z oxirgi amalni bekor qiladi", s: "Ctrl+Z — bekor qilish", ok: true },
    { t: "Ctrl+E matnni markazga tekislaydi", s: "Ctrl+E — markazga", ok: true },
    { t: "Rasm «Qo‘shish → Rasmlar» orqali joylanadi", s: "Rasm — Qo‘shish → Rasmlar", ok: true },
    { t: "Ctrl+I belgilangan matnni o‘chirib yuboradi", s: "", ok: false, fix: "Ctrl+I — matnni qiya (kursiv) qiladi." },
    { t: "Word jadvaliga faqat raqam yozish mumkin", s: "", ok: false, fix: "Jadvalga matn, raqam va hatto rasm ham qo‘yish mumkin." },
    { t: "Imlo xatosi bor so‘z ostiga qizil to‘lqinli chiziq tortiladi", s: "Imlo xatosi — qizil chiziq", ok: true },
  ],
];

/* Bilishni xohlayman: savol → qaysi topshiriqda javob topiladi */
const bbWant = [
  { q: "Matnni qanday tez kiritaman?", s: "Matnni tez kiritish", task: 1 },
  { q: "Xatolarni qanday topib tuzataman?", s: "Xatolarni tuzatish", task: 2 },
  { q: "Matnni chiroyli qanday formatlayman?", s: "Chiroyli formatlash", task: 3 },
  { q: "Jadvalni qanday yarataman?", s: "Jadval yaratish", task: 4 },
  { q: "Hujjatga rasm qanday qo‘shaman?", s: "Rasm qo‘shish", task: 5 },
  { q: "Hujjatni qanday saqlayman?", s: "Hujjatni saqlash", task: 5 },
];

/* Bilib oldim savollari: har bir jamoaga 3 tadan */
const bbLearn = [
  [
    { q: "Sarlavhani markazga qo‘yish uchun qaysi tugma bosildi?", o: ["Chapga tekislash", "Markazga tekislash", "O‘ngga tekislash"], a: 1, s: "Markazga tekislash — Ctrl+E" },
    { q: "Jadval qaysi tabdan qo‘shiladi?", o: ["Qo‘shish (Insert)", "Maket (Layout)", "Ko‘rinish (View)"], a: 0, s: "Jadval — Qo‘shish tabi" },
    { q: "Word hujjati qaysi kengaytma bilan saqlanadi?", o: [".txt", ".docx", ".png"], a: 1, s: "Word fayli — .docx" },
  ],
  [
    { q: "Matnni qalin qilish tugmalari?", o: ["Ctrl+B", "Ctrl+I", "Ctrl+U"], a: 0, s: "Qalin — Ctrl+B" },
    { q: "Rasm hujjatga qaysi buyruq bilan qo‘yiladi?", o: ["Fayl → Saqlash", "Qo‘shish → Rasmlar", "Maket → Ustunlar"], a: 1, s: "Rasm — Qo‘shish → Rasmlar" },
    { q: "Imlo xatosi bor so‘z ostida qanday chiziq paydo bo‘ladi?", o: ["Qizil to‘lqinli", "Yashil to‘g‘ri", "Ko‘k nuqtali"], a: 0, s: "Imlo xatosi — qizil to‘lqin" },
  ],
];

const BB_TASKS = [
  { name: "Matn kiriting", lead: "Sarlavha qatoriga «Milliy o‘yinlar» deb yozing." },
  { name: "Matnni tahrirlang", lead: "Ikkinchi qatordagi 3 ta imlo xatosini tuzating." },
  { name: "Formatlang", lead: "Sarlavhani: qalin, 20 o‘lcham, ko‘k rang va markazga tekislangan qiling." },
  { name: "Jadval yarating", lead: "3 qator × 2 ustunli jadval qo‘shing va hamma kataklarni to‘ldiring. 1-qator: «O‘yin» | «Xususiyati»." },
  { name: "Rasm va saqlash", lead: "Qo‘shish → Rasmlar orqali milliy o‘yin rasmini joylang va hujjatni .docx formatida saqlang." },
];

const BB_TYPO_TEXT = "Chilak, kurahs va lanka xalqimizning sevmli o‘yinlari.";
const BB_TYPOS = [
  { bad: "chilak", good: "chillak" },
  { bad: "kurahs", good: "kurash" },
  { bad: "sevmli", good: "sevimli" },
];

/* Rasm galereyasi: labirint rasmidagi milliy o‘yinlar + chalg‘ituvchi */
const BB_GALLERY = [
  { id: "kurash", name: "Kurash", x: 835, y: 435, ok: true },
  { id: "chillak", name: "Chillak", x: 700, y: 327, ok: true },
  { id: "kopkari", name: "Ko‘pkari", x: 425, y: 325, ok: true },
  { id: "car", name: "Avtomobil", emoji: "🚗", ok: false },
];

function bbDoc() {
  return {
    paras: [
      { text: "", bold: false, italic: false, underline: false, size: 12, color: "#1d2333", align: "left" },
      { text: BB_TYPO_TEXT, bold: false, italic: false, underline: false, size: 12, color: "#1d2333", align: "left" },
    ],
    sel: 0,
    table: null,
    image: null,
    saved: null,
  };
}

function bbTeamData() {
  return { know: [], knowDone: false, want: [], learnIdx: 0, learnPick: null, learned: [], pts: 0 };
}

const bb = {
  phase: 1,
  doneUpTo: 0,
  team: 0,
  data: [bbTeamData(), bbTeamData()],
  task: 0, // 0..4
  tries: [0, 0, 0, 0, 0],
  doc: bbDoc(),
  fb: null,
  panel: null, // "table" | "image" | "save"
  view: 0,
  scores: [0, 0],
  finished: false,
};

const bbPage = document.getElementById("bbPage");
const bbGame = document.getElementById("bbGame");
const bbBody = document.getElementById("bbBody");
const bbSteps = document.getElementById("bbSteps");

function bbEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function bbBtn(cls, text, fn, title) {
  const b = bbEl("button", cls, text);
  b.type = "button";
  if (title) b.title = title;
  b.addEventListener("click", fn);
  return b;
}

function bbNorm(s) {
  return s.toLowerCase().replace(/[‘’ʻʼ`'´]/g, "").replace(/[^a-zа-яёўқғҳ0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

/* ---------- Sahifa ---------- */

function openBbb() {
  hideRegionPages();
  modal.classList.add("hidden");
  bbPage.classList.remove("hidden");
  bbRenderPage();
}

function closeBbb() {
  bbGame.classList.add("hidden");
  bbPage.classList.add("hidden");
  if (typeof openRegion3 === "function") openRegion3();
}

/* Ustunlardagi nuqtali qatorlar (1280 × 720) */
const BB_COLS = [370, 582, 782];
const BB_ROWS = [452, 481, 510];

function bbRenderPage() {
  bbRecount();
  [0, 1].forEach((t) => (document.getElementById("bbScore" + t).textContent = bb.scores[t] + " ball"));
  const fill = document.getElementById("bbFill");
  fill.replaceChildren();
  const d = bb.data[bb.view];
  const cols = [
    d.know.map((i) => bbKnow[bb.view][i]).map((k) => (k.ok ? k.s : "✗ " + k.t)),
    d.want.map((i) => bbWant[i].s),
    d.learned.map((i) => bbLearn[bb.view][i].s),
  ];
  cols.forEach((lines, c) =>
    lines.slice(0, 3).forEach((txt, r) => {
      const n = bbEl("div", "bb-line", txt);
      n.style.left = (BB_COLS[c] / 1280) * 100 + "%";
      n.style.top = (BB_ROWS[r] / 720) * 100 + "%";
      n.style.color = bbTeams[bb.view].color;
      fill.append(n);
    })
  );
  const marks = document.getElementById("bbMarks");
  marks.replaceChildren();
  [395, 545, 712, 857, 1012].forEach((x, i) => {
    if (!(i < bb.task || bb.doneUpTo >= 3)) return;
    const b = bbEl("span", "r1-badge done", "✓");
    b.style.left = (x / 1280) * 100 + "%";
    b.style.top = (608 / 720) * 100 + "%";
    marks.append(b);
  });
  const lbl = document.getElementById("bbViewLabel");
  lbl.textContent = bbTeams[bb.view].icon + " " + bbTeams[bb.view].name;
  lbl.style.display = d.know.length ? "" : "none";
  document.getElementById("bbStart").textContent = bb.finished ? "↻ Qayta" : bb.doneUpTo > 0 || d.know.length ? "▶ Davom" : "▶ Boshlash";
}

function bbRecount() {
  bb.scores = [0, 1].map((t) => {
    const d = bb.data[t];
    const know = d.knowDone ? d.know.filter((i) => bbKnow[t][i].ok).length : 0;
    return know + d.pts;
  });
}

function bbReset() {
  Object.assign(bb, {
    phase: 1, doneUpTo: 0, team: 0, data: [bbTeamData(), bbTeamData()], task: 0, tries: [0, 0, 0, 0, 0],
    doc: bbDoc(), fb: null, panel: null, view: 0, scores: [0, 0], finished: false,
  });
}

function bbOpenGame() {
  if (bb.finished) bbReset();
  bb.phase = Math.min(bb.doneUpTo + 1, 4);
  bbGame.classList.remove("hidden");
  bbRender();
  document.getElementById("bbClose").focus();
}

function bbNextPhase() {
  bb.doneUpTo = Math.max(bb.doneUpTo, bb.phase);
  bb.phase += 1;
  bb.team = 0;
  bb.fb = null;
  bbRenderPage();
  bbRender();
}

/* ---------- Chizish ---------- */

function bbRender() {
  bbRecount();
  bbSteps.replaceChildren();
  BB_PHASES.forEach((n, i) => {
    const k = i + 1;
    const done = k <= bb.doneUpTo;
    const s = bbEl("div", "mission-step" + (done ? " done" : k === bb.phase ? " current" : " locked"));
    s.append(bbEl("span", "mission-step-num", done ? "✓" : String(k)), bbEl("span", "mission-step-name", n));
    bbSteps.append(s);
  });
  bbSteps.append(bbEl("div", "mission-meta", bbTeams.map((t, i) => t.icon + " " + bb.scores[i]).join("  ·  ")));
  bbBody.replaceChildren();
  [null, bbRenderKnow, bbRenderWant, bbRenderPractice, bbRenderLearn][bb.phase]();
}

function bbHeader(e, t, l) {
  bbBody.append(bbEl("div", "quiz-eyebrow", e));
  const h = bbEl("h2", "quiz-title", t);
  h.id = "bbTitle";
  bbBody.append(h);
  if (l) bbBody.append(bbEl("p", "quiz-lead", l));
}

function bbBanner(t, text) {
  const b = bbEl("div", "es-turn-team tbl-banner", bbTeams[t].icon + " " + bbTeams[t].name + " — " + text);
  b.style.borderColor = bbTeams[t].color;
  b.style.color = bbTeams[t].color;
  return b;
}

/* 1. Bilaman */
function bbRenderKnow() {
  const t = bb.team;
  const d = bb.data[t];
  bbHeader("1-ustun · B — Bilaman", "Word haqida nimalarni bilasiz?", "Quyidagilardan TO‘G‘RI deb biladigan 3 ta fikrni tanlang. Ehtiyot bo‘ling — ularning orasida noto‘g‘rilari ham bor! Har bir to‘g‘ri tanlov +1 ball.");
  bbBody.append(bbBanner(t, "«Bilaman» ustunini to‘ldirmoqda"));
  const list = bbEl("div", "bb-list");
  bbKnow[t].forEach((k, i) => {
    const on = d.know.includes(i);
    let cls = "bb-opt" + (on ? " on" : "");
    if (d.knowDone) cls += on ? (k.ok ? " right" : " wrong") : k.ok ? "" : " myth";
    const b = bbBtn(cls, (on ? "☑ " : "☐ ") + k.t, () => {
      if (d.knowDone) return;
      if (on) d.know = d.know.filter((x) => x !== i);
      else if (d.know.length < 3) d.know.push(i);
      else return showToast("Faqat 3 ta fikr tanlang.");
      bbRenderPage();
      bbRender();
    });
    b.setAttribute("aria-pressed", on ? "true" : "false");
    list.append(b);
    if (d.knowDone && !k.ok) list.append(bbEl("div", "bb-fix", "ℹ️ Aslida: " + k.fix));
  });
  bbBody.append(list);
  const row = bbEl("div", "quiz-actions");
  if (!d.knowDone) {
    row.append(
      bbBtn("quiz-btn quiz-btn-primary", "✓ Tekshirish (" + d.know.length + "/3)", () => {
        if (d.know.length !== 3) return showToast("Aynan 3 ta fikr tanlang.");
        d.knowDone = true;
        const n = d.know.filter((i) => bbKnow[t][i].ok).length;
        bb.view = t;
        showToast(n === 3 ? "✅ Uchalasi ham to‘g‘ri! +3" : "Tanlovingizdan " + n + " tasi to‘g‘ri: +" + n, 3500);
        bbRenderPage();
        bbRender();
      })
    );
  } else {
    row.append(
      bbBtn("quiz-btn quiz-btn-primary", t === 0 ? "Navbat: 🔴 ZUKO yordamchilari →" : "Keyingi: Bilishni xohlayman →", () => {
        if (t === 0) {
          bb.team = 1;
          bbRender();
        } else bbNextPhase();
      })
    );
  }
  bbBody.append(row);
}

/* 2. Bilishni xohlayman */
function bbRenderWant() {
  const t = bb.team;
  const d = bb.data[t];
  bbHeader("2-ustun · B — Bilishni xohlayman", "Nimani o‘rganmoqchisiz?", "O‘zingizni eng ko‘p qiziqtirgan 3 ta savolni tanlang. Amaliy topshiriqlarda ularga javob topasiz.");
  bbBody.append(bbBanner(t, "«Bilishni xohlayman» ustunini to‘ldirmoqda"));
  const list = bbEl("div", "bb-list");
  bbWant.forEach((w, i) => {
    const on = d.want.includes(i);
    const b = bbBtn("bb-opt" + (on ? " on" : ""), (on ? "☑ " : "☐ ") + "❓ " + w.q, () => {
      if (on) d.want = d.want.filter((x) => x !== i);
      else if (d.want.length < 3) d.want.push(i);
      else return showToast("Faqat 3 ta savol tanlang.");
      bb.view = t;
      bbRenderPage();
      bbRender();
    });
    b.setAttribute("aria-pressed", on ? "true" : "false");
    list.append(b);
  });
  bbBody.append(list);
  const row = bbEl("div", "quiz-actions");
  row.append(
    bbBtn("quiz-btn quiz-btn-primary", t === 0 ? "Navbat: 🔴 ZUKO yordamchilari →" : "Keyingi: Amaliy topshiriqlar →", () => {
      if (d.want.length !== 3) return showToast("Aynan 3 ta savol tanlang.");
      if (t === 0) {
        bb.team = 1;
        bbRender();
      } else bbNextPhase();
    })
  );
  bbBody.append(row);
}

/* 3. Amaliy topshiriqlar — Word mashq oynasi */
function bbRenderPractice() {
  const k = bb.task;
  const T = BB_TASKS[k];
  bbHeader("3-bosqich · Amaliy topshiriq " + (k + 1) + "/5", T.name, T.lead);
  const steps = bbEl("div", "bb-tasks");
  BB_TASKS.forEach((x, i) => {
    steps.append(bbEl("span", "bb-task" + (i < k ? " done" : i === k ? " here" : ""), (i < k ? "✓ " : i + 1 + ". ") + x.name));
  });
  bbBody.append(steps);

  const doc = bb.doc;
  const mw = bbEl("div", "mw bb-mw");
  const tb = bbEl("div", "mw-titlebar");
  tb.append(bbEl("span", "mw-logo", "W"), bbEl("span", "mw-docname", doc.saved ? doc.saved.name + doc.saved.fmt : "Hujjat1"), bbEl("span", "mw-app", " — Word (mashq oynasi)"));
  mw.append(tb);

  let rib = bbBuildRibbon();
  mw.append(rib);

  if (bb.panel) mw.append(bbPanel());

  const pageWrap = bbEl("div", "mw-page-wrap");
  const page = bbEl("div", "mw-page bb-page");
  doc.paras.forEach((pp, i) => {
    const el = bbEl("div", "bb-para" + (i === doc.sel ? " sel" : ""));
    el.contentEditable = "true";
    el.spellcheck = false;
    el.dataset.i = i;
    el.textContent = pp.text;
    el.style.fontWeight = pp.bold ? "800" : "400";
    el.style.fontStyle = pp.italic ? "italic" : "normal";
    el.style.textDecoration = pp.underline ? "underline" : "none";
    el.style.fontSize = pp.size * 1.15 + "px";
    el.style.color = pp.color;
    el.style.textAlign = pp.align;
    el.setAttribute("aria-label", i === 0 ? "Sarlavha qatori" : "Matn qatori");
    if (i === 0 && !pp.text) el.dataset.ph = "Sarlavha…";
    el.addEventListener("focus", () => {
      if (doc.sel !== i) {
        doc.sel = i;
        page.querySelectorAll(".bb-para").forEach((x) => x.classList.toggle("sel", Number(x.dataset.i) === i));
        const nr = bbBuildRibbon();
        rib.replaceWith(nr);
        rib = nr;
        bbStatus();
      }
    });
    el.addEventListener("input", () => {
      pp.text = el.textContent;
      if (bb.task === 1) bbTypoStatus();
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter") e.preventDefault();
    });
    page.append(el);
  });
  if (doc.table) {
    const tbl = bbEl("table", "bb-table");
    doc.table.cells.forEach((row, r) => {
      const tr = bbEl("tr");
      row.forEach((v, c) => {
        const td = bbEl("td");
        const inp = bbEl("input", "bb-cell");
        inp.value = v;
        inp.placeholder = r === 0 ? (c === 0 ? "O‘yin" : "Xususiyati") : "…";
        inp.setAttribute("aria-label", r + 1 + "-qator, " + (c + 1) + "-ustun");
        inp.addEventListener("input", () => (doc.table.cells[r][c] = inp.value));
        td.append(inp);
        tr.append(td);
      });
      tbl.append(tr);
    });
    page.append(tbl);
  }
  if (doc.image) {
    const g = BB_GALLERY.find((x) => x.id === doc.image);
    const im = bbGalleryPic(g, "bb-docimg");
    page.append(im);
  }
  pageWrap.append(page);
  mw.append(pageWrap);
  const status = bbEl("div", "mw-status");
  status.id = "bbStatus";
  mw.append(status);
  bbBody.append(mw);

  if (bb.fb) bbBody.append(bbEl("div", "mission-feedback " + (bb.fb.ok ? "ok" : "bad"), bb.fb.text));
  const row = bbEl("div", "quiz-actions");
  row.append(bbBtn("quiz-btn quiz-btn-primary", "✓ Topshiriqni tekshirish", bbCheckTask));
  bbBody.append(row);
  bbStatus();
}

function bbBuildRibbon() {
  const doc = bb.doc;
  const rib = bbEl("div", "mw-ribbon bb-ribbon");
  const p = doc.paras[doc.sel];
  const fmt = (label, title, key) => {
    const b = bbBtn("mw-btn" + (p[key] ? " bb-on" : ""), label, () => {
      bbSyncText();
      p[key] = !p[key];
      bbRender();
    }, title);
    b.style.fontWeight = key === "bold" ? "900" : "";
    b.style.fontStyle = key === "italic" ? "italic" : "";
    b.style.textDecoration = key === "underline" ? "underline" : "";
    return b;
  };
  const size = bbEl("select", "bb-select");
  size.title = "Shrift o‘lchami";
  [10, 11, 12, 14, 16, 18, 20, 24, 28].forEach((v) => {
    const o = bbEl("option", "", String(v));
    o.value = v;
    if (p.size === v) o.selected = true;
    size.append(o);
  });
  size.addEventListener("change", () => {
    bbSyncText();
    p.size = Number(size.value);
    bbRender();
  });
  const color = bbEl("select", "bb-select");
  color.title = "Shrift rangi";
  [["#1d2333", "Qora"], ["#2f6fd6", "Ko‘k"], ["#c8323c", "Qizil"], ["#1f9d55", "Yashil"]].forEach(([v, n]) => {
    const o = bbEl("option", "", "A — " + n);
    o.value = v;
    if (p.color === v) o.selected = true;
    color.append(o);
  });
  color.addEventListener("change", () => {
    bbSyncText();
    p.color = color.value;
    bbRender();
  });
  const al = (label, title, v) =>
    bbBtn("mw-btn" + (p.align === v ? " bb-on" : ""), label, () => {
      bbSyncText();
      p.align = v;
      bbRender();
    }, title);
  rib.append(
    bbEl("span", "bb-tab", "Bosh sahifa:"),
    fmt("B", "Qalin (Ctrl+B)", "bold"),
    fmt("I", "Qiya (Ctrl+I)", "italic"),
    fmt("U", "Tagiga chizish (Ctrl+U)", "underline"),
    size,
    color,
    al("⯇≡", "Chapga tekislash (Ctrl+L)", "left"),
    al("≡", "Markazga tekislash (Ctrl+E)", "center"),
    al("≡⯈", "O‘ngga tekislash (Ctrl+R)", "right"),
    bbEl("span", "mw-sep"),
    bbEl("span", "bb-tab", "Qo‘shish:"),
    bbBtn("mw-btn", "▦ Jadval", () => {
      bbSyncText();
      bb.panel = bb.panel === "table" ? null : "table";
      bbRender();
    }, "Qo‘shish → Jadval"),
    bbBtn("mw-btn", "🖼 Rasmlar", () => {
      bbSyncText();
      bb.panel = bb.panel === "image" ? null : "image";
      bbRender();
    }, "Qo‘shish → Rasmlar"),
    bbEl("span", "mw-sep"),
    bbBtn("mw-btn", "💾 Fayl → Saqlash", () => {
      bbSyncText();
      bb.panel = bb.panel === "save" ? null : "save";
      bbRender();
    }, "Fayl → Boshqacha saqlash")
  );
  return rib;
}

function bbSyncText() {
  bbBody.querySelectorAll(".bb-para").forEach((el) => (bb.doc.paras[Number(el.dataset.i)].text = el.textContent));
}

function bbGalleryPic(g, cls) {
  const d = bbEl("div", cls);
  if (g.emoji) {
    d.textContent = g.emoji;
    d.classList.add("emoji");
  } else {
    d.style.backgroundPosition = -(g.x * 1.2 - 60) + "px " + -(g.y * 1.2 - 60) + "px";
  }
  return d;
}

function bbPanel() {
  const box = bbEl("div", "bb-panel");
  const doc = bb.doc;
  if (bb.panel === "table") {
    box.append(bbEl("strong", "", "▦ Jadval qo‘shish — o‘lchamni tanlang:"));
    const grid = bbEl("div", "bb-grid");
    const lbl = bbEl("span", "sk-hint", "");
    for (let r = 1; r <= 5; r++)
      for (let c = 1; c <= 5; c++) {
        const cell = bbBtn("bb-gcell", "", () => {
          doc.table = { rows: r, cols: c, cells: Array.from({ length: r }, () => Array(c).fill("")) };
          bb.panel = null;
          showToast("▦ " + r + " qator × " + c + " ustunli jadval qo‘shildi.");
          bbRender();
        }, r + " qator × " + c + " ustun");
        cell.addEventListener("mouseenter", () => {
          lbl.textContent = r + " × " + c;
          grid.querySelectorAll(".bb-gcell").forEach((x, i) => x.classList.toggle("hl", Math.floor(i / 5) < r && i % 5 < c));
        });
        grid.append(cell);
      }
    box.append(grid, lbl);
    if (doc.table) box.append(bbBtn("quiz-btn", "🗑 Jadvalni o‘chirish", () => {
      doc.table = null;
      bbRender();
    }));
  } else if (bb.panel === "image") {
    box.append(bbEl("strong", "", "🖼 Qo‘shish → Rasmlar — rasmni tanlang:"));
    const gal = bbEl("div", "bb-gallery");
    BB_GALLERY.forEach((g) => {
      const b = bbBtn("bb-gitem" + (doc.image === g.id ? " on" : ""), "", () => {
        doc.image = g.id;
        bb.panel = null;
        bbRender();
      }, g.name);
      b.append(bbGalleryPic(g, "bb-thumb"), bbEl("span", "", g.name));
      gal.append(b);
    });
    box.append(gal);
  } else if (bb.panel === "save") {
    box.append(bbEl("strong", "", "💾 Boshqacha saqlash"));
    const row = bbEl("div", "bb-saverow");
    const name = bbEl("input", "sk-input");
    name.id = "bbFileName";
    name.placeholder = "Fayl nomi";
    name.value = doc.saved ? doc.saved.name : "Milliy_oyinlar";
    const fmt = bbEl("select", "bb-select");
    fmt.id = "bbFileFmt";
    [[".docx", "Word hujjati (.docx)"], [".txt", "Oddiy matn (.txt)"], [".pdf", "PDF (.pdf)"], [".png", "Rasm (.png)"]].forEach(([v, n]) => {
      const o = bbEl("option", "", n);
      o.value = v;
      if (doc.saved && doc.saved.fmt === v) o.selected = true;
      fmt.append(o);
    });
    row.append(
      name,
      fmt,
      bbBtn("quiz-btn quiz-btn-primary", "Saqlash", () => {
        const n = name.value.trim();
        if (!n) return showToast("Fayl nomini yozing.");
        doc.saved = { name: n.replace(/[\\/:*?"<>|]/g, "_"), fmt: fmt.value };
        bb.panel = null;
        showToast("💾 «" + doc.saved.name + doc.saved.fmt + "» saqlandi.");
        bbRender();
      })
    );
    box.append(row);
  }
  return box;
}

function bbTitleOk() {
  return bbNorm(bb.doc.paras[0].text) === "milliy oyinlar";
}

function bbTypoLeft() {
  const n = " " + bbNorm(bb.doc.paras[1].text) + " ";
  return BB_TYPOS.filter((x) => n.includes(" " + x.bad + " ") || !n.includes(" " + x.good + " "));
}

function bbTypoStatus() {
  const st = document.getElementById("bbStatus");
  if (st) st.textContent = "Imlo tekshiruvi: " + (bbTypoLeft().length ? "🔴 " + bbTypoLeft().length + " ta xato qoldi" : "✅ xato yo‘q");
}

function bbFormatChecks() {
  const p = bb.doc.paras[0];
  return [
    ["Qalin", p.bold],
    ["20 o‘lcham", p.size === 20],
    ["Ko‘k rang", p.color === "#2f6fd6"],
    ["Markazga tekislangan", p.align === "center"],
  ];
}

function bbStatus() {
  const st = document.getElementById("bbStatus");
  if (!st) return;
  if (bb.task === 1) return bbTypoStatus();
  if (bb.task === 2) {
    st.textContent = "Sarlavha: " + bbFormatChecks().map(([n, ok]) => (ok ? "✅ " : "⬜ ") + n).join("  ·  ");
    return;
  }
  const p = bb.doc.paras[bb.doc.sel];
  st.textContent = (bb.doc.sel === 0 ? "Sarlavha" : "Matn") + " tanlangan · " + p.size + " o‘lcham" + (bb.doc.table ? " · jadval " + bb.doc.table.rows + "×" + bb.doc.table.cols : "") + (bb.doc.saved ? " · saqlangan: " + bb.doc.saved.name + bb.doc.saved.fmt : "");
}

function bbCheckTask() {
  bbSyncText();
  const k = bb.task;
  const doc = bb.doc;
  bb.tries[k] += 1;
  let err = null;
  if (k === 0) {
    if (!bbTitleOk()) err = "Sarlavha qatoriga aynan «Milliy o‘yinlar» deb yozing. Hozir: «" + (doc.paras[0].text.trim() || "bo‘sh") + "».";
  } else if (k === 1) {
    const left = bbTypoLeft();
    if (left.length) err = left.length + " ta xato qoldi. Shu so‘zlarni to‘g‘ri yozing: " + left.map((x) => "«" + x.bad + "»").join(", ") + ".";
  } else if (k === 2) {
    const miss = bbFormatChecks().filter(([, ok]) => !ok).map(([n]) => n);
    if (!bbTitleOk()) err = "Sarlavha matni o‘zgarib qoldi — «Milliy o‘yinlar» bo‘lsin.";
    else if (miss.length) err = "Sarlavhada hali bajarilmagan: " + miss.join(", ") + ". (Sarlavha qatorini bosib, so‘ng tugmalardan foydalaning.)";
  } else if (k === 3) {
    const t = doc.table;
    if (!t) err = "Jadval yo‘q. «Qo‘shish: ▦ Jadval» tugmasini bosing.";
    else if (t.rows !== 3 || t.cols !== 2) err = "Jadval o‘lchami " + t.rows + "×" + t.cols + ". 3 qator × 2 ustun kerak — jadvalni o‘chirib, qayta qo‘shing.";
    else if (t.cells.some((r) => r.some((v) => !v.trim()))) err = "Hamma kataklarni to‘ldiring (bo‘sh kataklar bor).";
    else if (!bbNorm(t.cells[0][0]).includes("oyin")) err = "1-qator, 1-ustunga «O‘yin» deb yozing.";
  } else if (k === 4) {
    const g = BB_GALLERY.find((x) => x.id === doc.image);
    if (!g) err = "Rasm joylanmagan. «Qo‘shish: 🖼 Rasmlar» ni bosing.";
    else if (!g.ok) err = "«" + g.name + "» milliy o‘yin rasmi emas. Milliy o‘yin rasmini tanlang.";
    else if (!doc.saved) err = "Hujjat saqlanmagan. «💾 Fayl → Saqlash» ni bosing.";
    else if (doc.saved.fmt !== ".docx") err = "Hujjat «" + doc.saved.fmt + "» formatida saqlandi. Word hujjati uchun .docx ni tanlang.";
  }
  if (err) {
    bb.fb = { ok: false, text: "❌ " + err };
    return bbRender();
  }
  bb.fb = null;
  showToast("✅ " + (k + 1) + "-topshiriq bajarildi: " + BB_TASKS[k].name + "!", 2600);
  if (k < 4) {
    bb.task += 1;
    if (bb.task === 2) bb.doc.sel = 0;
    bbRenderPage();
    bbRender();
  } else {
    bbDownload();
    bbNextPhase();
  }
}

function bbDownload() {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const doc = bb.doc;
  const para = (p) =>
    "<p style=\"font-size:" + p.size + "pt;color:" + p.color + ";text-align:" + p.align + ";" + (p.bold ? "font-weight:bold;" : "") + (p.italic ? "font-style:italic;" : "") + (p.underline ? "text-decoration:underline;" : "") + "\">" + esc(p.text) + "</p>";
  const table = doc.table
    ? "<table border='1' cellpadding='6' style='border-collapse:collapse'>" + doc.table.cells.map((r, i) => "<tr>" + r.map((c) => (i === 0 ? "<th>" : "<td>") + esc(c) + (i === 0 ? "</th>" : "</td>")).join("") + "</tr>").join("") + "</table>"
    : "";
  const g = BB_GALLERY.find((x) => x.id === doc.image);
  const html =
    "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'><title>" + esc(doc.saved.name) + "</title></head><body style=\"font-family:Calibri,Arial\">" +
    doc.paras.map(para).join("") + table + (g ? "<p><i>[Rasm: " + esc(g.name) + "]</i></p>" : "") + "</body></html>";
  const blob = new Blob(["﻿", html], { type: "application/msword" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = doc.saved.name + ".doc";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* 4. Bilib oldim */
function bbRenderLearn() {
  const t = bb.team;
  const d = bb.data[t];
  const Q = bbLearn[t][d.learnIdx];
  bbHeader("3-ustun · B — Bilib oldim (" + (d.learnIdx + 1) + "/3)", Q.q, "Amaliy topshiriqlarda nimani o‘rgandingiz? To‘g‘ri javob +2 ball va «Bilib oldim» ustuniga yoziladi.");
  bbBody.append(bbBanner(t, "javob bermoqda"));
  Q.o.forEach((o, i) => {
    const cls = d.learnPick === null ? "" : i === Q.a ? " correct" : i === d.learnPick ? " wrong" : "";
    bbBody.append(
      bbBtn("quiz-option" + cls, o, () => {
        if (d.learnPick !== null) return;
        d.learnPick = i;
        if (i === Q.a) {
          d.pts += 2;
          d.learned.push(d.learnIdx);
        }
        bb.view = t;
        bbRenderPage();
        bbRender();
      })
    );
  });
  if (d.learnPick !== null) {
    const ok = d.learnPick === Q.a;
    bbBody.append(bbEl("div", "mission-feedback " + (ok ? "ok" : "bad"), ok ? "✅ To‘g‘ri! +2 ball" : "❌ To‘g‘ri javob: " + Q.o[Q.a]));
    /* «Bilishni xohlayman» savollariga javob */
    const row = bbEl("div", "quiz-actions");
    const last = d.learnIdx === 2;
    row.append(
      bbBtn("quiz-btn quiz-btn-primary", last ? (t === 0 ? "Navbat: 🔴 ZUKO yordamchilari →" : "🏁 Natija") : "Keyingi savol →", () => {
        d.learnPick = null;
        if (!last) d.learnIdx += 1;
        else if (t === 0) bb.team = 1;
        else return bbRenderResult();
        bbRender();
      })
    );
    bbBody.append(row);
  }
}

function bbRenderResult() {
  bb.doneUpTo = 4;
  bbRecount();
  bbRenderPage();
  bbSteps.querySelectorAll(".mission-step").forEach((s) => {
    s.className = "mission-step done";
    s.querySelector(".mission-step-num").textContent = "✓";
  });
  bbBody.replaceChildren();
  const [a, b] = bb.scores;
  const w = a === b ? -1 : a > b ? 0 : 1;
  bbHeader("Natija", w < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + bbTeams[w].name + "»", bbTeams.map((t, i) => t.icon + " " + t.name + ": " + bb.scores[i] + " / 9 ball").join("   ·   "));
  const grid = bbEl("div", "bb-result");
  [0, 1].forEach((t) => {
    const d = bb.data[t];
    const col = bbEl("div", "bb-rcol");
    const h = bbEl("h3", "", bbTeams[t].icon + " " + bbTeams[t].name);
    h.style.color = bbTeams[t].color;
    col.append(h);
    const sec = (title, items) => {
      col.append(bbEl("strong", "bb-rh", title));
      items.forEach((x) => col.append(bbEl("div", "bb-ritem", x)));
    };
    sec("B — Bilaman", d.know.map((i) => (bbKnow[t][i].ok ? "✅ " : "❌ ") + bbKnow[t][i].t));
    sec("B — Bilishni xohlayman", d.want.map((i) => "❓ " + bbWant[i].q + " → " + bbWant[i].task + "-topshiriqda javob topildi"));
    sec("B — Bilib oldim", d.learned.length ? d.learned.map((i) => "💡 " + bbLearn[t][i].s) : ["—"]);
    grid.append(col);
  });
  bbBody.append(grid);
  const extra = bb.tries.reduce((s, x) => s + Math.max(0, x - 1), 0);
  const quiz = bb.data[0].learned.length + bb.data[1].learned.length;
  const stars = extra <= 2 && quiz >= 5 ? 3 : extra <= 5 && quiz >= 3 ? 2 : 1;
  bbBody.append(bbEl("p", "quiz-lead", "Amaliy topshiriqlar: 5 / 5 bajarildi (qo‘shimcha urinishlar: " + extra + ") · Bilib oldim: " + quiz + " / 6 · " + "★".repeat(stars)));
  const row = bbEl("div", "quiz-actions");
  row.append(
    bbBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
      const first = !bb.finished;
      bb.finished = true;
      if (first && window.playerStats) window.playerStats.xp += BB_XP;
      if (typeof completeRegion3Stage === "function") completeRegion3Stage(23, stars);
      bbGame.classList.add("hidden");
      bbRenderPage();
      if (first) showToast("🎉 BBB yakunlandi! " + "★".repeat(stars) + " · +" + BB_XP + " XP. 24-bosqich ochildi!", 5000);
    })
  );
  bbBody.append(row);
}

/* ---------- Ulash ---------- */

if (bbPage) {
  const tips = [
    "1. Matn kiriting — sarlavhani yozing.",
    "2. Matnni tahrirlang — imlo xatolarini tuzating.",
    "3. Formatlang — shrift, o‘lcham, rang, tekislash.",
    "4. Jadval yarating — Qo‘shish → Jadval.",
    "5. Rasm joylashtiring va hujjatni .docx formatida saqlang.",
  ];
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: BBB metodi orqali matn protsessori bo‘yicha bilimlaringizni aniqlang va yangi bilimlarni mustahkamlang!",
      steps: "📋 B — Bilaman · B — Bilishni xohlayman · B — Bilib oldim. Avval bilganingizni, keyin o‘rganmoqchi bo‘lganingizni, oxirida o‘rganganingizni yozasiz.",
      topic: "📄 Mavzu: Matn protsessori bilan ishlash (Microsoft Word).",
      team0: null,
      team1: null,
    };
    if (a === "back") return closeBbb();
    if (a === "col" ) return bbOpenGame();
    if (a === "team0" || a === "team1") {
      bb.view = a === "team0" ? 0 : 1;
      bbRenderPage();
      return showToast(bbTeams[bb.view].icon + " " + bbTeams[bb.view].name + ": " + bb.scores[bb.view] + " ball. Ustunlarda shu jamoa javoblari ko‘rsatildi.", 3500);
    }
    if (a.startsWith("task")) {
      showToast("🛠 " + tips[Number(a.slice(4)) - 1], 3500);
      return;
    }
    showToast(msgs[a], 5000);
  };
  bbPage.querySelectorAll("[data-bb-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.bbAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.bbAction);
      }
    });
  });
  document.getElementById("bbStart").addEventListener("click", bbOpenGame);
  document.getElementById("bbClose").addEventListener("click", () => {
    bbSyncText();
    bbGame.classList.add("hidden");
    bbRenderPage();
  });
  if (typeof region3StagePages === "object") region3StagePages[23] = openBbb;
  bbRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-3-bbb.webp";
});
