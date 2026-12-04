"use strict";

/* =========================================
   2-HUDUD 20-BOSQICH: PANTOMIMA METODI
   1) Jamoa vakili maxfiy kartochkadan so‘z oladi (mavzuni o‘zi tanlaydi)
   2) So‘zni gapirmasdan, harakatlar bilan ko‘rsatadi
   3) O‘z jamoasi 30 soniyada topishi kerak (+2 ball)
   4) Topilmasa, navbat ikkinchi jamoaga o‘tadi — 15 soniya (+1 ball)
   5) 6 raund: har bir mavzu bir marta o‘ynaladi
========================================= */

const PM_XP = 50;
const PM_TIME = 30;
const PM_STEAL = 15;

const pmTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#c8323c", icon: "🔴" },
];

/* w — kartochkadagi so‘z, a — qabul qilinadigan boshqa javoblar */
const pmThemes = [
  { id: "hayvon", icon: "🐾", name: "Hayvonlar", words: [
    { w: "Sher" }, { w: "Fil" }, { w: "Maymun" }, { w: "Quyon" }, { w: "Kenguru" }, { w: "Ilon" },
  ] },
  { id: "kasb", icon: "👨‍🍳", name: "Kasblar", words: [
    { w: "Oshpaz", a: ["povar"] }, { w: "Shifokor", a: ["vrach", "doktor"] }, { w: "Haydovchi", a: ["shofyor"] },
    { w: "Rassom" }, { w: "Sartarosh" }, { w: "O‘qituvchi", a: ["muallim", "ustoz"] },
  ] },
  { id: "sport", icon: "⚽", name: "Sport turlari", words: [
    { w: "Futbol" }, { w: "Suzish" }, { w: "Boks" }, { w: "Basketbol" }, { w: "Tennis" }, { w: "Kurash" },
  ] },
  { id: "ertak", icon: "📖", name: "Ertak qahramonlari", words: [
    { w: "Nasriddin Afandi", a: ["afandi", "nasriddin"] }, { w: "Alpomish" }, { w: "Zumrad" },
    { w: "Qizil qalpoqcha" }, { w: "Zolushka" }, { w: "Aladdin" },
  ] },
  { id: "tabiat", icon: "🌦️", name: "Tabiat hodisalari", words: [
    { w: "Yomg‘ir" }, { w: "Qor" }, { w: "Shamol", a: ["bo‘ron"] }, { w: "Momaqaldiroq", a: ["chaqmoq"] },
    { w: "Kamalak" }, { w: "Zilzila", a: ["yer silkinishi"] },
  ] },
  { id: "buyum", icon: "☕", name: "Kundalik buyumlar", words: [
    { w: "Tish cho‘tkasi" }, { w: "Soyabon", a: ["zontik"] }, { w: "Dazmol" }, { w: "Telefon" },
    { w: "Qaychi" }, { w: "Choynak" },
  ] },
];

const PM_ROUNDS = 6;

const pm = {
  round: 0, // 0..5
  phase: "choose", // choose | card | act | steal | result | final
  results: [], // {team, theme, word, by: 0|1|-1, guesses: []}
  usedThemes: [],
  usedWords: {},
  cur: null,
  left: PM_TIME,
  timer: null,
  scores: [0, 0],
  finished: false,
  shown: false,
};

const pmPage = document.getElementById("pmPage");
const pmGame = document.getElementById("pmGame");
const pmBody = document.getElementById("pmBody");
const pmSteps = document.getElementById("pmSteps");

function pmEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function pmBtn(cls, text, fn) {
  const b = pmEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function pmNorm(s) {
  return s
    .toLowerCase()
    .replace(/[‘’ʻʼ`´']/g, "")
    .replace(/[^a-zа-яёўқғҳ0-9]/g, "");
}

function pmIsRight(guess, card) {
  const g = pmNorm(guess);
  if (!g) return false;
  return [card.w, ...(card.a || [])].some((x) => pmNorm(x) === g);
}

function pmTeamOfRound(r) {
  return r % 2;
}

/* ---------- Sahifa ---------- */

function openPantomima() {
  hideRegionPages();
  modal.classList.add("hidden");
  pmPage.classList.remove("hidden");
  pmRenderPage();
}

function closePantomima() {
  pmStopTimer();
  pmGame.classList.add("hidden");
  pmPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

/* Mavzu kartochkalari markazi (1280 × 720) */
const PM_THEME_POS = [160, 351, 541, 732, 925, 1115];

function pmRenderPage() {
  [0, 1].forEach((t) => (document.getElementById("pmScore" + t).textContent = pm.scores[t] + " ball"));
  const marks = document.getElementById("pmMarks");
  marks.replaceChildren();
  pmThemes.forEach((th, i) => {
    if (!pm.usedThemes.includes(th.id)) return;
    const res = pm.results.find((r) => r.theme === th.id);
    const b = pmEl("span", "r1-badge done", res && res.by >= 0 ? pmTeams[res.by].icon : "✗");
    b.style.left = (PM_THEME_POS[i] / 1280) * 100 + "%";
    b.style.top = (600 / 720) * 100 + "%";
    marks.append(b);
  });
  const clock = document.getElementById("pmClock");
  const live = pm.phase === "act" || pm.phase === "steal";
  clock.textContent = "00:" + String(live ? pm.left : PM_TIME).padStart(2, "0");
  clock.classList.toggle("hot", live && pm.left <= 10);
  document.getElementById("pmStart").textContent = pm.finished ? "↻ Qayta" : pm.round > 0 || pm.phase !== "choose" ? "▶ Davom" : "▶ Boshlash";
}

function pmReset() {
  pmStopTimer();
  Object.assign(pm, {
    round: 0, phase: "choose", results: [], usedThemes: [], usedWords: {}, cur: null,
    left: PM_TIME, scores: [0, 0], finished: false, shown: false,
  });
}

function pmOpenGame(themeId) {
  if (pm.finished) pmReset();
  pmGame.classList.remove("hidden");
  if (themeId && pm.phase === "choose") {
    if (pm.usedThemes.includes(themeId)) showToast("Bu mavzu allaqachon o‘ynalgan — boshqasini tanlang.");
    else return pmChoose(themeId);
  }
  if (pm.phase === "act" || pm.phase === "steal") pmStartTimer();
  pmRender();
  document.getElementById("pmClose").focus();
}

/* ---------- Taymer ---------- */

function pmStartTimer() {
  pmStopTimer();
  pm.timer = setInterval(() => {
    if (pmGame.classList.contains("hidden")) return pmStopTimer();
    pm.left -= 1;
    pmUpdateClock();
    if (pm.left <= 0) pmTimeUp();
  }, 1000);
}

function pmStopTimer() {
  if (pm.timer) clearInterval(pm.timer);
  pm.timer = null;
}

function pmUpdateClock() {
  const c = document.getElementById("pmTimer");
  if (c) {
    c.textContent = "00:" + String(Math.max(0, pm.left)).padStart(2, "0");
    c.classList.toggle("hot", pm.left <= 10);
    const total = pm.phase === "steal" ? PM_STEAL : PM_TIME;
    const bar = document.getElementById("pmBar");
    if (bar) bar.style.width = (Math.max(0, pm.left) / total) * 100 + "%";
  }
  pmRenderPage();
}

function pmTimeUp() {
  pmStopTimer();
  if (pm.phase === "act") {
    pm.phase = "steal";
    pm.left = PM_STEAL;
    showToast("⌛ Vaqt tugadi! Navbat «" + pmTeams[1 - pm.cur.team].name + "» jamoasiga o‘tdi — " + PM_STEAL + " soniya.", 4000);
    pmStartTimer();
  } else {
    pmFinishRound(-1);
    return;
  }
  pmRender();
}

/* ---------- Raund bosqichlari ---------- */

function pmChoose(themeId) {
  const th = pmThemes.find((t) => t.id === themeId);
  const used = pm.usedWords[themeId] || [];
  const pool = th.words.filter((w) => !used.includes(w.w));
  const card = pool[Math.floor(Math.random() * pool.length)];
  pm.cur = { team: pmTeamOfRound(pm.round), theme: th, card, guesses: [] };
  pm.usedThemes.push(themeId);
  pm.phase = "card";
  pm.shown = false;
  pmRenderPage();
  pmRender();
}

function pmGuess(val) {
  const v = val.trim();
  if (!v) return;
  const team = pm.phase === "act" ? pm.cur.team : 1 - pm.cur.team;
  if (pmIsRight(v, pm.cur.card)) {
    pmStopTimer();
    pmFinishRound(team);
    return;
  }
  pm.cur.guesses.push({ team, v });
  pmRender();
  const inp = document.getElementById("pmInput");
  if (inp) inp.focus();
}

function pmFinishRound(by) {
  pmStopTimer();
  const pts = by < 0 ? 0 : by === pm.cur.team ? 2 : 1;
  if (by >= 0) pm.scores[by] += pts;
  pm.results.push({ team: pm.cur.team, theme: pm.cur.theme.id, themeName: pm.cur.theme.name, word: pm.cur.card.w, by, pts, sec: by === pm.cur.team ? PM_TIME - pm.left : null });
  (pm.usedWords[pm.cur.theme.id] = pm.usedWords[pm.cur.theme.id] || []).push(pm.cur.card.w);
  pm.phase = "result";
  pmRenderPage();
  pmRender();
}

function pmNext() {
  pm.round += 1;
  pm.cur = null;
  pm.phase = pm.round >= PM_ROUNDS ? "final" : "choose";
  pmRenderPage();
  pmRender();
}

/* ---------- Chizish ---------- */

function pmHeader(e, t, l) {
  pmBody.append(pmEl("div", "quiz-eyebrow", e));
  const h = pmEl("h2", "quiz-title", t);
  h.id = "pmTitle";
  pmBody.append(h);
  if (l) pmBody.append(pmEl("p", "quiz-lead", l));
}

function pmBanner(t, text) {
  const b = pmEl("div", "es-turn-team tbl-banner", pmTeams[t].icon + " " + pmTeams[t].name + " — " + text);
  b.style.borderColor = pmTeams[t].color;
  b.style.color = pmTeams[t].color;
  return b;
}

function pmRender() {
  pmSteps.replaceChildren();
  for (let i = 0; i < PM_ROUNDS; i++) {
    const done = i < pm.round || pm.phase === "final";
    const s = pmEl("div", "mission-step" + (done ? " done" : i === pm.round ? " current" : " locked"));
    const r = pm.results[i];
    s.append(
      pmEl("span", "mission-step-num", done ? (r && r.by >= 0 ? "✓" : "✗") : String(i + 1)),
      pmEl("span", "mission-step-name", (pmTeamOfRound(i) === 0 ? "🔵" : "🔴") + " " + (i + 1) + "-raund")
    );
    pmSteps.append(s);
  }
  pmSteps.append(pmEl("div", "mission-meta", pmTeams.map((t, i) => t.icon + " " + pm.scores[i]).join("  ·  ")));
  pmBody.replaceChildren();
  ({ choose: pmRenderChoose, card: pmRenderCard, act: pmRenderAct, steal: pmRenderAct, result: pmRenderResultRound, final: pmRenderFinal })[pm.phase]();
}

function pmRenderChoose() {
  const t = pmTeamOfRound(pm.round);
  pmHeader(pm.round + 1 + "-raund · Mavzu tanlash", "Kartochka mavzusini tanlang", "Jamoa vakilini tanlang. U mavzuni bosadi va maxfiy kartochkani faqat o‘zi ko‘radi.");
  pmBody.append(pmBanner(t, "navbat sizda"));
  const grid = pmEl("div", "pm-themes");
  pmThemes.forEach((th) => {
    const used = pm.usedThemes.includes(th.id);
    const b = pmBtn("pm-theme pm-" + th.id + (used ? " used" : ""), "", () => pmChoose(th.id));
    b.append(pmEl("span", "pm-theme-icon", th.icon), pmEl("span", "", th.name));
    if (used) {
      b.disabled = true;
      b.append(pmEl("span", "pm-theme-used", "o‘ynalgan"));
    }
    grid.append(b);
  });
  pmBody.append(grid);
}

function pmRenderCard() {
  const c = pm.cur;
  pmHeader(pm.round + 1 + "-raund · Maxfiy kartochka", c.theme.icon + " " + c.theme.name, "Faqat aktyor ko‘rsin! Boshqalar ekranga qaramasin. So‘zni eslab qoling, keyin kartochkani yoping.");
  pmBody.append(pmBanner(c.team, "aktyor kartochkani oladi"));
  const card = pmEl("div", "pm-card" + (pm.shown ? " open" : ""));
  card.append(pmEl("div", "pm-card-back", "🎭 ?"));
  const front = pmEl("div", "pm-card-front");
  front.append(pmEl("small", "", c.theme.name), pmEl("strong", "", c.card.w));
  card.append(front);
  pmBody.append(card);
  const row = pmEl("div", "quiz-actions");
  row.append(
    pmBtn("quiz-btn", pm.shown ? "🙈 Kartochkani yopish" : "👁 Kartochkani ko‘rish", () => {
      pm.shown = !pm.shown;
      pmRender();
    }),
    pmBtn("quiz-btn quiz-btn-primary", "⏱ Tayyor — taymerni boshlash", () => {
      pm.shown = false;
      pm.phase = "act";
      pm.left = PM_TIME;
      pmStartTimer();
      pmRenderPage();
      pmRender();
    })
  );
  pmBody.append(row);
}

function pmRenderAct() {
  const c = pm.cur;
  const steal = pm.phase === "steal";
  const guesser = steal ? 1 - c.team : c.team;
  pmHeader(
    pm.round + 1 + "-raund · " + (steal ? "Navbat raqibda" : "Pantomima"),
    "🤫 Gapirish mumkin emas — faqat harakat!",
    steal
      ? "O‘z jamoasi topa olmadi. Endi «" + pmTeams[guesser].name + "» " + PM_STEAL + " soniyada topsa +1 ball oladi."
      : "Aktyor so‘zni harakatlar bilan ko‘rsatadi. Jamoa taxminini yozadi. Mavzu: " + c.theme.icon + " " + c.theme.name + "."
  );
  pmBody.append(pmBanner(guesser, steal ? "topishga urinmoqda (+1)" : "topishga urinmoqda (+2)"));
  const clock = pmEl("div", "pm-clock-wrap");
  const tm = pmEl("div", "pm-timer" + (pm.left <= 10 ? " hot" : ""), "00:" + String(pm.left).padStart(2, "0"));
  tm.id = "pmTimer";
  const track = pmEl("div", "pm-bar-track");
  const bar = pmEl("div", "pm-bar");
  bar.id = "pmBar";
  bar.style.width = (pm.left / (steal ? PM_STEAL : PM_TIME)) * 100 + "%";
  bar.style.background = pmTeams[guesser].color;
  track.append(bar);
  clock.append(pmEl("span", "pm-hourglass", "⏳"), tm, track);
  pmBody.append(clock);

  const form = pmEl("div", "pm-guess");
  const inp = pmEl("input", "sk-input");
  inp.id = "pmInput";
  inp.type = "text";
  inp.maxLength = 40;
  inp.placeholder = "Taxminingizni yozing va Enter bosing…";
  inp.autocomplete = "off";
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Enter") pmGuess(inp.value);
  });
  form.append(inp, pmBtn("quiz-btn quiz-btn-primary", "✓ Tekshirish", () => pmGuess(inp.value)));
  pmBody.append(form);

  const mine = c.guesses.filter((g) => g.team === guesser);
  if (mine.length) {
    const wl = pmEl("div", "pm-wrongs");
    wl.append(pmEl("span", "", "❌ Noto‘g‘ri: "));
    mine.forEach((g) => wl.append(pmEl("span", "pm-wrong", g.v)));
    pmBody.append(wl);
  }

  const row = pmEl("div", "quiz-actions");
  row.append(
    pmBtn("quiz-btn", "👩‍🏫 Og‘zaki to‘g‘ri topdi", () => pmFinishRound(guesser)),
    pmBtn("quiz-btn", steal ? "🏳 Taslim (so‘zni ochish)" : "⏭ O‘tkazish — navbat raqibga", () => {
      pm.left = 0;
      pmTimeUp();
    })
  );
  pmBody.append(row);
  setTimeout(() => inp.focus(), 0);
}

function pmRenderResultRound() {
  const r = pm.results[pm.results.length - 1];
  const title = r.by < 0 ? "😮 Hech kim topa olmadi" : r.by === r.team ? "🎉 To‘g‘ri topildi!" : "🔄 Raqib jamoa topdi!";
  pmHeader(pm.round + 1 + "-raund natijasi", title, r.themeName + " mavzusidagi so‘z:");
  const card = pmEl("div", "pm-card open");
  card.append(pmEl("div", "pm-card-back", ""));
  const front = pmEl("div", "pm-card-front");
  front.append(pmEl("small", "", r.themeName), pmEl("strong", "", r.word));
  card.append(front);
  pmBody.append(card);
  const msg =
    r.by < 0
      ? "Bu raundda ball berilmadi."
      : pmTeams[r.by].icon + " «" + pmTeams[r.by].name + "» +" + r.pts + " ball" + (r.sec !== null ? " (" + r.sec + " soniyada)" : "") + ".";
  pmBody.append(pmEl("div", "mission-feedback " + (r.by < 0 ? "bad" : "ok"), msg));
  const row = pmEl("div", "quiz-actions");
  row.append(pmBtn("quiz-btn quiz-btn-primary", pm.round + 1 >= PM_ROUNDS ? "🏁 Yakuniy natija" : "➡ Keyingi raund", pmNext));
  pmBody.append(row);
}

function pmRenderFinal() {
  const [a, b] = pm.scores;
  const w = a === b ? -1 : a > b ? 0 : 1;
  pmHeader("Yakuniy natija", w < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + pmTeams[w].name + "»", pmTeams.map((t, i) => t.icon + " " + t.name + ": " + pm.scores[i] + " ball").join("   ·   "));
  pm.results.forEach((r, i) => {
    const line = pmEl("div", "bm-res " + (r.by >= 0 ? "ok" : "bad"));
    line.textContent =
      i + 1 + "-raund (" + pmTeams[r.team].icon + " " + r.themeName + "): «" + r.word + "» — " +
      (r.by < 0 ? "topilmadi" : r.by === r.team ? "o‘z jamoasi topdi (+2)" : "raqib jamoa topdi (+1)");
    pmBody.append(line);
  });
  const found = pm.results.filter((r) => r.by >= 0).length;
  const stars = found >= 5 ? 3 : found >= 3 ? 2 : 1;
  pmBody.append(pmEl("p", "quiz-lead", "Topilgan so‘zlar: " + found + " / " + PM_ROUNDS + " · " + "★".repeat(stars)));
  const row = pmEl("div", "quiz-actions");
  row.append(
    pmBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
      const first = !pm.finished;
      pm.finished = true;
      if (first && window.playerStats) window.playerStats.xp += PM_XP;
      pmGame.classList.add("hidden");
      pmRenderPage();
      closePantomima();
      if (typeof completeRegion2Stage === "function") completeRegion2Stage(20, stars);
    })
  );
  pmBody.append(row);
}

/* ---------- Ulash ---------- */

if (pmPage) {
  const rules = [
    "1. Bir jamoa vakili maxfiy kartochkadan so‘z oladi.",
    "2. So‘zni gapirmasdan, faqat harakatlar orqali ifodalaydi.",
    "3. O‘z jamoasi 30 soniyada so‘zni topishi kerak (+2 ball).",
    "4. Topilmasa, navbat ikkinchi jamoaga o‘tadi (15 soniya, +1 ball).",
    "5. Har bir to‘g‘ri javob uchun ball beriladi. 6 ta raund — har mavzu bir marta.",
  ];
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: Pantomimada so‘z ishlatish taqiqlanadi! Qo‘l, yuz ifodasi va tana harakatlaridan foydalaning.",
      goal: "🎯 Maqsad: ijodkorlik va tasavvurni rivojlantirish, kuzatuvchanlik va tez fikrlashni oshirish, jamoaviy hamkorlik.",
      rules: "📋 O‘yin tartibi: " + rules.join("  "),
      team0: "🔵 Word ustalari: " + pm.scores[0] + " ball.",
      team1: "🔴 ZUKO yordamchilari: " + pm.scores[1] + " ball.",
    };
    if (a === "back") return closePantomima();
    if (a === "scene") return pmOpenGame();
    if (a.startsWith("rule")) return showToast(rules[Number(a.slice(4)) - 1], 4000);
    showToast(msgs[a], 5000);
  };
  pmPage.querySelectorAll("[data-pm-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.pmAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.pmAction);
      }
    });
  });
  pmPage.querySelectorAll("[data-pm-theme]").forEach((el) => {
    const go = () => pmOpenGame(el.dataset.pmTheme);
    el.addEventListener("click", go);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });
  document.getElementById("pmStart").addEventListener("click", () => pmOpenGame());
  document.getElementById("pmClose").addEventListener("click", () => {
    pmStopTimer();
    pmGame.classList.add("hidden");
    pmRenderPage();
  });
  if (typeof region2StagePages === "object") region2StagePages[20] = openPantomima;
  pmRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-pantomima.webp";
});
