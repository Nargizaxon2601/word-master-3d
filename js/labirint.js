"use strict";

/* =========================================
   3-HUDUD 22-BOSQICH: LABIRINT O‘YINI
   Jamoalar navbatma-navbat labirint bo‘ylab yuradi. Har bir belgi
   yonida rasmdagi milliy o‘yin nomini aytish kerak:
   to‘g‘ri — fishka oldinga siljiydi (+2, yordam bilan +1),
   xato — navbat raqibga o‘tadi. FINISH’ga birinchi yetgan jamoa +5.
========================================= */

const LB_XP = 50;

const lbTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#c8323c", icon: "🔴" },
];

/* Yo‘ldagi belgilar (1280 × 720 rasm koordinatalari), labirint tartibida */
const lbStops = [
  { x: 488, y: 548, name: "To‘qqiz tosh (mangala)", acc: ["toqqiz tosh", "toqqiztosh", "mangala", "manqala", "toqqiz"], info: "Taxtadagi chuqurchalarga tosh tashlab o‘ynaladi — hisob va mantiqni o‘stiradi." },
  { x: 395, y: 440, name: "Pildiroq (zuvillak)", acc: ["pildiroq", "zuvillak", "gizildoq", "girildoq", "pirildoq", "gildirak"], info: "Aylanib turadigan o‘yinchoq — chaqqonlik va epchillikni talab qiladi." },
  { x: 425, y: 325, name: "Ko‘pkari (uloq)", acc: ["kopkari", "uloq", "uloqkopkari", "kopkariuloq", "chavandozlik", "otpoyga", "otpoygasi", "poyga"], info: "Chavandozlar ot ustida uloq talashadi — jasorat va mardlik o‘yini." },
  { x: 627, y: 445, name: "Beshtosh", acc: ["beshtosh", "beshtoshoyini", "toshcha", "toshchalar"], info: "Beshta toshcha tashlanib, ilib olinadi — qo‘l chaqqonligini rivojlantiradi." },
  { x: 790, y: 560, name: "Arqon tortish", acc: ["arqontortish", "arqontortishish", "arqon"], info: "Ikki jamoa arqonni o‘z tomoniga tortadi — kuch va hamjihatlik o‘yini." },
  { x: 835, y: 435, name: "Kurash", acc: ["kurash", "belbogkurash", "belboglikurash", "milliykurash"], info: "O‘zbek milliy kurashi — halollik va raqibni hurmat qilishga o‘rgatadi." },
  { x: 700, y: 327, name: "Chillak", acc: ["chillak", "chillik", "chillakdasta", "chilik"], info: "Kichik tayoqchani katta tayoq bilan uzoqqa urib o‘ynaladi — mo‘ljal va kuchni oshiradi." },
];

const LB_START = { x: 330, y: 600 };
const LB_FINISH = { x: 905, y: 268 };

const lb = {
  pos: [0, 0], // nechta belgidan o‘tdi (0..7), 7 = FINISH
  turn: 0,
  scores: [0, 0],
  correct: [0, 0],
  tries: [0, 0],
  hint: false,
  fb: null,
  log: [],
  winner: -1,
  finished: false,
};

const lbPage = document.getElementById("lbPage");
const lbGame = document.getElementById("lbGame");
const lbBody = document.getElementById("lbBody");
const lbSteps = document.getElementById("lbSteps");

function lbEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function lbBtn(cls, text, fn) {
  const b = lbEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function lbNorm(s) {
  return s
    .toLowerCase()
    .replace(/[‘’ʻʼ`'´]/g, "")
    .replace(/o‘yini|oyini|o'yini/g, "")
    .replace(/[^a-zа-яёўқғҳ]/g, "");
}

function lbIsRight(guess, stop) {
  const g = lbNorm(guess);
  return g.length > 1 && stop.acc.some((a) => lbNorm(a) === g);
}

/* ---------- Sahifa ---------- */

function openLabirint() {
  hideRegionPages();
  modal.classList.add("hidden");
  lbPage.classList.remove("hidden");
  lbRenderPage();
}

function closeLabirint() {
  lbGame.classList.add("hidden");
  lbPage.classList.add("hidden");
  if (typeof openRegion3 === "function") openRegion3();
}

function lbPoint(p) {
  if (p === 0) return LB_START;
  if (p >= lbStops.length + 1) return LB_FINISH;
  return lbStops[p - 1];
}

function lbRenderPage() {
  [0, 1].forEach((t) => (document.getElementById("lbScore" + t).textContent = lb.scores[t] + " ball"));
  /* O‘tilgan belgilar */
  const marks = document.getElementById("lbMarks");
  marks.replaceChildren();
  lbStops.forEach((s, i) => {
    const who = [0, 1].filter((t) => lb.pos[t] > i);
    if (!who.length) return;
    const b = lbEl("span", "lb-stop-mark", who.map((t) => lbTeams[t].icon).join(""));
    b.style.left = ((s.x + 42) / 1280) * 100 + "%";
    b.style.top = ((s.y - 46) / 720) * 100 + "%";
    marks.append(b);
  });
  /* Fishkalar */
  [0, 1].forEach((t) => {
    const tok = document.getElementById("lbToken" + t);
    const pt = lb.pos[t] >= lbStops.length ? LB_FINISH : lbPoint(lb.pos[t]);
    const off = t === 0 ? -20 : 20;
    tok.style.left = ((pt.x + off) / 1280) * 100 + "%";
    tok.style.top = ((pt.y + 22) / 720) * 100 + "%";
    tok.classList.toggle("turn", !lb.finished && lb.winner < 0 && lb.turn === t);
  });
  document.getElementById("lbStart").textContent = lb.finished ? "↻ Qayta" : lb.log.length ? "▶ Davom" : "▶ Boshlash";
}

function lbReset() {
  Object.assign(lb, { pos: [0, 0], turn: 0, scores: [0, 0], correct: [0, 0], tries: [0, 0], hint: false, fb: null, log: [], winner: -1, finished: false });
}

function lbOpenGame() {
  if (lb.finished) lbReset();
  lbGame.classList.remove("hidden");
  lbRender();
  document.getElementById("lbClose").focus();
}

/* ---------- O‘yin ---------- */

function lbAnswer(val, oral) {
  const t = lb.turn;
  const stop = lbStops[lb.pos[t]];
  if (!oral && !val.trim()) return showToast("Avval o‘yin nomini yozing.");
  lb.tries[t] += 1;
  const ok = oral || lbIsRight(val, stop);
  if (ok) {
    const pts = lb.hint ? 1 : 2;
    lb.scores[t] += pts;
    lb.correct[t] += 1;
    lb.pos[t] += 1;
    lb.log.push({ t, stop: lb.pos[t] - 1, ok: true, pts });
    lb.fb = { ok: true, text: "✅ To‘g‘ri! Bu — " + stop.name + ". " + stop.info + " +" + pts + " ball, fishka oldinga!" };
    if (lb.pos[t] === lbStops.length) {
      lb.winner = t;
      lb.scores[t] += 5;
      lb.fb.text += " 🏁 FINISH! Birinchi yetgani uchun +5 ball!";
    }
  } else {
    lb.log.push({ t, stop: lb.pos[t], ok: false, pts: 0, v: val.trim() });
    lb.fb = { ok: false, text: "❌ «" + val.trim() + "» — noto‘g‘ri. Fishka joyida qoladi, navbat raqibga o‘tadi." };
  }
  lb.hint = false;
  lb.pending = true;
  lbRenderPage();
  lbRender();
}

function lbNextTurn() {
  lb.pending = false;
  lb.fb = null;
  if (lb.winner >= 0) return lbRenderResult();
  lb.turn = 1 - lb.turn;
  lbRenderPage();
  lbRender();
}

/* ---------- Chizish ---------- */

function lbHeader(e, t, l) {
  lbBody.append(lbEl("div", "quiz-eyebrow", e));
  const h = lbEl("h2", "quiz-title", t);
  h.id = "lbTitle";
  lbBody.append(h);
  if (l) lbBody.append(lbEl("p", "quiz-lead", l));
}

function lbProgress() {
  const box = lbEl("div", "lb-progress");
  [0, 1].forEach((t) => {
    const row = lbEl("div", "lb-prow");
    row.append(lbEl("span", "lb-pname", lbTeams[t].icon + " " + lbTeams[t].name));
    const track = lbEl("div", "lb-track");
    for (let i = 0; i <= lbStops.length; i++) {
      const c = lbEl("span", "lb-cell" + (i < lb.pos[t] ? " done" : i === lb.pos[t] ? " here" : ""), i === lbStops.length ? "🏁" : String(i + 1));
      if (i < lb.pos[t] || i === lb.pos[t]) c.style.borderColor = lbTeams[t].color;
      if (i < lb.pos[t]) c.style.background = lbTeams[t].color;
      track.append(c);
    }
    row.append(track, lbEl("span", "lb-pscore", lb.scores[t] + " b"));
    box.append(row);
  });
  return box;
}

function lbRender() {
  lbSteps.replaceChildren();
  const s = lbEl("div", "mission-step current");
  s.append(lbEl("span", "mission-step-num", "🧭"), lbEl("span", "mission-step-name", "Labirint: " + (lb.log.length + (lb.pending ? 0 : 1)) + "-yurish"));
  lbSteps.append(s, lbEl("div", "mission-meta", lbTeams.map((t, i) => t.icon + " " + lb.scores[i]).join("  ·  ")));
  lbBody.replaceChildren();
  lbBody.scrollTop = 0;

  const t = lb.turn;
  const idx = lb.pending ? lb.log[lb.log.length - 1].stop : lb.pos[t];
  const stop = lbStops[Math.min(idx, lbStops.length - 1)];
  lbHeader(
    "Navbat: " + lbTeams[t].icon + " " + lbTeams[t].name,
    "Bu qaysi milliy o‘yin?",
    "Fishka " + (idx + 1) + "-belgiga yetdi. Rasmga qarab o‘yin nomini yozing (yoki ayting)."
  );
  lbBody.append(lbProgress());

  const wrap = lbEl("div", "lb-ask");
  const pic = lbEl("div", "lb-pic");
  pic.style.backgroundPosition = -(stop.x * 2 - 105) + "px " + -(stop.y * 2 - 105) + "px";
  pic.style.borderColor = lbTeams[t].color;
  wrap.append(pic);
  const right = lbEl("div", "lb-right");
  if (!lb.pending) {
    const inp = lbEl("input", "sk-input");
    inp.id = "lbInput";
    inp.type = "text";
    inp.maxLength = 40;
    inp.autocomplete = "off";
    inp.placeholder = "O‘yin nomi…";
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") lbAnswer(inp.value, false);
    });
    right.append(inp);
    if (lb.hint) right.append(lbEl("p", "sk-hint", "💡 Birinchi harf: «" + stop.name[0] + "», harflar soni: " + stop.name.split(" ")[0].replace(/[‘’]/g, "").length));
    const row = lbEl("div", "lb-btns");
    row.append(
      lbBtn("quiz-btn quiz-btn-primary", "✓ Tekshirish", () => lbAnswer(inp.value, false)),
      lbBtn("quiz-btn", "💡 Yordam (ball +1 bo‘ladi)", () => {
        lb.hint = true;
        lbRender();
      }),
      lbBtn("quiz-btn", "👩‍🏫 Og‘zaki to‘g‘ri aytdi", () => lbAnswer("", true))
    );
    right.append(row);
    setTimeout(() => inp.focus(), 0);
  } else {
    right.append(lbEl("div", "mission-feedback " + (lb.fb.ok ? "ok" : "bad"), lb.fb.text));
    const row = lbEl("div", "lb-btns");
    row.append(lbBtn("quiz-btn quiz-btn-primary", lb.winner >= 0 ? "🏆 Natija" : "Navbat: " + lbTeams[1 - t].icon + " " + lbTeams[1 - t].name + " →", lbNextTurn));
    right.append(row);
  }
  wrap.append(right);
  lbBody.append(wrap);
}

function lbRenderResult() {
  lbRenderPage();
  lbBody.replaceChildren();
  const w = lb.winner;
  lbHeader("Natija", "🏆 G‘olib: «" + lbTeams[w].name + "»", lbTeams.map((t, i) => t.icon + " " + t.name + ": " + lb.scores[i] + " ball").join("   ·   "));
  lbBody.append(lbProgress());
  lbBody.append(lbEl("h3", "quiz-subtitle", "Labirintdagi milliy o‘yinlar"));
  lbStops.forEach((s, i) => {
    const line = lbEl("div", "bm-res ok");
    line.textContent = i + 1 + ". " + s.name + " — " + s.info;
    lbBody.append(line);
  });
  const tries = lb.tries[0] + lb.tries[1];
  const right = lb.correct[0] + lb.correct[1];
  const rate = tries ? right / tries : 0;
  const stars = rate >= 0.8 ? 3 : rate >= 0.6 ? 2 : 1;
  lbBody.append(lbEl("p", "quiz-lead", "To‘g‘ri javoblar: " + right + " / " + tries + " urinish · " + "★".repeat(stars)));
  const row = lbEl("div", "quiz-actions");
  row.append(
    lbBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
      const first = !lb.finished;
      lb.finished = true;
      if (first && window.playerStats) window.playerStats.xp += LB_XP;
      if (typeof completeRegion3Stage === "function") completeRegion3Stage(22, stars);
      lbGame.classList.add("hidden");
      lbRenderPage();
      if (first) showToast("🎉 Labirint yakunlandi! " + "★".repeat(stars) + " · +" + LB_XP + " XP. 23-bosqich ochildi!", 5000);
    })
  );
  lbBody.append(row);
}

/* ---------- Ulash ---------- */

if (lbPage) {
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: Rasmlardagi milliy o‘yinlarni tanib, nomini ayting va labirintdan to‘g‘ri yo‘l bilan FINISH’ga birinchi bo‘lib yeting!",
      goal: "🎯 Maqsad: labirintdan to‘g‘ri yo‘lni topib, yo‘ldagi milliy o‘yinlar nomini aytish va FINISH’ga birinchi bo‘lib yetish.",
      rules: "📋 1) Har bir belgi yonida o‘yin nomini ayting. 2) Jamoalar navbatma-navbat yuradi. 3) FINISH’ga birinchi yetgan jamoa g‘olib (+5).",
      note: "💡 Eslatma: rasmdagi milliy o‘yinlarni eslang va nomini aniq ayting!",
      finish: lb.winner >= 0 ? "🏆 FINISH’ga birinchi bo‘lib «" + lbTeams[lb.winner].name + "» yetdi!" : "🏁 FINISH: " + lbStops.length + " ta belgidan o‘tgan jamoa shu yerga yetadi.",
      team0: "🔵 Word ustalari: " + lb.pos[0] + " / " + lbStops.length + " belgi · " + lb.scores[0] + " ball.",
      team1: "🔴 ZUKO yordamchilari: " + lb.pos[1] + " / " + lbStops.length + " belgi · " + lb.scores[1] + " ball.",
    };
    if (a === "back") return closeLabirint();
    if (a === "maze") return lbOpenGame();
    showToast(msgs[a], 5000);
  };
  lbPage.querySelectorAll("[data-lb-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.lbAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.lbAction);
      }
    });
  });
  document.getElementById("lbStart").addEventListener("click", lbOpenGame);
  document.getElementById("lbClose").addEventListener("click", () => {
    lbGame.classList.add("hidden");
    lbRenderPage();
  });
  if (typeof region3StagePages === "object") region3StagePages[22] = openLabirint;
  lbRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-3-labirint.webp";
});
