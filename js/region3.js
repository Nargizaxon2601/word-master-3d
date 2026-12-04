"use strict";

/* =========================================
   3-HUDUD: MILLIY O‘YINLAR MAYDONI — 21–30-bosqichlar
   Bosqichlar ketma-ket ochiladi; 10 tasi bajarilgach FINISH kubogi
   bosilib, 3-hudud kaliti olinadi.
   Har bir bosqich sahifasi tayyor bo‘lganda:
   region3StagePages[21] = () => { ... };   bajarilganda: completeRegion3Stage(21, yulduz)
========================================= */

const R3_FIRST = 21;
const R3_COUNT = 10;

/* Xaritadagi milliy o‘yin buyumlari (rasm bo‘yicha) */
const region3Stages = {
  21: { icon: "💡", kind: "Metod", title: "FSMU metodi", task: "«Milliy o‘yinlar yoshlar tarbiyasida muhim ahamiyatga ega» fikriga munosabatni Fikr–Sabab–Misol–Umumlashtirish tartibida asoslang va himoya qiling" },
  22: { icon: "🧭", kind: "Milliy o‘yin", title: "Labirint o‘yini", task: "Jamoalar navbatma-navbat labirint bo‘ylab yuradi, yo‘ldagi milliy o‘yinlarni tanib nomini aytadi va FINISH’ga birinchi bo‘lib yetishga harakat qiladi" },
  23: { icon: "📘", kind: "Metod", title: "BBB metodi", task: "Bilaman — Bilishni xohlayman — Bilib oldim jadvalini to‘ldiring va Word’da 5 ta amaliy topshiriqni bajaring" },
  24: { icon: "🪢", kind: "Milliy o‘yin", title: "Arqon tortish o‘yini", task: "Jamoalar navbat bilan Word bo‘yicha savol yoki amaliy topshiriqni bajaradi; to‘g‘ri javob arqonni o‘z tomoniga tortadi" },
  25: { icon: "🪨", kind: "Milliy o‘yin" },
  26: { icon: "🪢", kind: "Milliy o‘yin" },
  27: { icon: "👝", kind: "Milliy o‘yin" },
  28: { icon: "🥢", kind: "Milliy o‘yin" },
  29: { icon: "🪀", kind: "Milliy o‘yin" },
  30: { icon: "🏆", kind: "Final" },
};

/* Raqamli taxtacha markazi (1672 × 941) */
const R3_PLATES = {
  21: [617, 693], 22: [836, 693], 23: [1015, 660], 24: [1170, 612], 25: [1310, 540],
  26: [680, 545], 27: [822, 513], 28: [980, 482], 29: [1125, 462], 30: [1262, 337],
};

const region3State = {
  stars: {}, // n -> 1..3
  keyCollected: false,
};

const region3StagePages = {};

const region3Page = document.getElementById("region3Page");
const region3Hotspots = document.getElementById("region3Hotspots");
const r3Marks = document.getElementById("r3Marks");
const r3Status = document.getElementById("r3Status");

function r3Done(n) {
  return (region3State.stars[n] || 0) > 0;
}

function r3Open(n) {
  return n === R3_FIRST || r3Done(n - 1);
}

function r3DoneCount() {
  let c = 0;
  for (let n = R3_FIRST; n < R3_FIRST + R3_COUNT; n++) if (r3Done(n)) c++;
  return c;
}

function r3Current() {
  for (let n = R3_FIRST; n < R3_FIRST + R3_COUNT; n++) if (!r3Done(n)) return n;
  return R3_FIRST + R3_COUNT - 1;
}

function isRegion3Unlocked() {
  return typeof region2State === "object" && region2State.keyCollected;
}

/* ---------- Ko‘rinish ---------- */

function renderRegion3() {
  r3Marks.replaceChildren();
  Object.entries(R3_PLATES).forEach(([key, [x, y]]) => {
    const n = Number(key);
    const b = document.createElement("span");
    if (r3Done(n)) {
      b.className = "r1-badge done";
      b.textContent = "✓";
    } else if (r3Open(n)) {
      b.className = "s1-badge open r2-open";
      b.textContent = "▶";
    } else {
      b.className = "r1-badge locked";
      b.textContent = "🔒";
    }
    b.style.left = ((x + 62) / 1672) * 100 + "%";
    b.style.top = ((y - 30) / 941) * 100 + "%";
    r3Marks.append(b);
  });
  if (region3State.keyCollected) {
    const k = document.createElement("span");
    k.className = "r3-key";
    k.textContent = "🗝️";
    r3Marks.append(k);
  }

  const stars = Object.values(region3State.stars).reduce((a, b) => a + b, 0);
  r3Status.textContent =
    "Bajarilgan: " + r3DoneCount() + " / 10  ·  ⭐ " + stars + " / 30  ·  🗝️ " + (region3State.keyCollected ? 1 : 0) + " / 1";

  region3Hotspots.querySelectorAll("[data-r3-stage]").forEach((el) => {
    const n = Number(el.dataset.r3Stage);
    el.classList.toggle("r1-locked", !r3Open(n));
    el.setAttribute(
      "aria-label",
      n + "-bosqich: " + (region3Stages[n].title || region3Stages[n].kind) + " (" + (r3Done(n) ? "bajarilgan" : r3Open(n) ? "ochiq" : "yopiq") + ")"
    );
  });
}

function openRegion3() {
  if (!isRegion3Unlocked()) {
    showToast("🔒 3-hudud 2-hudud kaliti olingach ochiladi.");
    return;
  }
  hideRegionPages();
  modal.classList.add("hidden");
  territoriesPage.classList.add("hidden");
  theoryPage.classList.add("hidden");
  region3Page.classList.remove("hidden");
  renderRegion3();
}

/* ---------- Bosqichlar ---------- */

function openRegion3StageInfo(n) {
  if (!r3Open(n)) {
    showToast("🔒 " + n + "-bosqich yopiq. Avval " + (n - 1) + "-bosqichni bajaring.");
    return;
  }
  const st = region3Stages[n];
  previousFocus = document.activeElement;
  currentPage = "r3stage:" + n;
  modalIcon.textContent = st.icon;
  modalTitle.textContent = n + "-bosqich — " + (st.title || st.kind);
  modalDescription.textContent =
    (st.task ? "Topshiriq: " + st.task + ". " : "Milliy o‘yin asosidagi topshiriq. ") +
    (r3Done(n) ? "Bajarilgan: " + "★".repeat(region3State.stars[n]) + "☆".repeat(3 - region3State.stars[n]) + "." : "Bajarib, 3 tagacha yulduz to‘plang.");
  continueButton.textContent = r3Done(n) ? "Qayta o‘ynash →" : "Bosqichni boshlash →";
  modal.classList.remove("hidden");
  closeButton.focus();
}

function startRegion3Stage(n) {
  if (typeof region3StagePages[n] === "function") {
    window.stageReturn = "region3";
    region3Page.classList.add("hidden");
    region3StagePages[n]();
    return;
  }
  showToast("🛠️ " + n + "-bosqich sahifasi keyingi qadamda qo‘shiladi — rasmini yuboring.");
}

function completeRegion3Stage(n, stars) {
  const s = Math.max(1, Math.min(3, Number(stars) || 1));
  region3State.stars[n] = Math.max(region3State.stars[n] || 0, s);
  renderRegion3();
  if (r3DoneCount() === R3_COUNT && !region3State.keyCollected) {
    showToast("🏆 3-hududning barcha bosqichlari bajarildi! FINISH kubogini bosib, kalitni oling.", 5500);
  } else if (n < R3_FIRST + R3_COUNT - 1) {
    showToast("⭐ " + n + "-bosqich bajarildi! " + (n + 1) + "-bosqich ochildi.");
  }
}

/* ---------- Tugmalar ---------- */

function handleRegion3Action(a) {
  switch (a) {
    case "territories":
      region3Page.classList.add("hidden");
      openPage("territories");
      break;
    case "region2":
      region3Page.classList.add("hidden");
      if (typeof openRegion2 === "function") openRegion2();
      break;
    case "key":
      if (region3State.keyCollected) showToast("🗝️ 3-hudud kaliti sizda!");
      else if (r3DoneCount() === R3_COUNT) {
        region3State.keyCollected = true;
        renderRegion3();
        if (typeof renderTerritories === "function") renderTerritories();
        showToast("🎉 FINISH! Jamoa 3-hudud kalitini qo‘lga kiritdi! Endi 4-hudud ochiladi.", 5500);
      } else showToast("🏆 FINISH kubogi 10 ta bosqich bajarilgach kalit beradi. Bajarilgan: " + r3DoneCount() + " / 10.");
      break;
    case "zuko":
      showToast("🤖 ZUKO: Salom, do‘stlar! Bu «Milliy o‘yinlar maydoni». Xalqimizning o‘yinlari orqali 21–30-bosqichlarni yengamiz! Hozirgi bosqich: " + r3Current() + ".", 5500);
      break;
    case "about":
      showToast("🎯 Bu hududda milliy o‘yinlar orqali bilim, chaqqonlik, topqirlik va jamoaviylikni namoyon etib, 21–30-bosqichlarni yengib o‘tasiz!", 5500);
      break;
    case "team0":
    case "team1":
      showToast((a === "team0" ? "🔵 Word ustalari" : "🔴 ZUKO yordamchilari") + " — 3-hududda tayyor! Bajarilgan: " + r3DoneCount() + " / 10.");
      break;
    case "steps":
      showToast("📅 Bosqichlar: 21–30. Bajarilgan: " + r3DoneCount() + " / 10. Hozirgi: " + r3Current() + "-bosqich.");
      break;
    case "yurt":
      showToast("⛺ O‘tov — xalqimizning an’anaviy uyi. Milliy o‘yinlar shu yerda boshlanadi!");
      break;
  }
}

function activateRegion3(target) {
  const st = target.closest("[data-r3-stage]");
  if (st) return openRegion3StageInfo(Number(st.dataset.r3Stage));
  const ac = target.closest("[data-r3-action]");
  if (ac) handleRegion3Action(ac.dataset.r3Action);
}

if (region3Hotspots) {
  makeFocusable(region3Hotspots, "[data-r3-stage], [data-r3-action]");
  region3Hotspots.addEventListener("click", (e) => activateRegion3(e.target));
  region3Hotspots.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activateRegion3(e.target);
    }
  });
  continueButton.addEventListener("click", () => {
    if (currentPage && currentPage.startsWith("r3stage:")) {
      const n = Number(currentPage.split(":")[1]);
      closeModal();
      startRegion3Stage(n);
    }
  });
  renderRegion3();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-3-xarita.webp";
});
