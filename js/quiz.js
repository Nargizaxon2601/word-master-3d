"use strict";

/* =========================================
   YAKUNIY TEST — 20 savol, 30 daqiqa, 100 ball
   Har bir to‘g‘ri javob: 5 ball. O‘tish chegarasi: 70 ball.
========================================= */

const QUIZ_TIME_SECONDS = 30 * 60;
const QUIZ_POINTS_PER_QUESTION = 5;
const QUIZ_PASS_SCORE = 70;

const quizQuestions = [
  { q: "Quyidagilardan qaysi biri matn protsessori?", options: ["Notepad", "MS Word", "MS Excel", "Paint"], answer: 1 },
  { q: "MS Word hujjatining standart kengaytmasi qaysi?", options: [".txt", ".xlsx", ".docx", ".pptx"], answer: 2 },
  { q: "Matn muharririning matn protsessoridan asosiy farqi nimada?", options: ["Matnni saqlay olmaydi", "Formatlash va obyektlar qo‘shish imkoniyati yo‘q", "Faqat internetda ishlaydi", "Matnni chop eta olmaydi"], answer: 1 },
  { q: "Belgilangan matnni qalin (bold) qilish uchun qaysi tugmalar birikmasi ishlatiladi?", options: ["Ctrl+I", "Ctrl+U", "Ctrl+B", "Ctrl+Q"], answer: 2 },
  { q: "Oxirgi amalni bekor qilish tugmalari qaysi?", options: ["Ctrl+Z", "Ctrl+Y", "Ctrl+X", "Ctrl+A"], answer: 0 },
  { q: "Matnni markazga tekislash tugmalari qaysi?", options: ["Ctrl+L", "Ctrl+R", "Ctrl+J", "Ctrl+E"], answer: 3 },
  { q: "«Topish va almashtirish» oynasini ochish tugmalari qaysi?", options: ["Ctrl+F", "Ctrl+H", "Ctrl+G", "Ctrl+K"], answer: 1 },
  { q: "Butun hujjatni belgilash uchun qaysi tugmalar bosiladi?", options: ["Ctrl+A", "Ctrl+S", "Ctrl+P", "Ctrl+N"], answer: 0 },
  { q: "Xatboshi (abzas) qaysi tugma bosilganda tugaydi?", options: ["Space", "Tab", "Enter", "Shift"], answer: 2 },
  { q: "Shrift turi, o‘lchami va rangini o‘zgartirish qanday formatlash deyiladi?", options: ["Xatboshini formatlash", "Belgilarni formatlash", "Sahifani formatlash", "Jadvalni formatlash"], answer: 1 },
  { q: "Rasmiy hujjatlarda odatda qaysi shrift o‘lchami tavsiya etiladi?", options: ["8 pt", "10 pt", "14 pt", "24 pt"], answer: 2 },
  { q: "Har sahifaning yuqori yoki pastki qismida takrorlanuvchi ma’lumot nima deyiladi?", options: ["Kolontitul", "Xatboshi", "Hoshiya", "Izoh"], answer: 0 },
  { q: "MS Word’da jadval qaysi menyu orqali qo‘shiladi?", options: ["Bosh sahifa (Home)", "Qo‘shish (Insert)", "Ko‘rinish (View)", "Murojaatlar (References)"], answer: 1 },
  { q: "Jadvalning bir nechta katagini bittaga aylantirish amali qanday ataladi?", options: ["Kataklarni bo‘lish", "Kataklarni birlashtirish", "Satr qo‘shish", "Jadvalni o‘chirish"], answer: 1 },
  { q: "Avtomatik mundarija yaratish uchun sarlavhalarga nima qo‘llanishi kerak?", options: ["Qalin shrift", "Katta o‘lcham", "Sarlavha uslublari (Heading)", "Boshqa rang"], answer: 2 },
  { q: "Sahifa yo‘nalishini «kitob»dan «albom»ga o‘zgartirish qaysi bo‘limda bajariladi?", options: ["Maket (Layout)", "Dizayn (Design)", "Taqriz (Review)", "Fayl (File)"], answer: 0 },
  { q: "Hujjatni boshqa nom bilan saqlash buyrug‘i qaysi?", options: ["Saqlash", "Boshqacha saqlash", "Ochish", "Yopish"], answer: 1 },
  { q: "«Yashirin belgilarni ko‘rsatish» tugmasi qanday belgi bilan ifodalanadi?", options: ["§", "¶", "#", "@"], answer: 1 },
  { q: "Matnning chap va o‘ng chegaralar bo‘ylab bir tekis joylashuvi nima deyiladi?", options: ["Chapga tekislash", "Markazga tekislash", "Kenglik bo‘yicha tekislash", "O‘ngga tekislash"], answer: 2 },
  { q: "Bitta xat matnini ko‘p kishiga ularning ismlari bilan avtomatik tayyorlash imkoniyati qaysi?", options: ["Ommaviy xat (Mail Merge)", "Imlo tekshiruvi", "Kolontitul", "WordArt"], answer: 0 },
];

const QUIZ_LETTERS = ["A", "B", "C", "D"];

/* Baholash shkalasi (Bilimni tekshirish bo‘limidagi jadval bilan bir xil) */
function getQuizGrade(score) {
  if (score >= 90) return { label: "A’lo", mark: 5, tone: "great" };
  if (score >= 80) return { label: "Yaxshi", mark: 4, tone: "good" };
  if (score >= 70) return { label: "Qoniqarli", mark: 3, tone: "ok" };
  return { label: "Qoniqarsiz", mark: 2, tone: "bad" };
}

/* HOLAT */

const quizPage = document.getElementById("quizPage");
const quizBody = document.getElementById("quizBody");
const quizCloseButton = document.getElementById("quizClose");

const quizState = {
  stage: "intro", // intro | question | result
  index: 0,
  answers: [],
  secondsLeft: QUIZ_TIME_SECONDS,
  timer: null,
  confirm: null, // "finish" | "exit" | null
  best: null,
};

function isQuizOpen() {
  return quizPage && !quizPage.classList.contains("hidden");
}

function getQuizBestResult() {
  return quizState.best;
}

function openQuiz() {
  quizState.stage = "intro";
  quizState.confirm = null;
  quizPage.classList.remove("hidden");
  renderQuiz();
  quizCloseButton.focus();
}

function closeQuiz() {
  stopQuizTimer();
  quizState.confirm = null;
  quizPage.classList.add("hidden");
}

function requestCloseQuiz() {
  if (quizState.stage === "question") {
    quizState.confirm = "exit";
    renderQuiz();
  } else {
    closeQuiz();
  }
}

function startQuiz() {
  quizState.stage = "question";
  quizState.index = 0;
  quizState.answers = new Array(quizQuestions.length).fill(null);
  quizState.secondsLeft = QUIZ_TIME_SECONDS;
  quizState.confirm = null;
  startQuizTimer();
  renderQuiz();
}

function startQuizTimer() {
  stopQuizTimer();
  quizState.timer = setInterval(() => {
    quizState.secondsLeft -= 1;
    const timerEl = document.getElementById("quizTimer");
    if (timerEl) {
      timerEl.textContent = formatQuizTime(quizState.secondsLeft);
      timerEl.classList.toggle("quiz-timer-low", quizState.secondsLeft <= 60);
    }
    if (quizState.secondsLeft <= 0) {
      finishQuiz(true);
    }
  }, 1000);
}

function stopQuizTimer() {
  if (quizState.timer) {
    clearInterval(quizState.timer);
    quizState.timer = null;
  }
}

function formatQuizTime(seconds) {
  const s = Math.max(0, seconds);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function finishQuiz(timeUp = false) {
  stopQuizTimer();
  const correct = quizState.answers.filter(
    (a, i) => a === quizQuestions[i].answer
  ).length;
  const score = correct * QUIZ_POINTS_PER_QUESTION;
  const result = {
    correct,
    score,
    passed: score >= QUIZ_PASS_SCORE,
    timeUp,
    usedSeconds: QUIZ_TIME_SECONDS - Math.max(0, quizState.secondsLeft),
  };
  quizState.result = result;
  if (!quizState.best || score > quizState.best.score) {
    quizState.best = result;
  }
  quizState.stage = "result";
  quizState.confirm = null;
  renderQuiz();
  if (typeof showToast === "function" && timeUp) {
    showToast("⏰ Vaqt tugadi! Test avtomatik yakunlandi.");
  }
}

/* KICHIK YORDAMCHI: element yaratish */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(className, text, onClick) {
  const b = el("button", className, text);
  b.type = "button";
  b.addEventListener("click", onClick);
  return b;
}

/* CHIZISH */

function renderQuiz() {
  quizBody.replaceChildren();
  if (quizState.stage === "intro") renderQuizIntro();
  else if (quizState.stage === "question") renderQuizQuestion();
  else renderQuizResult();
}

function renderQuizIntro() {
  quizBody.append(el("div", "quiz-eyebrow", "WORD MASTER 3D"));
  const title = el("h2", "quiz-title", "Yakuniy test");
  title.id = "quizTitle";
  quizBody.append(title);
  quizBody.append(
    el("p", "quiz-lead", "“Matn protsessori bilan ishlash” mavzusi bo‘yicha bilimingizni sinab ko‘ring.")
  );

  const facts = el("div", "quiz-facts");
  [
    ["❓", "Savollar soni", quizQuestions.length + " ta"],
    ["⏱️", "Bajarish vaqti", QUIZ_TIME_SECONDS / 60 + " daqiqa"],
    ["💯", "Maksimal ball", quizQuestions.length * QUIZ_POINTS_PER_QUESTION + " ball"],
    ["✅", "O‘tish chegarasi", QUIZ_PASS_SCORE + " ball"],
  ].forEach(([icon, label, value]) => {
    const f = el("div", "quiz-fact");
    f.append(el("span", "quiz-fact-icon", icon), el("span", "quiz-fact-label", label), el("strong", "quiz-fact-value", value));
    facts.append(f);
  });
  quizBody.append(facts);

  const scale = el("table", "quiz-scale");
  const head = el("tr");
  head.append(el("th", "", "Ball"), el("th", "", "Baho"));
  scale.append(head);
  [["90 – 100", "A’lo (5)"], ["80 – 89", "Yaxshi (4)"], ["70 – 79", "Qoniqarli (3)"], ["0 – 69", "Qoniqarsiz (2)"]].forEach(([a, b]) => {
    const tr = el("tr");
    tr.append(el("td", "", a), el("td", "", b));
    scale.append(tr);
  });
  quizBody.append(scale);

  const actions = el("div", "quiz-actions");
  actions.append(button("quiz-btn quiz-btn-primary", "Testni boshlash ▶", startQuiz));
  quizBody.append(actions);
}

function renderQuizQuestion() {
  const i = quizState.index;
  const item = quizQuestions[i];
  const answeredCount = quizState.answers.filter((a) => a !== null).length;

  const top = el("div", "quiz-top");
  const title = el("h2", "quiz-qnum", "Savol " + (i + 1) + " / " + quizQuestions.length);
  title.id = "quizTitle";
  const timer = el("div", "quiz-timer", formatQuizTime(quizState.secondsLeft));
  timer.id = "quizTimer";
  timer.setAttribute("aria-label", "Qolgan vaqt");
  if (quizState.secondsLeft <= 60) timer.classList.add("quiz-timer-low");
  top.append(title, el("div", "quiz-answered", "Javob berilgan: " + answeredCount + " / " + quizQuestions.length), timer);
  quizBody.append(top);

  const track = el("div", "quiz-track");
  const fill = el("div", "quiz-track-fill");
  fill.style.width = (answeredCount / quizQuestions.length) * 100 + "%";
  track.append(fill);
  quizBody.append(track);

  quizBody.append(el("p", "quiz-question", item.q));

  const list = el("div", "quiz-options");
  list.setAttribute("role", "radiogroup");
  list.setAttribute("aria-label", "Javob variantlari");
  item.options.forEach((text, k) => {
    const opt = button("quiz-option", "", () => {
      quizState.answers[i] = k;
      quizState.confirm = null;
      renderQuiz();
      const again = quizBody.querySelectorAll(".quiz-option")[k];
      if (again) again.focus();
    });
    opt.setAttribute("role", "radio");
    opt.setAttribute("aria-checked", quizState.answers[i] === k ? "true" : "false");
    if (quizState.answers[i] === k) opt.classList.add("selected");
    opt.append(el("span", "quiz-letter", QUIZ_LETTERS[k]), el("span", "quiz-option-text", text));
    list.append(opt);
  });
  quizBody.append(list);

  // savollar raqamlari (tez o‘tish)
  const dots = el("div", "quiz-dots");
  quizQuestions.forEach((_, k) => {
    const d = button("quiz-dot", String(k + 1), () => {
      quizState.index = k;
      quizState.confirm = null;
      renderQuiz();
    });
    if (quizState.answers[k] !== null) d.classList.add("done");
    if (k === i) {
      d.classList.add("current");
      d.setAttribute("aria-current", "step");
    }
    d.setAttribute("aria-label", k + 1 + "-savol" + (quizState.answers[k] !== null ? ", javob berilgan" : ""));
    dots.append(d);
  });
  quizBody.append(dots);

  if (quizState.confirm) {
    quizBody.append(renderQuizConfirm(answeredCount));
  }

  const nav = el("div", "quiz-actions quiz-nav");
  const prev = button("quiz-btn", "← Oldingi", () => {
    quizState.index -= 1;
    quizState.confirm = null;
    renderQuiz();
  });
  prev.disabled = i === 0;
  nav.append(prev);

  if (i < quizQuestions.length - 1) {
    nav.append(
      button("quiz-btn quiz-btn-primary", "Keyingi →", () => {
        quizState.index += 1;
        quizState.confirm = null;
        renderQuiz();
      })
    );
  }
  nav.append(
    button("quiz-btn quiz-btn-finish", "Yakunlash ✓", () => {
      if (answeredCount < quizQuestions.length) {
        quizState.confirm = "finish";
        renderQuiz();
      } else {
        finishQuiz();
      }
    })
  );
  quizBody.append(nav);
}

function renderQuizConfirm(answeredCount) {
  const box = el("div", "quiz-confirm");
  box.setAttribute("role", "alert");
  if (quizState.confirm === "finish") {
    const left = quizQuestions.length - answeredCount;
    box.append(el("p", "", left + " ta savolga javob berilmagan. Baribir yakunlaysizmi?"));
    const row = el("div", "quiz-actions");
    row.append(
      button("quiz-btn", "Javob berishni davom ettirish", () => {
        quizState.confirm = null;
        const firstEmpty = quizState.answers.findIndex((a) => a === null);
        if (firstEmpty >= 0) quizState.index = firstEmpty;
        renderQuiz();
      }),
      button("quiz-btn quiz-btn-finish", "Ha, yakunlash", () => finishQuiz())
    );
    box.append(row);
  } else {
    box.append(el("p", "", "Test hali yakunlanmagan. Chiqsangiz, javoblaringiz saqlanmaydi."));
    const row = el("div", "quiz-actions");
    row.append(
      button("quiz-btn quiz-btn-primary", "Testni davom ettirish", () => {
        quizState.confirm = null;
        renderQuiz();
      }),
      button("quiz-btn", "Chiqish", closeQuiz)
    );
    box.append(row);
  }
  return box;
}

function renderQuizResult() {
  const r = quizState.result;
  const grade = getQuizGrade(r.score);

  quizBody.append(el("div", "quiz-eyebrow", r.timeUp ? "Vaqt tugadi" : "Natija"));
  const title = el("h2", "quiz-title", r.passed ? "🎉 Tabriklaymiz!" : "Yana bir urinib ko‘ring");
  title.id = "quizTitle";
  quizBody.append(title);

  const summary = el("div", "quiz-result quiz-result-" + grade.tone);
  summary.append(
    el("div", "quiz-score", r.score + " ball"),
    el("div", "quiz-grade", grade.label + " (" + grade.mark + ")"),
    el(
      "div",
      "quiz-result-meta",
      "To‘g‘ri javoblar: " + r.correct + " / " + quizQuestions.length +
        " · Sarflangan vaqt: " + formatQuizTime(r.usedSeconds) +
        " · " + (r.passed ? "Test topshirildi ✓" : "O‘tish uchun kamida " + QUIZ_PASS_SCORE + " ball kerak")
    )
  );
  quizBody.append(summary);

  const wrong = quizQuestions
    .map((item, k) => ({ item, k, given: quizState.answers[k] }))
    .filter((x) => x.given !== x.item.answer);

  if (wrong.length) {
    quizBody.append(el("h3", "quiz-subtitle", "Xatolar ustida ishlash (" + wrong.length + " ta)"));
    const list = el("ol", "quiz-review");
    wrong.forEach(({ item, k, given }) => {
      const li = el("li");
      li.append(el("p", "quiz-review-q", k + 1 + ". " + item.q));
      li.append(
        el(
          "p",
          "quiz-review-given",
          "Sizning javobingiz: " + (given === null ? "javob berilmagan" : QUIZ_LETTERS[given] + ") " + item.options[given])
        )
      );
      li.append(el("p", "quiz-review-right", "To‘g‘ri javob: " + QUIZ_LETTERS[item.answer] + ") " + item.options[item.answer]));
      list.append(li);
    });
    quizBody.append(list);
  } else {
    quizBody.append(el("p", "quiz-lead", "Barcha savollarga to‘g‘ri javob berdingiz! 👏"));
  }

  const actions = el("div", "quiz-actions");
  actions.append(
    button("quiz-btn", "Qayta topshirish ↻", startQuiz),
    button("quiz-btn quiz-btn-primary", "Yopish", closeQuiz)
  );
  quizBody.append(actions);
}

/* TUGMALAR */

if (quizCloseButton) {
  quizCloseButton.addEventListener("click", requestCloseQuiz);
}

/* 1–4 yoki A–D tugmalari bilan javob tanlash */
document.addEventListener("keydown", (event) => {
  if (!isQuizOpen() || quizState.stage !== "question") return;
  if (event.target && event.target.tagName === "INPUT") return;
  const key = event.key.toUpperCase();
  let k = ["1", "2", "3", "4"].indexOf(key);
  if (k < 0) k = QUIZ_LETTERS.indexOf(key);
  if (k >= 0) {
    quizState.answers[quizState.index] = k;
    quizState.confirm = null;
    renderQuiz();
  } else if (event.key === "ArrowRight" && quizState.index < quizQuestions.length - 1) {
    quizState.index += 1;
    renderQuiz();
  } else if (event.key === "ArrowLeft" && quizState.index > 0) {
    quizState.index -= 1;
    renderQuiz();
  }
});
