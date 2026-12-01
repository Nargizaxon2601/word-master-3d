"use strict";

/* =========================================
   TAFAKKUR SAROYI · 4-QISM: "TEZKOR TAHRIRCHI" O‘YINI
   3 daqiqa ichida Word oynasida amaliy topshiriqlarni bajarish.
   To‘g‘ri bajarilgan topshiriq: +10 ball. Vaqt qolsa — bonus.
   Eng yaxshi natijalar shu kompyuterda saqlanadi (g‘oliblar jadvali).
========================================= */

const TZ_TIME = 180;
const TZ_POINTS = 10;
const TZ_STORAGE_KEY = "wm3d_tezkor_leaders";

const TZ_DOC_HTML =
  '<p data-tz="title">Qirollik kutubxonasi</p>' +
  "<p>Word dasturi matnli hujjatlar yaratish uchun muhim vosita hisoblanadi.</p>" +
  "<p>Har bir o‘quvchi diqqat bilan ishlashi va hujjatni chiroyli bezashi kerak.</p>" +
  '<p data-tz="l1">Matn kiritish</p>' +
  '<p data-tz="l2">Formatlash</p>' +
  '<p data-tz="l3">Saqlash</p>';

/* Topshiriqlar: tool — qaysi tugma, word — belgilanishi kerak bo‘lgan so‘z */
const tzTasks = [
  { tool: "bold", word: "Word", text: "«Word» so‘zini qalin (B) qiling." },
  { tool: "italic", word: "dasturi", text: "«dasturi» so‘zini kursiv (I) qiling." },
  { tool: "underline", word: "muhim", text: "«muhim» so‘zining tagiga chizing (U)." },
  { tool: "color", word: "diqqat", text: "«diqqat» so‘zini qizil rangga bo‘yang (A)." },
  { tool: "size", para: "title", text: "Sarlavha «Qirollik kutubxonasi»ni kattalashtiring (Aa): sarlavhani belgilang." },
  { tool: "list", paras: ["l1", "l2", "l3"], text: "Oxirgi 3 qatorni (Matn kiritish, Formatlash, Saqlash) belgilab, ro‘yxatga aylantiring." },
  { tool: "bold", word: "o‘quvchi", text: "«o‘quvchi» so‘zini qalin (B) qiling." },
  { tool: "italic", word: "chiroyli", text: "«chiroyli» so‘zini kursiv (I) qiling." },
  { tool: "table", text: "Hujjat oxiriga jadval qo‘shing." },
  { tool: "image", text: "Hujjatga rasm qo‘shing." },
];

const TZ_TOOLS = [
  { id: "bold", label: "B", title: "Qalin (Ctrl+B)", cls: "mw-b" },
  { id: "italic", label: "I", title: "Kursiv (Ctrl+I)", cls: "mw-i" },
  { id: "underline", label: "U", title: "Tagiga chizish (Ctrl+U)", cls: "mw-u" },
  { id: "color", label: "A", title: "Matn rangi: qizil", cls: "tz-color" },
  { id: "size", label: "Aa", title: "Shrift o‘lchamini kattalashtirish" },
  { id: "list", label: "☰•", title: "Markerli ro‘yxat" },
  { id: "table", label: "▦", title: "Jadval qo‘shish" },
  { id: "image", label: "🖼", title: "Rasm qo‘shish" },
];

const tz = {
  running: false,
  finished: false,
  order: [],
  index: 0,
  score: 0,
  correct: 0,
  mistakes: 0,
  timeLeft: TZ_TIME,
  timer: null,
  bonus: 0,
  confirmExit: false,
  saved: false,
  best: 0,
};

const tezkorPage = document.getElementById("tezkorPage");
const tezkorGame = document.getElementById("tezkorGame");
const tzBody = document.getElementById("tzBody");
const tzPageScore = document.getElementById("tzPageScore");
const tzPageTime = document.getElementById("tzPageTime");

function tzFormat(sec) {
  const s = Math.max(0, sec);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function tzShuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function tzNorm(t) {
  return t.replace(/[’‘`ʼʻ']/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
}

/* ---------- G‘oliblar jadvali (shu kompyuterda) ---------- */

function tzLoadLeaders() {
  try {
    const raw = localStorage.getItem(TZ_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function tzSaveLeader(name, score) {
  const list = tzLoadLeaders();
  list.push({ name: name.slice(0, 30), score, date: new Date().toISOString().slice(0, 10) });
  list.sort((a, b) => b.score - a.score);
  const top = list.slice(0, 10);
  try {
    localStorage.setItem(TZ_STORAGE_KEY, JSON.stringify(top));
  } catch (e) {
    showToast("Natijani saqlab bo‘lmadi: brauzer xotirasi yopiq.");
  }
  return top;
}

/* ---------- Sahifa ---------- */

function openTezkor() {
  hideRegionPages();
  modal.classList.add("hidden");
  tezkorPage.classList.remove("hidden");
  tzUpdateLive();
}

function closeTezkor() {
  tzStopTimer();
  tezkorGame.classList.add("hidden");
  tezkorPage.classList.add("hidden");
  if (window.stageReturn === "region1" && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (typeof openKlaster === "function") openKlaster();
}

function tzUpdateLive() {
  tzPageScore.textContent = String(tz.finished || tz.running ? tz.score : tz.best);
  tzPageTime.textContent = tzFormat(tz.running ? tz.timeLeft : TZ_TIME);
  const s = document.getElementById("tzScore");
  if (s) s.textContent = String(tz.score);
  const t = document.getElementById("tzTime");
  if (t) {
    t.textContent = tzFormat(tz.timeLeft);
    t.classList.toggle("quiz-timer-low", tz.timeLeft <= 30);
  }
}

/* ---------- O‘yin ---------- */

function tzStart() {
  tz.running = true;
  tz.finished = false;
  tz.order = tzShuffle(tzTasks.map((_, i) => i));
  tz.index = 0;
  tz.score = 0;
  tz.correct = 0;
  tz.mistakes = 0;
  tz.bonus = 0;
  tz.timeLeft = TZ_TIME;
  tz.confirmExit = false;
  tz.saved = false;
  tz.docHtml = null;
  tezkorGame.classList.remove("hidden");
  tzRenderPlay();
  tzStopTimer();
  tz.timer = setInterval(() => {
    tz.timeLeft -= 1;
    tzUpdateLive();
    if (tz.timeLeft <= 0) tzFinish(true);
  }, 1000);
}

function tzStopTimer() {
  if (tz.timer) clearInterval(tz.timer);
  tz.timer = null;
}

function tzCurrentTask() {
  return tzTasks[tz.order[tz.index]];
}

function tzFinish(timeUp) {
  tzStopTimer();
  tz.running = false;
  tz.finished = true;
  tz.bonus = timeUp ? 0 : Math.round(tz.timeLeft / 10);
  tz.score += tz.bonus;
  tz.best = Math.max(tz.best, tz.score);
  // 1-hudud 4-bosqichi: kamida 5 ta topshiriq bajarilsa — o‘tildi
  const tzStars = tz.correct >= 9 ? 3 : tz.correct >= 7 ? 2 : tz.correct >= 5 ? 1 : 0;
  if (tzStars > 0 && typeof completeRegion1Stage === "function") completeRegion1Stage(4, tzStars);
  if (window.playerStats) window.playerStats.xp += tz.score;
  tzUpdateLive();
  tzRenderResult(timeUp);
  if (timeUp) showToast("⏰ Vaqt tugadi! O‘yin yakunlandi.");
}

function requestCloseTezkorGame() {
  if (tz.running) {
    tz.confirmExit = true;
    tzRenderConfirm();
  } else {
    tezkorGame.classList.add("hidden");
    tzUpdateLive();
  }
}

/* Element yaratish yordamchisi */
function tzEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function tzBtn(cls, text, fn) {
  const b = tzEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function tzRenderConfirm() {
  const old = document.getElementById("tzConfirm");
  if (old) old.remove();
  if (!tz.confirmExit) return;
  const box = tzEl("div", "quiz-confirm");
  box.id = "tzConfirm";
  box.append(tzEl("p", "", "O‘yin davom etmoqda. Chiqsangiz, natija saqlanmaydi."));
  const row = tzEl("div", "quiz-actions");
  row.append(
    tzBtn("quiz-btn quiz-btn-primary", "O‘yinni davom ettirish", () => {
      tz.confirmExit = false;
      tzRenderConfirm();
    }),
    tzBtn("quiz-btn", "Chiqish", () => {
      tzStopTimer();
      tz.running = false;
      tz.confirmExit = false;
      tezkorGame.classList.add("hidden");
      tzUpdateLive();
    })
  );
  box.append(row);
  tzBody.prepend(box);
}

function tzRenderPlay() {
  tzBody.replaceChildren();

  const top = tzEl("div", "quiz-top tz-top");
  const title = tzEl("h2", "quiz-qnum", "⚡ Tezkor tahrirchi");
  title.id = "tzTitle";
  const scoreBox = tzEl("div", "tz-stat");
  scoreBox.append(tzEl("span", "", "🏆 Ball: "));
  const sc = tzEl("strong", "", String(tz.score));
  sc.id = "tzScore";
  scoreBox.append(sc);
  const time = tzEl("div", "quiz-timer", tzFormat(tz.timeLeft));
  time.id = "tzTime";
  time.setAttribute("aria-label", "Qolgan vaqt");
  top.append(title, scoreBox, time);
  tzBody.append(top);

  const task = tzCurrentTask();
  const taskBox = tzEl("div", "tz-task");
  taskBox.setAttribute("aria-live", "polite");
  taskBox.append(
    tzEl("span", "tz-task-num", tz.index + 1 + " / " + tzTasks.length),
    tzEl("span", "tz-task-text", task.text)
  );
  tzBody.append(taskBox);

  const mw = tzEl("div", "mw tz-mw");
  const titlebar = tzEl("div", "mw-titlebar");
  titlebar.append(tzEl("span", "mw-logo", "W"), tzEl("span", "mw-docname", "Kutubxona.docx"), tzEl("span", "mw-app", " — Word (o‘yin)"));
  mw.append(titlebar);

  const ribbon = tzEl("div", "mw-ribbon");
  TZ_TOOLS.forEach((tool) => {
    const b = tzBtn("mw-btn " + (tool.cls || ""), tool.label, () => tzApply(tool.id));
    b.title = tool.title;
    b.setAttribute("aria-label", tool.title);
    b.addEventListener("mousedown", (e) => e.preventDefault());
    ribbon.append(b);
  });
  mw.append(ribbon);

  const wrap = tzEl("div", "mw-page-wrap tz-page-wrap");
  const page = tzEl("div", "mw-page");
  page.id = "tzPage";
  page.contentEditable = "true";
  page.spellcheck = false;
  page.setAttribute("role", "textbox");
  page.setAttribute("aria-multiline", "true");
  page.setAttribute("aria-label", "Hujjat");
  page.innerHTML = tz.docHtml || TZ_DOC_HTML;
  page.addEventListener("input", () => (tz.docHtml = page.innerHTML));
  page.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const map = { b: "bold", i: "italic", u: "underline" };
    const k = e.key.toLowerCase();
    if (map[k]) {
      e.preventDefault();
      tzApply(map[k]);
    }
  });
  page.addEventListener("paste", (e) => e.preventDefault());
  wrap.append(page);
  mw.append(wrap);
  tzBody.append(mw);

  tzBody.append(
    tzEl("p", "tz-help", "💡 So‘zni sichqoncha bilan belgilang (ikki marta bosish — bitta so‘zni belgilaydi), so‘ng kerakli tugmani bosing. Jadval va rasm uchun belgilash shart emas.")
  );

  const row = tzEl("div", "quiz-actions");
  row.append(
    tzBtn("quiz-btn", "⏭ O‘tkazib yuborish", () => {
      showToast("Topshiriq o‘tkazib yuborildi.");
      tzNext();
    }),
    tzBtn("quiz-btn quiz-btn-finish", "🏁 O‘yinni yakunlash", () => tzFinish(false))
  );
  tzBody.append(row);
  tzRenderConfirm();
}

/* Hujjatdan so‘zning aniq joyini (Range) topish */
function tzFindWordRange(page, word) {
  const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let full = "";
  let n;
  let lastBlock = null;
  while ((n = walker.nextNode())) {
    // paragraflar orasiga ajratuvchi qo‘yamiz, so‘zlar qo‘shilib ketmasin
    const block = n.parentElement.closest("p, li, td");
    if (lastBlock && block !== lastBlock) full += "\n";
    lastBlock = block;
    nodes.push({ node: n, start: full.length });
    full += n.textContent;
  }
  const norm = (t) => t.replace(/[’‘`ʼʻ']/g, "'").toLowerCase();
  const target = norm(word);
  const text = norm(full);
  let idx = -1;
  let from = 0;
  // butun so‘z sifatida topamiz
  while ((idx = text.indexOf(target, from)) !== -1) {
    const before = text[idx - 1];
    const after = text[idx + target.length];
    const isLetter = (ch) => ch && /[\p{L}']/u.test(ch);
    if (!isLetter(before) && !isLetter(after)) break;
    from = idx + 1;
  }
  if (idx === -1) return null;
  const end = idx + target.length;
  const locate = (pos) => {
    for (let i = nodes.length - 1; i >= 0; i--) {
      if (pos >= nodes[i].start) return [nodes[i].node, pos - nodes[i].start];
    }
    return null;
  };
  const [sNode, sOff] = locate(idx);
  const [eNode, eOff] = locate(end - 1);
  const r = document.createRange();
  r.setStart(sNode, sOff);
  r.setEnd(eNode, eOff + 1);
  return r;
}

/* Belgilangan matn va paragraflar */
function tzSelectionInfo() {
  const page = document.getElementById("tzPage");
  const sel = window.getSelection();
  if (!sel.rangeCount || !page.contains(sel.anchorNode)) return { inside: false, text: "", paras: [] };
  const range = sel.getRangeAt(0);
  const paras = [...page.querySelectorAll("p, li")].filter((p) => range.intersectsNode(p));
  return { inside: true, text: sel.toString(), paras };
}

function tzApply(toolId) {
  if (!tz.running) return;
  const page = document.getElementById("tzPage");
  const task = tzCurrentTask();
  const info = tzSelectionInfo();

  // jadval va rasm — belgilash shart emas
  if (toolId === "table" || toolId === "image") {
    if (task.tool !== toolId) return tzWrong("Hozirgi topshiriq boshqa: " + task.text);
    const html =
      toolId === "table"
        ? '<table class="tz-table"><tr><td>1</td><td>2</td><td>3</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></table><p><br></p>'
        : '<p class="tz-img" contenteditable="false">🖼️ Rasm</p><p><br></p>';
    page.insertAdjacentHTML("beforeend", html);
    tz.docHtml = page.innerHTML;
    return tzRight();
  }

  if (!info.inside || (!info.text.trim() && toolId !== "list" && toolId !== "size")) {
    return tzWrong("Avval hujjatdagi kerakli so‘zni belgilang.");
  }

  if (task.tool !== toolId) {
    return tzWrong("Bu tugma hozirgi topshiriqqa mos emas. Topshiriqni qayta o‘qing.");
  }

  if (task.word) {
    const wordRange = tzFindWordRange(page, task.word);
    const sel = window.getSelection();
    const userRange = sel.getRangeAt(0);
    const picked = tzNorm(info.text).replace(/^[^\p{L}']+|[^\p{L}']+$/gu, "");
    const overlaps =
      wordRange &&
      userRange.compareBoundaryPoints(Range.END_TO_START, wordRange) < 0 &&
      userRange.compareBoundaryPoints(Range.START_TO_END, wordRange) > 0;
    const sameWord = picked.length >= 2 && tzNorm(task.word).includes(picked);
    if (!wordRange || !overlaps || !sameWord) {
      return tzWrong("Noto‘g‘ri belgilandi: «" + info.text.trim().slice(0, 30) + "». Faqat «" + task.word + "» so‘zini belgilang.");
    }
    // belgilashni aynan so‘zning o‘ziga moslaymiz (bo‘sh joysiz)
    sel.removeAllRanges();
    sel.addRange(wordRange);
    if (toolId === "color") document.execCommand("foreColor", false, "#d11a1a");
    else document.execCommand(toolId, false, null);
    tz.docHtml = page.innerHTML;
    window.getSelection().removeAllRanges();
    return tzRight();
  }

  if (toolId === "size") {
    const ok = info.paras.length === 1 && info.paras[0].dataset.tz === "title";
    if (!ok) return tzWrong("Sarlavhani — birinchi qatorni belgilang.");
    info.paras[0].style.fontSize = "26px";
    info.paras[0].style.fontWeight = "700";
    tz.docHtml = page.innerHTML;
    return tzRight();
  }

  if (toolId === "list") {
    const ids = info.paras.map((p) => p.dataset.tz).filter(Boolean);
    const ok = task.paras.every((id) => ids.includes(id)) && info.paras.length === task.paras.length;
    if (!ok) return tzWrong("Aynan oxirgi 3 qatorni belgilang: «Matn kiritish», «Formatlash», «Saqlash».");
    const items = task.paras.map((id) => page.querySelector('[data-tz="' + id + '"]'));
    const ul = document.createElement("ul");
    ul.className = "tz-list";
    items[0].before(ul);
    items.forEach((p) => {
      const li = document.createElement("li");
      li.dataset.tz = p.dataset.tz;
      li.textContent = p.textContent;
      ul.append(li);
      p.remove();
    });
    tz.docHtml = page.innerHTML;
    window.getSelection().removeAllRanges();
    return tzRight();
  }
}

function tzRight() {
  tz.correct += 1;
  tz.score += TZ_POINTS;
  showToast("✅ To‘g‘ri! +" + TZ_POINTS + " ball", 1600);
  tzNext();
}

function tzWrong(msg) {
  tz.mistakes += 1;
  showToast("✗ " + msg, 3000);
  const taskBox = tzBody.querySelector(".tz-task");
  if (taskBox) {
    taskBox.classList.remove("shake");
    void taskBox.offsetWidth;
    taskBox.classList.add("shake");
  }
}

function tzNext() {
  tz.index += 1;
  if (tz.index >= tzTasks.length) {
    tzFinish(false);
    return;
  }
  tzRenderPlay();
  tzUpdateLive();
}

function tzRenderResult(timeUp) {
  tzBody.replaceChildren();
  tz.docHtml = null;

  tzBody.append(tzEl("div", "quiz-eyebrow", timeUp ? "Vaqt tugadi" : "O‘yin yakunlandi"));
  const h = tzEl("h2", "quiz-title", tz.correct === tzTasks.length ? "🏆 Siz haqiqiy tezkor tahrirchisiz!" : "Yaxshi harakat!");
  h.id = "tzTitle";
  tzBody.append(h);

  const tone = tz.correct >= 9 ? "great" : tz.correct >= 7 ? "good" : tz.correct >= 5 ? "ok" : "bad";
  const res = tzEl("div", "quiz-result quiz-result-" + tone);
  res.append(
    tzEl("div", "quiz-score", tz.score + " ball"),
    tzEl("div", "quiz-grade", "Bajarilgan topshiriqlar: " + tz.correct + " / " + tzTasks.length),
    tzEl(
      "div",
      "quiz-result-meta",
      "Har bir topshiriq: +" + TZ_POINTS + " ball · Vaqt bonusi: +" + tz.bonus + " · Noto‘g‘ri urinishlar: " + tz.mistakes
    )
  );
  tzBody.append(res);

  // g‘oliblar jadvali
  const board = tzEl("div", "tz-board");
  const form = tzEl("form", "tz-save");
  const input = tzEl("input", "mw-input");
  input.placeholder = "Ismingiz (masalan: Aziza, 2-guruh)";
  input.maxLength = 30;
  input.setAttribute("aria-label", "Ismingiz");
  const saveBtn = tzEl("button", "quiz-btn quiz-btn-primary", "Natijani saqlash");
  saveBtn.type = "submit";
  form.append(input, saveBtn);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) {
      showToast("Ismingizni yozing.");
      input.focus();
      return;
    }
    if (tz.saved) return;
    tz.saved = true;
    tzSaveLeader(name, tz.score);
    tzRenderBoard(board);
    form.remove();
    showToast("💾 Natija g‘oliblar jadvaliga yozildi!");
  });
  tzBody.append(form);
  tzRenderBoard(board);
  tzBody.append(board);

  const row = tzEl("div", "quiz-actions");
  row.append(
    tzBtn("quiz-btn", "↻ Qayta o‘ynash", tzStart),
    tzBtn("quiz-btn", "Yopish", () => {
      tezkorGame.classList.add("hidden");
      tzUpdateLive();
    }),
    tzBtn("quiz-btn quiz-btn-primary", "5-qism: Keys-stadi →", () => {
      tezkorGame.classList.add("hidden");
      tezkorPage.classList.add("hidden");
      if (typeof openKeys === "function") openKeys();
    })
  );
  tzBody.append(row);
  input.focus();
}

function tzRenderBoard(board) {
  board.replaceChildren();
  board.append(tzEl("h3", "quiz-subtitle", "🏅 G‘oliblar jadvali (shu kompyuterda)"));
  const list = tzLoadLeaders();
  if (!list.length) {
    board.append(tzEl("p", "tz-empty", "Hozircha natijalar yo‘q. Birinchi bo‘ling!"));
    return;
  }
  const table = tzEl("table", "quiz-scale tz-table-board");
  const head = tzEl("tr");
  head.append(tzEl("th", "", "№"), tzEl("th", "", "Ism"), tzEl("th", "", "Ball"), tzEl("th", "", "Sana"));
  table.append(head);
  list.forEach((r, i) => {
    const tr = tzEl("tr");
    tr.append(tzEl("td", "", (i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : String(i + 1))), tzEl("td", "", r.name), tzEl("td", "", String(r.score)), tzEl("td", "", r.date || ""));
    table.append(tr);
  });
  board.append(table);
}

/* ---------- Ulash ---------- */

if (tezkorPage) {
  const run = (a) => {
    switch (a) {
      case "back":
        closeTezkor();
        break;
      case "map":
        tzStopTimer();
        tezkorPage.classList.add("hidden");
        if (typeof openRegion1 === "function") openRegion1();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Topshiriqni o‘qing → so‘zni belgilang → tugmani bosing. Tezroq bo‘ling — vaqt bonus beradi!", 5000);
        break;
      case "method":
        showToast("🎮 O‘yinli metod: musobaqa ruhi o‘quvchini faollashtiradi va ko‘nikmani tez mustahkamlaydi.", 5000);
        break;
      case "rules":
        showToast("📜 Qoida: topshiriqni bajaring → +10 ball. Vaqt: 3 daqiqa. Eng ko‘p ball to‘plagan — g‘olib!", 5000);
        break;
      case "leaders": {
        const list = tzLoadLeaders();
        showToast(
          list.length
            ? "🏅 G‘olib: " + list[0].name + " — " + list[0].score + " ball. Sizning eng yaxshi natijangiz: " + tz.best + " ball."
            : "🏅 Hali hech kim o‘ynamadi. Birinchi g‘olib bo‘ling!",
          5000
        );
        break;
      }
      case "start":
        tzStart();
        break;
    }
  };
  tezkorPage.querySelectorAll("[data-tz-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.tzAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.tzAction);
      }
    });
  });
  document.getElementById("tzClose").addEventListener("click", requestCloseTezkorGame);
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/tafakkur-tezkor-tahrirchi.webp";
});
