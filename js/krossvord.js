"use strict";

/* =========================================
   1-HUDUD 10-BOSQICH · TAFAKKUR SAROYI 10-QISM: WORD KROSSVORDI
   7 ta atama. Panjara so‘zlar haqiqatan kesishadigan qilib qurilgan.
   [satr, ustun, yo‘nalish (A — gorizontal, D — vertikal), javob]
========================================= */

const CW_XP = 60;

const cwWords = [
  { n: 1, r: 0, c: 0, d: "A", answer: "FORMATLASH" },
  { n: 2, r: -1, c: 7, d: "D", answer: "JADVAL" },
  { n: 3, r: 4, c: 4, d: "A", answer: "SAQLASH" },
  { n: 4, r: -3, c: 1, d: "D", answer: "KOLONTITUL" },
  { n: 5, r: -3, c: 1, d: "A", answer: "KIRITISH" },
  { n: 6, r: 6, c: -5, d: "A", answer: "HAMKORLIK" },
  { n: 7, r: 3, c: -2, d: "A", answer: "SAHIFA" },
];

const cw = {
  cells: new Map(), // "r,c" -> { r, c, letter, input, words: [n...] }
  active: 1,
  dir: "A",
  mistakes: 0,
  hints: 0,
  finished: false,
  minR: 0,
  minC: 0,
};

const cwPage = document.getElementById("cwPage");
const cwGrid = document.getElementById("cwGrid");

function cwKey(r, c) {
  return r + "," + c;
}

function cwWordCells(w) {
  const list = [];
  for (let i = 0; i < w.answer.length; i++) {
    const r = w.d === "D" ? w.r + i : w.r;
    const c = w.d === "A" ? w.c + i : w.c;
    list.push(cw.cells.get(cwKey(r, c)));
  }
  return list;
}

/* ---------- Panjarani qurish ---------- */

function cwBuild() {
  cw.cells.clear();
  cwWords.forEach((w) => {
    for (let i = 0; i < w.answer.length; i++) {
      const r = w.d === "D" ? w.r + i : w.r;
      const c = w.d === "A" ? w.c + i : w.c;
      const k = cwKey(r, c);
      if (!cw.cells.has(k)) cw.cells.set(k, { r, c, letter: w.answer[i], words: [] });
      cw.cells.get(k).words.push(w.n);
    }
  });
  const rs = [...cw.cells.values()].map((x) => x.r);
  const cs = [...cw.cells.values()].map((x) => x.c);
  cw.minR = Math.min(...rs);
  cw.minC = Math.min(...cs);
  const rows = Math.max(...rs) - cw.minR + 1;
  const cols = Math.max(...cs) - cw.minC + 1;

  cwGrid.replaceChildren();
  cwGrid.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
  cwGrid.style.gridTemplateRows = "repeat(" + rows + ", 1fr)";
  cwGrid.style.aspectRatio = cols + " / " + rows;

  const starts = {};
  cwWords.forEach((w) => {
    const k = cwKey(w.r, w.c);
    (starts[k] = starts[k] || []).push(w.n);
  });

  cw.cells.forEach((cell, k) => {
    const box = document.createElement("div");
    box.className = "cw-cell";
    box.style.gridRow = cell.r - cw.minR + 1;
    box.style.gridColumn = cell.c - cw.minC + 1;
    if (starts[k]) {
      const num = document.createElement("span");
      num.className = "cw-num";
      num.textContent = starts[k].join("/");
      box.append(num);
    }
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 1;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("aria-label", "Katak, so‘zlar: " + cell.words.join(", "));
    input.addEventListener("focus", () => {
      if (!cell.words.includes(cw.active)) {
        cw.active = cell.words[0];
        cw.dir = cwWords.find((w) => w.n === cw.active).d;
      }
      cwHighlight();
    });
    input.addEventListener("click", () => {
      // kesishgan katakni qayta bossa — yo‘nalishni almashtiradi
      if (cell.words.length > 1 && document.activeElement === input && cell._clicked) {
        cw.active = cell.words.find((n) => n !== cw.active) || cw.active;
        cw.dir = cwWords.find((w) => w.n === cw.active).d;
        cwHighlight();
      }
      cell._clicked = true;
    });
    input.addEventListener("blur", () => (cell._clicked = false));
    input.addEventListener("input", () => {
      input.value = input.value.replace(/[^\p{L}]/gu, "").slice(-1).toUpperCase();
      box.classList.remove("bad", "ok");
      if (input.value) cwMove(cell, 1);
      cwCheckDone();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !input.value) {
        e.preventDefault();
        cwMove(cell, -1, true);
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const dr = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
        const dc = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        const next = cw.cells.get(cwKey(cell.r + dr, cell.c + dc));
        if (next) next.input.focus();
      }
    });
    cell.input = input;
    cell.box = box;
    box.append(input);
    cwGrid.append(box);
  });
}

function cwMove(cell, step, clear) {
  const w = cwWords.find((x) => x.n === cw.active);
  if (!w || !cell.words.includes(w.n)) return;
  const list = cwWordCells(w);
  const i = list.indexOf(cell) + step;
  if (i >= 0 && i < list.length) {
    list[i].input.focus();
    if (clear) list[i].input.value = "";
  }
}

function cwHighlight() {
  cw.cells.forEach((cell) => cell.box.classList.toggle("active", cell.words.includes(cw.active)));
  cwPage.querySelectorAll("[data-cw-clue]").forEach((el) => el.classList.toggle("cw-clue-on", Number(el.dataset.cwClue) === cw.active));
}

function cwFocusWord(n) {
  cw.active = n;
  const w = cwWords.find((x) => x.n === n);
  cw.dir = w.d;
  const list = cwWordCells(w);
  (list.find((c) => !c.input.value) || list[0]).input.focus();
  cwHighlight();
}

/* ---------- Tekshirish ---------- */

function cwWordOk(w) {
  return cwWordCells(w).every((c) => c.input.value === c.letter);
}

function cwCheck() {
  let wrong = 0;
  let empty = 0;
  cw.cells.forEach((cell) => {
    cell.box.classList.remove("ok", "bad");
    if (!cell.input.value) {
      empty++;
      return;
    }
    if (cell.input.value === cell.letter) cell.box.classList.add("ok");
    else {
      cell.box.classList.add("bad");
      wrong++;
    }
  });
  const solved = cwWords.filter(cwWordOk).length;
  if (wrong) cw.mistakes += 1;
  if (wrong === 0 && empty === 0) return cwWin();
  showToast(
    "🔎 Topilgan so‘zlar: " + solved + " / 7." + (wrong ? " Qizil kataklarda xato bor." : "") + (empty ? " Bo‘sh kataklar: " + empty + "." : ""),
    4000
  );
}

function cwCheckDone() {
  const all = [...cw.cells.values()].every((c) => c.input.value === c.letter);
  if (all && !cw.finished) cwCheck();
}

function cwHint() {
  const w = cwWords.find((x) => x.n === cw.active);
  const cell = cwWordCells(w).find((c) => c.input.value !== c.letter);
  if (!cell) {
    showToast("Bu so‘z allaqachon to‘g‘ri. Boshqa so‘zni tanlang.");
    return;
  }
  cw.hints += 1;
  cell.input.value = cell.letter;
  cell.box.classList.add("hint");
  showToast("💡 " + w.n + "-so‘zga bitta harf ochildi. (Yordamlar: " + cw.hints + ")", 2000);
  cwCheckDone();
}

function cwClear() {
  cw.cells.forEach((c) => {
    c.input.value = "";
    c.box.classList.remove("ok", "bad", "hint");
  });
  cwFocusWord(cw.active);
}

function cwWin() {
  const penalty = cw.mistakes + Math.ceil(cw.hints / 2);
  const stars = penalty === 0 ? 3 : penalty <= 3 ? 2 : 1;
  const first = !cw.finished;
  cw.finished = true;
  if (first && window.playerStats) window.playerStats.xp += CW_XP;
  if (typeof completeRegion1Stage === "function") completeRegion1Stage(10, stars);

  previousFocus = document.activeElement;
  currentPage = "cw-result";
  modalIcon.textContent = "🏆";
  modalTitle.textContent = "Siz — Word ustasi!";
  modalDescription.textContent =
    "Krossvord to‘liq yechildi: formatlash, jadval, saqlash, kolontitul, kiritish, hamkorlik, sahifa. Noto‘g‘ri tekshiruvlar: " +
    cw.mistakes + ", yordamlar: " + cw.hints + ". Baho: " + "★".repeat(stars) + "☆".repeat(3 - stars) +
    (first ? ". Mukofot: +" + CW_XP + " XP." : ".") +
    " Barcha 10 bosqich bajarilgan bo‘lsa — 1-hudud xaritasidagi kalitni bosib oling!";
  continueButton.textContent = "1-hudud xaritasiga →";
  modal.classList.remove("hidden");
  closeButton.focus();
}

/* ---------- Ochish / yopish ---------- */

function openKrossvord() {
  hideRegionPages();
  modal.classList.add("hidden");
  cwPage.classList.remove("hidden");
  setTimeout(() => cwFocusWord(cw.active), 50);
}

function closeKrossvord() {
  cwPage.classList.add("hidden");
  if (window.stageReturn === "region1" && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (typeof openVenn === "function") openVenn();
}

/* ---------- Ulash ---------- */

if (cwPage) {
  cwBuild();
  const run = (a) => {
    switch (a) {
      case "back":
        closeKrossvord();
        break;
      case "map":
        cwPage.classList.add("hidden");
        if (typeof openRegion1 === "function") openRegion1();
        break;
      case "zuko":
        showToast("🤖 ZUKO: O‘ngdagi ta’rifni bosing — so‘z panjarada yonadi. Kesishgan katakni ikki marta bossangiz, yo‘nalish almashadi.", 5000);
        break;
      case "method":
        showToast("🧩 Krossvord atamalarni mustahkamlaydi: ta’rifni o‘qib, tushunchani eslash kerak.", 4500);
        break;
    }
  };
  cwPage.querySelectorAll("[data-cw-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.cwAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.cwAction);
      }
    });
  });
  cwPage.querySelectorAll("[data-cw-clue]").forEach((el) => {
    el.addEventListener("click", () => cwFocusWord(Number(el.dataset.cwClue)));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        cwFocusWord(Number(el.dataset.cwClue));
      }
    });
  });
  document.getElementById("cwCheck").addEventListener("click", cwCheck);
  document.getElementById("cwHint").addEventListener("click", cwHint);
  document.getElementById("cwClear").addEventListener("click", cwClear);
  continueButton.addEventListener("click", () => {
    if (currentPage === "cw-result") {
      closeModal();
      cwPage.classList.add("hidden");
      if (typeof openRegion1 === "function") openRegion1();
    }
  });
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/tafakkur-krossvord.webp";
});
