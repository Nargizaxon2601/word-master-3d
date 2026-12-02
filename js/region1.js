"use strict";

/* =========================================
   1-HUDUD: HUJJATNI YARATISH VA BOSHQARISH
   "Hujjatlar qirolligi" — 10 ta bosqich (metod)
========================================= */

const region1Stages = [
  { icon: "📄", title: "Muammoli vaziyat", task: "Yangi hujjat yaratish" },
  { icon: "🔍", title: "Izlanish metodi", task: "«Farqni top» o‘yini — ikki rasm orasidagi 7 ta farqni toping" },
  { icon: "🗂️", title: "Tasniflash metodi", task: "Klaster — Word buyruqlarini vazifasiga qarab guruhlang" },
  { icon: "🧩", title: "Moslashtirish metodi", task: "«Tezkor tahrirchi» o‘yini — 3 daqiqada buyruqni vazifaga moslab bajaring" },
  { icon: "⏱️", title: "Vaqt sinovi", task: "Keys-stadi «Hujjatni tartibga keltiring»" },
  { icon: "🔢", title: "Ketma-ketlik metodi", task: "«Word Bingo» o‘yini — buyruq vazifasiga mos buyruqni toping va bir qatorni to‘ldiring" },
  { icon: "⚠️", title: "Xatoni top", task: "Tadqiqot metodi — Word’ning qo‘shimcha imkoniyatlarini mustaqil izlab toping, o‘rganing va taqdim eting" },
  { icon: "👩‍🏫", title: "Ustoz va shogird", task: "«Word estafetasi» — 3 ta jamoa Word topshiriqlarini navbat bilan bajarib ball to‘playdi" },
  { icon: "🔐", title: "Yashirin topshiriq", task: "Venn diagrammasi — Microsoft Word va Google Docs imkoniyatlarini taqqoslang" },
  { icon: "🏆", title: "Word ustasi", task: "Yakuniy «Word krossvordi» — 7 ta atamani toping va 1-hudud kalitini qo‘lga kiriting" },
];

/* Bosqich raqami doirasining rasmdagi markazi (1672 × 941) */
const region1StageBadges = [
  [405, 578], [683, 652], [975, 655], [1243, 652], [1428, 500],
  [1412, 313], [1233, 185], [946, 173], [660, 186], [363, 198],
];

/* Pastki "Hudud progressi" doiralarining markazi (x) */
const region1ProgressDots = [676, 733, 779, 826, 872, 918, 965, 1010, 1052, 1094];

const REGION1_IMAGE_W = 1672;
const REGION1_IMAGE_H = 941;
const REGION1_MAX_STARS = region1Stages.length * 3;

/* HOLAT */

const region1State = {
  stars: new Array(region1Stages.length).fill(0), // har bir bosqich: 0–3 yulduz
  keyCollected: false,
  mode: "single", // single | team
};

/* Har bir bosqich sahifasi tayyor bo‘lganda shu yerga ro‘yxatdan o‘tkaziladi:
   region1StagePages[1] = () => { ... bosqichni ochish ... };                 */
const region1StagePages = {};

const region1Page = document.getElementById("region1Page");
const region1Hotspots = document.getElementById("region1Hotspots");
const region1ProgressBox = document.getElementById("r1Progress");
const region1MarksBox = document.getElementById("r1StageMarks");
const region1StarsValue = document.getElementById("r1StarsValue");
const region1KeyValue = document.getElementById("r1KeyValue");

/* YORDAMCHI FUNKSIYALAR */

function isRegion1StageDone(n) {
  return region1State.stars[n - 1] > 0;
}

function isRegion1StageOpen(n) {
  return n === 1 || isRegion1StageDone(n - 1);
}

function getRegion1DoneCount() {
  return region1State.stars.filter((s) => s > 0).length;
}

function getRegion1CurrentStage() {
  for (let n = 1; n <= region1Stages.length; n++) {
    if (!isRegion1StageDone(n)) return n;
  }
  return region1Stages.length;
}

function pctX(x) {
  return (x / REGION1_IMAGE_W) * 100 + "%";
}

function pctY(y) {
  return (y / REGION1_IMAGE_H) * 100 + "%";
}

/* JONLI KO‘RINISHNI YANGILASH */

function renderRegion1() {
  // yulduzlar va kalit
  const totalStars = region1State.stars.reduce((a, b) => a + b, 0);
  region1StarsValue.textContent = totalStars + " / " + REGION1_MAX_STARS;
  region1KeyValue.textContent = (region1State.keyCollected ? 1 : 0) + " / 1";

  // pastki progress doiralari
  region1ProgressBox.replaceChildren();
  const left = 652;
  const width = 470;
  const line = document.createElement("span");
  line.className = "r1-progress-line";
  const fill = document.createElement("span");
  fill.className = "r1-progress-fill";
  const done = getRegion1DoneCount();
  const lastDoneX = done > 0 ? region1ProgressDots[Math.min(done, 10) - 1] : region1ProgressDots[0];
  fill.style.width =
    ((lastDoneX - region1ProgressDots[0]) / (region1ProgressDots[9] - region1ProgressDots[0])) * 100 + "%";
  line.append(fill);
  region1ProgressBox.append(line);

  region1ProgressDots.forEach((cx, i) => {
    const n = i + 1;
    const dot = document.createElement("span");
    dot.className = "r1-dot";
    if (isRegion1StageDone(n)) dot.classList.add("done");
    else if (isRegion1StageOpen(n)) dot.classList.add("current");
    else dot.classList.add("locked");
    dot.style.left = ((cx - left) / width) * 100 + "%";
    dot.textContent = isRegion1StageDone(n) ? "✓" : String(n);
    region1ProgressBox.append(dot);
  });

  // bosqich kartalaridagi belgi: ✓ bajarilgan, 🔒 yopiq
  region1MarksBox.replaceChildren();
  region1StageBadges.forEach(([x, y], i) => {
    const n = i + 1;
    if (isRegion1StageOpen(n) && !isRegion1StageDone(n)) return;
    const badge = document.createElement("span");
    badge.className = "r1-badge " + (isRegion1StageDone(n) ? "done" : "locked");
    badge.textContent = isRegion1StageDone(n) ? "✓" : "🔒";
    badge.style.left = pctX(x + 24);
    badge.style.top = pctY(y - 24);
    region1MarksBox.append(badge);
  });

  // yopiq bosqichlar uchun ekran o‘quvchi matni
  region1Hotspots.querySelectorAll("[data-r1-stage]").forEach((el) => {
    const n = Number(el.dataset.r1Stage);
    const st = region1Stages[n - 1];
    const status = isRegion1StageDone(n)
      ? "bajarilgan, " + region1State.stars[n - 1] + " yulduz"
      : isRegion1StageOpen(n)
        ? "ochiq"
        : "yopiq";
    el.setAttribute("aria-label", n + "-bosqich: " + st.title + " (" + status + ")");
    el.classList.toggle("r1-locked", !isRegion1StageOpen(n));
  });

  // o‘yin rejimi
  document.querySelectorAll("[data-r1-mode-frame]").forEach((el) => {
    el.classList.toggle("selected", el.dataset.r1ModeFrame === region1State.mode);
  });
}

/* SAHIFANI OCHISH */

function openRegion1() {
  modal.classList.add("hidden");
  territoriesPage.classList.add("hidden");
  theoryPage.classList.add("hidden");
  region1Page.classList.remove("hidden");
  renderRegion1();
}

/* BOSQICH OYNASI */

function openRegion1StageInfo(n) {
  const st = region1Stages[n - 1];

  if (!isRegion1StageOpen(n)) {
    showToast(
      "🔒 " + n + "-bosqich yopiq. Avval " + (n - 1) + "-bosqich «" +
        region1Stages[n - 2].title + "»ni bajaring."
    );
    return;
  }

  previousFocus = document.activeElement;
  currentPage = "r1stage:" + n;

  const earned = region1State.stars[n - 1];
  modalIcon.textContent = st.icon;
  modalTitle.textContent = n + "-bosqich — " + st.title;
  modalDescription.textContent =
    "Topshiriq: " + st.task + ". " +
    (earned > 0
      ? "Siz bu bosqichni bajargansiz: " + "★".repeat(earned) + "☆".repeat(3 - earned) + ". Qayta o‘ynab, ko‘proq yulduz olishingiz mumkin."
      : "Bosqichni bajarib, 3 tagacha yulduz to‘plang.") +
    (region1State.mode === "team" ? " Rejim: jamoaviy o‘yin." : " Rejim: yakka o‘yinchi.");
  continueButton.textContent = earned > 0 ? "Qayta o‘ynash →" : "Bosqichni boshlash →";

  modal.classList.remove("hidden");
  closeButton.focus();
}

function startRegion1Stage(n) {
  if (typeof region1StagePages[n] === "function") {
    region1StagePages[n]();
    return;
  }
  showToast(
    "🛠️ " + n + "-bosqich «" + region1Stages[n - 1].title +
      "» sahifasi keyingi qadamda qo‘shiladi."
  );
}

/* Bosqich sahifasi tugaganda chaqiriladi: completeRegion1Stage(1, 3) */
function completeRegion1Stage(n, stars) {
  const s = Math.max(1, Math.min(3, Number(stars) || 1));
  region1State.stars[n - 1] = Math.max(region1State.stars[n - 1], s);
  renderRegion1();

  if (getRegion1DoneCount() === region1Stages.length && !region1State.keyCollected) {
    showToast("🗝️ Barcha 10 bosqich bajarildi! Endi «1-hudud kaliti»ni bosib, kalitni oling.", 5500);
  } else if (n < region1Stages.length) {
    showToast(
      "⭐ " + n + "-bosqich bajarildi (" + "★".repeat(s) + "). " +
        (n + 1) + "-bosqich «" + region1Stages[n].title + "» ochildi!"
    );
  }
}

/* TUGMALAR */

function handleRegion1Action(action) {
  switch (action) {
    case "start": {
      const n = getRegion1CurrentStage();
      openRegion1StageInfo(n);
      break;
    }
    case "key":
      if (region1State.keyCollected) {
        if (typeof openRegion2 === "function") {
          region1Page.classList.add("hidden");
          openRegion2();
        }
      } else if (getRegion1DoneCount() === region1Stages.length) {
        region1State.keyCollected = true;
        renderRegion1();
        if (typeof renderTerritories === "function") renderTerritories();
        previousFocus = document.activeElement;
        currentPage = "r1key";
        modalIcon.textContent = "🗝️";
        modalTitle.textContent = "1-hudud kaliti qo‘lga kiritildi!";
        modalDescription.textContent = "Tabriklaymiz! Hujjatlar qirolligi zabt etildi. Endi 2-hudud — «Jamoaviy missiya» ochildi.";
        continueButton.textContent = "2-hududga o‘tish →";
        modal.classList.remove("hidden");
      } else {
        showToast(
          "🔒 Kalit 10 ta bosqich bajarilgandan keyin ochiladi. Bajarilgan: " +
            getRegion1DoneCount() + " / " + region1Stages.length + "."
        );
      }
      break;
    case "zuko":
      showToast(
        "🤖 ZUKO: 1-hududda 10 ta bosqich bor. Ularni ketma-ket bajaring, yulduz to‘plang va kalitni qo‘lga kiriting! Hozirgi bosqich: " +
          getRegion1CurrentStage() + "."
      );
      break;
    case "castle":
      showToast("🏰 Hujjatlar qirolligi: bu yerda hujjat yaratish, saqlash, ochish va boshqarishni o‘rganasiz.");
      break;
    case "territories":
      openPage("territories");
      break;
    case "sound":
      showToast("🔊 Ovoz sozlamasi keyingi bosqichda qo‘shiladi.");
      break;
    case "settings":
      showToast("⚙️ Sozlamalar oynasi keyingi bosqichda qo‘shiladi.");
      break;
    case "home":
      goHome();
      break;
    default:
      openPage(action);
  }
}

function activateRegion1Hotspot(target) {
  const stage = target.closest("[data-r1-stage]");
  if (stage) {
    openRegion1StageInfo(Number(stage.dataset.r1Stage));
    return;
  }
  const mode = target.closest("[data-r1-mode]");
  if (mode) {
    region1State.mode = mode.dataset.r1Mode;
    renderRegion1();
    showToast(
      region1State.mode === "team"
        ? "👥 Jamoaviy o‘yin rejimi tanlandi: topshiriqlarni guruhda bajaring."
        : "👤 Yakka o‘yinchi rejimi tanlandi."
    );
    return;
  }
  const action = target.closest("[data-r1-action]");
  if (action) handleRegion1Action(action.dataset.r1Action);
}

continueButton.addEventListener("click", () => {
  if (currentPage === "r1key") {
    closeModal();
    region1Page.classList.add("hidden");
    if (typeof openRegion2 === "function") openRegion2();
  }
});

if (region1Hotspots) {
  makeFocusable(region1Hotspots, "[data-r1-stage], [data-r1-action], [data-r1-mode]");

  region1Hotspots.addEventListener("click", (event) => {
    activateRegion1Hotspot(event.target);
  });

  region1Hotspots.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activateRegion1Hotspot(event.target);
    }
  });

  renderRegion1();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-1-xaritasi.webp";
});
