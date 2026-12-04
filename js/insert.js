"use strict";

/* =========================================
   2-HUDUD 17-BOSQICH: INSERT METODI
   1) Matnni o‘qib, har bir gapni V / + / − / ? bilan belgilash
   2) Muhokama: «?» ga ZUKO javobi, «−» ga o‘z fikri
   3) Tushunishni tekshirish (3 savol)
   Belgilangan gaplar rasmdagi INSERT jadvali ustunlarida raqam bo‘lib chiqadi.
========================================= */

const INS_XP = 40;

const insMarks = [
  { id: "v", sign: "V", name: "Bilaman", color: "#23a653" },
  { id: "plus", sign: "+", name: "Yangi ma’lumot", color: "#2f6fd6" },
  { id: "minus", sign: "−", name: "Zid ma’lumot", color: "#d23a3a" },
  { id: "q", sign: "?", name: "Savolim bor", color: "#8a3fd1" },
];

const insSentences = [
  { text: "Microsoft Word — matn bilan ishlashga mo‘ljallangan dastur.", answer: "Word — matn protsessori: hujjat yaratish, tahrirlash va bezash uchun mo‘ljallangan dastur. Excel jadvallar, PowerPoint esa taqdimotlar uchun." },
  { text: "Unda matn yozish, tahrirlash va shakllantirish mumkin.", answer: "Shakllantirish (formatlash) — shrift, o‘lcham, rang, tekislash va oraliqlarni o‘zgartirish. Bular «Bosh sahifa» tabida." },
  { text: "Word’da jadval, rasm va diagramma joylashtirish mumkin.", answer: "Ularning barchasi «Qo‘shish» (Insert) tabida joylashgan: Jadval, Rasmlar, Diagramma, SmartArt." },
  { text: "Word hujjatlarini saqlash va chop etish mumkin.", answer: "Saqlash — Ctrl+S yoki Fayl → Saqlash; chop etish — Ctrl+P yoki Fayl → Chop etish." },
  { text: "Hujjatni boshqalar bilan almashish (ulashish) imkoniyati bor.", answer: "Hujjatni OneDrive’ga saqlab, «Ulashish» tugmasi orqali havola yuborish yoki elektron pochta orqali jo‘natish mumkin." },
  { text: "Word hujjatining standart kengaytmasi — .docx.", answer: "2007-yildan beri Word .docx formatida saqlaydi. Eski versiyalar .doc ishlatardi; .docx kichikroq va xavfsizroq." },
  { text: "Bir nechta kishi bitta Word hujjatini bir vaqtda tahrirlashi mumkin.", answer: "Ha, hujjat OneDrive yoki SharePoint’da saqlangan bo‘lsa, bir necha kishi uni bir vaqtda tahrirlay oladi va bir-birining kursorini ko‘radi." },
  { text: "Word hujjatini PDF formatida ham saqlash mumkin.", answer: "Fayl → Boshqacha saqlash → fayl turi «PDF». PDF hujjat istalgan qurilmada bir xil ko‘rinadi." },
];

const insCheck = [
  { q: "Word’da jadval va rasm qaysi tab orqali qo‘shiladi?", options: ["Bosh sahifa", "Qo‘shish", "Ko‘rinish", "Fayl"], answer: 1 },
  { q: "Word hujjatining standart kengaytmasi qaysi?", options: [".txt", ".xlsx", ".docx", ".pptx"], answer: 2 },
  { q: "Matnni «shakllantirish» deganda nima tushuniladi?", options: ["Faylni o‘chirish", "Shrift, rang, tekislashni o‘zgartirish", "Kompyuterni o‘chirish", "Internetga ulanish"], answer: 1 },
];

const INS_PHASES = ["O‘qish va belgilash", "Muhokama", "Tekshirish"];

/* Rasmdagi INSERT jadvali ustunlari (1280 × 720) */
const INS_COL_X = [[706, 818], [824, 938], [944, 1056], [1064, 1198]];
const INS_COL_Y = [482, 608];

const ins = {
  phase: 1,
  marks: {}, // sentence index -> mark id
  notes: {}, // sentence index -> o‘z fikri (−)
  checkAns: [null, null, null],
  finished: false,
  bestStars: 0,
};

const insPage = document.getElementById("insPage");
const insGame = document.getElementById("insGame");
const insBody = document.getElementById("insBody");
const insSteps = document.getElementById("insSteps");

function iEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function iBtn(cls, text, fn) {
  const b = iEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

/* ---------- Sahifa ---------- */

function openInsert() {
  hideRegionPages();
  modal.classList.add("hidden");
  insPage.classList.remove("hidden");
  insRenderCols();
}

function closeInsert() {
  insGame.classList.add("hidden");
  insPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

function insRenderCols() {
  const box = document.getElementById("insCols");
  box.replaceChildren();
  insMarks.forEach((mk, ci) => {
    const col = iEl("div", "ins-col");
    const [x1, x2] = INS_COL_X[ci];
    col.style.left = (x1 / 1280) * 100 + "%";
    col.style.width = ((x2 - x1) / 1280) * 100 + "%";
    col.style.top = (INS_COL_Y[0] / 720) * 100 + "%";
    col.style.height = ((INS_COL_Y[1] - INS_COL_Y[0]) / 720) * 100 + "%";
    insSentences.forEach((s, i) => {
      if (ins.marks[i] !== mk.id) return;
      const chip = iEl("span", "ins-chip", String(i + 1));
      chip.style.background = mk.color;
      chip.title = s.text;
      col.append(chip);
    });
    box.append(col);
  });
  const done = Object.keys(ins.marks).length;
  document.getElementById("insStart").textContent = ins.finished ? "↻ Qayta o‘qish" : done > 0 ? "▶ Davom ettirish (" + done + "/8)" : "▶ O‘qishni boshlash";
}

function insOpenGame() {
  if (ins.finished) {
    ins.marks = {};
    ins.notes = {};
    ins.checkAns = [null, null, null];
    ins.finished = false;
    ins.phase = 1;
  }
  insGame.classList.remove("hidden");
  insRender();
  document.getElementById("insClose").focus();
}

/* ---------- Chizish ---------- */

function insRender() {
  insSteps.replaceChildren();
  INS_PHASES.forEach((n, i) => {
    const s = iEl("div", "mission-step" + (i + 1 < ins.phase ? " done" : i + 1 === ins.phase ? " current" : " locked"));
    s.append(iEl("span", "mission-step-num", i + 1 < ins.phase ? "✓" : String(i + 1)), iEl("span", "mission-step-name", n));
    insSteps.append(s);
  });
  const counts = insMarks.map((mk) => mk.sign + " " + Object.values(ins.marks).filter((v) => v === mk.id).length).join("  ");
  insSteps.append(iEl("div", "mission-meta", counts));

  insBody.replaceChildren();
  insBody.scrollTop = 0;
  if (ins.phase === 1) insRenderRead();
  else if (ins.phase === 2) insRenderDiscuss();
  else insRenderCheck();
}

function insHeader(e, t, l) {
  insBody.append(iEl("div", "quiz-eyebrow", e));
  const h = iEl("h2", "quiz-title", t);
  h.id = "insTitle";
  insBody.append(h);
  if (l) insBody.append(iEl("p", "quiz-lead", l));
}

function insRenderRead() {
  insHeader("1-bosqich · O‘qish va belgilash", "📖 Microsoft Word haqida", "Har bir gapni o‘qing va o‘zingizga mos belgini tanlang. Bu yerda «noto‘g‘ri» javob yo‘q — muhimi, o‘z bilimingizni halol baholash!");
  const legend = iEl("div", "ins-legend");
  insMarks.forEach((mk) => {
    const l = iEl("span", "ins-legend-item", mk.sign + " — " + mk.name);
    l.style.borderColor = mk.color;
    l.style.color = mk.color;
    legend.append(l);
  });
  insBody.append(legend);

  const list = iEl("div", "ins-list");
  insSentences.forEach((s, i) => {
    const row = iEl("div", "ins-row" + (ins.marks[i] ? " marked" : ""));
    row.append(iEl("span", "ins-num", String(i + 1)), iEl("span", "ins-text", s.text));
    const btns = iEl("div", "ins-btns");
    insMarks.forEach((mk) => {
      const b = iBtn("ins-mark" + (ins.marks[i] === mk.id ? " on" : ""), mk.sign, () => {
        ins.marks[i] = mk.id;
        insRenderCols();
        insRender();
      });
      b.style.setProperty("--ins", mk.color);
      b.title = mk.name;
      b.setAttribute("aria-label", (i + 1) + "-gap: " + mk.name);
      b.setAttribute("aria-pressed", ins.marks[i] === mk.id ? "true" : "false");
      btns.append(b);
    });
    row.append(btns);
    list.append(row);
  });
  insBody.append(list);

  const left = insSentences.length - Object.keys(ins.marks).length;
  const row = iEl("div", "quiz-actions");
  const next = iBtn("quiz-btn quiz-btn-primary", left ? "Yana " + left + " ta gapni belgilang" : "2-bosqich: Muhokama →", () => {
    ins.phase = 2;
    insRender();
  });
  next.disabled = left > 0;
  row.append(next);
  insBody.append(row);
}

function insRenderDiscuss() {
  insHeader("2-bosqich · Muhokama", "INSERT jadvali bo‘yicha muhokama", null);
  const table = iEl("div", "ins-table");
  insMarks.forEach((mk) => {
    const col = iEl("div", "ins-tcol");
    const head = iEl("div", "ins-thead", mk.sign + " " + mk.name);
    head.style.background = mk.color;
    col.append(head);
    const items = insSentences.map((s, i) => ({ s, i })).filter((x) => ins.marks[x.i] === mk.id);
    if (!items.length) col.append(iEl("p", "ins-empty", "—"));
    items.forEach(({ s, i }) => {
      const card = iEl("div", "ins-item");
      card.append(iEl("p", "ins-item-text", i + 1 + ". " + s.text));
      if (mk.id === "q") card.append(iEl("p", "ins-answer", "🤖 ZUKO: " + s.answer));
      if (mk.id === "minus") {
        const ta = iEl("textarea", "mw-input ins-note");
        ta.rows = 2;
        ta.placeholder = "Avval qanday o‘ylagan edingiz?";
        ta.value = ins.notes[i] || "";
        ta.setAttribute("aria-label", i + 1 + "-gap bo‘yicha fikringiz");
        ta.addEventListener("input", () => (ins.notes[i] = ta.value));
        card.append(ta);
        card.append(iEl("p", "ins-answer", "🤖 ZUKO: " + s.answer));
      }
      col.append(card);
    });
    table.append(col);
  });
  insBody.append(table);
  const plus = Object.values(ins.marks).filter((v) => v === "plus").length;
  insBody.append(iEl("p", "mission-feedback ok", "📈 Siz bu matndan " + plus + " ta yangi ma’lumot oldingiz. «?» savollaringizga ZUKO javob berdi."));
  const row = iEl("div", "quiz-actions");
  row.append(
    iBtn("quiz-btn", "← Belgilarni o‘zgartirish", () => {
      ins.phase = 1;
      insRender();
    }),
    iBtn("quiz-btn quiz-btn-primary", "3-bosqich: Tekshirish →", () => {
      ins.phase = 3;
      insRender();
    })
  );
  insBody.append(row);
}

function insRenderCheck() {
  insHeader("3-bosqich · Tekshirish", "Matnni qanday tushundingiz?", "Har bir savolga bitta javob tanlang.");
  insCheck.forEach((item, qi) => {
    const box = iEl("div", "mission-question");
    box.append(iEl("p", "quiz-question", qi + 1 + ". " + item.q));
    const list = iEl("div", "quiz-options");
    item.options.forEach((t, k) => {
      const o = iBtn("quiz-option", "", () => {
        if (ins.checkAns[qi] !== null) return;
        ins.checkAns[qi] = k;
        insRender();
      });
      if (ins.checkAns[qi] !== null) {
        o.disabled = true;
        if (k === item.answer) o.classList.add("correct");
        else if (k === ins.checkAns[qi]) o.classList.add("wrong");
      }
      o.append(iEl("span", "quiz-letter", "ABCD"[k]), iEl("span", "quiz-option-text", t));
      list.append(o);
    });
    box.append(list);
    insBody.append(box);
  });

  if (ins.checkAns.every((a) => a !== null)) {
    const right = ins.checkAns.filter((a, i) => a === insCheck[i].answer).length;
    const stars = Math.max(1, right);
    insBody.append(iEl("p", "mission-feedback " + (right >= 2 ? "ok" : "bad"), "To‘g‘ri javoblar: " + right + " / 3 · Baho: " + "★".repeat(stars) + "☆".repeat(3 - stars)));
    const row = iEl("div", "quiz-actions");
    row.append(
      iBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
        const first = !ins.finished;
        ins.finished = true;
        ins.bestStars = Math.max(ins.bestStars, stars);
        if (first && window.playerStats) window.playerStats.xp += INS_XP;
        if (typeof completeRegion2Stage === "function") completeRegion2Stage(17, stars);
        insGame.classList.add("hidden");
        insRenderCols();
        if (first) showToast("🎉 INSERT metodi yakunlandi! " + "★".repeat(stars) + " · +" + INS_XP + " XP. 18-bosqich ochildi!", 5000);
      })
    );
    insBody.append(row);
  }
}

/* ---------- Ulash ---------- */

if (insPage) {
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: O‘qiyotganda o‘ylang — buni bilarmidim? Yangimi? Zidmi? Savolim bormi?",
      essence: "📘 INSERT: matnni o‘qish jarayonida o‘z bilimi va yangi ma’lumotlarni maxsus belgilar bilan belgilab borish.",
      legend: "V — bilaman · + — men uchun yangi · − — avvalgi bilganimga zid · ? — tushunmadim, savolim bor.",
      task: "📋 Matnni o‘qing va INSERT jadvaliga ma’lumotlarni mos belgilar bo‘yicha yozib chiqing.",
    };
    if (a === "back") return closeInsert();
    if (a === "start") return insOpenGame();
    showToast(msgs[a], 5000);
  };
  insPage.querySelectorAll("[data-ins-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.insAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.insAction);
      }
    });
  });
  document.getElementById("insStart").addEventListener("click", insOpenGame);
  document.getElementById("insClose").addEventListener("click", () => {
    insGame.classList.add("hidden");
    insRenderCols();
  });
  if (typeof region2StagePages === "object") region2StagePages[17] = openInsert;
  insRenderCols();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-insert.webp";
});
