"use strict";

/* =========================================
   2-HUDUD 14-BOSQICH: BARABAN METODI («Word omad barabani»)
   Jamoalar navbat bilan barabanni aylantiradi; to‘xtagan bo‘limdagi
   topshiriqni Word oynasida bajaradi. To‘g‘ri — +10, bonus — +5, xato — 0.
   Vaqt: 5 daqiqa. Eng ko‘p ball — g‘olib.
   Baraban bo‘limlari soat mili bo‘yicha, tepadan boshlab (har biri 60°).
========================================= */

const BAR_TIME = 300;
const BAR_XP = 40;

const barTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#8a3fd1", icon: "🟣" },
];

/* 0° = tepa; bo‘lim i — [i*60°, (i+1)*60°) soat mili bo‘yicha */
const barSectors = [
  { id: "table", title: "3×3 jadval yarating", icon: "▦" },
  { id: "image", title: "Hujjatga rasm joylashtiring", icon: "🖼️" },
  { id: "border", title: "Sahifa chegarasini sozlang", icon: "▢" },
  { id: "question", title: "Word buyruqlariga oid savolga javob bering", icon: "❓" },
  { id: "bonus", title: "Omad! Qo‘shimcha ball", icon: "🎁" },
  { id: "columns", title: "Matnni ikki ustunga ajrating", icon: "▥" },
];

const barQuestions = [
  { q: "Matnni ikki ustunga ajratish qaysi tabda?", options: ["Bosh sahifa", "Maket (Layout)", "Havolalar", "Ko‘rinish"], answer: 1 },
  { q: "Ctrl+Z nima qiladi?", options: ["Saqlaydi", "Oxirgi amalni bekor qiladi", "Nusxalaydi", "Chop etadi"], answer: 1 },
  { q: "Sahifa chegaralari qaysi tabda joylashgan?", options: ["Dizayn (Konstruktor)", "Qo‘shish", "Havolalar", "Fayl"], answer: 0 },
  { q: "Hujjatni PDF formatida saqlash uchun:", options: ["Fayl → Boshqacha saqlash → PDF", "Qo‘shish → PDF", "Maket → PDF", "Ctrl+P"], answer: 0 },
  { q: "Matnni topib boshqa so‘zga almashtirish tugmalari:", options: ["Ctrl+F", "Ctrl+H", "Ctrl+R", "Ctrl+A"], answer: 1 },
  { q: "Jadvalda yangi satr qo‘shish uchun oxirgi katakda:", options: ["Enter", "Tab", "Esc", "Delete"], answer: 1 },
];

const BAR_TEXT =
  "<p><b>Word dasturi</b></p>" +
  "<p>Word dasturi matnli hujjatlarni yaratish, tahrirlash va bezash uchun mo‘ljallangan. Unda jadval, rasm, shakl va boshqa obyektlarni joylashtirish mumkin. Ustunlar gazeta va bukletlarda matnni chiroyli joylashtirishga yordam beradi.</p>";

const bar = {
  running: false,
  finished: false,
  team: 0,
  scores: [0, 0],
  spins: [0, 0],
  timeLeft: BAR_TIME,
  timer: null,
  rotation: 0,
  spinning: false,
  sector: null,
  qIndex: 0,
  log: [],
};

const barPage = document.getElementById("barPage");
const barGame = document.getElementById("barGame");
const barBody = document.getElementById("barBody");
const barWheel = document.getElementById("barWheel");

function bEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function bBtn(cls, text, fn) {
  const b = bEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function barFmt(s) {
  s = Math.max(0, s);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

/* ---------- Sahifa ---------- */

function openBaraban() {
  hideRegionPages();
  modal.classList.add("hidden");
  barPage.classList.remove("hidden");
  barRenderPage();
}

function closeBaraban() {
  barStop();
  bar.running = false;
  barGame.classList.add("hidden");
  barPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

function barStop() {
  if (bar.timer) clearInterval(bar.timer);
  bar.timer = null;
}

function barRenderPage() {
  [0, 1].forEach((t) => {
    const el = document.getElementById("barScore" + t);
    el.textContent = bar.scores[t] + " ball";
    el.style.background = barTeams[t].color;
    el.classList.toggle("active", bar.running && bar.team === t);
  });
  const st = document.getElementById("barStatus");
  if (bar.running) {
    st.textContent = "⏱ " + barFmt(bar.timeLeft) + "  ·  " + barTeams[bar.team].icon + " Navbat: " + barTeams[bar.team].name;
    st.style.borderColor = barTeams[bar.team].color;
  } else {
    st.textContent = bar.finished ? "O‘yin yakunlandi" : "⏱ 05:00 · «O‘yinni boshlash»ni bosing";
    st.style.borderColor = "";
  }
  document.getElementById("barStart").textContent = bar.running ? "🎡 Aylantirish" : bar.finished ? "↻ Qayta o‘ynash" : "▶ O‘yinni boshlash";
}

/* ---------- O‘yin ---------- */

function barStart() {
  bar.running = true;
  bar.finished = false;
  bar.team = 0;
  bar.scores = [0, 0];
  bar.spins = [0, 0];
  bar.log = [];
  bar.timeLeft = BAR_TIME;
  barStop();
  bar.timer = setInterval(() => {
    bar.timeLeft -= 1;
    barRenderPage();
    if (bar.timeLeft <= 0 && !bar.spinning && barGame.classList.contains("hidden")) barFinish(true);
  }, 1000);
  barRenderPage();
  showToast("▶ O‘yin boshlandi! 1-jamoa barabanni aylantiradi — g‘ildirakni bosing.", 3500);
}

function barSpin() {
  if (!bar.running) {
    if (bar.finished || !bar.running) barStart();
    return;
  }
  if (bar.spinning || !barGame.classList.contains("hidden")) return;
  if (bar.timeLeft <= 0) return barFinish(true);

  bar.spinning = true;
  const target = Math.floor(Math.random() * barSectors.length);
  // bo‘lim markazi tepaga (ko‘rsatkich ostiga) kelishi uchun burilish
  const center = target * 60 + 30 + (Math.random() * 36 - 18);
  const current = ((bar.rotation % 360) + 360) % 360;
  let delta = (360 - center - current + 720) % 360;
  delta += 360 * (4 + Math.floor(Math.random() * 2));
  bar.rotation += delta;
  barWheel.style.transform = "rotate(" + bar.rotation + "deg)";

  setTimeout(() => {
    bar.spinning = false;
    bar.sector = barSectors[target];
    bar.spins[bar.team] += 1;
    barOpenTask();
  }, 4200);
}

function barNextTurn() {
  barGame.classList.add("hidden");
  bar.team = 1 - bar.team;
  barRenderPage();
  if (bar.timeLeft <= 0) barFinish(true);
}

function barAward(points, note) {
  bar.scores[bar.team] += points;
  bar.log.push({ team: bar.team, task: bar.sector.title, points });
  barRenderPage();
  barBody.replaceChildren();
  barBody.append(bEl("div", "quiz-eyebrow", barTeams[bar.team].name));
  const h = bEl("h2", "quiz-title", points > 0 ? "✅ +" + points + " ball!" : "✗ 0 ball");
  h.id = "barTitle";
  barBody.append(h);
  barBody.append(bEl("p", "quiz-lead", note));
  const row = bEl("div", "quiz-actions");
  const nextTeam = barTeams[1 - bar.team];
  row.append(bBtn("quiz-btn quiz-btn-primary", bar.timeLeft > 0 ? "Navbat: " + nextTeam.name + " →" : "Natijalarni ko‘rish →", barNextTurn));
  barBody.append(row);
}

/* ---------- Topshiriq oynasi ---------- */

function barOpenTask() {
  const s = bar.sector;
  const t = bar.team;
  barGame.classList.remove("hidden");
  barBody.replaceChildren();
  const banner = bEl("div", "es-turn-team tbl-banner", barTeams[t].icon + " " + barTeams[t].name + " · baraban to‘xtadi:");
  banner.style.borderColor = barTeams[t].color;
  banner.style.color = barTeams[t].color;
  barBody.append(banner);
  const h = bEl("h2", "quiz-title", s.icon + " " + s.title);
  h.id = "barTitle";
  barBody.append(h);

  if (s.id === "bonus") {
    barBody.append(bEl("p", "quiz-lead", "🎁 Omad kulib boqdi! Jamoangizga bonus beriladi."));
    const row = bEl("div", "quiz-actions");
    row.append(bBtn("quiz-btn quiz-btn-finish", "Bonusni olish (+5)", () => barAward(5, "Omad! Bonus ball qo‘shildi.")));
    barBody.append(row);
    return;
  }

  if (s.id === "question") {
    const item = barQuestions[bar.qIndex % barQuestions.length];
    bar.qIndex += 1;
    const box = bEl("div", "mission-question");
    box.append(bEl("p", "quiz-question", item.q));
    const list = bEl("div", "quiz-options");
    item.options.forEach((text, k) => {
      const o = bBtn("quiz-option", "", () =>
        barAward(k === item.answer ? 10 : 0, k === item.answer ? "To‘g‘ri javob!" : "To‘g‘ri javob: " + item.options[item.answer] + ".")
      );
      o.append(bEl("span", "quiz-letter", "ABCD"[k]), bEl("span", "quiz-option-text", text));
      list.append(o);
    });
    box.append(list);
    barBody.append(box);
    return;
  }

  barBody.append(bEl("p", "quiz-lead", "Kerakli buyruqni toping va bajaring. Faqat bitta urinish — noto‘g‘ri buyruq 0 ball!"));
  barRenderWord();
}

function barRenderWord() {
  const s = bar.sector;
  const mw = bEl("div", "mw bar-mw");
  const tb = bEl("div", "mw-titlebar");
  tb.append(bEl("span", "mw-logo", "W"), bEl("span", "mw-docname", "Baraban.docx"), bEl("span", "mw-app", " — Word"));
  mw.append(tb);
  const page = bEl("div", "mw-page bar-page");
  page.innerHTML = BAR_TEXT;

  const ribbon = bEl("div", "mw-ribbon");
  const wrong = (name) => barAward(0, "«" + name + "» — bu boshqa buyruq. Topshiriq: " + s.title + ".");
  const opt = (label, title, fn) => {
    const b = bBtn("mw-btn", label, fn);
    b.title = title;
    b.setAttribute("aria-label", title);
    return b;
  };

  // Ustunlar
  const colWrap = bEl("div", "mw-file");
  const colMenu = bEl("div", "mw-file-menu hidden");
  [1, 2, 3].forEach((n) =>
    colMenu.append(
      bBtn("mw-menu-item", n + " ta ustun", () => {
        colMenu.classList.add("hidden");
        if (s.id !== "columns") return wrong("Ustunlar");
        page.style.columnCount = n;
        page.style.columnGap = "28px";
        setTimeout(() => barAward(n === 2 ? 10 : 0, n === 2 ? "Matn ikki ustunga ajratildi!" : "Topshiriq 2 ta ustun edi, siz " + n + " ta tanladingiz."), 900);
      })
    )
  );
  colWrap.append(opt("▥ Ustunlar ▾", "Maket → Ustunlar", () => colMenu.classList.toggle("hidden")), colMenu);

  // Jadval
  const tabWrap = bEl("div", "mw-file");
  const tabMenu = bEl("div", "mw-file-menu hidden bar-grid-pick");
  const pick = bEl("div", "bar-pick");
  const label = bEl("p", "bar-pick-label", "Jadval: 0 × 0");
  for (let r = 1; r <= 5; r++)
    for (let c = 1; c <= 5; c++) {
      const cell = bBtn("bar-pick-cell", "", () => {
        tabMenu.classList.add("hidden");
        if (s.id !== "table") return wrong("Jadval");
        let html = '<table class="tz-table">';
        for (let i = 0; i < r; i++) html += "<tr>" + "<td>&nbsp;</td>".repeat(c) + "</tr>";
        page.insertAdjacentHTML("beforeend", html + "</table>");
        setTimeout(() => barAward(r === 3 && c === 3 ? 10 : 0, r === 3 && c === 3 ? "3×3 jadval yaratildi!" : "Topshiriq 3×3 edi, siz " + r + "×" + c + " tanladingiz."), 900);
      });
      cell.setAttribute("aria-label", r + " satr, " + c + " ustun");
      cell.addEventListener("mouseenter", () => {
        label.textContent = "Jadval: " + r + " × " + c;
        pick.querySelectorAll(".bar-pick-cell").forEach((x, i) => x.classList.toggle("on", Math.floor(i / 5) < r && (i % 5) < c));
      });
      cell.addEventListener("focus", () => (label.textContent = "Jadval: " + r + " × " + c));
      pick.append(cell);
    }
  tabMenu.append(label, pick);
  tabWrap.append(opt("▦ Jadval ▾", "Qo‘shish → Jadval", () => tabMenu.classList.toggle("hidden")), tabMenu);

  // Chegara
  const brWrap = bEl("div", "mw-file");
  const brMenu = bEl("div", "mw-file-menu hidden");
  [["solid", "Oddiy chiziq"], ["double", "Qo‘sh chiziq"], ["dashed", "Uzuq chiziq"]].forEach(([st, name]) =>
    brMenu.append(
      bBtn("mw-menu-item", name, () => {
        brMenu.classList.add("hidden");
        if (s.id !== "border") return wrong("Sahifa chegaralari");
        page.style.outline = "4px " + st + " #1f4fb5";
        page.style.outlineOffset = "-14px";
        setTimeout(() => barAward(10, "Sahifa chegarasi «" + name + "» bilan sozlandi!"), 900);
      })
    )
  );
  brWrap.append(opt("▢ Sahifa chegaralari ▾", "Dizayn → Sahifa chegaralari", () => brMenu.classList.toggle("hidden")), brMenu);

  ribbon.append(
    opt("B", "Qalin", () => wrong("Qalin")),
    opt("☰ Hoshiyalar", "Maket → Hoshiyalar", () => wrong("Hoshiyalar")),
    colWrap,
    tabWrap,
    opt("🖼 Rasm", "Qo‘shish → Rasm", () => {
      if (s.id !== "image") return wrong("Rasm");
      page.insertAdjacentHTML("beforeend", '<p class="tz-img">🖼️ Rasm</p>');
      setTimeout(() => barAward(10, "Rasm hujjatga joylashtirildi!"), 900);
    }),
    opt("▭ Kolontitul", "Qo‘shish → Kolontitul", () => wrong("Kolontitul")),
    brWrap
  );
  mw.append(ribbon);
  const pw = bEl("div", "mw-page-wrap bar-page-wrap");
  pw.append(page);
  mw.append(pw);
  barBody.append(mw);
}

/* ---------- Yakun ---------- */

function barFinish(timeUp) {
  if (bar.finished) return;
  barStop();
  bar.running = false;
  bar.finished = true;
  barGame.classList.add("hidden");
  barRenderPage();

  const [a, b] = bar.scores;
  const w = a === b ? -1 : a > b ? 0 : 1;
  const ok = bar.log.filter((x) => x.points > 0).length;
  const stars = ok >= 8 ? 3 : ok >= 5 ? 2 : ok >= 2 ? 1 : 0;
  if (stars > 0) {
    if (window.playerStats) window.playerStats.xp += BAR_XP;
    if (typeof completeRegion2Stage === "function") completeRegion2Stage(14, stars);
  }

  previousFocus = document.activeElement;
  currentPage = "bar-result";
  modalIcon.textContent = "🎡";
  modalTitle.textContent = w < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + barTeams[w].name + "»";
  modalDescription.textContent =
    (timeUp ? "Vaqt tugadi. " : "") +
    barTeams.map((t, i) => t.name + ": " + bar.scores[i] + " ball (" + bar.spins[i] + " marta aylantirdi)").join(" · ") +
    ". Muvaffaqiyatli topshiriqlar: " + ok + ". " +
    (stars > 0 ? "Bosqich bajarildi: " + "★".repeat(stars) + "☆".repeat(3 - stars) + " · +" + BAR_XP + " XP." : "Bosqichdan o‘tish uchun kamida 2 ta topshiriq bajarilishi kerak.");
  continueButton.textContent = "Qayta o‘ynash ↻";
  modal.classList.remove("hidden");
  closeButton.focus();
}

/* ---------- Ulash ---------- */

if (barPage) {
  const run = (a) => {
    switch (a) {
      case "home":
        barStop();
        goHome();
        break;
      case "back":
        closeBaraban();
        break;
      case "spin":
        barSpin();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Baraban qayerda to‘xtashini hech kim bilmaydi — shuning uchun hamma buyruqlarni bilish kerak!", 4500);
        break;
      case "method":
        showToast("🎡 Baraban metodi: tasodifiy topshiriq o‘quvchini har qanday vaziyatga tayyor bo‘lishga o‘rgatadi.", 4500);
        break;
      case "rules":
        showToast("📜 Jamoalar navbat bilan aylantiradi → tushgan topshiriqni Word’da bajaradi → 5 daqiqada eng ko‘p ball — g‘olib.", 5000);
        break;
      case "points":
        showToast("🏅 To‘g‘ri bajarilgan vazifa: +10 · Bonus: +5 · Xato javob: 0.", 4000);
        break;
      case "list":
        showToast("📋 Ustunlar · 3×3 jadval · Rasm · Sahifa chegarasi · Savol · Omad bonusi.", 4500);
        break;
      case "goal":
        showToast("🎯 Maqsad: Word imkoniyatlaridan amaliy foydalanish ko‘nikmasini mustahkamlash.", 4000);
        break;
    }
  };
  barPage.querySelectorAll("[data-bar-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.barAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.barAction);
      }
    });
  });
  document.getElementById("barStart").addEventListener("click", barSpin);
  continueButton.addEventListener("click", () => {
    if (currentPage === "bar-result") {
      closeModal();
      barStart();
    }
  });
  if (typeof region2StagePages === "object") region2StagePages[14] = openBaraban;
  barRenderPage();
}

window.addEventListener("load", () => {
  ["assets/images/hudud-2-baraban.webp", "assets/images/hudud-2-baraban-gildirak.webp"].forEach((src) => {
    const img = new Image();
    img.src = src;
  });
});
