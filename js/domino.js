"use strict";

/* =========================================
   2-HUDUD 12-BOSQICH: WORD DOMINO O‘YINI
   Jamoalar navbat bilan: buyruq kartochkasi + vazifa kartochkasi → juftlik.
   To‘g‘ri juftlik — jamoa zanjiriga qo‘shiladi, xato — qaytariladi.
   Vaqt: 3 daqiqa. Ko‘proq to‘g‘ri juftlik — g‘olib.
   Koordinatalar rasm o‘lchamida (1672 × 941)
========================================= */

const DOM_TIME = 180;
const DOM_XP = 40;

const domTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#8a3fd1", icon: "🟣" },
];

/* id — juftlik kaliti */
const domCommands = [
  { id: "italic", label: "Italic", box: [322, 476, 515, 545] },
  { id: "table", label: "Insert Table", box: [378, 538, 556, 605] },
  { id: "bold", label: "Bold", box: [328, 606, 525, 668] },
  { id: "underline", label: "Underline", box: [368, 667, 556, 730] },
  { id: "save", label: "Save", box: [328, 732, 525, 795] },
];

const domTasks = [
  { id: "table", label: "Jadval kiritish", box: [1070, 476, 1212, 545] },
  { id: "bold", label: "Matnni qalinlashtirish", box: [1140, 530, 1306, 600] },
  { id: "save", label: "Hujjatni saqlash", box: [1066, 590, 1202, 660] },
  { id: "underline", label: "Matnni tagiga chiziq qo‘yish", box: [1136, 650, 1306, 722] },
  { id: "italic", label: "Matnni qiyalatish", box: [1074, 716, 1226, 796] },
];

const DOM_SLOT_X = [[594, 680], [684, 770], [773, 858], [862, 947], [950, 1036]];
const DOM_SLOT_Y = [[556, 616], [702, 762]];

const DOM_SHORT = {
  italic: ["I", "Qiyalatish"],
  table: ["▦", "Jadval"],
  bold: ["B", "Qalin"],
  underline: ["U", "Tagiga chiziq"],
  save: ["💾", "Saqlash"],
};

const dom = {
  running: false,
  finished: false,
  team: 0,
  chains: [[], []],
  mistakes: [0, 0],
  pickCmd: null,
  pickTask: null,
  timeLeft: DOM_TIME,
  timer: null,
  flash: null,
};

const domPage = document.getElementById("domPage");
const domLayer = document.getElementById("domLayer");

function domPos(el, r) {
  el.style.left = (r[0] / 1672) * 100 + "%";
  el.style.top = (r[1] / 941) * 100 + "%";
  el.style.width = ((r[2] - r[0]) / 1672) * 100 + "%";
  el.style.height = ((r[3] - r[1]) / 941) * 100 + "%";
}

function domFmt(s) {
  s = Math.max(0, s);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

/* ---------- Ochish / yopish ---------- */

function openDomino() {
  hideRegionPages();
  modal.classList.add("hidden");
  domPage.classList.remove("hidden");
  domRender();
}

function closeDomino() {
  domStop();
  dom.running = false;
  domPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

function domStop() {
  if (dom.timer) clearInterval(dom.timer);
  dom.timer = null;
}

/* ---------- O‘yin ---------- */

function domStart() {
  dom.running = true;
  dom.finished = false;
  dom.team = 0;
  dom.chains = [[], []];
  dom.mistakes = [0, 0];
  dom.pickCmd = null;
  dom.pickTask = null;
  dom.timeLeft = DOM_TIME;
  domStop();
  dom.timer = setInterval(() => {
    dom.timeLeft -= 1;
    document.getElementById("domTime").textContent = domFmt(dom.timeLeft);
    document.getElementById("domTime").classList.toggle("low", dom.timeLeft <= 20);
    if (dom.timeLeft <= 0) domFinish(true);
  }, 1000);
  domRender();
  showToast("▶ O‘yin boshlandi! 1-jamoa: buyruq va unga mos vazifani tanlang.", 3000);
}

function domPick(kind, id) {
  if (!dom.running) {
    showToast(dom.finished ? "O‘yin yakunlangan. Qayta o‘ynash uchun «O‘yinni boshlash»ni bosing." : "▶ Avval «O‘yinni boshlash» tugmasini bosing.");
    return;
  }
  if (dom.chains[dom.team].includes(id)) return;
  if (kind === "cmd") dom.pickCmd = dom.pickCmd === id ? null : id;
  else dom.pickTask = dom.pickTask === id ? null : id;

  if (dom.pickCmd && dom.pickTask) {
    const t = dom.team;
    if (dom.pickCmd === dom.pickTask) {
      dom.chains[t].push(dom.pickCmd);
      dom.flash = { team: t, ok: true };
      showToast("✅ " + domTeams[t].name + ": to‘g‘ri juftlik! Zanjirga qo‘shildi.", 2000);
    } else {
      dom.mistakes[t] += 1;
      dom.flash = { team: t, ok: false, cmd: dom.pickCmd, task: dom.pickTask };
      const c = domCommands.find((x) => x.id === dom.pickCmd).label;
      const k = domTasks.find((x) => x.id === dom.pickTask).label;
      showToast("✗ «" + c + "» ≠ «" + k + "». Juftlik qaytarildi.", 2400);
    }
    dom.pickCmd = null;
    dom.pickTask = null;

    if (dom.chains[0].length === 5 && dom.chains[1].length === 5) {
      domRender();
      return domFinish(false);
    }
    // navbat: zanjiri to‘lmagan raqib jamoaga
    const other = 1 - t;
    if (dom.chains[other].length < 5) dom.team = other;
    setTimeout(() => {
      dom.flash = null;
      domRender();
    }, 700);
  }
  domRender();
}

function domFinish(timeUp) {
  if (!dom.running && dom.finished) return;
  domStop();
  dom.running = false;
  dom.finished = true;
  domRender();

  const a = dom.chains[0].length;
  const b = dom.chains[1].length;
  let w = -1;
  if (a !== b) w = a > b ? 0 : 1;
  else if (dom.mistakes[0] !== dom.mistakes[1]) w = dom.mistakes[0] < dom.mistakes[1] ? 0 : 1;

  const total = a + b;
  const errs = dom.mistakes[0] + dom.mistakes[1];
  const stars = total === 10 && errs <= 2 ? 3 : total >= 8 ? 2 : total >= 4 ? 1 : 0;
  if (stars > 0) {
    if (window.playerStats) window.playerStats.xp += DOM_XP;
    if (typeof completeRegion2Stage === "function") completeRegion2Stage(12, stars);
  }

  previousFocus = document.activeElement;
  currentPage = "dom-result";
  modalIcon.textContent = timeUp ? "⏰" : "🁢";
  modalTitle.textContent = w < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + domTeams[w].name + "»";
  modalDescription.textContent =
    (timeUp ? "Vaqt tugadi. " : "") +
    domTeams.map((tm, i) => tm.name + ": " + dom.chains[i].length + " / 5 juftlik, " + dom.mistakes[i] + " ta xato").join(" · ") +
    ". " +
    (a === b && w >= 0 ? "Juftliklar teng — kamroq xato qilgan jamoa g‘olib. " : "") +
    (stars > 0 ? "Bosqich bajarildi: " + "★".repeat(stars) + "☆".repeat(3 - stars) + " · +" + DOM_XP + " XP." : "Bosqichdan o‘tish uchun ikkala jamoa birgalikda kamida 4 ta juftlik tuzishi kerak.");
  continueButton.textContent = "Qayta o‘ynash ↻";
  modal.classList.remove("hidden");
  closeButton.focus();
}

/* ---------- Chizish ---------- */

function domRender() {
  domLayer.replaceChildren();
  const t = dom.team;
  const used = dom.chains[t];

  const card = (item, kind) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dom-card";
    domPos(b, item.box);
    const picked = (kind === "cmd" ? dom.pickCmd : dom.pickTask) === item.id;
    if (picked) b.classList.add("selected");
    if (used.includes(item.id)) b.classList.add("used");
    if (dom.flash && !dom.flash.ok && (kind === "cmd" ? dom.flash.cmd : dom.flash.task) === item.id) b.classList.add("wrong");
    if (picked) b.style.setProperty("--dom-color", domTeams[t].color);
    b.setAttribute("aria-label", (kind === "cmd" ? "Buyruq: " : "Vazifa: ") + item.label + (used.includes(item.id) ? " (ishlatilgan)" : ""));
    b.addEventListener("click", () => domPick(kind, item.id));
    domLayer.append(b);
  };
  domCommands.forEach((c) => card(c, "cmd"));
  domTasks.forEach((c) => card(c, "task"));

  [0, 1].forEach((team) => {
    DOM_SLOT_X.forEach((x, i) => {
      const id = dom.chains[team][i];
      if (!id) return;
      const tile = document.createElement("div");
      tile.className = "dom-tile" + (dom.flash && dom.flash.ok && dom.flash.team === team && i === dom.chains[team].length - 1 ? " new" : "");
      tile.style.background = domTeams[team].color;
      domPos(tile, [x[0] + 4, DOM_SLOT_Y[team][0] + 4, x[1] - 4, DOM_SLOT_Y[team][1] - 4]);
      tile.append(Object.assign(document.createElement("strong"), { textContent: DOM_SHORT[id][0] }));
      tile.append(Object.assign(document.createElement("span"), { textContent: DOM_SHORT[id][1] }));
      domLayer.append(tile);
    });
    const tag = document.createElement("div");
    tag.className = "dom-count" + (dom.running && dom.team === team ? " active" : "");
    tag.textContent = dom.chains[team].length + " / 5";
    tag.style.background = domTeams[team].color;
    domPos(tag, team === 0 ? [985, 507, 1060, 540] : [985, 653, 1060, 686]);
    domLayer.append(tag);
  });

  const turn = document.getElementById("domTurn");
  if (dom.running) {
    turn.textContent = domTeams[t].icon + " Navbat: " + domTeams[t].name;
    turn.style.color = domTeams[t].color;
  } else {
    turn.textContent = dom.finished ? "O‘yin yakunlandi" : "Boshlash tugmasini bosing";
    turn.style.color = "";
  }
  document.getElementById("domTime").textContent = domFmt(dom.running || dom.finished ? dom.timeLeft : DOM_TIME);
  document.getElementById("domStart").textContent = dom.running ? "⏹ Yakunlash" : dom.finished ? "↻ Qayta o‘ynash" : "▶ O‘yinni boshlash";
}

/* ---------- Ulash ---------- */

if (domPage) {
  const run = (a) => {
    switch (a) {
      case "home":
        domStop();
        goHome();
        break;
      case "back":
        closeDomino();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Inglizcha buyruq nomini o‘ylang: Bold — qalin, Italic — qiya, Underline — tagiga chiziq…", 4500);
        break;
      case "method":
        showToast("🎮 O‘yinli metod «Domino»: tushuncha va uning vazifasini juftlab, bilimni mustahkamlaydi.", 4500);
        break;
      case "rules":
        showToast("📜 Navbat bilan: buyruqni bosing → mos vazifani bosing. To‘g‘ri — zanjirga, xato — qaytadi. Ko‘proq juftlik — g‘alaba!", 5000);
        break;
      case "goal":
        showToast("🎯 Maqsad: Word buyruqlari va ularning vazifalarini o‘yin orqali mustahkamlash.", 4000);
        break;
    }
  };
  domPage.querySelectorAll("[data-dom-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.domAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.domAction);
      }
    });
  });
  document.getElementById("domStart").addEventListener("click", () => {
    if (dom.running) domFinish(false);
    else domStart();
  });
  continueButton.addEventListener("click", () => {
    if (currentPage === "dom-result") {
      closeModal();
      domStart();
    }
  });
  if (typeof region2StagePages === "object") region2StagePages[12] = openDomino;
  domRender();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-domino.webp";
});
