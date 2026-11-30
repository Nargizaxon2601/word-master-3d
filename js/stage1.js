"use strict";

/* =========================================
   1-HUDUD · 1-BOSQICH: MUAMMOLI VAZIYAT
   Missiya: "Qirollik e’loni" — 4 qadam
   1) Vaziyatni tahlil qil  2) Yechimni tanla
   3) Word’da amalda bajar  4) Natijani topshir
========================================= */

const S1_FILE_BASE = "Qirollik_bayrami";
const S1_FILE_NAME = S1_FILE_BASE + ".docx";
const S1_XP = 50;
const S1_COINS = 100;

/* Umumiy o‘yinchi hisobi (XP va tangalar) */
const playerStats = window.playerStats || { xp: 0, coins: 0 };
window.playerStats = playerStats;

const stage1Page = document.getElementById("stage1Page");
const stage1Hotspots = document.getElementById("stage1Hotspots");
const s1StepMarks = document.getElementById("s1StepMarks");
const s1BackButton = document.getElementById("s1BackButton");
const missionPage = document.getElementById("missionPage");
const missionBody = document.getElementById("missionBody");
const missionSteps = document.getElementById("missionSteps");
const missionClose = document.getElementById("missionClose");

const S1_STEP_NAMES = [
  "Vaziyatni tahlil qil",
  "Yechimni tanla",
  "Word’da amalda bajar",
  "Natijani topshir",
];

/* Rasmdagi qulf belgilari joylashgan nuqtalar (1672 × 941) */
const S1_STEP_BADGES = [
  [480, 640],
  [750, 680],
  [1043, 680],
  [1355, 665],
];

/* ---------- 1-qadam savollari ---------- */
const s1AnalysisQuestions = [
  {
    q: "Qirollikdagi muammo nimada?",
    options: [
      "Qirollikda kompyuter yo‘q",
      "Bayram haqidagi rasmiy e’lon hujjati hali tayyor emas",
      "Bayram bekor qilingan",
      "E’lonni qog‘ozga qo‘lda yozish kerak",
    ],
    answer: 1,
    explain: "To‘g‘ri! Bayram bo‘ladi, lekin aholini xabardor qiladigan rasmiy e’lon hujjati hali yo‘q.",
  },
  {
    q: "E’lon qaysi dasturda tayyorlanishi kerak?",
    options: ["Paint", "Microsoft Word", "Kalkulyator", "Microsoft Excel"],
    answer: 1,
    explain: "To‘g‘ri! Rasmiy matnli hujjatlar matn protsessorida — Word’da tayyorlanadi.",
  },
  {
    q: "Missiya oxirida qanday natija bo‘lishi kerak?",
    options: [
      "Ekrandagi chiroyli rasm",
      "Excel jadvali",
      "«Qirollik_bayrami.docx» nomi bilan saqlangan Word hujjati",
      "Qog‘ozdagi qoralama",
    ],
    answer: 2,
    explain: "To‘g‘ri! Natija — to‘g‘ri nomlab saqlangan Word hujjati.",
  },
];

/* ---------- 2-qadam: to‘g‘ri ketma-ketlik ---------- */
const s1SolutionOrder = [
  "Word dasturini ochish",
  "Yangi hujjat yaratish (Fayl → Yangi yoki Ctrl+N)",
  "E’lon matnini kiritish",
  "Sarlavhani formatlash (qalin, markazda)",
  "Hujjatni nomlab saqlash (Ctrl+S)",
];

const s1NameQuestion = {
  q: "Hujjatni qaysi nom bilan saqlash to‘g‘ri?",
  options: ["Hujjat1.docx", "Qirollik_bayrami.docx", "qirollik bayrami.txt", "elon.xlsx"],
  answer: 1,
  explain: "To‘g‘ri! Nom mazmunni bildiradi, bo‘sh joy o‘rniga «_» ishlatilgan, kengaytmasi .docx.",
};

/* ---------- HOLAT ---------- */

const s1 = {
  completedSteps: 0, // nechta qadam to‘liq bajarilgan (0–4)
  currentStep: 1,
  mistakes: 0,
  submitted: false,
  bestStars: 0,
  // 1-qadam
  analysisIndex: 0,
  analysisFeedback: null, // {correct, text}
  // 2-qadam
  orderPool: [],
  orderPicked: [],
  orderFeedback: null,
  nameAnswered: false,
  nameFeedback: null,
  // 3-qadam
  doc: {
    created: false,
    html: "",
    savedHtml: null,
    savedName: null,
    dirty: false,
  },
};

function s1ResetAttempt() {
  s1.completedSteps = 0;
  s1.currentStep = 1;
  s1.mistakes = 0;
  s1.submitted = false;
  s1.analysisIndex = 0;
  s1.analysisFeedback = null;
  s1.orderPool = s1Shuffle(s1SolutionOrder.map((_, i) => i));
  s1.orderPicked = [];
  s1.orderFeedback = null;
  s1.nameAnswered = false;
  s1.nameFeedback = null;
  s1.doc = { created: false, html: "", savedHtml: null, savedName: null, dirty: false };
}

function s1Shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  // tasodifan to‘g‘ri tartib chiqib qolmasin
  if (a.every((v, i) => v === i)) a.reverse();
  return a;
}

function s1StarsFor(mistakes) {
  if (mistakes <= 1) return 3;
  if (mistakes <= 4) return 2;
  return 1;
}

/* ---------- KICHIK YORDAMCHILAR ---------- */

function s1El(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function s1Btn(className, text, onClick) {
  const b = s1El("button", className, text);
  b.type = "button";
  b.addEventListener("click", onClick);
  return b;
}

/* =========================================
   KIRISH SAHIFASI (rasm)
========================================= */

function openStage1Intro() {
  hideRegionPages();
  modal.classList.add("hidden");
  stage1Page.classList.remove("hidden");
  if (s1.orderPool.length === 0) s1ResetAttempt();
  renderStage1Marks();
}

function backToRegion1Map() {
  closeMission();
  stage1Page.classList.add("hidden");
  openRegion1();
}

function renderStage1Marks() {
  s1StepMarks.replaceChildren();
  S1_STEP_BADGES.forEach(([x, y], i) => {
    const n = i + 1;
    const badge = s1El("span", "s1-badge");
    if (n <= s1.completedSteps) {
      badge.classList.add("done");
      badge.textContent = "✓";
    } else if (n === s1.completedSteps + 1) {
      badge.classList.add("open");
      badge.textContent = n === 1 ? "▶" : "🔓";
    } else {
      return; // rasmdagi qulf o‘z joyida qoladi
    }
    badge.style.left = (x / 1672) * 100 + "%";
    badge.style.top = (y / 941) * 100 + "%";
    s1StepMarks.append(badge);
  });
}

function handleStage1Action(action) {
  switch (action) {
    case "start":
      openMission(s1.submitted ? 4 : Math.min(s1.completedSteps + 1, 4));
      break;
    case "zuko":
      showToast("🤖 ZUKO: Qirollik bayrami uchun rasmiy e’lon kerak! «Missiyani boshlash»ni bosing — 4 ta sinovdan o‘tamiz.");
      break;
    case "task":
      showToast("📜 Vazifa: bayram haqidagi rasmiy e’lonni Word’da yaratish, «" + S1_FILE_NAME + "» deb saqlash va topshirish.", 5000);
      break;
    case "result":
      showToast("✅ Natija: yangi hujjat yaratilgan, e’lon matni kiritilgan, hujjat «" + S1_FILE_NAME + "» deb nomlangan va saqlangan.", 5000);
      break;
    case "hero":
      showToast("🧑‍🎓 Qahramon: «Men tayyorman! Keling, e’lonni birga tayyorlaymiz!»");
      break;
    case "content":
      showToast("🎯 Holatni o‘rgan → yechimni tanla → Word’da yarat → to‘g‘ri nomlab saqla → topshir.");
      break;
    case "reward":
      showToast("🏅 Mukofot: 1-hududning birinchi yulduzi, +" + S1_XP + " XP va +" + S1_COINS + " tanga.");
      break;
    case "home":
      closeMission();
      goHome();
      break;
    case "sound":
      showToast("🔊 Ovoz sozlamasi keyingi bosqichda qo‘shiladi.");
      break;
    case "settings":
      showToast("⚙️ Sozlamalar oynasi keyingi bosqichda qo‘shiladi.");
      break;
    default:
      openPage(action);
  }
}

function activateStage1Hotspot(target) {
  const step = target.closest("[data-s1-step]");
  if (step) {
    const n = Number(step.dataset.s1Step);
    if (n <= s1.completedSteps + 1) {
      openMission(n);
    } else {
      showToast("🔒 " + n + "-qadam yopiq. Avval " + (n - 1) + "-qadam «" + S1_STEP_NAMES[n - 2] + "»ni bajaring.");
    }
    return;
  }
  const action = target.closest("[data-s1-action]");
  if (action) handleStage1Action(action.dataset.s1Action);
}

/* =========================================
   MISSIYA OYNASI
========================================= */

function openMission(step) {
  s1.currentStep = step;
  missionPage.classList.remove("hidden");
  renderMission();
  missionClose.focus();
}

function closeMission() {
  if (!missionPage || missionPage.classList.contains("hidden")) return;
  // Word oynasidagi matnni yo‘qotmaslik
  const page = document.getElementById("mwPage");
  if (page && s1.doc.created) s1.doc.html = page.innerHTML;
  missionPage.classList.add("hidden");
  renderStage1Marks();
}

function goToStep(n) {
  s1.currentStep = n;
  renderMission();
  missionBody.scrollTop = 0;
}

function completeStep(n) {
  s1.completedSteps = Math.max(s1.completedSteps, n);
  renderStage1Marks();
}

function renderMissionSteps() {
  missionSteps.replaceChildren();
  S1_STEP_NAMES.forEach((name, i) => {
    const n = i + 1;
    const item = s1El("button", "mission-step");
    item.type = "button";
    const open = n <= s1.completedSteps + 1;
    if (n <= s1.completedSteps) item.classList.add("done");
    if (n === s1.currentStep) {
      item.classList.add("current");
      item.setAttribute("aria-current", "step");
    }
    if (!open) item.classList.add("locked");
    item.append(
      s1El("span", "mission-step-num", n <= s1.completedSteps ? "✓" : open ? String(n) : "🔒"),
      s1El("span", "mission-step-name", name)
    );
    item.addEventListener("click", () => {
      if (open) goToStep(n);
      else showToast("🔒 Avval " + (n - 1) + "-qadamni bajaring.");
    });
    missionSteps.append(item);
  });
  const meta = s1El("div", "mission-meta", "Xatolar: " + s1.mistakes + " · Hozirgi baho: " + "★".repeat(s1StarsFor(s1.mistakes)) + "☆".repeat(3 - s1StarsFor(s1.mistakes)));
  missionSteps.append(meta);
}

function renderMission() {
  renderMissionSteps();
  missionBody.replaceChildren();
  if (s1.currentStep === 1) renderStepAnalysis();
  else if (s1.currentStep === 2) renderStepSolution();
  else if (s1.currentStep === 3) renderStepWord();
  else renderStepSubmit();
}

function missionHeader(eyebrow, title, lead) {
  missionBody.append(s1El("div", "quiz-eyebrow", eyebrow));
  const h = s1El("h2", "quiz-title", title);
  h.id = "missionTitle";
  missionBody.append(h);
  if (lead) missionBody.append(s1El("p", "quiz-lead", lead));
}

/* Savolni chizish (1- va 2-qadamda ishlatiladi) */
function renderChoiceQuestion(item, feedback, onPick) {
  const box = s1El("div", "mission-question");
  box.append(s1El("p", "quiz-question", item.q));
  const list = s1El("div", "quiz-options");
  item.options.forEach((text, k) => {
    const opt = s1Btn("quiz-option", "", () => onPick(k));
    opt.append(s1El("span", "quiz-letter", "ABCD"[k]), s1El("span", "quiz-option-text", text));
    if (feedback && feedback.correct && k === item.answer) opt.classList.add("correct");
    if (feedback && !feedback.correct && k === feedback.picked) opt.classList.add("wrong");
    if (feedback && feedback.correct) opt.disabled = true;
    list.append(opt);
  });
  box.append(list);
  if (feedback) {
    box.append(s1El("p", "mission-feedback " + (feedback.correct ? "ok" : "bad"), feedback.text));
  }
  return box;
}

/* ---------- 1-QADAM ---------- */

function renderStepAnalysis() {
  missionHeader("1-qadam", "Vaziyatni tahlil qil", null);

  const story = s1El("div", "mission-story");
  story.append(
    s1El("p", "", "🤖 ZUKO: «Qirollikda katta bayram bo‘ladi! Qirol barcha aholini xabardor qilish uchun rasmiy e’lon tayyorlashni buyurdi. E’lon Word hujjati ko‘rinishida bo‘lishi, «" + S1_FILE_NAME + "» nomi bilan saqlanib, saroyga topshirilishi kerak. Lekin hali hech kim bu ishni boshlamagan…»")
  );
  missionBody.append(story);

  if (s1.analysisIndex >= s1AnalysisQuestions.length) {
    missionBody.append(s1El("p", "mission-feedback ok", "✓ Vaziyat to‘liq tahlil qilindi. Muammo, kerakli dastur va kutilgan natija aniq!"));
    const row = s1El("div", "quiz-actions");
    row.append(s1Btn("quiz-btn quiz-btn-primary", "2-qadam: Yechimni tanla →", () => goToStep(2)));
    missionBody.append(row);
    return;
  }

  const i = s1.analysisIndex;
  missionBody.append(s1El("div", "mission-counter", "Savol " + (i + 1) + " / " + s1AnalysisQuestions.length));
  const item = s1AnalysisQuestions[i];
  missionBody.append(
    renderChoiceQuestion(item, s1.analysisFeedback, (k) => {
      if (k === item.answer) {
        s1.analysisFeedback = { correct: true, text: item.explain };
      } else {
        s1.mistakes += 1;
        s1.analysisFeedback = { correct: false, picked: k, text: "Unday emas. ZUKO’ning so‘zlarini qayta o‘qing va yana urinib ko‘ring." };
      }
      renderMission();
    })
  );

  if (s1.analysisFeedback && s1.analysisFeedback.correct) {
    const row = s1El("div", "quiz-actions");
    const last = i === s1AnalysisQuestions.length - 1;
    row.append(
      s1Btn("quiz-btn quiz-btn-primary", last ? "Tahlilni yakunlash ✓" : "Keyingi savol →", () => {
        s1.analysisIndex += 1;
        s1.analysisFeedback = null;
        if (s1.analysisIndex >= s1AnalysisQuestions.length) {
          completeStep(1);
          showToast("✅ 1-qadam bajarildi: vaziyat tahlil qilindi!");
        }
        renderMission();
      })
    );
    missionBody.append(row);
  }
}

/* ---------- 2-QADAM ---------- */

function renderStepSolution() {
  missionHeader("2-qadam", "Yechimni tanla", "Amallarni to‘g‘ri tartibda bosing: avval nima qilinadi, keyin nima?");

  const done = s1.orderPicked.length === s1SolutionOrder.length;

  const picked = s1El("ol", "mission-order-picked");
  s1SolutionOrder.forEach((_, k) => {
    const li = s1El("li", "mission-order-slot");
    if (k < s1.orderPicked.length) {
      li.classList.add("filled");
      li.textContent = s1SolutionOrder[s1.orderPicked[k]];
    } else {
      li.textContent = "…";
    }
    picked.append(li);
  });
  missionBody.append(picked);

  if (!done) {
    const pool = s1El("div", "mission-order-pool");
    s1.orderPool.forEach((idx) => {
      if (s1.orderPicked.includes(idx)) return;
      pool.append(
        s1Btn("mission-chip", s1SolutionOrder[idx], () => {
          const expected = s1.orderPicked.length;
          if (idx === expected) {
            s1.orderPicked.push(idx);
            s1.orderFeedback = { correct: true, text: "✓ To‘g‘ri!" };
          } else {
            s1.mistakes += 1;
            s1.orderFeedback = {
              correct: false,
              text: "✗ «" + s1SolutionOrder[idx] + "» hozir emas. O‘ylab ko‘ring: " + (expected + 1) + "-o‘rinda qaysi amal bajariladi?",
            };
          }
          renderMission();
        })
      );
    });
    missionBody.append(pool);
    if (s1.orderFeedback) {
      missionBody.append(s1El("p", "mission-feedback " + (s1.orderFeedback.correct ? "ok" : "bad"), s1.orderFeedback.text));
    }
    return;
  }

  missionBody.append(s1El("p", "mission-feedback ok", "✓ Ketma-ketlik to‘g‘ri! Endi fayl nomini tanlang."));

  missionBody.append(
    renderChoiceQuestion(s1NameQuestion, s1.nameFeedback, (k) => {
      if (k === s1NameQuestion.answer) {
        s1.nameFeedback = { correct: true, text: s1NameQuestion.explain };
        s1.nameAnswered = true;
        completeStep(2);
        showToast("✅ 2-qadam bajarildi: yechim tanlandi!");
      } else {
        s1.mistakes += 1;
        s1.nameFeedback = { correct: false, picked: k, text: "Bu nom to‘g‘ri emas. Topshiriqda qanday nom aytilgan edi?" };
      }
      renderMission();
    })
  );

  if (s1.nameAnswered) {
    const row = s1El("div", "quiz-actions");
    row.append(s1Btn("quiz-btn quiz-btn-primary", "3-qadam: Word’da bajar →", () => goToStep(3)));
    missionBody.append(row);
  }
}

/* ---------- 3-QADAM: Word simulyatori ---------- */

function s1NormalizeApostrophes(text) {
  return text.replace(/[’‘`ʼʻ']/g, "'");
}

function s1GetBlocks(page) {
  // contenteditable ichidagi qatorlar (bloklar)
  const blocks = [];
  page.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent.trim()) blocks.push(node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      blocks.push(node);
    }
  });
  return blocks;
}

function s1IsBold(node) {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  let hasText = false;
  let t;
  while ((t = walker.nextNode())) {
    if (!t.textContent.trim()) continue;
    hasText = true;
    const weight = parseInt(getComputedStyle(t.parentElement).fontWeight, 10);
    if (!(weight >= 600)) return false;
  }
  return hasText;
}

function s1IsCentered(node) {
  if (node.nodeType !== Node.ELEMENT_NODE) return false;
  const align = getComputedStyle(node).textAlign;
  return align === "center" || align === "-webkit-center";
}

function s1CountWords(text) {
  const words = text.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  return words.length;
}

function s1Checks() {
  const page = document.getElementById("mwPage");
  const result = {
    created: s1.doc.created,
    title: false,
    titleFormat: false,
    body: false,
    saved: false,
    words: 0,
  };
  if (!page || !s1.doc.created) return result;

  const blocks = s1GetBlocks(page);
  const first = blocks.find((b) => b.textContent.trim());
  if (first) {
    const t = s1NormalizeApostrophes(first.textContent.toLowerCase());
    result.title = /e'?lon/.test(t);
    result.titleFormat = result.title && s1IsBold(first) && s1IsCentered(first);
  }
  const bodyText = blocks
    .filter((b) => b !== first)
    .map((b) => b.textContent)
    .join(" ");
  result.words = s1CountWords(bodyText);
  result.body = result.words >= 20 && /\d/.test(bodyText);
  result.saved = s1.doc.savedName === S1_FILE_NAME && !s1.doc.dirty;
  return result;
}

function renderStepWord() {
  missionHeader(
    "3-qadam",
    "Word’da amalda bajar",
    "Qirollik bayrami haqida rasmiy e’lon yarating. O‘ng tomondagi ro‘yxat ishingizni avtomatik tekshiradi."
  );

  const wrap = s1El("div", "mw-wrap");

  /* --- Word oynasi --- */
  const mw = s1El("div", "mw");
  const titlebar = s1El("div", "mw-titlebar");
  const docName = s1El("span", "mw-docname", s1.doc.savedName || (s1.doc.created ? "Hujjat1" : "Word"));
  docName.id = "mwDocName";
  titlebar.append(s1El("span", "mw-logo", "W"), docName, s1El("span", "mw-app", " — Word (mashq oynasi)"));
  mw.append(titlebar);

  const ribbon = s1El("div", "mw-ribbon");
  const fileWrap = s1El("div", "mw-file");
  const fileBtn = s1Btn("mw-btn mw-file-btn", "Fayl ▾", () => fileMenu.classList.toggle("hidden"));
  fileBtn.setAttribute("aria-haspopup", "true");
  const fileMenu = s1El("div", "mw-file-menu hidden");
  fileMenu.append(
    s1Btn("mw-menu-item", "📄 Yangi hujjat   Ctrl+N", () => {
      fileMenu.classList.add("hidden");
      mwNewDocument();
    }),
    s1Btn("mw-menu-item", "💾 Saqlash   Ctrl+S", () => {
      fileMenu.classList.add("hidden");
      mwOpenSave();
    }),
    s1Btn("mw-menu-item", "💾 Boshqacha saqlash…", () => {
      fileMenu.classList.add("hidden");
      mwOpenSave(true);
    })
  );
  fileWrap.append(fileBtn, fileMenu);
  ribbon.append(fileWrap);

  const fmt = (label, title, cmd, cls) => {
    const b = s1Btn("mw-btn " + (cls || ""), label, () => mwFormat(cmd));
    b.title = title;
    b.setAttribute("aria-label", title);
    b.addEventListener("mousedown", (e) => e.preventDefault()); // belgilashni yo‘qotmaslik
    return b;
  };
  ribbon.append(
    s1El("span", "mw-sep"),
    fmt("B", "Qalin (Ctrl+B)", "bold", "mw-b"),
    fmt("I", "Qiya (Ctrl+I)", "italic", "mw-i"),
    fmt("U", "Tagiga chizilgan (Ctrl+U)", "underline", "mw-u"),
    s1El("span", "mw-sep"),
    fmt("⯇≡", "Chapga tekislash (Ctrl+L)", "justifyLeft"),
    fmt("≡", "Markazga tekislash (Ctrl+E)", "justifyCenter"),
    fmt("≡⯈", "O‘ngga tekislash (Ctrl+R)", "justifyRight"),
    fmt("☰", "Kenglik bo‘yicha (Ctrl+J)", "justifyFull")
  );
  mw.append(ribbon);

  const pageWrap = s1El("div", "mw-page-wrap");
  const placeholder = s1El("div", "mw-placeholder");
  placeholder.append(
    s1El("p", "", "Hujjat ochilmagan."),
    s1El("p", "", "Yangi hujjat yaratish uchun «Fayl → Yangi hujjat» ni bosing.")
  );
  const page = s1El("div", "mw-page");
  page.id = "mwPage";
  page.setAttribute("role", "textbox");
  page.setAttribute("aria-multiline", "true");
  page.setAttribute("aria-label", "Hujjat matni");
  page.spellcheck = false;
  if (s1.doc.created) {
    page.contentEditable = "true";
    page.innerHTML = s1.doc.html || "<p><br></p>";
    placeholder.classList.add("hidden");
  } else {
    page.classList.add("hidden");
  }
  pageWrap.append(placeholder, page);
  mw.append(pageWrap);

  const status = s1El("div", "mw-status");
  status.id = "mwStatus";
  mw.append(status);

  /* Saqlash oynasi */
  const saveDlg = s1El("div", "mw-save hidden");
  saveDlg.id = "mwSave";
  saveDlg.setAttribute("role", "dialog");
  saveDlg.setAttribute("aria-label", "Saqlash");
  saveDlg.append(s1El("h3", "mw-save-title", "💾 Hujjatni saqlash"));
  const nameLabel = s1El("label", "mw-field");
  nameLabel.append(s1El("span", "", "Fayl nomi:"));
  const nameInput = s1El("input", "mw-input");
  nameInput.id = "mwFileName";
  nameInput.type = "text";
  nameInput.autocomplete = "off";
  nameLabel.append(nameInput);
  const typeLabel = s1El("label", "mw-field");
  typeLabel.append(s1El("span", "", "Fayl turi:"));
  const typeSelect = s1El("select", "mw-input");
  typeSelect.id = "mwFileType";
  [
    [".docx", "Word hujjati (*.docx)"],
    [".txt", "Oddiy matn (*.txt)"],
    [".pdf", "PDF (*.pdf)"],
  ].forEach(([v, t]) => {
    const o = s1El("option", "", t);
    o.value = v;
    typeSelect.append(o);
  });
  typeLabel.append(typeSelect);
  const saveMsg = s1El("p", "mw-save-msg");
  saveMsg.id = "mwSaveMsg";
  const saveRow = s1El("div", "mw-save-row");
  saveRow.append(
    s1Btn("quiz-btn", "Bekor qilish", () => saveDlg.classList.add("hidden")),
    s1Btn("quiz-btn quiz-btn-finish", "Saqlash", mwConfirmSave)
  );
  saveDlg.append(nameLabel, typeLabel, saveMsg, saveRow);
  mw.append(saveDlg);

  wrap.append(mw);

  /* --- Tekshiruv ro‘yxati --- */
  const side = s1El("aside", "mw-side");
  side.append(s1El("h3", "mw-side-title", "Kutilayotgan natija"));
  const checklist = s1El("ul", "mw-checklist");
  checklist.id = "mwChecklist";
  side.append(checklist);

  const hint = s1El("details", "mw-hint");
  hint.append(s1El("summary", "", "💡 Namuna kerakmi?"));
  hint.append(
    s1El("p", "", "1-qator (sarlavha): QIROLLIK E’LONI — qalin va markazda."),
    s1El("p", "", "Keyingi qatorlar: «Hurmatli qirollik aholisi! 2026-yil 21-mart kuni soat 10:00 da saroy maydonida Qirollik bayrami bo‘lib o‘tadi. Bayramda konsert, sport musobaqalari va sovg‘alar bor. Barchangizni taklif qilamiz!»"),
    s1El("p", "", "So‘ng: Fayl → Saqlash → nom: Qirollik_bayrami, turi: Word hujjati (*.docx).")
  );
  side.append(hint);

  const next = s1Btn("quiz-btn quiz-btn-primary mw-next", "4-qadam: Natijani topshir →", () => {
    completeStep(3);
    goToStep(4);
  });
  next.id = "mwNext";
  side.append(next);
  wrap.append(side);

  missionBody.append(wrap);

  /* hodisalar */
  page.addEventListener("input", () => {
    s1.doc.html = page.innerHTML;
    if (s1.doc.savedHtml !== null) s1.doc.dirty = page.innerHTML !== s1.doc.savedHtml;
    mwUpdate();
  });
  page.addEventListener("keyup", mwUpdate);
  page.addEventListener("mouseup", mwUpdate);
  page.addEventListener("paste", (e) => {
    // faqat oddiy matn qo‘yiladi
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData("text/plain");
    document.execCommand("insertText", false, text);
  });
  page.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    const map = { b: "bold", i: "italic", u: "underline", e: "justifyCenter", l: "justifyLeft", r: "justifyRight", j: "justifyFull" };
    if (map[k]) {
      e.preventDefault();
      mwFormat(map[k]);
    }
  });
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      mwConfirmSave();
    }
  });

  mwUpdate();
}

function mwNewDocument() {
  const page = document.getElementById("mwPage");
  if (s1.doc.created) {
    showToast("📄 Hujjat allaqachon ochiq. Matnni yozishda davom eting.");
    page.focus();
    return;
  }
  s1.doc.created = true;
  s1.doc.html = "<p><br></p>";
  page.innerHTML = s1.doc.html;
  page.contentEditable = "true";
  page.classList.remove("hidden");
  document.execCommand("defaultParagraphSeparator", false, "p");
  document.querySelector(".mw-placeholder").classList.add("hidden");
  document.getElementById("mwDocName").textContent = "Hujjat1";
  page.focus();
  showToast("📄 Yangi hujjat yaratildi! Endi sarlavhani yozing.");
  mwUpdate();
}

function mwFormat(cmd) {
  if (!s1.doc.created) {
    showToast("Avval yangi hujjat yarating: Fayl → Yangi hujjat.");
    return;
  }
  const page = document.getElementById("mwPage");
  const sel = window.getSelection();
  if (!sel.rangeCount || !page.contains(sel.anchorNode)) {
    page.focus();
  }
  document.execCommand("defaultParagraphSeparator", false, "p");
  document.execCommand(cmd, false, null);
  s1.doc.html = page.innerHTML;
  if (s1.doc.savedHtml !== null) s1.doc.dirty = page.innerHTML !== s1.doc.savedHtml;
  mwUpdate();
}

function mwOpenSave(forceDialog) {
  if (!s1.doc.created) {
    showToast("Saqlash uchun avval yangi hujjat yarating.");
    return;
  }
  const page = document.getElementById("mwPage");
  // Allaqachon to‘g‘ri nom bilan saqlangan bo‘lsa — darhol saqlaymiz (Word kabi)
  if (!forceDialog && s1.doc.savedName === S1_FILE_NAME) {
    s1.doc.savedHtml = page.innerHTML;
    s1.doc.dirty = false;
    showToast("💾 O‘zgarishlar «" + S1_FILE_NAME + "» fayliga saqlandi.");
    mwUpdate();
    return;
  }
  const dlg = document.getElementById("mwSave");
  dlg.classList.remove("hidden");
  const input = document.getElementById("mwFileName");
  input.value = s1.doc.savedName ? s1.doc.savedName.replace(/\.[^.]+$/, "") : "Hujjat1";
  document.getElementById("mwFileType").value = ".docx";
  document.getElementById("mwSaveMsg").textContent = "";
  input.focus();
  input.select();
}

function mwConfirmSave() {
  const input = document.getElementById("mwFileName");
  const type = document.getElementById("mwFileType").value;
  const msg = document.getElementById("mwSaveMsg");
  let name = input.value.trim();
  if (name.toLowerCase().endsWith(type)) name = name.slice(0, -type.length);

  if (!name) {
    msg.textContent = "Fayl nomini kiriting.";
    return;
  }
  if (/[\\/:*?"<>|]/.test(name)) {
    s1.mistakes += 1;
    msg.textContent = "✗ Fayl nomida \\ / : * ? \" < > | belgilaridan foydalanib bo‘lmaydi.";
    renderMissionSteps();
    return;
  }
  if (type !== ".docx") {
    s1.mistakes += 1;
    msg.textContent = "✗ E’lon Word hujjati bo‘lishi kerak. Fayl turini «Word hujjati (*.docx)» qiling.";
    renderMissionSteps();
    return;
  }
  if (name.toLowerCase() !== S1_FILE_BASE.toLowerCase()) {
    s1.mistakes += 1;
    msg.textContent =
      /\s/.test(name) && name.replace(/\s+/g, "_").toLowerCase() === S1_FILE_BASE.toLowerCase()
        ? "✗ Deyarli to‘g‘ri! Fayl nomida bo‘sh joy o‘rniga «_» belgisini ishlating."
        : "✗ Topshiriqdagi nom boshqacha edi. Missiya vazifasini eslang.";
    renderMissionSteps();
    return;
  }

  const page = document.getElementById("mwPage");
  s1.doc.savedName = S1_FILE_NAME;
  s1.doc.savedHtml = page.innerHTML;
  s1.doc.dirty = false;
  document.getElementById("mwSave").classList.add("hidden");
  document.getElementById("mwDocName").textContent = S1_FILE_NAME;
  showToast("💾 Hujjat «" + S1_FILE_NAME + "» nomi bilan saqlandi!");
  mwUpdate();
}

function mwUpdate() {
  const list = document.getElementById("mwChecklist");
  if (!list) return;
  const c = s1Checks();
  const items = [
    [c.created, "Yangi hujjat yaratilgan"],
    [c.title, "Sarlavha yozilgan (1-qatorda «E’lon» so‘zi)"],
    [c.titleFormat, "Sarlavha qalin va markazda"],
    [c.body, "E’lon matni kiritilgan: kamida 20 so‘z va sana (hozir " + c.words + " so‘z)"],
    [c.saved, "Hujjat «" + S1_FILE_NAME + "» nomi bilan saqlangan" + (s1.doc.dirty ? " — o‘zgarishlar saqlanmagan!" : "")],
  ];
  list.replaceChildren();
  items.forEach(([ok, text]) => {
    const li = s1El("li", ok ? "ok" : "");
    li.append(s1El("span", "mw-check", ok ? "✓" : "○"), s1El("span", "", text));
    list.append(li);
  });

  const status = document.getElementById("mwStatus");
  if (status) {
    status.textContent = s1.doc.created
      ? "So‘zlar: " + s1CountWords(document.getElementById("mwPage").textContent) +
        " · " + (s1.doc.savedName ? (s1.doc.dirty ? "Saqlanmagan o‘zgarishlar bor" : "Saqlangan") : "Saqlanmagan")
      : "Hujjat ochilmagan";
  }

  const allOk = c.created && c.title && c.titleFormat && c.body && c.saved;
  const next = document.getElementById("mwNext");
  if (next) next.disabled = !allOk;
  if (allOk && s1.completedSteps < 3) {
    completeStep(3);
    renderMissionSteps();
    showToast("✅ 3-qadam bajarildi! Hujjat tayyor. Endi natijani topshiring.");
  }
}

/* Ctrl+S — Word oynasi ochiq bo‘lganda saqlash */
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && document.getElementById("mwPage") &&
      !missionPage.classList.contains("hidden") && s1.currentStep === 3) {
    e.preventDefault();
    mwOpenSave();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n" && document.getElementById("mwPage") &&
      !missionPage.classList.contains("hidden") && s1.currentStep === 3) {
    e.preventDefault();
    mwNewDocument();
  }
});

/* ---------- 4-QADAM ---------- */

function s1DownloadDoc() {
  const html =
    "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>" +
    "<head><meta charset='utf-8'><title>Qirollik bayrami</title>" +
    "<style>body{font-family:'Times New Roman';font-size:14pt;line-height:1.5}</style></head><body>" +
    (s1.doc.savedHtml || "") +
    "</body></html>";
  const blob = new Blob(["﻿", html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = S1_FILE_BASE + ".doc";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function renderStepSubmit() {
  missionHeader("4-qadam", "Natijani topshir", "Hujjatingizni tekshirib, saroyga topshiring.");

  const preview = s1El("div", "mission-preview");
  preview.append(s1El("div", "mission-preview-name", "📄 " + (s1.doc.savedName || "—")));
  const paper = s1El("div", "mission-paper");
  paper.innerHTML = s1.doc.savedHtml || "<p>Hujjat saqlanmagan.</p>";
  preview.append(paper);
  missionBody.append(preview);

  const stars = s1StarsFor(s1.mistakes);
  const result = s1El("div", "quiz-result quiz-result-" + (stars === 3 ? "great" : stars === 2 ? "good" : "ok"));
  result.append(
    s1El("div", "quiz-score mission-stars", "★".repeat(stars) + "☆".repeat(3 - stars)),
    s1El("div", "quiz-grade", stars + " ta yulduz"),
    s1El(
      "div",
      "quiz-result-meta",
      "Xatolar soni: " + s1.mistakes + " · 0–1 xato = 3 yulduz, 2–4 xato = 2 yulduz, 5+ xato = 1 yulduz · Mukofot: +" + S1_XP + " XP, +" + S1_COINS + " tanga"
    )
  );
  missionBody.append(result);

  const row = s1El("div", "quiz-actions");
  if (!s1.submitted) {
    row.append(
      s1Btn("quiz-btn", "← Hujjatni tahrirlash", () => goToStep(3)),
      s1Btn("quiz-btn quiz-btn-finish", "Saroyga topshirish ✓", () => {
        s1.submitted = true;
        completeStep(4);
        s1.bestStars = Math.max(s1.bestStars, stars);
        playerStats.xp += S1_XP;
        playerStats.coins += S1_COINS;
        if (typeof completeRegion1Stage === "function") completeRegion1Stage(1, stars);
        showToast("🎉 Missiya bajarildi! " + "★".repeat(stars) + " · +" + S1_XP + " XP · +" + S1_COINS + " tanga. 2-bosqich ochildi!", 6000);
        renderMission();
      })
    );
  } else {
    missionBody.append(s1El("p", "mission-feedback ok", "🎉 «Qirollik e’loni» saroyga topshirildi! Jami: " + playerStats.xp + " XP, " + playerStats.coins + " tanga."));
    row.append(
      s1Btn("quiz-btn", "⬇ Hujjatni yuklab olish (.doc)", s1DownloadDoc),
      s1Btn("quiz-btn", "↻ Missiyani qayta o‘ynash", () => {
        s1ResetAttempt();
        renderStage1Marks();
        goToStep(1);
      }),
      s1Btn("quiz-btn quiz-btn-primary", "1-hudud xaritasiga →", backToRegion1Map)
    );
  }
  missionBody.append(row);
}

/* =========================================
   ULASH
========================================= */

if (stage1Hotspots) {
  makeFocusable(stage1Hotspots, "[data-s1-step], [data-s1-action]");
  stage1Hotspots.addEventListener("click", (e) => activateStage1Hotspot(e.target));
  stage1Hotspots.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activateStage1Hotspot(e.target);
    }
  });
}

if (s1BackButton) s1BackButton.addEventListener("click", backToRegion1Map);
if (missionClose) missionClose.addEventListener("click", closeMission);
missionPage.addEventListener("click", (e) => {
  if (e.target === missionPage) closeMission();
});

// 1-hudud xaritasidagi 1-bosqich shu sahifani ochadi
if (typeof region1StagePages === "object") {
  region1StagePages[1] = openStage1Intro;
}

s1ResetAttempt();

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-1-bosqich-1.webp";
});
