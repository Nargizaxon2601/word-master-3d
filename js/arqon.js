"use strict";

/* =========================================
   3-HUDUD 24-BOSQICH: ARQON TORTISH O‘YINI
   Jamoalar navbatma-navbat savol yoki amaliy topshiriq oladi.
   To‘g‘ri javob — arqon tuguni bir qadam o‘z tomoniga tortiladi,
   noto‘g‘ri javob — arqon joyida qoladi.
   Tugun o‘z bayrog‘iga (3 qadam) birinchi yetgan jamoa g‘olib.
========================================= */

const AQ_XP = 60;
const AQ_WIN = 3;

const aqTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵", dir: -1 },
  { name: "ZUKO yordamchilari", color: "#c8323c", icon: "🔴", dir: 1 },
];

/* Pastki yo‘lakdagi nuqtalar: -3 (W bayroq) … 0 (MARRA) … +3 (Z bayroq) */
const AQ_TRACK = { "-3": 345, "-2": 478, "-1": 585, 0: 765, 1: 920, 2: 1022, 3: 1140 };

const aqQuestions = [
  { q: "Matnni markazga tekislash tugmalari?", o: ["Ctrl+L", "Ctrl+E", "Ctrl+R"], a: 1 },
  { q: "Hujjatni saqlash tugmalari?", o: ["Ctrl+S", "Ctrl+P", "Ctrl+N"], a: 0 },
  { q: "Matnni qiya (kursiv) qilish tugmalari?", o: ["Ctrl+B", "Ctrl+U", "Ctrl+I"], a: 2 },
  { q: "Oxirgi amalni bekor qilish?", o: ["Ctrl+Z", "Ctrl+Y", "Ctrl+X"], a: 0 },
  { q: "Word hujjatining kengaytmasi?", o: [".pptx", ".docx", ".xlsx"], a: 1 },
  { q: "Jadval qaysi tabdan qo‘shiladi?", o: ["Qo‘shish", "Ko‘rinish", "Havolalar"], a: 0 },
  { q: "Sahifa yo‘nalishi (kitob/albom) qayerda o‘zgaradi?", o: ["Bosh sahifa", "Maket", "Ko‘rib chiqish"], a: 1 },
  { q: "Matnni topib almashtirish tugmalari?", o: ["Ctrl+F", "Ctrl+H", "Ctrl+G"], a: 1 },
  { q: "Imlo xatosi bor so‘z ostida qanday chiziq bo‘ladi?", o: ["Qizil to‘lqinli", "Ko‘k qalin", "Sariq nuqtali"], a: 0 },
  { q: "Belgilangan matnni nusxalash tugmalari?", o: ["Ctrl+V", "Ctrl+C", "Ctrl+A"], a: 1 },
  { q: "Butun hujjatni belgilash tugmalari?", o: ["Ctrl+A", "Ctrl+D", "Ctrl+O"], a: 0 },
  { q: "Hujjatni chop etish tugmalari?", o: ["Ctrl+P", "Ctrl+S", "Ctrl+E"], a: 0 },
];

/* Amaliy topshiriqlar (har biri haqiqatan tekshiriladi) */
const aqTasks = [
  { kind: "type", title: "Matn kiritish", text: "Word — matn protsessori" },
  { kind: "type", title: "Matn kiritish", text: "Milliy o‘yinlar — xalq merosi" },
  { kind: "fix", title: "Matnni tahrirlash", text: "Bu hujat Word dasturida yaratildi.", bad: "hujat", good: "hujjat" },
  { kind: "fix", title: "Matnni tahrirlash", text: "Jadavl qatorlar va ustunlardan iborat.", bad: "jadavl", good: "jadval" },
  { kind: "fix", title: "Matnni tahrirlash", text: "Matnni formatlsh juda oson.", bad: "formatlsh", good: "formatlash" },
  { kind: "format", title: "Shriftni formatlash", need: { bold: true, italic: false, underline: false, size: 18, align: "center" }, label: "qalin, 18 o‘lcham, markazga tekislangan" },
  { kind: "format", title: "Shriftni formatlash", need: { bold: false, italic: true, underline: true, size: 14, align: "right" }, label: "qiya, tagiga chizilgan, 14 o‘lcham, o‘ngga tekislangan" },
  { kind: "table", title: "Jadval yaratish", r: 2, c: 3 },
  { kind: "table", title: "Jadval yaratish", r: 4, c: 2 },
  { kind: "menu", title: "Rasm joylashtirish", goal: "Rasmlar", path: "Qo‘shish" },
  { kind: "menu", title: "Sahifa raqami qo‘yish", goal: "Sahifa raqami", path: "Qo‘shish" },
  { kind: "save", title: "Hujjatni saqlash", name: "Hisobot", fmt: ".docx" },
  { kind: "save", title: "Hujjatni PDF qilib saqlash", name: "Referat", fmt: ".pdf" },
];

const AQ_MENU = {
  Fayl: ["Yangi", "Ochish", "Saqlash", "Chop etish"],
  "Bosh sahifa": ["Shrift", "Abzats", "Uslublar", "Topish"],
  "Qo‘shish": ["Jadval", "Rasmlar", "Shakllar", "Sahifa raqami"],
  Maket: ["Hoshiyalar", "Yo‘nalish", "Ustunlar", "O‘lcham"],
};

const aq = {
  pos: 0,
  turn: 0,
  mode: null, // null | "q" | "t"
  item: null,
  usedQ: [],
  usedT: [],
  state: null, // amaliy topshiriq holati
  result: null, // {ok, text}
  correct: [0, 0],
  tries: [0, 0],
  log: [],
  winner: -1,
  finished: false,
};

const aqPage = document.getElementById("aqPage");
const aqGame = document.getElementById("aqGame");
const aqBody = document.getElementById("aqBody");
const aqSteps = document.getElementById("aqSteps");

function aqEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function aqBtn(cls, text, fn, title) {
  const b = aqEl("button", cls, text);
  b.type = "button";
  if (title) b.title = title;
  b.addEventListener("click", fn);
  return b;
}

function aqNorm(s) {
  return s.toLowerCase().replace(/[‘’ʻʼ`'´]/g, "").replace(/[^a-z0-9а-яёўқғҳ ]/g, " ").replace(/\s+/g, " ").trim();
}

function aqPick(pool, used) {
  const free = pool.map((_, i) => i).filter((i) => !used.includes(i));
  const list = free.length ? free : pool.map((_, i) => i);
  if (!free.length) used.length = 0;
  const i = list[Math.floor(Math.random() * list.length)];
  used.push(i);
  return i;
}

/* ---------- Sahifa ---------- */

function openArqon() {
  hideRegionPages();
  modal.classList.add("hidden");
  aqPage.classList.remove("hidden");
  aqRenderPage();
}

function closeArqon() {
  aqGame.classList.add("hidden");
  aqPage.classList.add("hidden");
  if (typeof openRegion3 === "function") openRegion3();
}

function aqRenderPage() {
  [0, 1].forEach((t) => (document.getElementById("aqScore" + t).textContent = aq.correct[t] + " ✓"));
  const knot = document.getElementById("aqKnot");
  knot.style.left = (AQ_TRACK[aq.pos] / 1280) * 100 + "%";
  knot.classList.toggle("blue", aq.pos < 0);
  knot.classList.toggle("red", aq.pos > 0);
  document.getElementById("aqStart").textContent = aq.finished ? "↻ Qayta" : aq.log.length ? "▶ Davom" : "▶ Boshlash";
}

function aqPull(team) {
  const stage = aqPage.querySelector(".farq-stage");
  stage.classList.remove("aq-pull-l", "aq-pull-r");
  void stage.offsetWidth;
  stage.classList.add(team === 0 ? "aq-pull-l" : "aq-pull-r");
}

function aqReset() {
  Object.assign(aq, { pos: 0, turn: 0, mode: null, item: null, usedQ: [], usedT: [], state: null, result: null, correct: [0, 0], tries: [0, 0], log: [], winner: -1, finished: false });
}

function aqOpenGame() {
  if (aq.finished) aqReset();
  aqGame.classList.remove("hidden");
  aqRender();
  document.getElementById("aqClose").focus();
}

/* ---------- Navbat ---------- */

function aqChoose(mode) {
  aq.mode = mode;
  aq.result = null;
  if (mode === "q") aq.item = aqPick(aqQuestions, aq.usedQ);
  else {
    aq.item = aqPick(aqTasks, aq.usedT);
    const T = aqTasks[aq.item];
    aq.state =
      T.kind === "format"
        ? { bold: false, italic: false, underline: false, size: 12, align: "left" }
        : T.kind === "menu"
        ? { tab: null, picked: null }
        : T.kind === "table"
        ? { r: 0, c: 0 }
        : { v: T.kind === "fix" ? T.text : "" };
  }
  aqRender();
}

function aqFinishTurn(ok, text) {
  const t = aq.turn;
  aq.tries[t] += 1;
  if (ok) {
    aq.correct[t] += 1;
    aq.pos += aqTeams[t].dir;
    aqPull(t);
    if (Math.abs(aq.pos) >= AQ_WIN) aq.winner = t;
  }
  aq.log.push({ t, mode: aq.mode, ok });
  aq.result = { ok, text: (ok ? "✅ " : "❌ ") + text + (ok ? " Arqon bir qadam «" + aqTeams[t].name + "» tomoniga tortildi! 💪" : " Arqon joyida qoladi.") };
  aqRenderPage();
  aqRender();
}

function aqNext() {
  if (aq.winner >= 0) return aqRenderResult();
  aq.turn = 1 - aq.turn;
  aq.mode = null;
  aq.result = null;
  aqRender();
}

/* ---------- Chizish ---------- */

function aqHeader(e, t, l) {
  aqBody.append(aqEl("div", "quiz-eyebrow", e));
  const h = aqEl("h2", "quiz-title", t);
  h.id = "aqTitle";
  aqBody.append(h);
  if (l) aqBody.append(aqEl("p", "quiz-lead", l));
}

function aqRopeBar() {
  const bar = aqEl("div", "aq-rope");
  for (let p = -3; p <= 3; p++) {
    const c = aqEl("span", "aq-rcell" + (p === 0 ? " mid" : "") + (p === aq.pos ? " knot" : ""), p === -3 ? "W" : p === 3 ? "Z" : p === 0 ? "MARRA" : "•");
    if (p === aq.pos) c.textContent = "🎀";
    if (p < 0 && aq.pos <= p) c.classList.add("blue");
    if (p > 0 && aq.pos >= p) c.classList.add("red");
    bar.append(c);
  }
  return bar;
}

function aqRender() {
  aqSteps.replaceChildren();
  const s = aqEl("div", "mission-step current");
  s.append(aqEl("span", "mission-step-num", "🪢"), aqEl("span", "mission-step-name", (aq.log.length + (aq.result ? 0 : 1)) + "-tortish"));
  aqSteps.append(s, aqEl("div", "mission-meta", aqTeams.map((t, i) => t.icon + " " + aq.correct[i] + " ✓").join("  ·  ")));
  aqBody.replaceChildren();
  const t = aq.turn;
  if (!aq.mode) {
    aqHeader("Navbat: " + aqTeams[t].icon + " " + aqTeams[t].name, "Savol yoki amaliy topshiriq?", "To‘g‘ri javob — arqon bir qadam sizning tomoningizga tortiladi. Tugun bayrog‘ingizga yetsa — g‘alaba!");
    aqBody.append(aqRopeBar());
    const row = aqEl("div", "aq-choice");
    const q = aqBtn("aq-card", "", () => aqChoose("q"));
    q.append(aqEl("span", "aq-card-ic", "❓"), aqEl("strong", "", "Savol"), aqEl("small", "", "Word bo‘yicha test savoli"));
    const k = aqBtn("aq-card", "", () => aqChoose("t"));
    k.append(aqEl("span", "aq-card-ic", "🛠"), aqEl("strong", "", "Amaliy topshiriq"), aqEl("small", "", "Word’da bajarib ko‘rsating"));
    row.append(q, k);
    aqBody.append(row);
    return;
  }
  if (aq.mode === "q") aqRenderQuestion();
  else aqRenderTask();
  if (aq.result) {
    aqBody.append(aqEl("div", "mission-feedback " + (aq.result.ok ? "ok" : "bad"), aq.result.text));
    aqBody.append(aqRopeBar());
    const row = aqEl("div", "quiz-actions");
    row.append(aqBtn("quiz-btn quiz-btn-primary", aq.winner >= 0 ? "🏆 Natija" : "Navbat: " + aqTeams[1 - t].icon + " " + aqTeams[1 - t].name + " →", aqNext));
    aqBody.append(row);
  }
}

function aqRenderQuestion() {
  const Q = aqQuestions[aq.item];
  aqHeader(aqTeams[aq.turn].icon + " " + aqTeams[aq.turn].name + " · Savol", Q.q);
  Q.o.forEach((o, i) => {
    const cls = !aq.result ? "" : i === Q.a ? " correct" : i === aq.pick ? " wrong" : "";
    aqBody.append(
      aqBtn("quiz-option" + cls, o, () => {
        if (aq.result) return;
        aq.pick = i;
        aqFinishTurn(i === Q.a, i === Q.a ? "To‘g‘ri!" : "Noto‘g‘ri. To‘g‘ri javob: " + Q.o[Q.a] + ".");
      })
    );
  });
}

function aqRenderTask() {
  const T = aqTasks[aq.item];
  const st = aq.state;
  const done = !!aq.result;
  const lead = {
    type: "Quyidagi matnni hujjatga aynan shunday yozing: «" + T.text + "»",
    fix: "Matndagi imlo xatosini toping va tuzating.",
    format: "Matnni quyidagicha formatlang: " + T.label + ".",
    table: "Qo‘shish → Jadval: " + T.r + " qator × " + T.c + " ustunli jadval qo‘shing.",
    menu: "Lentadan to‘g‘ri tabni oching va «" + T.goal + "» buyrug‘ini bosing.",
    save: "Hujjatni «" + T.name + "» nomi bilan " + (T.fmt === ".pdf" ? "PDF formatida" : "Word (.docx) formatida") + " saqlang.",
  }[T.kind];
  aqHeader(aqTeams[aq.turn].icon + " " + aqTeams[aq.turn].name + " · Amaliy topshiriq", T.title, lead);
  const box = aqEl("div", "mw aq-mw");
  const tb = aqEl("div", "mw-titlebar");
  tb.append(aqEl("span", "mw-logo", "W"), aqEl("span", "mw-docname", "Hujjat1"), aqEl("span", "mw-app", " — Word (mashq oynasi)"));
  box.append(tb);
  const area = aqEl("div", "aq-area");
  let check = null;

  if (T.kind === "type" || T.kind === "fix") {
    const inp = aqEl("textarea", "sk-input aq-text");
    inp.rows = 2;
    inp.value = st.v;
    inp.disabled = done;
    inp.spellcheck = false;
    inp.addEventListener("input", () => (st.v = inp.value));
    area.append(inp);
    if (T.kind === "fix") area.append(aqEl("p", "aq-wavy-note", "🔴 Bu gapda bitta so‘z noto‘g‘ri yozilgan."));
    check = () => {
      if (T.kind === "type") {
        const ok = aqNorm(st.v) === aqNorm(T.text);
        return [ok, ok ? "Matn to‘g‘ri kiritildi." : "Matn mos kelmadi. Kerak edi: «" + T.text + "»."];
      }
      const words = " " + aqNorm(st.v).replace(/[.,]/g, " ") + " ";
      const ok = !words.includes(" " + T.bad + " ") && words.includes(" " + T.good + " ");
      return [ok, ok ? "«" + T.bad + "» → «" + T.good + "» tuzatildi." : "Xato tuzatilmadi: «" + T.bad + "» so‘zi «" + T.good + "» bo‘lishi kerak edi."];
    };
    if (!done) setTimeout(() => inp.focus(), 0);
  } else if (T.kind === "format") {
    const rib = aqEl("div", "mw-ribbon bb-ribbon");
    const tog = (label, key, title) => {
      const b = aqBtn("mw-btn" + (st[key] ? " bb-on" : ""), label, () => {
        st[key] = !st[key];
        aqRender();
      }, title);
      b.disabled = done;
      return b;
    };
    const size = aqEl("select", "bb-select");
    size.title = "Shrift o‘lchami";
    size.disabled = done;
    [10, 12, 14, 16, 18, 20, 24].forEach((v) => {
      const o = aqEl("option", "", String(v));
      o.value = v;
      if (st.size === v) o.selected = true;
      size.append(o);
    });
    size.addEventListener("change", () => {
      st.size = Number(size.value);
      aqRender();
    });
    const al = (label, v, title) => {
      const b = aqBtn("mw-btn" + (st.align === v ? " bb-on" : ""), label, () => {
        st.align = v;
        aqRender();
      }, title);
      b.disabled = done;
      return b;
    };
    rib.append(tog("B", "bold", "Qalin"), tog("I", "italic", "Qiya"), tog("U", "underline", "Tagiga chizish"), size, al("⯇≡", "left", "Chapga"), al("≡", "center", "Markazga"), al("≡⯈", "right", "O‘ngga"));
    const prev = aqEl("div", "aq-preview", "Milliy o‘yinlar — xalqimiz merosi");
    prev.style.fontWeight = st.bold ? "800" : "400";
    prev.style.fontStyle = st.italic ? "italic" : "normal";
    prev.style.textDecoration = st.underline ? "underline" : "none";
    prev.style.fontSize = st.size * 1.2 + "px";
    prev.style.textAlign = st.align;
    area.append(rib, prev);
    check = () => {
      const miss = Object.entries(T.need).filter(([k, v]) => st[k] !== v);
      const names = { bold: "qalin", italic: "qiya", underline: "tagiga chizish", size: "o‘lcham", align: "tekislash" };
      return [!miss.length, miss.length ? "Mos emas: " + miss.map(([k]) => names[k]).join(", ") + "." : "Formatlash to‘g‘ri bajarildi."];
    };
  } else if (T.kind === "table") {
    const grid = aqEl("div", "bb-grid aq-grid");
    const lbl = aqEl("p", "sk-hint", st.r ? "Tanlandi: " + st.r + " × " + st.c : "Kataklar ustiga olib boring va bosing");
    for (let r = 1; r <= 5; r++)
      for (let c = 1; c <= 5; c++) {
        const cell = aqBtn("bb-gcell" + (r <= st.r && c <= st.c ? " hl" : ""), "", () => {
          if (done) return;
          st.r = r;
          st.c = c;
          aqRender();
        }, r + " × " + c);
        cell.addEventListener("mouseenter", () => {
          if (done) return;
          lbl.textContent = r + " qator × " + c + " ustun";
          grid.querySelectorAll(".bb-gcell").forEach((x, i) => x.classList.toggle("hl", Math.floor(i / 5) < r && i % 5 < c));
        });
        grid.append(cell);
      }
    area.append(aqEl("strong", "", "▦ Qo‘shish → Jadval"), grid, lbl);
    if (st.r) {
      const tbl = aqEl("table", "bb-table aq-table");
      for (let r = 0; r < st.r; r++) {
        const tr = aqEl("tr");
        for (let c = 0; c < st.c; c++) tr.append(aqEl("td", "", " "));
        tbl.append(tr);
      }
      area.append(tbl);
    }
    check = () => {
      if (!st.r) return [false, "Jadval qo‘shilmadi."];
      const ok = st.r === T.r && st.c === T.c;
      return [ok, ok ? T.r + "×" + T.c + " jadval yaratildi." : "Siz " + st.r + "×" + st.c + " jadval qo‘shdingiz, " + T.r + "×" + T.c + " kerak edi."];
    };
  } else if (T.kind === "menu") {
    const tabs = aqEl("div", "mw-ribbon bb-ribbon aq-tabs");
    Object.keys(AQ_MENU).forEach((tab) => {
      const b = aqBtn("mw-btn" + (st.tab === tab ? " bb-on" : ""), tab, () => {
        st.tab = tab;
        aqRender();
      });
      b.disabled = done;
      tabs.append(b);
    });
    area.append(tabs);
    if (st.tab) {
      const cmds = aqEl("div", "aq-cmds");
      AQ_MENU[st.tab].forEach((c) => {
        const b = aqBtn("aq-cmd" + (st.picked === c ? " on" : ""), c, () => {
          if (done) return;
          st.picked = c;
          const ok = st.tab === T.path && c === T.goal;
          aqFinishTurn(ok, ok ? T.path + " → " + T.goal + " — to‘g‘ri!" : "«" + st.tab + " → " + c + "» noto‘g‘ri. To‘g‘ri yo‘l: " + T.path + " → " + T.goal + ".");
        });
        cmds.append(b);
      });
      area.append(cmds);
    }
  } else if (T.kind === "save") {
    st.name = st.name ?? "Hujjat1";
    st.fmt = st.fmt ?? ".docx";
    const row = aqEl("div", "bb-saverow");
    const name = aqEl("input", "sk-input");
    name.value = st.name;
    name.disabled = done;
    name.setAttribute("aria-label", "Fayl nomi");
    name.addEventListener("input", () => (st.name = name.value));
    const fmt = aqEl("select", "bb-select");
    fmt.disabled = done;
    fmt.setAttribute("aria-label", "Fayl turi");
    [[".docx", "Word hujjati (.docx)"], [".pdf", "PDF (.pdf)"], [".txt", "Oddiy matn (.txt)"], [".rtf", "RTF (.rtf)"]].forEach(([v, n]) => {
      const o = aqEl("option", "", n);
      o.value = v;
      if (st.fmt === v) o.selected = true;
      fmt.append(o);
    });
    fmt.addEventListener("change", () => (st.fmt = fmt.value));
    row.append(name, fmt);
    area.append(aqEl("strong", "", "💾 Fayl → Boshqacha saqlash"), row);
    check = () => {
      const nameOk = st.name.trim().toLowerCase() === T.name.toLowerCase();
      const ok = nameOk && st.fmt === T.fmt;
      return [ok, ok ? "«" + T.name + T.fmt + "» saqlandi." : "Kerak edi: «" + T.name + T.fmt + "», siz: «" + st.name.trim() + st.fmt + "»."];
    };
  }
  box.append(area);
  aqBody.append(box);
  if (check && !done) {
    const row = aqEl("div", "quiz-actions");
    row.append(
      aqBtn("quiz-btn quiz-btn-primary", "✓ Tekshirish", () => {
        const [ok, text] = check();
        aqFinishTurn(ok, text);
      })
    );
    aqBody.append(row);
  }
}

function aqRenderResult() {
  aqBody.replaceChildren();
  const w = aq.winner;
  aqHeader("Natija", "🏆 G‘olib: «" + aqTeams[w].name + "»", "Arqon tuguni «" + aqTeams[w].name + "» bayrog‘iga yetdi!");
  aqBody.append(aqRopeBar());
  [0, 1].forEach((t) => {
    const q = aq.log.filter((x) => x.t === t && x.mode === "q");
    const k = aq.log.filter((x) => x.t === t && x.mode === "t");
    const line = aqEl("div", "bm-res " + (t === w ? "ok" : "bad"));
    line.textContent = aqTeams[t].icon + " " + aqTeams[t].name + ": savollar " + q.filter((x) => x.ok).length + "/" + q.length + ", amaliy topshiriqlar " + k.filter((x) => x.ok).length + "/" + k.length + " — jami " + aq.correct[t] + "/" + aq.tries[t] + " to‘g‘ri.";
    aqBody.append(line);
  });
  const tries = aq.tries[0] + aq.tries[1];
  const right = aq.correct[0] + aq.correct[1];
  const rate = tries ? right / tries : 0;
  const stars = rate >= 0.8 ? 3 : rate >= 0.6 ? 2 : 1;
  aqBody.append(aqEl("p", "quiz-lead", "Umumiy to‘g‘ri javoblar: " + right + " / " + tries + " · " + "★".repeat(stars)));
  const row = aqEl("div", "quiz-actions");
  row.append(
    aqBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
      const first = !aq.finished;
      aq.finished = true;
      if (first && window.playerStats) window.playerStats.xp += AQ_XP;
      if (typeof completeRegion3Stage === "function") completeRegion3Stage(24, stars);
      aqGame.classList.add("hidden");
      aqRenderPage();
      if (first) showToast("🎉 Arqon tortish yakunlandi! " + "★".repeat(stars) + " · +" + AQ_XP + " XP. 25-bosqich ochildi!", 5000);
    })
  );
  aqBody.append(row);
}

/* ---------- Ulash ---------- */

if (aqPage) {
  const rules = [
    "1. Jamoalar navbatma-navbat savol yoki amaliy topshiriqni oladi.",
    "2. To‘g‘ri javob (bajarilgan topshiriq) uchun arqon bir qadam o‘z tomoniga tortiladi.",
    "3. Noto‘g‘ri javobda arqon joyida qoladi.",
    "4. Tugun o‘z bayrog‘iga birinchi yetgan jamoa g‘olib bo‘ladi.",
  ];
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: Word bo‘yicha savol va amaliy topshiriqlarni bajaring, arqonni o‘z tomoningizga torting!",
      goal: "🎯 Maqsad: Word’da ishlash bo‘yicha bilim va amaliy ko‘nikmalarni mustahkamlash, jamoaviy hamkorlikni rivojlantirish.",
      topic: "📄 Mavzu: Matn protsessori bilan ishlash.",
      list: "🛠 Amaliy topshiriqlar: matn kiritish, tahrirlash, formatlash, jadval, rasm joylashtirish, saqlash.",
      marra: "🏁 Tugun hozir: " + (aq.pos === 0 ? "MARRA (o‘rtada)" : aq.pos < 0 ? "🔵 tomonda, " + Math.abs(aq.pos) + " qadam" : "🔴 tomonda, " + aq.pos + " qadam") + ". Bayroqqa yetish uchun " + AQ_WIN + " qadam kerak.",
      flag0: "🔵 W bayrog‘i — Word ustalari marrasi.",
      flag1: "🔴 Z bayrog‘i — ZUKO yordamchilari marrasi.",
      team0: "🔵 Word ustalari: " + aq.correct[0] + " ta to‘g‘ri javob.",
      team1: "🔴 ZUKO yordamchilari: " + aq.correct[1] + " ta to‘g‘ri javob.",
    };
    if (a === "back") return closeArqon();
    if (a === "rope") return aqOpenGame();
    if (a.startsWith("rule")) return showToast(rules[Number(a.slice(4)) - 1], 4000);
    showToast(msgs[a], 4500);
  };
  aqPage.querySelectorAll("[data-aq-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.aqAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.aqAction);
      }
    });
  });
  document.getElementById("aqStart").addEventListener("click", aqOpenGame);
  document.getElementById("aqClose").addEventListener("click", () => {
    aqGame.classList.add("hidden");
    aqRenderPage();
  });
  if (typeof region3StagePages === "object") region3StagePages[24] = openArqon;
  aqRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-3-arqon.webp";
});
