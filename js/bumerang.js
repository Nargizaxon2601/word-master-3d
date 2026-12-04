"use strict";

/* =========================================
   2-HUDUD 18-BOSQICH: BUMERANG METODI
   1) Kartochkalar tarqatiladi (har jamoaga 4 ta)  2) Javob tayyorlanadi
   3) Kartochkalar raqibga uzatiladi  4) Raqib tekshiradi va izohlaydi
   5) Kartochkalar qaytadi — jamoa rozi bo‘ladi yoki himoya qiladi
   Ballar haqiqatga qarab: to‘g‘ri javob +2, to‘g‘ri tekshiruv +2,
   asosli himoya +2, xatoni tan olish +1, asossiz himoya −1.
========================================= */

const BM_XP = 40;

const bmTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#c8323c", icon: "🔴" },
];

const bmCards = [
  [
    { q: "Matnni markazga tekislash tugmalari?", options: ["Ctrl+L", "Ctrl+E", "Ctrl+R", "Ctrl+J"], answer: 1 },
    { q: "Sahifa raqami qaysi tabdan qo‘yiladi?", options: ["Qo‘shish", "Maket", "Havolalar", "Ko‘rinish"], answer: 0 },
    { q: "Matnni ikki ustunga ajratish buyrug‘i qayerda?", options: ["Dizayn → Rang", "Maket → Ustunlar", "Qo‘shish → Jadval", "Fayl → Saqlash"], answer: 1 },
    { q: "Oxirgi amalni bekor qilish tugmalari?", options: ["Ctrl+Y", "Ctrl+X", "Ctrl+Z", "Ctrl+Q"], answer: 2 },
  ],
  [
    { q: "Mundarija avtomatik yaratilishi uchun sarlavhalarga nima beriladi?", options: ["Qalin shrift", "Sarlavha uslubi (Heading)", "Qizil rang", "Katta o‘lcham"], answer: 1 },
    { q: "Hujjatni PDF qilib saqlash qayerda?", options: ["Fayl → Boshqacha saqlash", "Qo‘shish → PDF", "Maket → PDF", "Ko‘rib chiqish → PDF"], answer: 0 },
    { q: "Sahifa chegarasi (ramka) qaysi tabda?", options: ["Bosh sahifa", "Havolalar", "Dizayn", "Qo‘shish"], answer: 2 },
    { q: "Matnni topib almashtirish tugmalari?", options: ["Ctrl+F", "Ctrl+H", "Ctrl+G", "Ctrl+K"], answer: 1 },
  ],
];

const BM_PHASES = ["Tarqatish", "Javob tayyorlash", "Uzatish", "Tekshirish", "Himoya"];

const bm = {
  phase: 1,
  doneUpTo: 0,
  team: 0,
  answers: [[null, null, null, null], [null, null, null, null]],
  verdicts: [[null, null, null, null], [null, null, null, null]], // raqib bahosi: "ok" | "bad"
  suggest: [[null, null, null, null], [null, null, null, null]],
  defense: [[null, null, null, null], [null, null, null, null]], // "accept" | "defend"
  scores: [0, 0],
  log: [[], []],
  finished: false,
};

const bmPage = document.getElementById("bmPage");
const bmGame = document.getElementById("bmGame");
const bmBody = document.getElementById("bmBody");
const bmSteps = document.getElementById("bmSteps");

function mEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function mBtn(cls, text, fn) {
  const b = mEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function bmIsRight(owner, i) {
  return bm.answers[owner][i] === bmCards[owner][i].answer;
}

/* ---------- Sahifa ---------- */

function openBumerang() {
  hideRegionPages();
  modal.classList.add("hidden");
  bmPage.classList.remove("hidden");
  bmRenderPage();
}

function closeBumerang() {
  bmGame.classList.add("hidden");
  bmPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

function bmRenderPage() {
  [0, 1].forEach((t) => (document.getElementById("bmScore" + t).textContent = bm.scores[t] + " ball"));
  const marks = document.getElementById("bmMarks");
  marks.replaceChildren();
  [140, 402, 652, 890, 1146].forEach((x, i) => {
    if (i + 1 > bm.doneUpTo) return;
    const b = mEl("span", "r1-badge done", "✓");
    b.style.left = (x / 1280) * 100 + "%";
    b.style.top = (552 / 720) * 100 + "%";
    marks.append(b);
  });
  document.getElementById("bmStart").textContent = bm.finished ? "↻ Qayta" : bm.doneUpTo > 0 ? "▶ Davom" : "▶ Boshlash";
}

function bmOpenGame() {
  if (bm.finished) bmReset();
  bm.phase = Math.min(bm.doneUpTo + 1, 5);
  bm.team = 0;
  bmGame.classList.remove("hidden");
  bmRender();
  document.getElementById("bmClose").focus();
}

function bmReset() {
  bm.phase = 1;
  bm.doneUpTo = 0;
  bm.team = 0;
  bm.answers = [[null, null, null, null], [null, null, null, null]];
  bm.verdicts = [[null, null, null, null], [null, null, null, null]];
  bm.suggest = [[null, null, null, null], [null, null, null, null]];
  bm.defense = [[null, null, null, null], [null, null, null, null]];
  bm.scores = [0, 0];
  bm.log = [[], []];
  bm.finished = false;
}

function bmNextPhase() {
  bm.doneUpTo = Math.max(bm.doneUpTo, bm.phase);
  bm.phase += 1;
  bm.team = 0;
  bmRenderPage();
  bmRender();
}

/* ---------- Chizish ---------- */

function bmRender() {
  bmSteps.replaceChildren();
  BM_PHASES.forEach((n, i) => {
    const k = i + 1;
    const s = mEl("div", "mission-step" + (k <= bm.doneUpTo ? " done" : k === bm.phase ? " current" : " locked"));
    s.append(mEl("span", "mission-step-num", k <= bm.doneUpTo ? "✓" : String(k)), mEl("span", "mission-step-name", n));
    bmSteps.append(s);
  });
  bmSteps.append(mEl("div", "mission-meta", bmTeams.map((t, i) => t.icon + " " + bm.scores[i]).join("  ·  ")));
  bmBody.replaceChildren();
  bmBody.scrollTop = 0;
  [null, bmRenderDeal, bmRenderAnswer, bmRenderPass, bmRenderCheck, bmRenderDefend][bm.phase]();
}

function bmHeader(e, t, l) {
  bmBody.append(mEl("div", "quiz-eyebrow", e));
  const h = mEl("h2", "quiz-title", t);
  h.id = "bmTitle";
  bmBody.append(h);
  if (l) bmBody.append(mEl("p", "quiz-lead", l));
}

function bmBanner(t, text) {
  const b = mEl("div", "es-turn-team tbl-banner", bmTeams[t].icon + " " + bmTeams[t].name + " — " + text);
  b.style.borderColor = bmTeams[t].color;
  b.style.color = bmTeams[t].color;
  return b;
}

/* 1. Tarqatish */
function bmRenderDeal() {
  bmHeader("1-bosqich · Tarqatish", "Har bir jamoaga 4 ta kartochka", "Kartochkalarda savol va topshiriqlar yozilgan. Ularni ko‘rib chiqing — keyingi bosqichda javob tayyorlaysiz.");
  const grid = mEl("div", "bm-decks");
  [0, 1].forEach((t) => {
    const deck = mEl("div", "bm-deck");
    deck.style.borderColor = bmTeams[t].color;
    const h = mEl("h3", "", bmTeams[t].icon + " " + bmTeams[t].name);
    h.style.color = bmTeams[t].color;
    deck.append(h);
    bmCards[t].forEach((c, i) => {
      const card = mEl("div", "bm-card bm-deal");
      card.style.animationDelay = i * 0.12 + "s";
      card.style.borderColor = bmTeams[t].color;
      card.append(mEl("span", "bm-card-num", "?" + (i + 1)), mEl("span", "", c.q));
      deck.append(card);
    });
    grid.append(deck);
  });
  bmBody.append(grid);
  const row = mEl("div", "quiz-actions");
  row.append(mBtn("quiz-btn quiz-btn-primary", "2-bosqich: Javob tayyorlash →", bmNextPhase));
  bmBody.append(row);
}

/* 2. Javob tayyorlash */
function bmRenderAnswer() {
  const t = bm.team;
  bmHeader("2-bosqich · Javob tayyorlash", "Muhokama qilib, javob tanlang", "Jamoa ichida maslahatlashing. Har bir to‘g‘ri javob: +2 ball (natija tekshiruvdan keyin ochiladi).");
  bmBody.append(bmBanner(t, "o‘z kartochkalariga javob bermoqda"));
  bmCards[t].forEach((c, i) => {
    const box = mEl("div", "mission-question bm-q");
    box.append(mEl("p", "quiz-question", i + 1 + ". " + c.q));
    const list = mEl("div", "quiz-options bm-opts");
    c.options.forEach((o, k) => {
      const b = mBtn("quiz-option" + (bm.answers[t][i] === k ? " selected" : ""), "", () => {
        bm.answers[t][i] = k;
        bmRender();
      });
      b.append(mEl("span", "quiz-letter", "ABCD"[k]), mEl("span", "quiz-option-text", o));
      list.append(b);
    });
    box.append(list);
    bmBody.append(box);
  });
  const left = bm.answers[t].filter((a) => a === null).length;
  const row = mEl("div", "quiz-actions");
  const next = mBtn("quiz-btn quiz-btn-primary", left ? "Yana " + left + " ta javob kerak" : t === 0 ? "Navbat: " + bmTeams[1].name + " →" : "3-bosqich: Uzatish →", () => {
    if (t === 0) {
      bm.team = 1;
      bmRender();
    } else bmNextPhase();
  });
  next.disabled = left > 0;
  row.append(next);
  bmBody.append(row);
}

/* 3. Uzatish */
function bmRenderPass() {
  bmHeader("3-bosqich · Uzatish", "🪃 Kartochkalar boshqa jamoaga uchmoqda!", "Endi har bir jamoa raqibning javoblarini tekshiradi.");
  const anim = mEl("div", "bm-pass");
  const a = mEl("div", "bm-stack bm-fly-right", "🔵 4 ta kartochka →");
  const b = mEl("div", "bm-stack bm-fly-left", "← 4 ta kartochka 🔴");
  anim.append(a, mEl("div", "bm-boomerang", "🪃"), b);
  bmBody.append(anim);
  const row = mEl("div", "quiz-actions");
  row.append(mBtn("quiz-btn quiz-btn-primary", "4-bosqich: Tekshirish →", bmNextPhase));
  bmBody.append(row);
}

/* 4. Tekshirish */
function bmRenderCheck() {
  const checker = bm.team;
  const owner = 1 - checker;
  bmHeader("4-bosqich · Tekshirish va izoh", "Raqib javoblarini baholang", "Har bir javob to‘g‘rimi? Xato desangiz — to‘g‘ri variantni taklif qiling. To‘g‘ri baho: +2 ball.");
  bmBody.append(bmBanner(checker, "«" + bmTeams[owner].name + "» kartochkalarini tekshirmoqda"));
  bmCards[owner].forEach((c, i) => {
    const card = mEl("div", "bm-check");
    card.append(mEl("p", "quiz-question", i + 1 + ". " + c.q));
    card.append(mEl("p", "bm-their", "Ularning javobi: " + "ABCD"[bm.answers[owner][i]] + ") " + c.options[bm.answers[owner][i]]));
    const row = mEl("div", "bm-verdict");
    const v = bm.verdicts[owner][i];
    row.append(
      mBtn("bm-vbtn ok" + (v === "ok" ? " on" : ""), "✓ To‘g‘ri", () => {
        bm.verdicts[owner][i] = "ok";
        bm.suggest[owner][i] = null;
        bmRender();
      }),
      mBtn("bm-vbtn bad" + (v === "bad" ? " on" : ""), "✗ Xato", () => {
        bm.verdicts[owner][i] = "bad";
        bmRender();
      })
    );
    card.append(row);
    if (v === "bad") {
      const sug = mEl("div", "bm-suggest");
      sug.append(mEl("span", "", "To‘g‘ri javob, sizningcha:"));
      c.options.forEach((o, k) => {
        if (k === bm.answers[owner][i]) return;
        sug.append(
          mBtn("mission-chip" + (bm.suggest[owner][i] === k ? " picked" : ""), "ABCD"[k] + ") " + o, () => {
            bm.suggest[owner][i] = k;
            bmRender();
          })
        );
      });
      card.append(sug);
    }
    bmBody.append(card);
  });
  const ready = bm.verdicts[owner].every((v, i) => v === "ok" || (v === "bad" && bm.suggest[owner][i] !== null));
  const row = mEl("div", "quiz-actions");
  const next = mBtn("quiz-btn quiz-btn-primary", !ready ? "Barcha kartochkalarni baholang" : checker === 0 ? "Navbat: " + bmTeams[1].name + " →" : "5-bosqich: Himoya →", () => {
    if (checker === 0) {
      bm.team = 1;
      bmRender();
    } else bmNextPhase();
  });
  next.disabled = !ready;
  row.append(next);
  bmBody.append(row);
}

/* 5. Himoya */
function bmRenderDefend() {
  const owner = bm.team;
  const checker = 1 - owner;
  bmHeader("5-bosqich · Qaytarish va himoya", "🪃 Kartochkalar qaytdi!", "Raqib «xato» degan javoblaringiz bo‘yicha qaror qiling: rozi bo‘lasizmi yoki himoya qilasizmi?");
  bmBody.append(bmBanner(owner, "o‘z javoblarini himoya qilmoqda"));
  let pending = 0;
  bmCards[owner].forEach((c, i) => {
    const card = mEl("div", "bm-check");
    card.append(mEl("p", "quiz-question", i + 1 + ". " + c.q));
    card.append(mEl("p", "bm-their", "Sizning javobingiz: " + "ABCD"[bm.answers[owner][i]] + ") " + c.options[bm.answers[owner][i]]));
    const v = bm.verdicts[owner][i];
    if (v === "ok") {
      card.append(mEl("p", "bm-note ok", "Raqib bahosi: ✓ To‘g‘ri"));
    } else {
      card.append(mEl("p", "bm-note bad", "Raqib bahosi: ✗ Xato. Ular taklif qilgan javob: " + "ABCD"[bm.suggest[owner][i]] + ") " + c.options[bm.suggest[owner][i]]));
      const d = bm.defense[owner][i];
      if (d === null) pending++;
      const row = mEl("div", "bm-verdict");
      row.append(
        mBtn("bm-vbtn ok" + (d === "accept" ? " on" : ""), "🤝 Roziman", () => {
          bm.defense[owner][i] = "accept";
          bmRender();
        }),
        mBtn("bm-vbtn def" + (d === "defend" ? " on" : ""), "🛡️ Himoya qilaman", () => {
          bm.defense[owner][i] = "defend";
          bmRender();
        })
      );
      card.append(row);
    }
    bmBody.append(card);
  });
  const row = mEl("div", "quiz-actions");
  const next = mBtn("quiz-btn quiz-btn-finish", pending ? "Barcha bahslarga qaror qiling" : owner === 0 ? "Navbat: " + bmTeams[1].name + " →" : "Natijalarni ochish →", () => {
    if (owner === 0) {
      bm.team = 1;
      bmRender();
    } else bmScore();
  });
  next.disabled = pending > 0;
  row.append(next);
  bmBody.append(row);
}

/* ---------- Hisob-kitob ---------- */

function bmScore() {
  bm.scores = [0, 0];
  bm.log = [[], []];
  [0, 1].forEach((owner) => {
    const checker = 1 - owner;
    bmCards[owner].forEach((c, i) => {
      const right = bmIsRight(owner, i);
      const v = bm.verdicts[owner][i];
      if (right) bm.scores[owner] += 2;
      const checkRight = (v === "ok") === right;
      if (checkRight) {
        bm.scores[checker] += 2;
        if (v === "bad" && bm.suggest[owner][i] === c.answer) bm.scores[checker] += 1;
      }
      if (v === "bad") {
        const d = bm.defense[owner][i];
        if (d === "defend" && right) bm.scores[owner] += 2;
        if (d === "defend" && !right) bm.scores[owner] -= 1;
        if (d === "accept" && !right) bm.scores[owner] += 1;
      }
      bm.log[owner].push({ c, i, right, v, d: bm.defense[owner][i], sug: bm.suggest[owner][i] });
    });
  });
  bm.doneUpTo = 5;
  bm.phase = 6;
  bmRenderPage();
  bmRenderResult();
}

function bmRenderResult() {
  bmSteps.querySelectorAll(".mission-step").forEach((s) => (s.className = "mission-step done"));
  bmBody.replaceChildren();
  const [a, b] = bm.scores;
  const w = a === b ? -1 : a > b ? 0 : 1;
  bmHeader("Natija", w < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + bmTeams[w].name + "»", bmTeams.map((t, i) => t.icon + " " + t.name + ": " + bm.scores[i] + " ball").join("   ·   "));
  [0, 1].forEach((owner) => {
    const h = mEl("h3", "quiz-subtitle", bmTeams[owner].icon + " " + bmTeams[owner].name + " kartochkalari");
    bmBody.append(h);
    bm.log[owner].forEach(({ c, i, right, v, d }) => {
      const line = mEl("div", "bm-res " + (right ? "ok" : "bad"));
      let text = i + 1 + ". " + c.q + " — to‘g‘ri javob: " + c.options[c.answer] + ". ";
      text += right ? "Javob to‘g‘ri edi. " : "Javob xato edi. ";
      text += "Tekshiruv: " + ((v === "ok") === right ? "to‘g‘ri baholandi" : "noto‘g‘ri baholandi") + ".";
      if (v === "bad") text += d === "defend" ? (right ? " 🛡️ Himoya o‘rinli bo‘ldi!" : " 🛡️ Himoya asossiz edi.") : right ? " 🤝 Bekorga rozi bo‘lindi." : " 🤝 Xato tan olindi.";
      line.textContent = text;
      bmBody.append(line);
    });
  });
  const total = a + b;
  const stars = total >= 30 ? 3 : total >= 20 ? 2 : 1;
  const row = mEl("div", "quiz-actions");
  row.append(
    mBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
      const first = !bm.finished;
      bm.finished = true;
      if (first && window.playerStats) window.playerStats.xp += BM_XP;
      if (typeof completeRegion2Stage === "function") completeRegion2Stage(18, stars);
      bmGame.classList.add("hidden");
      bmRenderPage();
      if (first) showToast("🎉 Bumerang yakunlandi! " + "★".repeat(stars) + " · +" + BM_XP + " XP. 19-bosqich ochildi!", 5000);
    })
  );
  bmBody.append(row);
}

/* ---------- Ulash ---------- */

if (bmPage) {
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: Bumerang qaytib keladi — javobingiz ham! Shuning uchun uni himoya qila olishingiz kerak.",
      goal: "🎯 Maqsad: bilimlarni mustahkamlash, fikr almashish va jamoaviy ishlash.",
      essence: "🪃 O‘rganilgan ma’lumotni savol-javob va fikr almashish orqali mustahkamlash, bir-biridan o‘rganish.",
      team0: "🔵 Word ustalari: " + bm.scores[0] + " ball.",
      team1: "🔴 ZUKO yordamchilari: " + bm.scores[1] + " ball.",
    };
    if (a === "back") return closeBumerang();
    showToast(msgs[a], 4500);
  };
  bmPage.querySelectorAll("[data-bm-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.bmAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.bmAction);
      }
    });
  });
  bmPage.querySelectorAll("[data-bm-phase]").forEach((el) => {
    el.addEventListener("click", () => {
      const n = Number(el.dataset.bmPhase);
      if (n <= bm.doneUpTo + 1) bmOpenGame();
      else showToast("🔒 Avval «" + BM_PHASES[n - 2] + "» bosqichini yakunlang.");
    });
  });
  document.getElementById("bmStart").addEventListener("click", bmOpenGame);
  document.getElementById("bmClose").addEventListener("click", () => {
    bmGame.classList.add("hidden");
    bmRenderPage();
  });
  if (typeof region2StagePages === "object") region2StagePages[18] = openBumerang;
  bmRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-bumerang.webp";
});
