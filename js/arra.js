"use strict";

/* =========================================
   2-HUDUD 13-BOSQICH: ARRA (JIGSAW) METODI
   1) Yo‘nalishlarni taqsimlash  2) Ekspert guruhlari
   3) Jamoaga o‘rgatish (tekshiruv)  4) Umumiy Word hujjati  5) Natija
========================================= */

const AR_XP = 50;

const arTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#8a3fd1", icon: "🟣" },
];

const arTopics = [
  {
    title: "Matnni formatlash",
    icon: "🅰️",
    lesson: [
      "Shrift turi, o‘lchami va rangi «Bosh sahifa» → «Shrift» guruhida o‘zgartiriladi.",
      "Qalin — Ctrl+B, kursiv — Ctrl+I, tagiga chizish — Ctrl+U.",
      "Sarlavhalar uchun tayyor «Sarlavha 1, 2» uslublaridan foydalanish qulay.",
    ],
    expert: [
      { q: "Matnni qalin qilish tugmalari:", options: ["Ctrl+I", "Ctrl+B", "Ctrl+U", "Ctrl+S"], answer: 1 },
      { q: "Shrift rangi qaysi tabda?", options: ["Qo‘shish", "Bosh sahifa", "Maket", "Ko‘rinish"], answer: 1 },
    ],
    check: { q: "Sarlavhalarni bir xil va tez bezash uchun nima ishlatiladi?", options: ["Tayyor uslublar (Sarlavha 1)", "Probel bilan surish", "Rasm qo‘yish", "Jadval"], answer: 0 },
  },
  {
    title: "Sahifa chegaralari va foni",
    icon: "📄",
    lesson: [
      "Sahifa chegarasi (ramka) va sahifa rangi «Dizayn» (Konstruktor) tabida joylashgan.",
      "«Sahifa chegaralari» oynasida ramka turi, rangi va qalinligi tanlanadi.",
      "«Sahifa rangi» butun sahifa fonini bo‘yaydi; suv belgisi (Watermark) ham shu yerda.",
    ],
    expert: [
      { q: "Sahifaga ramka qo‘yish buyrug‘i:", options: ["Sahifa chegaralari", "Hoshiyalar", "Ustunlar", "Kolontitul"], answer: 0 },
      { q: "Sahifa foni qayerda o‘zgartiriladi?", options: ["Havolalar", "Dizayn → Sahifa rangi", "Ko‘rib chiqish", "Fayl"], answer: 1 },
    ],
    check: { q: "Hujjat orqasiga «Namuna» kabi och yozuv qo‘yish nima deyiladi?", options: ["Kolontitul", "Suv belgisi (Watermark)", "Izoh", "WordArt"], answer: 1 },
  },
  {
    title: "Rasmlar va shakllar",
    icon: "🖼️",
    lesson: [
      "Rasm va shakllar «Qo‘shish» tabidan qo‘yiladi: Rasmlar, Shakllar, SmartArt.",
      "«Matn atrofida oqim» (Wrap Text) rasm va matn joylashuvini belgilaydi.",
      "Rasm burchagidagi nuqtalarni Shift bilan tortsa, nisbat buzilmay kattalashadi.",
    ],
    expert: [
      { q: "Rasm qaysi tabdan qo‘shiladi?", options: ["Qo‘shish", "Maket", "Bosh sahifa", "Ko‘rinish"], answer: 0 },
      { q: "Matn rasm atrofidan aylanib o‘tishi uchun:", options: ["Matn atrofida oqim", "Qatorlar oralig‘i", "Ro‘yxat", "Kolontitul"], answer: 0 },
    ],
    check: { q: "Rasmni nisbatini buzmasdan kattalashtirish uchun burchakni qaysi tugma bilan tortish kerak?", options: ["Ctrl", "Alt", "Shift", "Tab"], answer: 2 },
  },
  {
    title: "Jadval bilan ishlash",
    icon: "▦",
    lesson: [
      "Jadval «Qo‘shish» → «Jadval» orqali yaratiladi: satr va ustunlar soni tanlanadi.",
      "Bir nechta katakni bittaga aylantirish — «Kataklarni birlashtirish».",
      "Jadval oxirida Tab bosilsa, yangi satr qo‘shiladi.",
    ],
    expert: [
      { q: "Kataklarni bittaga aylantirish amali:", options: ["Bo‘lish", "Birlashtirish", "O‘chirish", "Saralash"], answer: 1 },
      { q: "Jadval qaysi tab orqali qo‘shiladi?", options: ["Qo‘shish", "Dizayn", "Havolalar", "Fayl"], answer: 0 },
    ],
    check: { q: "Jadvalning oxirgi katagida qaysi tugma bosilsa, yangi satr qo‘shiladi?", options: ["Enter", "Tab", "Esc", "Shift"], answer: 1 },
  },
];

const AR_PHASES = ["Taqsimlash", "Ekspert guruhlari", "Jamoaga o‘rgatish", "Umumiy hujjat", "Natija"];

const ar = {
  phase: 1,
  doneUpTo: 0,
  members: [["", "", "", ""], ["", "", "", ""]],
  topic: 0,
  expertQ: 0,
  expertTries: [[], [], [], []],
  expertScore: [0, 0, 0, 0],
  team: 0,
  checkScore: [[null, null, null, null], [null, null, null, null]],
  doc: ["", ""],
  docChecks: [{}, {}],
  finished: false,
};

const arraPage = document.getElementById("arraPage");
const arraGame = document.getElementById("arraGame");
const arBody = document.getElementById("arBody");
const arSteps = document.getElementById("arSteps");

function aEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function aBtn(cls, text, fn) {
  const b = aEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function arName(t, i) {
  return ar.members[t][i].trim() || i + 1 + "-a’zo";
}

/* Ball: ekspert (har to‘g‘ri 1-urinish 2 ball, 8 tadan → max 16, ikkala jamoaga), o‘rgatish 4×3=12, hujjat 4×3=12 */
function arTeach(t) {
  return ar.checkScore[t].reduce((a, b) => a + (b || 0), 0);
}

function arDoc(t) {
  const c = ar.docChecks[t];
  return ["format", "page", "image", "table"].filter((k) => c[k]).length * 3;
}

function arExpert() {
  return ar.expertScore.reduce((a, b) => a + b, 0);
}

function arTotal(t) {
  return arExpert() + arTeach(t) + arDoc(t);
}

/* ---------- Sahifa ---------- */

function openArra() {
  hideRegionPages();
  modal.classList.add("hidden");
  arraPage.classList.remove("hidden");
  arRenderPage();
}

function closeArra() {
  arraGame.classList.add("hidden");
  arraPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

function arRenderPage() {
  [0, 1].forEach((t) => {
    const el = document.getElementById("arScore" + t);
    el.textContent = arTotal(t) + " ball";
    el.style.background = arTeams[t].color;
  });
  const marks = document.getElementById("arMarks");
  marks.replaceChildren();
  if (ar.doneUpTo >= 2) {
    [[520, 625], [745, 625], [968, 625], [1192, 625]].forEach(([x, y]) => {
      const b = aEl("span", "r1-badge done", "✓");
      b.style.left = (x / 1671) * 100 + "%";
      b.style.top = (y / 941) * 100 + "%";
      marks.append(b);
    });
  }
  document.getElementById("arStart").textContent = ar.finished ? "↻ Qayta o‘tkazish" : ar.doneUpTo > 0 ? "▶ Davom ettirish" : "▶ Arra metodini boshlash";
}

function arOpenGame() {
  if (ar.finished) arReset();
  ar.phase = Math.min(ar.doneUpTo + 1, 5);
  arraGame.classList.remove("hidden");
  arRender();
  document.getElementById("arClose").focus();
}

function arReset() {
  ar.phase = 1;
  ar.doneUpTo = 0;
  ar.topic = 0;
  ar.expertQ = 0;
  ar.expertTries = [[], [], [], []];
  ar.expertScore = [0, 0, 0, 0];
  ar.team = 0;
  ar.checkScore = [[null, null, null, null], [null, null, null, null]];
  ar.doc = ["", ""];
  ar.docChecks = [{}, {}];
  ar.finished = false;
}

function arNext() {
  ar.doneUpTo = Math.max(ar.doneUpTo, ar.phase);
  ar.phase += 1;
  ar.team = 0;
  ar.topic = 0;
  ar.expertQ = 0;
  arRenderPage();
  arRender();
}

function arRenderSteps() {
  arSteps.replaceChildren();
  AR_PHASES.forEach((name, i) => {
    const n = i + 1;
    const s = aEl("div", "mission-step" + (n <= ar.doneUpTo ? " done" : n === ar.phase ? " current" : " locked"));
    s.append(aEl("span", "mission-step-num", n <= ar.doneUpTo ? "✓" : String(n)), aEl("span", "mission-step-name", name));
    arSteps.append(s);
  });
  arSteps.append(aEl("div", "mission-meta", arTeams.map((t, i) => t.icon + " " + arTotal(i)).join("  ·  ")));
}

function arHeader(eyebrow, title, lead) {
  arBody.append(aEl("div", "quiz-eyebrow", eyebrow));
  const h = aEl("h2", "quiz-title", title);
  h.id = "arTitle";
  arBody.append(h);
  if (lead) arBody.append(aEl("p", "quiz-lead", lead));
}

function arRender() {
  arRenderSteps();
  arBody.replaceChildren();
  arBody.scrollTop = 0;
  [null, arRenderSplit, arRenderExpert, arRenderTeach, arRenderDoc, arRenderResult][ar.phase]();
}

/* ---------- 1. Taqsimlash ---------- */

function arRenderSplit() {
  arHeader("1-bosqich · Taqsimlash", "Har bir a’zoga yo‘nalish bering", "Har bir jamoada 4 kishi bo‘ladi. Ismlarni yozing — har biri bitta yo‘nalish bo‘yicha «ekspert» bo‘ladi.");
  const grid = aEl("div", "ar-split");
  [0, 1].forEach((t) => {
    const col = aEl("div", "ar-team-col");
    col.style.borderColor = arTeams[t].color;
    const h = aEl("h3", "", arTeams[t].icon + " " + arTeams[t].name);
    h.style.color = arTeams[t].color;
    col.append(h);
    arTopics.forEach((tp, i) => {
      const row = aEl("label", "ar-member");
      row.append(aEl("span", "ar-member-topic", tp.icon + " " + tp.title));
      const inp = aEl("input", "mw-input");
      inp.placeholder = i + 1 + "-a’zo ismi";
      inp.maxLength = 24;
      inp.value = ar.members[t][i];
      inp.addEventListener("input", () => (ar.members[t][i] = inp.value));
      row.append(inp);
      col.append(row);
    });
    grid.append(col);
  });
  arBody.append(grid);
  arBody.append(aEl("p", "tz-help", "Ism yozilmasa, «1-a’zo», «2-a’zo»… deb ko‘rsatiladi. Kam odam bo‘lsa, bir o‘quvchi ikki yo‘nalishni olishi mumkin."));
  const row = aEl("div", "quiz-actions");
  row.append(aBtn("quiz-btn quiz-btn-primary", "2-bosqich: Ekspert guruhlari →", arNext));
  arBody.append(row);
}

/* ---------- 2. Ekspert guruhlari ---------- */

function arRenderExpert() {
  const tp = arTopics[ar.topic];
  arHeader(
    "2-bosqich · Ekspert guruhi " + (ar.topic + 1) + " / 4",
    tp.icon + " " + tp.title,
    "Ekspertlar: " + arName(0, ar.topic) + " (" + arTeams[0].name + ") va " + arName(1, ar.topic) + " (" + arTeams[1].name + "). Birga o‘qing va savollarga javob bering."
  );
  const card = aEl("div", "mission-paper ar-lesson");
  card.append(aEl("h4", "", "📘 Qisqa dars"));
  const ul = aEl("ul", "");
  tp.lesson.forEach((l) => ul.append(aEl("li", "", l)));
  card.append(ul);
  arBody.append(card);

  const qi = ar.expertQ;
  const item = tp.expert[qi];
  const tries = (ar.expertTries[ar.topic][qi] = ar.expertTries[ar.topic][qi] || []);
  const solved = tries.includes(item.answer);
  const box = aEl("div", "mission-question");
  box.append(aEl("p", "mission-counter", "Ekspert savoli " + (qi + 1) + " / 2"));
  box.append(aEl("p", "quiz-question", item.q));
  const list = aEl("div", "quiz-options");
  item.options.forEach((text, k) => {
    const o = aBtn("quiz-option", "", () => {
      if (solved || tries.includes(k)) return;
      tries.push(k);
      if (k === item.answer && tries.length === 1) ar.expertScore[ar.topic] += 2;
      showToast(k === item.answer ? "✅ To‘g‘ri!" : "✗ Noto‘g‘ri — darsni qayta o‘qing.", 1600);
      arRender();
    });
    if (tries.includes(k)) {
      o.classList.add(k === item.answer ? "correct" : "wrong");
      o.disabled = true;
    }
    if (solved) o.disabled = true;
    o.append(aEl("span", "quiz-letter", "ABCD"[k]), aEl("span", "quiz-option-text", text));
    list.append(o);
  });
  box.append(list);
  arBody.append(box);

  if (solved) {
    const last = qi === 1 && ar.topic === 3;
    const row = aEl("div", "quiz-actions");
    row.append(
      aBtn("quiz-btn quiz-btn-primary", last ? "3-bosqich: Jamoaga o‘rgatish →" : qi === 0 ? "Keyingi savol →" : "Keyingi ekspert guruhi →", () => {
        if (qi === 0) ar.expertQ = 1;
        else if (!last) {
          ar.topic += 1;
          ar.expertQ = 0;
        } else return arNext();
        arRender();
      })
    );
    arBody.append(row);
  }
}

/* ---------- 3. Jamoaga o‘rgatish ---------- */

function arRenderTeach() {
  const t = ar.team;
  const i = ar.topic;
  const tp = arTopics[i];
  arHeader(
    "3-bosqich · " + arTeams[t].name,
    "Ekspert o‘rgatadi — jamoa javob beradi",
    "Ekspert " + arName(t, i) + " «" + tp.title + "» bo‘yicha jamoasiga tushuntiradi. So‘ng savolga ekspert EMAS, boshqa a’zo javob beradi. To‘g‘ri — 3 ball."
  );
  const banner = aEl("div", "es-turn-team tbl-banner", arTeams[t].icon + " " + arTeams[t].name + " · " + tp.icon + " " + tp.title + " (" + (i + 1) + " / 4)");
  banner.style.borderColor = arTeams[t].color;
  banner.style.color = arTeams[t].color;
  arBody.append(banner);

  const tip = aEl("details", "mw-hint ar-tip");
  tip.append(aEl("summary", "", "📘 Ekspert eslatmasi (tushuntirish uchun)"));
  tp.lesson.forEach((l) => tip.append(aEl("p", "", "• " + l)));
  arBody.append(tip);

  const item = tp.check;
  const res = ar.checkScore[t][i];
  const box = aEl("div", "mission-question");
  box.append(aEl("p", "quiz-question", item.q));
  const list = aEl("div", "quiz-options");
  item.options.forEach((text, k) => {
    const o = aBtn("quiz-option", "", () => {
      if (res !== null) return;
      ar.checkScore[t][i] = k === item.answer ? 3 : 0;
      ar.lastPick = k;
      showToast(k === item.answer ? "✅ To‘g‘ri! Ekspert yaxshi tushuntirdi. +3" : "✗ Noto‘g‘ri. To‘g‘ri javob: " + item.options[item.answer], 2600);
      arRenderPage();
      arRender();
    });
    if (res !== null) {
      o.disabled = true;
      if (k === item.answer) o.classList.add("correct");
      else if (k === ar.lastPick) o.classList.add("wrong");
    }
    o.append(aEl("span", "quiz-letter", "ABCD"[k]), aEl("span", "quiz-option-text", text));
    list.append(o);
  });
  box.append(list);
  arBody.append(box);

  if (res !== null) {
    const lastTopic = i === 3;
    const row = aEl("div", "quiz-actions");
    row.append(
      aBtn("quiz-btn quiz-btn-primary", lastTopic ? (t === 0 ? "2-jamoa navbati →" : "4-bosqich: Umumiy hujjat →") : "Keyingi ekspert →", () => {
        if (!lastTopic) ar.topic += 1;
        else if (t === 0) {
          ar.team = 1;
          ar.topic = 0;
        } else return arNext();
        arRender();
      })
    );
    arBody.append(row);
  }
}

/* ---------- 4. Umumiy hujjat ---------- */

const AR_DOC_START =
  "<p>bizning jamoa hujjati</p>" +
  "<p>Bu hujjatda Word dasturida o‘rgangan imkoniyatlarimizni qo‘lladik.</p>";

function arRenderDoc() {
  const t = ar.team;
  arHeader("4-bosqich · Umumiy hujjat", arTeams[t].icon + " " + arTeams[t].name + ": hujjatni bezang", "Har bir ekspert o‘z yo‘nalishini qo‘llaydi. Har bir bajarilgan yo‘nalish — 3 ball.");

  const wrap = aEl("div", "mw-wrap");
  const mw = aEl("div", "mw");
  const tb = aEl("div", "mw-titlebar");
  tb.append(aEl("span", "mw-logo", "W"), aEl("span", "mw-docname", t + 1 + "-jamoa_bezatilgan.docx"), aEl("span", "mw-app", " — Word"));
  mw.append(tb);
  const ribbon = aEl("div", "mw-ribbon");
  const tool = (label, title, fn, cls) => {
    const b = aBtn("mw-btn " + (cls || ""), label, fn);
    b.title = title;
    b.setAttribute("aria-label", title);
    b.addEventListener("mousedown", (e) => e.preventDefault());
    return b;
  };
  const page = aEl("div", "mw-page ar-doc");
  const exec = (cmd) => {
    const sel = window.getSelection();
    if (!sel.rangeCount || !page.contains(sel.anchorNode)) return showToast("Avval hujjatdagi matnni belgilang.");
    document.execCommand(cmd, false, null);
    update();
  };
  ribbon.append(
    tool("B", "Qalin", () => exec("bold"), "mw-b"),
    tool("≡", "Markazga tekislash", () => exec("justifyCenter")),
    tool("A", "Matn rangi: ko‘k", () => {
      const sel = window.getSelection();
      if (!sel.rangeCount || !page.contains(sel.anchorNode) || !sel.toString().trim()) return showToast("Avval matnni belgilang.");
      document.execCommand("foreColor", false, "#1f4fb5");
      update();
    }, "tz-color"),
    aEl("span", "mw-sep"),
    tool("▢ Chegara", "Sahifa chegarasi (ramka)", () => {
      page.classList.toggle("ar-border");
      update();
    }),
    tool("🎨 Fon", "Sahifa rangi (fon)", () => {
      page.classList.toggle("ar-bg");
      update();
    }),
    aEl("span", "mw-sep"),
    tool("🖼 Rasm", "Rasm qo‘shish", () => {
      page.insertAdjacentHTML("beforeend", '<p class="tz-img" contenteditable="false">🖼️ Rasm</p><p><br></p>');
      update();
    }),
    tool("⬟ Shakl", "Shakl qo‘shish", () => {
      page.insertAdjacentHTML("beforeend", '<p class="ar-shape" contenteditable="false">★</p><p><br></p>');
      update();
    }),
    tool("▦ Jadval", "Jadval qo‘shish", () => {
      page.insertAdjacentHTML("beforeend", '<table class="tz-table"><tr><td>Ism</td><td>Yo‘nalish</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td></tr></table><p><br></p>');
      update();
    })
  );
  mw.append(ribbon);
  const pw = aEl("div", "mw-page-wrap");
  page.contentEditable = "true";
  page.spellcheck = false;
  page.setAttribute("role", "textbox");
  page.setAttribute("aria-multiline", "true");
  page.setAttribute("aria-label", "Umumiy hujjat");
  page.innerHTML = ar.doc[t] || AR_DOC_START;
  if (ar.doc[t] && ar.docChecks[t].pageStyle) page.classList.add(...ar.docChecks[t].pageStyle);
  pw.append(page);
  mw.append(pw);
  wrap.append(mw);

  const side = aEl("aside", "mw-side");
  side.append(aEl("h3", "mw-side-title", "To‘rt yo‘nalish"));
  const list = aEl("ul", "mw-checklist");
  side.append(list);
  const next = aBtn("quiz-btn quiz-btn-primary mw-next", t === 0 ? "Topshirish → 2-jamoa" : "Topshirish → Natija", () => {
    ar.doc[t] = page.innerHTML;
    showToast("📄 " + arTeams[t].name + ": hujjat uchun " + arDoc(t) + " / 12 ball.", 2600);
    arRenderPage();
    if (t === 0) {
      ar.team = 1;
      arRender();
    } else arNext();
  });
  side.append(next);
  wrap.append(side);
  arBody.append(wrap);

  const update = () => {
    ar.doc[t] = page.innerHTML;
    const first = page.querySelector("p");
    let bold = false;
    if (first && first.textContent.trim()) {
      bold = [...first.querySelectorAll("b, strong")].some((b) => b.textContent.trim().length >= 3) || parseInt(getComputedStyle(first).fontWeight, 10) >= 600;
    }
    const c = {
      format: bold && first && getComputedStyle(first).textAlign === "center" && Boolean(page.querySelector("font[color], [style*='color']")),
      page: page.classList.contains("ar-border") && page.classList.contains("ar-bg"),
      image: Boolean(page.querySelector(".tz-img")) && Boolean(page.querySelector(".ar-shape")),
      table: Boolean(page.querySelector("table")),
    };
    ar.docChecks[t] = c;
    ar.docChecks[t].pageStyle = [...page.classList].filter((x) => x.startsWith("ar-") && x !== "ar-doc");
    list.replaceChildren();
    [
      [c.format, arTopics[0].icon + " Sarlavha qalin, markazda; biror matn rangli (" + arName(t, 0) + ")"],
      [c.page, arTopics[1].icon + " Sahifa chegarasi va foni qo‘yilgan (" + arName(t, 1) + ")"],
      [c.image, arTopics[2].icon + " Rasm va shakl qo‘shilgan (" + arName(t, 2) + ")"],
      [c.table, arTopics[3].icon + " Jadval qo‘shilgan (" + arName(t, 3) + ")"],
    ].forEach(([ok, text]) => {
      const li = aEl("li", ok ? "ok" : "");
      li.append(aEl("span", "mw-check", ok ? "✓" : "○"), aEl("span", "", text));
      list.append(li);
    });
    arRenderSteps();
  };
  page.addEventListener("input", update);
  page.addEventListener("paste", (e) => {
    e.preventDefault();
    document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain"));
  });
  document.execCommand("defaultParagraphSeparator", false, "p");
  update();
}

/* ---------- 5. Natija ---------- */

function arRenderResult() {
  const totals = [arTotal(0), arTotal(1)];
  const w = totals[0] === totals[1] ? -1 : totals[0] > totals[1] ? 0 : 1;
  arHeader("5-bosqich · Natija", w < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + arTeams[w].name + "»", "Har bir o‘quvchi ham o‘rgandi, ham boshqalarga o‘rgatdi.");
  const table = aEl("table", "quiz-scale es-results");
  const hr = aEl("tr");
  ["Bosqich", arTeams[0].icon + " " + arTeams[0].name, arTeams[1].icon + " " + arTeams[1].name].forEach((x) => hr.append(aEl("th", "", x)));
  table.append(hr);
  [
    ["Ekspert guruhlari (16, umumiy)", arExpert(), arExpert()],
    ["Jamoaga o‘rgatish (12)", arTeach(0), arTeach(1)],
    ["Umumiy hujjat (12)", arDoc(0), arDoc(1)],
    ["Jami (40)", totals[0], totals[1]],
  ].forEach((r) => {
    const tr = aEl("tr");
    r.forEach((x) => tr.append(aEl("td", "", String(x))));
    table.append(tr);
  });
  arBody.append(table);

  const weak = [];
  [0, 1].forEach((t) =>
    arTopics.forEach((tp, i) => {
      if (ar.checkScore[t][i] === 0) weak.push(arTeams[t].name + ": «" + tp.title + "» (ekspert " + arName(t, i) + ")");
    })
  );
  arBody.append(
    aEl(
      "p",
      "mission-feedback " + (weak.length ? "bad" : "ok"),
      weak.length ? "🔁 Qayta tushuntirish kerak: " + weak.join("; ") + "." : "✓ Barcha ekspertlar o‘z jamoasiga muvaffaqiyatli o‘rgatdi!"
    )
  );

  const best = Math.max(...totals);
  const stars = best >= 34 ? 3 : best >= 24 ? 2 : 1;
  const row = aEl("div", "quiz-actions");
  row.append(
    aBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
      const first = !ar.finished;
      ar.finished = true;
      ar.doneUpTo = 5;
      if (first && window.playerStats) window.playerStats.xp += AR_XP;
      if (typeof completeRegion2Stage === "function") completeRegion2Stage(13, stars);
      arRenderPage();
      arraGame.classList.add("hidden");
      if (first) showToast("🎉 Arra metodi yakunlandi! " + "★".repeat(stars) + " · +" + AR_XP + " XP. 14-bosqich ochildi!", 5000);
    })
  );
  arBody.append(row);
}

/* ---------- Ulash ---------- */

if (arraPage) {
  const run = (a) => {
    switch (a) {
      case "home":
        goHome();
        break;
      case "back":
        closeArra();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Siz o‘z yo‘nalishingiz bo‘yicha EKSPERTsiz! Yaxshi o‘rganing — jamoangiz sizga ishonadi.", 4500);
        break;
      case "method":
        showToast("🧩 Arra (Jigsaw): har kim mavzuning bir qismini o‘rganadi, ekspertlar bilan muhokama qiladi va jamoasiga o‘rgatadi.", 5000);
        break;
      case "rules":
        showToast("📜 1) jamoalar 2) yo‘nalish taqsimlash 3) ekspert guruhi 4) jamoaga o‘rgatish 5) umumiy Word hujjati.", 5000);
        break;
      case "goal":
        showToast("🎯 Natija: har bir o‘quvchi ham o‘rganadi, ham o‘rgatadi — hamkorlik va amaliy ko‘nikma rivojlanadi.", 4500);
        break;
    }
  };
  arraPage.querySelectorAll("[data-ar-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.arAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.arAction);
      }
    });
  });
  arraPage.querySelectorAll("[data-ar-topic]").forEach((el) => {
    el.addEventListener("click", () => {
      const tp = arTopics[Number(el.dataset.arTopic)];
      showToast(tp.icon + " " + tp.title + ": " + tp.lesson[0], 5000);
    });
  });
  arraPage.querySelectorAll("[data-ar-team]").forEach((el) => {
    el.addEventListener("click", () => {
      const t = Number(el.dataset.arTeam);
      showToast(arTeams[t].icon + " " + arTeams[t].name + ": " + arTotal(t) + " ball. Ekspertlar: " + arTopics.map((_, i) => arName(t, i)).join(", "), 5000);
    });
  });
  document.getElementById("arStart").addEventListener("click", arOpenGame);
  document.getElementById("arClose").addEventListener("click", () => {
    arraGame.classList.add("hidden");
    arRenderPage();
  });
  if (typeof region2StagePages === "object") region2StagePages[13] = openArra;
  arRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-arra.webp";
});
