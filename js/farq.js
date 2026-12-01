"use strict";

/* =========================================
   TAFAKKUR SAROYI · 2-QISM: FARQNI TOP
   Ikki rasm orasidagi farqlarni topish (o‘yinli metod).
   Rasmda 8 ta farq bor: 7 tasi topilsa — vazifa bajarildi, 8-si — bonus.
   Koordinatalar rasm o‘lchamida (1280 × 720): [x1, y1, x2, y2]
========================================= */

const FARQ_REQUIRED = 7;
const FARQ_XP = 30;

const farqDifferences = [
  { name: "Javondagi qizil kitob", L: [[365, 190, 405, 265]], R: [[840, 190, 880, 265]] },
  { name: "Gul: yashil o‘simlik o‘rnida pushti gullar", L: [[435, 180, 565, 305]], R: [[915, 180, 1045, 305]] },
  { name: "Parda rangi: binafsha → ko‘k", L: [[692, 180, 775, 370]], R: [[1189, 180, 1250, 370]] },
  { name: "Derazadagi qush", L: [[650, 245, 690, 292]], R: [[1140, 245, 1188, 292]] },
  { name: "Krujka rangi: ko‘k → oq", L: [[333, 412, 420, 485]], R: [[822, 412, 910, 485]] },
  { name: "Daftar o‘rnida sariq yopishqoq qog‘oz", L: [[330, 496, 456, 558], [648, 498, 748, 552]], R: [[1125, 498, 1222, 552], [806, 496, 930, 558]] },
  { name: "Ruchka rangi: ko‘k → qizil", L: [[462, 512, 605, 548]], R: [[936, 512, 1080, 548]] },
  { name: "Kitoblar: «Hujjat, Matn» → «Jadval, Rasm»", L: [[665, 406, 776, 484]], R: [[1136, 406, 1252, 484]] },
];

/* Pastki 7 ta doira markazi */
const farqDotX = [507, 562, 618, 675, 731, 787, 840];
const FARQ_DOT_Y = 660;

const farqState = {
  found: new Set(),
  mistakes: 0,
  finished: false,
  bestStars: 0,
  returnTo: null,
};

const farqPage = document.getElementById("farqPage");
const farqSvg = document.getElementById("farqSvg");
const farqMarks = document.getElementById("farqMarks");
const farqDotsBox = document.getElementById("farqDots");
const SVG_NS = "http://www.w3.org/2000/svg";

function farqStarsFor(mistakes) {
  if (mistakes <= 2) return 3;
  if (mistakes <= 5) return 2;
  return 1;
}

/* OCHISH / YOPISH */

function openFarqGame() {
  // qaysi sahifadan kelganini eslab qolamiz
  farqState.returnTo = !territoriesPage.classList.contains("hidden") ? "territories" : "home";
  modal.classList.add("hidden");
  farqPage.classList.remove("hidden");
  renderFarq();
}

function closeFarqGame() {
  farqPage.classList.add("hidden");
  if (window.stageReturn === "region1" && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (farqState.returnTo === "territories") openPage("territories");
}

function resetFarqGame() {
  farqState.found = new Set();
  farqState.mistakes = 0;
  farqState.finished = false;
  renderFarq();
}

/* CHIZISH */

function renderFarq() {
  farqMarks.replaceChildren();
  farqState.found.forEach((i) => {
    const d = farqDifferences[i];
    [...d.L, ...d.R].forEach((z) => {
      const c = document.createElementNS(SVG_NS, "ellipse");
      c.setAttribute("cx", (z[0] + z[2]) / 2);
      c.setAttribute("cy", (z[1] + z[3]) / 2);
      c.setAttribute("rx", Math.max(20, (z[2] - z[0]) / 2 + 4));
      c.setAttribute("ry", Math.max(20, (z[3] - z[1]) / 2 + 4));
      c.setAttribute("class", "farq-ring");
      farqMarks.append(c);
    });
  });

  farqDotsBox.replaceChildren();
  const count = Math.min(farqState.found.size, FARQ_REQUIRED);
  farqDotX.forEach((x, i) => {
    const dot = document.createElement("span");
    dot.className = "farq-dot" + (i < count ? " found" : "");
    dot.textContent = i < count ? "✓" : "";
    dot.style.left = (x / 1280) * 100 + "%";
    dot.style.top = (FARQ_DOT_Y / 720) * 100 + "%";
    farqDotsBox.append(dot);
  });
  const replay = document.getElementById("farqReplay");
  if (replay) replay.classList.toggle("hidden", !farqState.finished);

  farqDotsBox.setAttribute(
    "aria-label",
    "Topilgan farqlar: " + farqState.found.size + " / " + FARQ_REQUIRED
  );
}

function showMiss(x, y) {
  const g = document.createElementNS(SVG_NS, "g");
  g.setAttribute("class", "farq-miss");
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x);
  t.setAttribute("y", y);
  t.setAttribute("text-anchor", "middle");
  t.setAttribute("dominant-baseline", "central");
  t.textContent = "✗";
  g.append(t);
  farqMarks.append(g);
  setTimeout(() => g.remove(), 700);
}

/* BOSISHNI TEKSHIRISH */

function svgPoint(event) {
  const pt = farqSvg.createSVGPoint();
  pt.x = event.clientX;
  pt.y = event.clientY;
  return pt.matrixTransform(farqSvg.getScreenCTM().inverse());
}

function findDifferenceAt(side, x, y) {
  const pad = 6; // barmoq bilan bosish uchun ozgina zaxira
  return farqDifferences.findIndex((d) =>
    d[side].some((z) => x >= z[0] - pad && x <= z[2] + pad && y >= z[1] - pad && y <= z[3] + pad)
  );
}

function handleFarqPictureClick(event, side) {
  const { x, y } = svgPoint(event);
  const i = findDifferenceAt(side, x, y);

  if (i === -1) {
    farqState.mistakes += 1;
    showMiss(x, y);
    return;
  }
  if (farqState.found.has(i)) {
    showToast("Bu farq allaqachon topilgan: " + farqDifferences[i].name + ".");
    return;
  }

  farqState.found.add(i);
  renderFarq();

  const n = farqState.found.size;
  if (n === FARQ_REQUIRED) {
    showToast("🎉 Barcha " + FARQ_REQUIRED + " ta farq topildi! Endi «Tekshirish»ni bosing. (Rasmda yana bitta yashirin farq bor — topa olasizmi?)", 6000);
  } else if (n > FARQ_REQUIRED) {
    showToast("⭐ Bonus farq: " + farqDifferences[i].name + "! Siz barcha 8 ta farqni topdingiz!", 5000);
  } else {
    showToast("✓ " + n + " / " + FARQ_REQUIRED + ": " + farqDifferences[i].name);
  }
}

/* TEKSHIRISH */

function checkFarq() {
  const n = farqState.found.size;
  if (n < FARQ_REQUIRED) {
    showToast("🔎 Hozircha " + n + " / " + FARQ_REQUIRED + " ta farq topildi. Yana " + (FARQ_REQUIRED - n) + " ta farqni toping!");
    return;
  }

  const stars = farqStarsFor(farqState.mistakes);
  const first = !farqState.finished;
  farqState.finished = true;
  farqState.bestStars = Math.max(farqState.bestStars, stars);
  if (typeof completeRegion1Stage === "function") completeRegion1Stage(2, stars);
  if (first && window.playerStats) {
    window.playerStats.xp += FARQ_XP;
  }
  renderFarq();

  previousFocus = document.activeElement;
  currentPage = "farq-result";
  modalIcon.textContent = "🧠";
  modalTitle.textContent = "Ajoyib kuzatuvchanlik!";
  modalDescription.textContent =
    "Topilgan farqlar: " + n + " / " + farqDifferences.length + ". Noto‘g‘ri bosishlar: " + farqState.mistakes + ". Baho: " +
    "★".repeat(stars) + "☆".repeat(3 - stars) +
    (first ? ". Mukofot: +" + FARQ_XP + " XP." : ".") +
    " Farqlar: " + [...farqState.found].sort((a, b) => a - b).map((i) => farqDifferences[i].name).join("; ") + ".";
  continueButton.textContent = "3-qism: Klaster metodi →";
  modal.classList.remove("hidden");
  closeButton.focus();
}

/* ULASH */

if (farqSvg) {
  farqSvg.querySelectorAll("[data-farq-side]").forEach((area) => {
    area.addEventListener("click", (e) => handleFarqPictureClick(e, area.dataset.farqSide));
  });

  const runAction = (action) => {
    switch (action) {
      case "back":
        closeFarqGame();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Rasmlarni qismlarga bo‘lib ko‘ring: javon, deraza, stol. Ranglarga va yozuvlarga e’tibor bering!", 5000);
        break;
      case "method":
        showToast("🎮 O‘yinli metod «Farqni top» diqqat, kuzatuvchanlik va taqqoslash ko‘nikmasini rivojlantiradi.", 5000);
        break;
      case "check":
        checkFarq();
        break;
    }
  };

  farqSvg.querySelectorAll("[data-farq-action]").forEach((el) => {
    el.addEventListener("click", () => runAction(el.dataset.farqAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        runAction(el.dataset.farqAction);
      }
    });
  });

  // natija oynasidagi "3-qism" tugmasi
  continueButton.addEventListener("click", () => {
    if (currentPage === "farq-result") {
      closeModal();
      if (typeof openKlaster === "function") {
        farqPage.classList.add("hidden");
        openKlaster();
      }
    }
  });

  const farqReplay = document.getElementById("farqReplay");
  farqReplay.addEventListener("click", resetFarqGame);

  renderFarq();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/tafakkur-farqni-top.webp";
});
