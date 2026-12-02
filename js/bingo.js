"use strict";

/* =========================================
   1-HUDUD 6-BOSQICH · TAFAKKUR SAROYI 6-QISM: WORD BINGO
   Sayt buyruqning vazifasini aytadi → o‘quvchi kartadan mos buyruqni bosadi.
   Gorizontal, vertikal yoki diagonal qator to‘lsa — BINGO! Vaqt: 2 daqiqa.
   Karta kataklari rasm koordinatalarida (1280 × 720): [x1, y1, x2, y2]
========================================= */

const BG_TIME = 120;
const BG_XP = 40;

const bingoCells = [
  { id: "bold", name: "Qalin (Bold)", task: "Matnni qalin (yo‘g‘on) qilib ko‘rsatadigan buyruqni toping!" },
  { id: "italic", name: "Qiyshiq (Italic)", task: "Matnni qiyshiq (kursiv) yozadigan buyruqni toping!" },
  { id: "underline", name: "Tagiga chizish (Underline)", task: "Matn tagiga chiziq tortadigan buyruqni toping!" },
  { id: "left", name: "Chapga tekislash", task: "Matnni sahifaning chap chetiga tekislaydigan buyruqni toping!" },
  { id: "center", name: "Markazga tekislash", task: "Sarlavhani sahifaning o‘rtasiga joylashtiradigan buyruqni toping!" },
  { id: "right", name: "O‘ngga tekislash", task: "Sana yoki imzoni o‘ng chetga tekislaydigan buyruqni toping!" },
  { id: "table", name: "Jadval (Table)", task: "Ma’lumotlarni satr va ustunlarga joylashtirish uchun buyruqni toping!" },
  { id: "picture", name: "Rasm (Picture)", task: "Hujjatga surat qo‘shadigan buyruqni toping!" },
  { id: "save", name: "Saqlash (Save)", task: "Hujjatni kompyuter xotirasiga yozib qo‘yadigan buyruqni toping!" },
];

/* 3 × 3 karta kataklari (chapdan o‘ngga, yuqoridan pastga) */
const BG_COLS = [[343, 450], [454, 560], [563, 670]];
const BG_ROWS = [[320, 412], [415, 500], [503, 595]];

const BG_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const bg = {
  running: false,
  marked: new Set(),
  queue: [],
  current: null,
  mistakes: 0,
  timeLeft: BG_TIME,
  timer: null,
  wonLine: null,
  wrongFlash: null,
  bestStars: 0,
};

const bingoPage = document.getElementById("bingoPage");
const bingoLayer = document.getElementById("bingoLayer");
const bingoTask = document.getElementById("bingoTask");
const bingoTime = document.getElementById("bingoTime");

function bgFormat(s) {
  s = Math.max(0, s);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function bgStars() {
  if (bg.mistakes === 0) return 3;
  if (bg.mistakes <= 2) return 2;
  return 1;
}

/* ---------- Ochish / yopish ---------- */

function openBingo() {
  hideRegionPages();
  modal.classList.add("hidden");
  bingoPage.classList.remove("hidden");
  bgRender();
}

function closeBingo() {
  bgStop();
  bg.running = false;
  bingoPage.classList.add("hidden");
  if (window.stageReturn === "region1" && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (typeof openKeys === "function") openKeys();
}

function bgStop() {
  if (bg.timer) clearInterval(bg.timer);
  bg.timer = null;
}

/* ---------- O‘yin ---------- */

function bgStart() {
  bg.running = true;
  bg.marked = new Set();
  bg.mistakes = 0;
  bg.wonLine = null;
  bg.timeLeft = BG_TIME;
  bg.queue = bingoCells.map((_, i) => i).sort(() => Math.random() - 0.5);
  bg.current = bg.queue.shift();
  bgStop();
  bg.timer = setInterval(() => {
    bg.timeLeft -= 1;
    bingoTime.textContent = bgFormat(bg.timeLeft);
    bingoTime.parentElement.classList.toggle("bg-low", bg.timeLeft <= 20);
    if (bg.timeLeft <= 0) bgTimeUp();
  }, 1000);
  bgRender();
  showToast("▶ O‘yin boshlandi! Topshiriqni o‘qing va kartadan mos buyruqni bosing.", 3000);
}

function bgPick(i) {
  if (!bg.running) {
    showToast(bg.wonLine ? "🎉 Siz allaqachon BINGO qildingiz! Qayta o‘ynash uchun «O‘yinni boshlash»ni bosing." : "▶ Avval «O‘yinni boshlash» tugmasini bosing.");
    return;
  }
  if (bg.marked.has(i)) return;

  if (i !== bg.current) {
    bg.mistakes += 1;
    bg.wrongFlash = i;
    bgRender();
    showToast("✗ «" + bingoCells[i].name + "» bu vazifaga mos emas. Yana o‘ylab ko‘ring!", 2500);
    setTimeout(() => {
      bg.wrongFlash = null;
      bgRender();
    }, 600);
    return;
  }

  bg.marked.add(i);
  const line = BG_LINES.find((l) => l.every((k) => bg.marked.has(k)));
  if (line) {
    bg.wonLine = line;
    bgWin();
    return;
  }
  bg.current = bg.queue.shift();
  showToast("✅ To‘g‘ri: " + bingoCells[i].name + "!", 1600);
  bgRender();
}

function bgTimeUp() {
  bgStop();
  bg.running = false;
  bg.current = null;
  bgRender();
  previousFocus = document.activeElement;
  currentPage = "bingo-result";
  modalIcon.textContent = "⏰";
  modalTitle.textContent = "Vaqt tugadi!";
  modalDescription.textContent =
    "Belgilangan buyruqlar: " + bg.marked.size + " / 9. Bingo qatori to‘ldirilmadi. Yana bir bor urinib ko‘ring — siz albatta uddalaysiz!";
  continueButton.textContent = "Qayta o‘ynash ↻";
  modal.classList.remove("hidden");
}

function bgWin() {
  bgStop();
  bg.running = false;
  bg.current = null;
  const stars = bgStars();
  const first = bg.bestStars === 0;
  bg.bestStars = Math.max(bg.bestStars, stars);
  if (first && window.playerStats) window.playerStats.xp += BG_XP;
  if (typeof completeRegion1Stage === "function") completeRegion1Stage(6, stars);
  bgRender();

  setTimeout(() => {
    previousFocus = document.activeElement;
    currentPage = "bingo-result";
    modalIcon.textContent = "🎉";
    modalTitle.textContent = "BINGO!";
    modalDescription.textContent =
      "Qator to‘ldirildi: " + bg.wonLine.map((k) => bingoCells[k].name).join(" · ") +
      ". Sarflangan vaqt: " + bgFormat(BG_TIME - bg.timeLeft) +
      ". Xatolar: " + bg.mistakes + ". Baho: " + "★".repeat(stars) + "☆".repeat(3 - stars) +
      (first ? ". Mukofot: +" + BG_XP + " XP." : ".");
    continueButton.textContent = "Qayta o‘ynash ↻";
    modal.classList.remove("hidden");
    closeButton.focus();
  }, 700);
}

/* ---------- Chizish ---------- */

function bgRender() {
  bingoLayer.replaceChildren();
  bingoCells.forEach((cell, i) => {
    const r = Math.floor(i / 3);
    const c = i % 3;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bg-cell";
    if (bg.marked.has(i)) b.classList.add("marked");
    if (bg.wonLine && bg.wonLine.includes(i)) b.classList.add("win");
    if (bg.wrongFlash === i) b.classList.add("wrong");
    b.style.left = (BG_COLS[c][0] / 1280) * 100 + "%";
    b.style.top = (BG_ROWS[r][0] / 720) * 100 + "%";
    b.style.width = ((BG_COLS[c][1] - BG_COLS[c][0]) / 1280) * 100 + "%";
    b.style.height = ((BG_ROWS[r][1] - BG_ROWS[r][0]) / 720) * 100 + "%";
    b.setAttribute("aria-label", cell.name + (bg.marked.has(i) ? " (belgilangan)" : ""));
    if (bg.marked.has(i)) b.append(Object.assign(document.createElement("span"), { className: "bg-mark", textContent: "✓" }));
    b.addEventListener("click", () => bgPick(i));
    bingoLayer.append(b);
  });

  if (bg.running && bg.current !== null && bg.current !== undefined) {
    bingoTask.textContent = bingoCells[bg.current].task;
  } else if (bg.wonLine) {
    bingoTask.textContent = "🎉 BINGO! Siz qatorni to‘ldirdingiz!";
  } else {
    bingoTask.textContent = "«O‘yinni boshlash» tugmasini bosing — topshiriq shu yerda chiqadi.";
  }
  bingoTask.classList.toggle("idle", !bg.running);
  bingoTime.textContent = bgFormat(bg.running ? bg.timeLeft : bg.wonLine ? bg.timeLeft : BG_TIME);
}

/* ---------- Ulash ---------- */

if (bingoPage) {
  const run = (a) => {
    switch (a) {
      case "back":
        closeBingo();
        break;
      case "map":
        bgStop();
        bg.running = false;
        bingoPage.classList.add("hidden");
        if (typeof openRegion1 === "function") openRegion1();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Topshiriqdagi kalit so‘zga e’tibor bering: «qalin», «o‘rtaga», «surat», «saqlash»…", 4500);
        break;
      case "method":
        showToast("🎮 O‘yinli metod: Bingo buyruq va uning vazifasini tez bog‘lashni o‘rgatadi.", 4500);
        break;
      case "rules":
        showToast("📜 Men buyruq vazifasini aytaman → siz kartadan mos buyruqni bosasiz → bir qator to‘lsa — BINGO!", 5000);
        break;
      case "win":
        showToast("🏆 G‘olib sharti: gorizontal, vertikal yoki diagonal qatorni birinchi bo‘lib to‘ldirish.", 4500);
        break;
      case "start":
        bgStart();
        break;
    }
  };
  bingoPage.querySelectorAll("[data-bg-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.bgAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.bgAction);
      }
    });
  });
  continueButton.addEventListener("click", () => {
    if (currentPage === "bingo-result") {
      closeModal();
      bgStart();
    }
  });
  bgRender();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/tafakkur-word-bingo.webp";
});
