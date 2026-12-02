"use strict";

/* =========================================
   1-HUDUD 8-BOSQICH · TAFAKKUR SAROYI 8-QISM: WORD ESTAFETASI
   3 jamoa topshiriqlarni navbat bilan (estafeta tarzida) bajaradi:
   1-topshiriq: 1→2→3-jamoa, so‘ng 2-topshiriq: 1→2→3-jamoa va h.k.
   To‘g‘ri bajarilgan topshiriq — rasmda ko‘rsatilgan ball. Vaqt: 5 daqiqa.
========================================= */

const ES_TIME = 300;
const ES_XP = 40;

const esTeams = [
  { name: "Bitiruvchilar", color: "#2f6fd6", icon: "🔵" },
  { name: "Word ustalari", color: "#c8323c", icon: "🔴" },
  { name: "Ijodkorlar", color: "#23a653", icon: "🟢" },
];

const esTasks = [
  { tool: "bold", points: 2, title: "Matnni qalinlashtirish", text: "«Word» so‘zini belgilab, qalin (B) qiling." },
  { tool: "pagenum", points: 3, title: "Sahifaga raqam qo‘yish", text: "Hujjatga sahifa raqamini qo‘ying." },
  { tool: "table", points: 3, title: "Jadval yaratish", text: "Hujjatga jadval qo‘shing." },
  { tool: "image", points: 2, title: "Rasm joylashtirish", text: "Hujjatga rasm joylashtiring." },
  { tool: "center", points: 2, title: "Matnni markazga tekislash", text: "Sarlavhani (1-qator) markazga tekislang." },
];

const ES_TOOLS = [
  { id: "bold", label: "B", title: "Qalin", cls: "mw-b" },
  { id: "italic", label: "I", title: "Kursiv", cls: "mw-i" },
  { id: "underline", label: "U", title: "Tagiga chizish", cls: "mw-u" },
  { id: "left", label: "⯇≡", title: "Chapga tekislash" },
  { id: "center", label: "≡", title: "Markazga tekislash" },
  { id: "table", label: "▦ Jadval", title: "Jadval qo‘shish" },
  { id: "image", label: "🖼 Rasm", title: "Rasm qo‘shish" },
  { id: "pagenum", label: "# Sahifa raqami", title: "Sahifa raqami" },
  { id: "header", label: "▭ Kolontitul", title: "Yuqori kolontitul" },
];

const ES_DOC =
  '<p data-es="title">Bizning jamoa hujjati</p>' +
  "<p>Word dasturi bilan ishlash qiziqarli va foydali.</p>" +
  "<p>Biz topshiriqlarni tez va to‘g‘ri bajaramiz.</p>";

const es = {
  running: false,
  finished: false,
  turn: 0, // 0..14: topshiriq = floor(turn/3), jamoa = turn % 3
  scores: [0, 0, 0],
  results: [], // [turn] = "ok" | "skip"
  mistakes: [0, 0, 0],
  timeLeft: ES_TIME,
  timer: null,
  confirmExit: false,
};

const esPage = document.getElementById("esPage");
const esGame = document.getElementById("esGame");
const esBody = document.getElementById("esBody");
const esBoard = document.getElementById("esBoard");
const esScores = document.getElementById("esScores");
const esPageTime = document.getElementById("esPageTime");

const ES_SCORE_POS = [[497, 262], [727, 262], [933, 262]];

function esFmt(s) {
  s = Math.max(0, s);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function esEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function esBtn(cls, text, fn) {
  const b = esEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function esTeamIdx() {
  return es.turn % 3;
}

function esTaskIdx() {
  return Math.floor(es.turn / 3);
}

/* ---------- Sahifa ---------- */

function openEstafeta() {
  hideRegionPages();
  modal.classList.add("hidden");
  esPage.classList.remove("hidden");
  esRenderPage();
}

function closeEstafeta() {
  esStop();
  es.running = false;
  esGame.classList.add("hidden");
  esPage.classList.add("hidden");
  if (window.stageReturn === "region1" && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (typeof openTadqiqot === "function") openTadqiqot();
}

function esRenderPage() {
  esScores.replaceChildren();
  esTeams.forEach((t, i) => {
    const b = esEl("span", "es-score", es.scores[i] + " ball");
    b.style.left = (ES_SCORE_POS[i][0] / 1280) * 100 + "%";
    b.style.top = (ES_SCORE_POS[i][1] / 720) * 100 + "%";
    b.style.background = t.color;
    if (es.running && esTeamIdx() === i) b.classList.add("active");
    esScores.append(b);
  });
  esPageTime.textContent = esFmt(es.running || es.finished ? es.timeLeft : ES_TIME);
}

/* ---------- O‘yin ---------- */

function esStart() {
  es.running = true;
  es.finished = false;
  es.turn = 0;
  es.scores = [0, 0, 0];
  es.results = [];
  es.mistakes = [0, 0, 0];
  es.timeLeft = ES_TIME;
  es.confirmExit = false;
  esGame.classList.remove("hidden");
  esStop();
  es.timer = setInterval(() => {
    es.timeLeft -= 1;
    const t = document.getElementById("esTime");
    if (t) {
      t.textContent = esFmt(es.timeLeft);
      t.classList.toggle("quiz-timer-low", es.timeLeft <= 30);
    }
    esPageTime.textContent = esFmt(es.timeLeft);
    if (es.timeLeft <= 0) esFinish(true);
  }, 1000);
  esRenderTurn();
  esRenderPage();
}

function esStop() {
  if (es.timer) clearInterval(es.timer);
  es.timer = null;
}

function requestCloseEsGame() {
  if (es.running) {
    es.confirmExit = true;
    esRenderConfirm();
  } else {
    esGame.classList.add("hidden");
    esRenderPage();
  }
}

function esRenderBoard() {
  esBoard.replaceChildren();
  esTeams.forEach((t, i) => {
    const chip = esEl("div", "mission-step es-team-chip" + (es.running && esTeamIdx() === i ? " current" : ""));
    chip.style.borderColor = t.color;
    chip.append(esEl("span", "mission-step-num", String(i + 1)), esEl("span", "", t.name + ": " + es.scores[i] + " ball"));
    chip.querySelector(".mission-step-num").style.background = t.color;
    esBoard.append(chip);
  });
  const time = esEl("div", "quiz-timer es-timer", esFmt(es.timeLeft));
  time.id = "esTime";
  esBoard.append(time);
}

function esRenderConfirm() {
  const old = document.getElementById("esConfirm");
  if (old) old.remove();
  if (!es.confirmExit) return;
  const box = esEl("div", "quiz-confirm");
  box.id = "esConfirm";
  box.append(esEl("p", "", "Estafeta davom etmoqda. Chiqsangiz, natijalar saqlanmaydi."));
  const row = esEl("div", "quiz-actions");
  row.append(
    esBtn("quiz-btn quiz-btn-primary", "Davom ettirish", () => {
      es.confirmExit = false;
      esRenderConfirm();
    }),
    esBtn("quiz-btn", "Chiqish", () => {
      esStop();
      es.running = false;
      es.confirmExit = false;
      esGame.classList.add("hidden");
      esRenderPage();
    })
  );
  box.append(row);
  esBody.prepend(box);
}

function esRenderTurn() {
  esRenderBoard();
  esBody.replaceChildren();
  const team = esTeams[esTeamIdx()];
  const task = esTasks[esTaskIdx()];

  const head = esEl("div", "es-turn");
  head.style.borderColor = team.color;
  const who = esEl("div", "es-turn-team", team.icon + " Navbat: " + (esTeamIdx() + 1) + "-jamoa «" + team.name + "»");
  who.style.color = team.color;
  const title = esEl("h2", "es-turn-task", esTaskIdx() + 1 + "-topshiriq: " + task.title + " (" + task.points + " ball)");
  title.id = "esTitle";
  head.append(who, title, esEl("p", "es-turn-text", task.text));
  head.append(esEl("span", "es-progress", "Estafeta: " + (es.turn + 1) + " / 15"));
  esBody.append(head);

  const mw = esEl("div", "mw tz-mw");
  const tb = esEl("div", "mw-titlebar");
  tb.append(esEl("span", "mw-logo", "W"), esEl("span", "mw-docname", (esTeamIdx() + 1) + "-jamoa.docx"), esEl("span", "mw-app", " — Word (estafeta)"));
  mw.append(tb);
  const ribbon = esEl("div", "mw-ribbon");
  ES_TOOLS.forEach((t) => {
    const b = esBtn("mw-btn " + (t.cls || ""), t.label, () => esApply(t.id));
    b.title = t.title;
    b.setAttribute("aria-label", t.title);
    b.addEventListener("mousedown", (e) => e.preventDefault());
    ribbon.append(b);
  });
  mw.append(ribbon);
  const wrap = esEl("div", "mw-page-wrap tz-page-wrap");
  const page = esEl("div", "mw-page es-doc");
  page.id = "esDoc";
  page.contentEditable = "true";
  page.spellcheck = false;
  page.setAttribute("role", "textbox");
  page.setAttribute("aria-label", "Jamoa hujjati");
  page.innerHTML = ES_DOC;
  page.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && ["b", "e"].includes(e.key.toLowerCase())) {
      e.preventDefault();
      esApply(e.key.toLowerCase() === "b" ? "bold" : "center");
    }
  });
  page.addEventListener("paste", (e) => e.preventDefault());
  wrap.append(page);
  mw.append(wrap);
  esBody.append(mw);

  const row = esEl("div", "quiz-actions");
  row.append(
    esBtn("quiz-btn", "⏭ O‘tkazish (0 ball)", () => {
      es.results[es.turn] = "skip";
      showToast("⏭ " + team.name + ": topshiriq o‘tkazildi.", 1800);
      esNext();
    }),
    esBtn("quiz-btn quiz-btn-finish", "🏁 Estafetani yakunlash", () => esFinish(false))
  );
  esBody.append(row);
  esRenderConfirm();
}

function esWrong(msg) {
  es.mistakes[esTeamIdx()] += 1;
  showToast("✗ " + msg, 2800);
  const h = esBody.querySelector(".es-turn");
  if (h) {
    h.classList.remove("shake");
    void h.offsetWidth;
    h.classList.add("shake");
  }
}

function esApply(tool) {
  if (!es.running) return;
  const task = esTasks[esTaskIdx()];
  const page = document.getElementById("esDoc");

  if (tool !== task.tool) {
    return esWrong("Bu buyruq hozirgi topshiriqqa mos emas: «" + task.title + "».");
  }

  if (tool === "bold") {
    const sel = window.getSelection();
    const range = typeof tzFindWordRange === "function" ? tzFindWordRange(page, "Word") : null;
    if (!sel.rangeCount || !page.contains(sel.anchorNode) || !sel.toString().trim()) {
      return esWrong("Avval «Word» so‘zini sichqoncha bilan belgilang.");
    }
    const user = sel.getRangeAt(0);
    const picked = sel.toString().trim().toLowerCase();
    const overlaps = range && user.compareBoundaryPoints(Range.END_TO_START, range) < 0 && user.compareBoundaryPoints(Range.START_TO_END, range) > 0;
    if (!overlaps || !"word".includes(picked)) {
      return esWrong("Faqat «Word» so‘zini belgilang.");
    }
    sel.removeAllRanges();
    sel.addRange(range);
    document.execCommand("bold", false, null);
  }

  if (tool === "center") {
    const sel = window.getSelection();
    const title = page.querySelector('[data-es="title"]');
    if (!sel.rangeCount || !title.contains(sel.anchorNode)) {
      return esWrong("Kursorni sarlavhaga (1-qatorga) qo‘ying yoki sarlavhani belgilang.");
    }
    title.style.textAlign = "center";
  }

  if (tool === "pagenum") page.insertAdjacentHTML("beforeend", '<p class="es-pagenum" contenteditable="false">— 1 —</p>');
  if (tool === "table") page.insertAdjacentHTML("beforeend", '<table class="tz-table"><tr><td>1</td><td>2</td><td>3</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></table>');
  if (tool === "image") page.insertAdjacentHTML("beforeend", '<p class="tz-img" contenteditable="false">🖼️ Rasm</p>');

  const ti = esTeamIdx();
  es.scores[ti] += task.points;
  es.results[es.turn] = "ok";
  esRenderPage();
  showToast("✅ " + esTeams[ti].name + ": +" + task.points + " ball! Tayoqcha keyingi jamoaga 🏃", 2000);
  setTimeout(esNext, 700);
}

function esNext() {
  if (!es.running) return;
  es.turn += 1;
  if (es.turn >= esTasks.length * esTeams.length) {
    esFinish(false);
    return;
  }
  esRenderTurn();
  esRenderPage();
}

function esFinish(timeUp) {
  if (es.finished && !es.running) return;
  esStop();
  es.running = false;
  es.finished = true;
  esRenderBoard();
  esRenderPage();
  esBody.replaceChildren();

  const max = Math.max(...es.scores);
  const winners = esTeams.filter((_, i) => es.scores[i] === max && max > 0);

  esBody.append(esEl("div", "quiz-eyebrow", timeUp ? "Vaqt tugadi" : "Estafeta yakunlandi"));
  const h = esEl("h2", "quiz-title", winners.length === 1 ? "🏆 G‘olib: «" + winners[0].name + "»!" : winners.length > 1 ? "🤝 Durang: " + winners.map((w) => "«" + w.name + "»").join(" va ") : "Ballar yo‘q");
  h.id = "esTitle";
  esBody.append(h);

  const order = esTeams.map((t, i) => ({ t, i, s: es.scores[i] })).sort((a, b) => b.s - a.s);
  const table = esEl("table", "quiz-scale es-results");
  const hr = esEl("tr");
  ["O‘rin", "Jamoa", "Ball", "Bajarildi", "Xatolar"].forEach((x) => hr.append(esEl("th", "", x)));
  table.append(hr);
  order.forEach((r, k) => {
    const tr = esEl("tr");
    const done = es.results.filter((v, turn) => v === "ok" && turn % 3 === r.i).length;
    tr.append(
      esEl("td", "", ["🥇", "🥈", "🥉"][order.filter((o) => o.s > r.s).length]),
      esEl("td", "", r.t.icon + " " + r.t.name),
      esEl("td", "", r.s + " / 12"),
      esEl("td", "", done + " / 5"),
      esEl("td", "", String(es.mistakes[r.i]))
    );
    table.append(tr);
  });
  esBody.append(table);

  const totalOk = es.results.filter((v) => v === "ok").length;
  const stars = totalOk >= 14 ? 3 : totalOk >= 10 ? 2 : totalOk >= 5 ? 1 : 0;
  if (stars > 0) {
    if (window.playerStats) window.playerStats.xp += ES_XP;
    if (typeof completeRegion1Stage === "function") completeRegion1Stage(8, stars);
    esBody.append(esEl("p", "mission-feedback ok", "Sinf natijasi: " + totalOk + " / 15 topshiriq bajarildi · " + "★".repeat(stars) + "☆".repeat(3 - stars) + " · +" + ES_XP + " XP. 9-bosqich ochildi!"));
  } else {
    esBody.append(esEl("p", "mission-feedback bad", "Bosqichdan o‘tish uchun jamoalar birgalikda kamida 5 ta topshiriqni bajarishi kerak. Yana bir bor urinib ko‘ring!"));
  }

  const row = esEl("div", "quiz-actions");
  row.append(
    esBtn("quiz-btn", "↻ Qayta o‘ynash", esStart),
    esBtn("quiz-btn quiz-btn-primary", "Yopish", () => {
      esGame.classList.add("hidden");
      esRenderPage();
    })
  );
  esBody.append(row);
}

/* ---------- Ulash ---------- */

if (esPage) {
  const run = (a) => {
    switch (a) {
      case "back":
        closeEstafeta();
        break;
      case "map":
        esStop();
        es.running = false;
        esPage.classList.add("hidden");
        if (typeof openRegion1 === "function") openRegion1();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Jamoa a’zolari navbat bilan kompyuterga chiqadi. Tez, lekin aniq ishlang — xato ball bermaydi!", 4500);
        break;
      case "method":
        showToast("🏃 O‘yinli metod «Estafeta»: jamoaviy ruh, tezlik va amaliy ko‘nikmani birlashtiradi.", 4500);
        break;
      case "rules":
        showToast("📜 Jamoalar topshiriqni navbat bilan bajaradi → to‘g‘ri bajarilsa ball → eng ko‘p ball to‘plagan jamoa g‘olib.", 5000);
        break;
      case "win":
        showToast("🏆 G‘olib sharti: eng ko‘p ball to‘plagan jamoa (har bir jamoa uchun maksimum 12 ball).", 4500);
        break;
      case "start":
        esStart();
        break;
    }
  };
  esPage.querySelectorAll("[data-es-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.esAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.esAction);
      }
    });
  });
  esPage.querySelectorAll("[data-es-team]").forEach((el) => {
    el.addEventListener("click", () => {
      const i = Number(el.dataset.esTeam);
      showToast(esTeams[i].icon + " " + (i + 1) + "-jamoa «" + esTeams[i].name + "»: " + es.scores[i] + " ball.");
    });
  });
  esPage.querySelectorAll("[data-es-task]").forEach((el) => {
    el.addEventListener("click", () => {
      const t = esTasks[Number(el.dataset.esTask)];
      showToast("🎯 " + t.title + " (" + t.points + " ball): " + t.text, 4000);
    });
  });
  document.getElementById("esClose").addEventListener("click", requestCloseEsGame);
  esRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/tafakkur-word-estafetasi.webp";
});
