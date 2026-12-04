"use strict";

/* =========================================
   AMALIY QISM: 6 TA HUDUDLI SARGUZASHT XARITASI
   Hududlar ketma-ket ochiladi: n-hudud (n-1)-hudud kaliti olingach ochiq.
   6 ta kalit yig‘ilgach — Sirli xazina.
========================================= */

const territoryRegions = [
  { name: "Sirli jumboqlar olami", icon: "🧩" },
  { name: "Jamoaviy missiyalar", icon: "👥" },
  { name: "Milliy o‘yinlar maydoni", icon: "🎮" },
  { name: "Bilimlar arenasi", icon: "🏆" },
  { name: "Word laboratoriyasi", icon: "🧪" },
  { name: "Tafakkur saroyi", icon: "🧠" },
];

/* Pastki "Sarguzasht progressi" doiralarining markazi (x), panel 785–1195 */
const territoryDotsX = [820, 893, 960, 1027, 1095, 1162];
const T_PANEL_LEFT = 785;
const T_PANEL_WIDTH = 410;

const territoryState = {
  mode: "single",
};

const tProgressBox = document.getElementById("tProgress");
const tKeysValue = document.getElementById("tKeysValue");
const tHotspots = document.querySelector(".territories-hotspots");

/* Har bir hudud kaliti olinganmi? (hozircha faqat 1-hududda kalit bor) */
function hasRegionKey(n) {
  if (n === 1) return typeof region1State === "object" && region1State.keyCollected;
  if (n === 2) return typeof region2State === "object" && region2State.keyCollected;
  if (n === 3) return typeof region3State === "object" && region3State.keyCollected;
  return false;
}

function getCollectedKeys() {
  let count = 0;
  for (let n = 1; n <= 6; n++) if (hasRegionKey(n)) count++;
  return count;
}

function isTerritoryOpen(n) {
  return n === 1 || hasRegionKey(n - 1);
}

function getCurrentTerritory() {
  for (let n = 1; n <= 6; n++) if (!hasRegionKey(n)) return n;
  return 6;
}

/* JONLI KO‘RINISH */

function renderTerritories() {
  if (!tProgressBox) return;

  tKeysValue.textContent = getCollectedKeys() + " / 6";

  tProgressBox.replaceChildren();
  const line = document.createElement("span");
  line.className = "t-progress-line";
  const fill = document.createElement("span");
  fill.className = "t-progress-fill";
  const done = getCollectedKeys();
  const lastX = done > 0 ? territoryDotsX[Math.min(done, 6) - 1] : territoryDotsX[0];
  fill.style.width = ((lastX - territoryDotsX[0]) / (territoryDotsX[5] - territoryDotsX[0])) * 100 + "%";
  line.append(fill);
  tProgressBox.append(line);

  territoryDotsX.forEach((cx, i) => {
    const n = i + 1;
    const dot = document.createElement("span");
    dot.className = "t-dot";
    if (hasRegionKey(n)) {
      dot.classList.add("done");
      dot.textContent = "✓";
    } else if (isTerritoryOpen(n)) {
      dot.classList.add("current");
      dot.textContent = String(n);
    } else {
      dot.classList.add("locked");
      dot.textContent = String(n);
    }
    dot.style.left = ((cx - T_PANEL_LEFT) / T_PANEL_WIDTH) * 100 + "%";
    tProgressBox.append(dot);
  });

  document.querySelectorAll("[data-t-mode-frame]").forEach((el) => {
    el.classList.toggle("selected", el.dataset.tModeFrame === territoryState.mode);
  });

  tHotspots.querySelectorAll("[data-region]").forEach((el) => {
    const n = Number(el.dataset.region);
    const status = hasRegionKey(n) ? "yakunlangan" : isTerritoryOpen(n) ? "ochiq" : "yopiq";
    el.setAttribute("aria-label", n + "-hudud: " + territoryRegions[n - 1].name + " (" + status + ")");
  });
}

/* HUDUDNI OCHISH */

function openTerritoryRegion(n) {
  const region = territoryRegions[n - 1];

  // Tafakkur saroyi: «Farqni top» o‘yini hozircha qulfsiz ochiladi
  if (n === 6 && typeof openFarqGame === "function") {
    window.stageReturn = null;
    openFarqGame();
    return;
  }

  if (!isTerritoryOpen(n)) {
    showToast(
      "🔒 " + n + "-hudud «" + region.name + "» yopiq. U " + (n - 1) +
        "-hudud yakunlanib, " + (n - 1) + "-kalit olingach ochiladi."
    );
    return;
  }

  if (n === 1 && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (n === 2 && typeof openRegion2 === "function") {
    openRegion2();
    return;
  }
  if (n === 3 && typeof openRegion3 === "function") {
    openRegion3();
    return;
  }

  showToast("🛠️ " + n + "-hudud «" + region.name + "» sahifasi keyingi qadamda qo‘shiladi.");
}

/* main.js shu funksiyani chaqiradi; true qaytarsa — bosish shu yerda bajarildi */
function handleTerritoriesTarget(target) {
  const region = target.closest("[data-region]");
  if (region) {
    openTerritoryRegion(Number(region.dataset.region));
    return true;
  }

  const key = target.closest("[data-territories-key]");
  if (key) {
    const n = Number(key.dataset.territoriesKey);
    showToast(
      hasRegionKey(n)
        ? "🗝️ " + n + "-kalit sizda! (" + territoryRegions[n - 1].name + ")"
        : "🔑 " + n + "-kalit «" + territoryRegions[n - 1].name + "» hududidagi 10 ta metod bajarilgach beriladi."
    );
    return true;
  }

  const mode = target.closest("[data-territories-mode]");
  if (mode) {
    territoryState.mode = mode.dataset.territoriesMode;
    if (typeof region1State === "object") region1State.mode = territoryState.mode;
    renderTerritories();
    showToast(
      territoryState.mode === "team"
        ? "👥 Jamoaviy o‘yin rejimi tanlandi."
        : "👤 Yakka o‘yinchi rejimi tanlandi."
    );
    return true;
  }

  const action = target.closest("[data-territories-action]");
  if (!action) return false;

  switch (action.dataset.territoriesAction) {
    case "start":
      openTerritoryRegion(getCurrentTerritory());
      return true;
    case "treasure": {
      const keys = getCollectedKeys();
      showToast(
        keys === 6
          ? "💎 Barcha 6 kalit yig‘ildi! Sirli xazina keyingi bosqichda ochiladi."
          : "🔒 Sirli xazina 6 ta kalit yig‘ilgach ochiladi. Hozir: " + keys + " / 6."
      );
      return true;
    }
    case "zuko":
      showToast("🤖 ZUKO: 6 ta hududni ketma-ket o‘ting, har birida 10 ta metodni bajaring va kalit yig‘ing! «START»ni bosing.");
      return true;
    case "goal":
      showToast("🎯 Maqsad: 6 hududni o‘tish → har birida 10 metod → 6 kalit → Sirli xazina → yakuniy sertifikat.", 5000);
      return true;
    case "sound":
      showToast("🔊 Ovoz sozlamasi keyingi bosqichda qo‘shiladi.");
      return true;
    case "settings":
      showToast("⚙️ Sozlamalar oynasi keyingi bosqichda qo‘shiladi.");
      return true;
    default:
      return false; // home, theory, stay, methods... — main.js bajaradi
  }
}

if (tHotspots) {
  makeFocusable(tHotspots, "[data-territories-key], [data-territories-mode]");
  renderTerritories();
}
