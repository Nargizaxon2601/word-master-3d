"use strict";

/* =========================================
   2-HUDUD 16-BOSQICH: «KIM CHAQQON?»
   Savol chiqadi → jamoalar o‘z tugmasini bosadi (klaviatura: A — 1-jamoa, L — 2-jamoa).
   Birinchi bosgan javob beradi: to‘g‘ri — 10 ball + tezlik bonusi (0–5),
   xato — navbat raqibga o‘tadi (to‘g‘ri bo‘lsa 5 ball). 10 ta savol.
========================================= */

const KC_XP = 40;
const KC_BUZZ_TIME = 15;

const kcTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵", key: "A" },
  { name: "ZUKO yordamchilari", color: "#c8323c", icon: "🔴", key: "L" },
];

const kcQuestions = [
  { q: "Yangi hujjat yaratish tugmalari qaysi?", options: ["Ctrl+N", "Ctrl+O", "Ctrl+S", "Ctrl+P"], answer: 0 },
  { q: "Matnni kursiv qilish tugmalari qaysi?", options: ["Ctrl+B", "Ctrl+I", "Ctrl+U", "Ctrl+K"], answer: 1 },
  { q: "Hujjatni chop etish tugmalari qaysi?", options: ["Ctrl+C", "Ctrl+V", "Ctrl+P", "Ctrl+E"], answer: 2 },
  { q: "Jadval qaysi tab orqali qo‘shiladi?", options: ["Bosh sahifa", "Qo‘shish", "Maket", "Havolalar"], answer: 1 },
  { q: "Sahifa yo‘nalishini «albom»ga o‘zgartirish qayerda?", options: ["Maket → Yo‘nalish", "Qo‘shish → Rasm", "Dizayn → Rang", "Fayl → Ochish"], answer: 0 },
  { q: "Nusxalangan matnni qo‘yish tugmalari qaysi?", options: ["Ctrl+X", "Ctrl+Z", "Ctrl+V", "Ctrl+A"], answer: 2 },
  { q: "Mundarija qaysi tabda joylashgan?", options: ["Havolalar", "Ko‘rinish", "Maket", "Qo‘shish"], answer: 0 },
  { q: "Imlo xatolarini tekshirish tugmasi qaysi?", options: ["F1", "F5", "F7", "F12"], answer: 2 },
  { q: "Hujjatni «Boshqacha saqlash» tugmasi qaysi?", options: ["F12", "F2", "F9", "F4"], answer: 0 },
  { q: "Butun hujjatni belgilash tugmalari qaysi?", options: ["Ctrl+A", "Ctrl+H", "Ctrl+L", "Ctrl+D"], answer: 0 },
];

const kc = {
  running: false,
  finished: false,
  index: 0,
  order: [],
  scores: [0, 0],
  correct: [0, 0],
  stage: "ready", // ready | buzz | answer | steal | reveal
  buzzed: null,
  firstWrong: null,
  timeLeft: KC_BUZZ_TIME,
  startedAt: 0,
  reactMs: 0,
  timer: null,
  lastPick: null,
  confirmExit: false,
};

const kcPage = document.getElementById("kcPage");
const kcGame = document.getElementById("kcGame");
const kcBody = document.getElementById("kcBody");

function kEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function kBtn(cls, text, fn) {
  const b = kEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function kcStopTimer() {
  if (kc.timer) clearInterval(kc.timer);
  kc.timer = null;
}

/* ---------- Sahifa ---------- */

function openKimChaqqon() {
  hideRegionPages();
  modal.classList.add("hidden");
  kcPage.classList.remove("hidden");
  kcRenderPage();
}

function closeKimChaqqon() {
  kcStopTimer();
  kc.running = false;
  kcGame.classList.add("hidden");
  kcPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

function kcRenderPage() {
  [0, 1].forEach((t) => (document.getElementById("kcScore" + t).textContent = kc.scores[t] + " ball"));
  document.getElementById("kcStart").textContent = kc.running ? "▶ Davom etish" : kc.finished ? "↻ Qayta o‘ynash" : "▶ Boshlash";
}

function kcStart() {
  if (kc.running) {
    kcGame.classList.remove("hidden");
    kcRender();
    return;
  }
  kc.running = true;
  kc.finished = false;
  kc.index = 0;
  kc.order = kcQuestions.map((_, i) => i).sort(() => Math.random() - 0.5);
  kc.scores = [0, 0];
  kc.correct = [0, 0];
  kc.confirmExit = false;
  kcGame.classList.remove("hidden");
  kcNewQuestion();
}

function kcRequestClose() {
  if (kc.running) {
    kc.confirmExit = true;
    kcRender();
  } else {
    kcGame.classList.add("hidden");
  }
}

function kcNewQuestion() {
  kc.stage = "buzz";
  kc.buzzed = null;
  kc.firstWrong = null;
  kc.lastPick = null;
  kc.wrongPick = null;
  kc.timeLeft = KC_BUZZ_TIME;
  kc.startedAt = performance.now();
  kcStopTimer();
  kc.timer = setInterval(() => {
    kc.timeLeft -= 1;
    const t = document.getElementById("kcTimer");
    if (t) t.textContent = kc.timeLeft;
    if (kc.timeLeft <= 0) {
      kcStopTimer();
      if (kc.stage === "buzz" || kc.stage === "answer" || kc.stage === "steal") {
        kc.stage = "reveal";
        kc.revealNote = "⏰ Vaqt tugadi — hech kim ball olmadi.";
        kcRender();
      }
    }
  }, 1000);
  kcRender();
}

function kcBuzz(t) {
  if (!kc.running || kc.stage !== "buzz" || kc.confirmExit) return;
  kc.buzzed = t;
  kc.reactMs = performance.now() - kc.startedAt;
  kc.stage = "answer";
  kc.timeLeft = Math.max(kc.timeLeft, 8);
  kcRender();
}

function kcAnswer(k) {
  const item = kcQuestions[kc.order[kc.index]];
  const t = kc.stage === "answer" ? kc.buzzed : 1 - kc.firstWrong;
  kc.lastPick = k;
  if (k === item.answer) {
    kcStopTimer();
    let pts;
    if (kc.stage === "answer") {
      const bonus = Math.max(0, 5 - Math.floor(kc.reactMs / 1500));
      pts = 10 + bonus;
      kc.revealNote = "✅ " + kcTeams[t].name + ": +" + pts + " ball (10 + tezlik bonusi " + bonus + ", tugma " + (kc.reactMs / 1000).toFixed(1) + " s da bosildi)";
    } else {
      pts = 5;
      kc.revealNote = "✅ " + kcTeams[t].name + " imkoniyatni qo‘ldan bermadi: +5 ball";
    }
    kc.scores[t] += pts;
    kc.correct[t] += 1;
    kc.stage = "reveal";
  } else if (kc.stage === "answer") {
    kc.firstWrong = t;
    kc.wrongPick = k;
    kc.stage = "steal";
    kc.timeLeft = Math.max(kc.timeLeft, 8);
    showToast("✗ " + kcTeams[t].name + " xato qildi! Navbat " + kcTeams[1 - t].name + "ga.", 2500);
  } else {
    kcStopTimer();
    kc.stage = "reveal";
    kc.revealNote = "✗ Ikkala jamoa ham xato qildi. To‘g‘ri javob: " + item.options[item.answer];
  }
  kcRenderPage();
  kcRender();
}

function kcNext() {
  kc.index += 1;
  if (kc.index >= kcQuestions.length) return kcFinish();
  kcNewQuestion();
}

function kcFinish() {
  kcStopTimer();
  kc.running = false;
  kc.finished = true;
  kcGame.classList.add("hidden");
  kcRenderPage();
  const [a, b] = kc.scores;
  const w = a === b ? -1 : a > b ? 0 : 1;
  const totalCorrect = kc.correct[0] + kc.correct[1];
  const stars = totalCorrect >= 9 ? 3 : totalCorrect >= 6 ? 2 : totalCorrect >= 3 ? 1 : 0;
  if (stars > 0) {
    if (window.playerStats) window.playerStats.xp += KC_XP;
    if (typeof completeRegion2Stage === "function") completeRegion2Stage(16, stars);
  }
  previousFocus = document.activeElement;
  currentPage = "kc-result";
  modalIcon.textContent = "⏱️";
  modalTitle.textContent = w < 0 ? "🤝 Durang!" : "🏆 Eng chaqqon: «" + kcTeams[w].name + "»";
  modalDescription.textContent =
    kcTeams.map((t, i) => t.name + ": " + kc.scores[i] + " ball (" + kc.correct[i] + " ta to‘g‘ri)").join(" · ") +
    ". " +
    (stars > 0 ? "Bosqich bajarildi: " + "★".repeat(stars) + "☆".repeat(3 - stars) + " · +" + KC_XP + " XP." : "Bosqichdan o‘tish uchun jamoalar birgalikda kamida 3 ta savolga to‘g‘ri javob berishi kerak.");
  continueButton.textContent = "Qayta o‘ynash ↻";
  modal.classList.remove("hidden");
  closeButton.focus();
}

/* ---------- Chizish ---------- */

function kcRender() {
  kcBody.replaceChildren();
  const item = kcQuestions[kc.order[kc.index]];

  const top = kEl("div", "kc-top");
  [0, 1].forEach((t) => {
    const s = kEl("div", "kc-team-chip", kcTeams[t].icon + " " + kcTeams[t].name + ": " + kc.scores[t]);
    s.style.borderColor = kcTeams[t].color;
    top.append(s);
    if (t === 0) {
      const mid = kEl("div", "kc-mid");
      mid.append(kEl("span", "kc-qnum", "Savol " + (kc.index + 1) + " / " + kcQuestions.length));
      const tm = kEl("span", "kc-timer", String(kc.timeLeft));
      tm.id = "kcTimer";
      if (kc.stage !== "reveal") mid.append(tm);
      top.append(mid);
    }
  });
  kcBody.append(top);

  const h = kEl("h2", "quiz-title kc-q", item.q);
  h.id = "kcTitle";
  kcBody.append(h);

  if (kc.confirmExit) {
    const box = kEl("div", "quiz-confirm");
    box.append(kEl("p", "", "O‘yin davom etmoqda. Chiqsangiz, natija saqlanmaydi."));
    const row = kEl("div", "quiz-actions");
    row.append(
      kBtn("quiz-btn quiz-btn-primary", "Davom ettirish", () => {
        kc.confirmExit = false;
        kcRender();
      }),
      kBtn("quiz-btn", "Chiqish", () => {
        kcStopTimer();
        kc.running = false;
        kc.confirmExit = false;
        kcGame.classList.add("hidden");
        kcRenderPage();
      })
    );
    box.append(row);
    kcBody.append(box);
    return;
  }

  if (kc.stage === "buzz") {
    kcBody.append(kEl("p", "quiz-lead", "Javobni bilsangiz — tugmani birinchi bo‘lib bosing! (klaviatura: A yoki L)"));
    const row = kEl("div", "kc-buzzers");
    [0, 1].forEach((t) => {
      const b = kBtn("kc-buzzer", "", () => kcBuzz(t));
      b.style.setProperty("--kc", kcTeams[t].color);
      b.append(kEl("strong", "", kcTeams[t].name), kEl("span", "", "BOSING! [" + kcTeams[t].key + "]"));
      row.append(b);
    });
    kcBody.append(row);
    return;
  }

  const who = kc.stage === "answer" ? kc.buzzed : kc.stage === "steal" ? 1 - kc.firstWrong : null;
  if (who !== null) {
    const ban = kEl("div", "es-turn-team tbl-banner", kcTeams[who].icon + " " + kcTeams[who].name + (kc.stage === "answer" ? " birinchi bosdi! Javob bering:" : " — endi sizning navbatingiz (5 ball):"));
    ban.style.borderColor = kcTeams[who].color;
    ban.style.color = kcTeams[who].color;
    kcBody.append(ban);
  }

  const list = kEl("div", "quiz-options");
  item.options.forEach((text, k) => {
    const o = kBtn("quiz-option", "", () => kcAnswer(k));
    if (kc.stage === "reveal") {
      o.disabled = true;
      if (k === item.answer) o.classList.add("correct");
      else if (k === kc.lastPick || k === kc.wrongPick) o.classList.add("wrong");
    } else if (kc.stage === "steal" && k === kc.wrongPick) {
      o.disabled = true;
      o.classList.add("wrong");
    }
    o.append(kEl("span", "quiz-letter", "ABCD"[k]), kEl("span", "quiz-option-text", text));
    list.append(o);
  });
  kcBody.append(list);

  if (kc.stage === "reveal") {
    kcBody.append(kEl("p", "mission-feedback " + (kc.revealNote.startsWith("✅") ? "ok" : "bad"), kc.revealNote));
    const row = kEl("div", "quiz-actions");
    row.append(kBtn("quiz-btn quiz-btn-primary", kc.index < kcQuestions.length - 1 ? "Keyingi savol →" : "Natijalar →", kcNext));
    kcBody.append(row);
  }
}

/* ---------- Ulash ---------- */

document.addEventListener("keydown", (e) => {
  if (!kcGame || kcGame.classList.contains("hidden") || kc.stage !== "buzz") return;
  const k = e.key.toUpperCase();
  if (k === "A") kcBuzz(0);
  if (k === "L") kcBuzz(1);
});

if (kcPage) {
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: Tez bo‘ling, lekin shoshilmang — xato javob navbatni raqibga beradi!",
      rules: "📜 Ikki jamoa bellashadi · bir xil savollar · eng tez va xatosiz javob · to‘g‘ri va tez javobga ball.",
      method: "⏱️ O‘yin metodi: tezkor fikrlash va bilimni musobaqa ruhida mustahkamlaydi.",
      task: "📋 Topshiriq: berilgan savollarga eng tez va to‘g‘ri javob bering!",
      team0: "🔵 Word ustalari: " + kc.scores[0] + " ball. Tugmasi — A.",
      team1: "🔴 ZUKO yordamchilari: " + kc.scores[1] + " ball. Tugmasi — L.",
    };
    if (a === "back") return closeKimChaqqon();
    if (a === "start") return kcStart();
    showToast(msgs[a], 4500);
  };
  kcPage.querySelectorAll("[data-kc-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.kcAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.kcAction);
      }
    });
  });
  document.getElementById("kcStart").addEventListener("click", kcStart);
  document.getElementById("kcClose").addEventListener("click", kcRequestClose);
  continueButton.addEventListener("click", () => {
    if (currentPage === "kc-result") {
      closeModal();
      kcStart();
    }
  });
  if (typeof region2StagePages === "object") region2StagePages[16] = openKimChaqqon;
  kcRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-kim-chaqqon.webp";
});
