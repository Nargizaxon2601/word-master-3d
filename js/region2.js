"use strict";

/* =========================================
   2-HUDUD: JAMOAVIY MISSIYA — 11–20-bosqichlar
   Bosqichlar ketma-ket ochiladi; 10 tasi bajarilgach — 2-hudud kaliti.
   Har bir bosqich sahifasi tayyor bo‘lganda:
   region2StagePages[11] = () => { ... };   bajarilganda: completeRegion2Stage(11, yulduz)
========================================= */

const R2_FIRST = 11;
const R2_COUNT = 10;

const region2Stages = {
  11: { icon: "👥", kind: "Metod", title: "TBL metodi", task: "Jamoaviy o‘qitish: individual test → jamoaviy muhokama → Word’da hujjat → taqdimot → baholash" },
  12: { icon: "🁢", kind: "O‘yin", title: "Word domino o‘yini", task: "Jamoalar navbat bilan buyruq va vazifa kartochkalarini moslab, domino zanjirini tuzadi" },
  13: { icon: "🧩", kind: "Metod", title: "Arra metodi (Jigsaw)", task: "Har bir o‘quvchi bitta yo‘nalishni o‘rganib, jamoasiga o‘rgatadi; so‘ng jamoa umumiy Word hujjatini yaratadi" },
  14: { icon: "🎡", kind: "O‘yin", title: "Baraban metodi", task: "Jamoalar navbat bilan «Word omad barabani»ni aylantiradi va tushgan topshiriqni Word’da bajaradi" },
  15: { icon: "🤝", kind: "Metod", title: "O‘zaro ta’lim (Peer Teaching)", task: "Juftlikda: biri Word’da ko‘rsatadi, ikkinchisi takrorlaydi va tushuntiradi" },
  16: { icon: "⏱️", kind: "O‘yin", title: "Kim chaqqon?", task: "Savol chiqqanda jamoalar tugmani bosadi: birinchi bosgan va to‘g‘ri javob bergan jamoa ball oladi" },
  17: { icon: "📝", kind: "Metod", title: "INSERT metodi", task: "Matnni o‘qib, har bir gapni V, +, −, ? belgilari bilan INSERT jadvaliga joylang" },
  18: { icon: "🪃", kind: "O‘yin", title: "Bumerang metodi", task: "Jamoalar savol kartochkalariga javob yozadi, almashadi, bir-birini tekshiradi va javoblarini himoya qiladi" },
  19: { icon: "📖", kind: "Metod", title: "Sinkveyn metodi", task: "Jamoalar «Microsoft Word» mavzusida 5 qatorli sinkveyn tuzadi, taqdim etadi va bir-birini baholaydi" },
  20: { icon: "🎭", kind: "O‘yin", title: "Pantomima metodi", task: "Jamoa vakili kartochkadagi so‘zni gapirmasdan harakatlar bilan ko‘rsatadi, jamoa 30 soniyada topadi" },
};

/* Bayroqdagi raqam yonidagi belgi joyi (1670 × 942) */
const R2_BADGES = {
  11: [470, 205], 12: [745, 205], 13: [1020, 205], 14: [1295, 205], 15: [1575, 205],
  16: [1555, 478], 17: [1275, 478], 18: [1005, 478], 19: [740, 478], 20: [470, 478],
};

const region2State = {
  stars: {}, // n -> 0..3
  keyCollected: false,
};

const region2StagePages = {};

const region2Page = document.getElementById("region2Page");
const region2Hotspots = document.getElementById("region2Hotspots");
const r2Marks = document.getElementById("r2Marks");
const r2Status = document.getElementById("r2Status");

function r2Done(n) {
  return (region2State.stars[n] || 0) > 0;
}

function r2Open(n) {
  return n === R2_FIRST || r2Done(n - 1);
}

function r2DoneCount() {
  let c = 0;
  for (let n = R2_FIRST; n < R2_FIRST + R2_COUNT; n++) if (r2Done(n)) c++;
  return c;
}

function r2Current() {
  for (let n = R2_FIRST; n < R2_FIRST + R2_COUNT; n++) if (!r2Done(n)) return n;
  return R2_FIRST + R2_COUNT - 1;
}

function isRegion2Unlocked() {
  return typeof region1State === "object" && region1State.keyCollected;
}

/* ---------- Ko‘rinish ---------- */

function renderRegion2() {
  r2Marks.replaceChildren();
  Object.entries(R2_BADGES).forEach(([key, [x, y]]) => {
    const n = Number(key);
    const b = document.createElement("span");
    if (r2Done(n)) {
      b.className = "r1-badge done";
      b.textContent = "✓";
    } else if (r2Open(n)) {
      b.className = "s1-badge open r2-open";
      b.textContent = "▶";
    } else {
      b.className = "r1-badge locked";
      b.textContent = "🔒";
    }
    b.style.left = (x / 1670) * 100 + "%";
    b.style.top = (y / 942) * 100 + "%";
    r2Marks.append(b);
  });

  const stars = Object.values(region2State.stars).reduce((a, b) => a + b, 0);
  r2Status.textContent =
    "Bosqichlar: " + r2DoneCount() + " / 10  ·  ⭐ " + stars + " / 30  ·  🗝️ " + (region2State.keyCollected ? 1 : 0) + " / 1";

  region2Hotspots.querySelectorAll("[data-r2-stage]").forEach((el) => {
    const n = Number(el.dataset.r2Stage);
    el.classList.toggle("r1-locked", !r2Open(n));
    el.setAttribute(
      "aria-label",
      n + "-bosqich: " + region2Stages[n].kind + " (" + (r2Done(n) ? "bajarilgan" : r2Open(n) ? "ochiq" : "yopiq") + ")"
    );
  });
}

function openRegion2() {
  if (!isRegion2Unlocked()) {
    showToast("🔒 2-hudud 1-hudud kaliti olingach ochiladi.");
    return;
  }
  hideRegionPages();
  modal.classList.add("hidden");
  territoriesPage.classList.add("hidden");
  theoryPage.classList.add("hidden");
  region2Page.classList.remove("hidden");
  renderRegion2();
}

/* ---------- Bosqichlar ---------- */

function openRegion2StageInfo(n) {
  if (!r2Open(n)) {
    showToast("🔒 " + n + "-bosqich yopiq. Avval " + (n - 1) + "-bosqichni bajaring.");
    return;
  }
  const st = region2Stages[n];
  previousFocus = document.activeElement;
  currentPage = "r2stage:" + n;
  modalIcon.textContent = st.icon;
  modalTitle.textContent = n + "-bosqich — " + (st.title || st.kind);
  modalDescription.textContent =
    (st.task ? "Topshiriq: " + st.task + ". " : "Jamoaviy " + st.kind.toLowerCase() + ". ") +
    (r2Done(n) ? "Bajarilgan: " + "★".repeat(region2State.stars[n]) + "☆".repeat(3 - region2State.stars[n]) + "." : "Bajarib, 3 tagacha yulduz to‘plang.");
  continueButton.textContent = r2Done(n) ? "Qayta o‘ynash →" : "Bosqichni boshlash →";
  modal.classList.remove("hidden");
  closeButton.focus();
}

function startRegion2Stage(n) {
  if (typeof region2StagePages[n] === "function") {
    window.stageReturn = "region2";
    region2Page.classList.add("hidden");
    region2StagePages[n]();
    return;
  }
  showToast("🛠️ " + n + "-bosqich sahifasi keyingi qadamda qo‘shiladi — rasmini yuboring.");
}

function completeRegion2Stage(n, stars) {
  const s = Math.max(1, Math.min(3, Number(stars) || 1));
  region2State.stars[n] = Math.max(region2State.stars[n] || 0, s);
  renderRegion2();
  if (r2DoneCount() === R2_COUNT && !region2State.keyCollected) {
    showToast("🗝️ 2-hududning barcha bosqichlari bajarildi! Pastdagi jamoa portalini bosib, kalitni oling.", 5500);
  } else if (n < R2_FIRST + R2_COUNT - 1) {
    showToast("⭐ " + n + "-bosqich bajarildi! " + (n + 1) + "-bosqich ochildi.");
  }
}

/* ---------- Tugmalar ---------- */

function handleRegion2Action(a) {
  switch (a) {
    case "region1":
      region2Page.classList.add("hidden");
      if (typeof openRegion1 === "function") openRegion1();
      break;
    case "region3":
      if (region2State.keyCollected && typeof openRegion3 === "function") {
        region2Page.classList.add("hidden");
        openRegion3();
      }
      else showToast("🔒 3-hudud 2-hudud kaliti olingach ochiladi. Bajarilgan: " + r2DoneCount() + " / 10.");
      break;
    case "key":
      if (region2State.keyCollected) showToast("🗝️ 2-hudud kaliti sizda!");
      else if (r2DoneCount() === R2_COUNT) {
        region2State.keyCollected = true;
        renderRegion2();
        if (typeof renderTerritories === "function") renderTerritories();
        showToast("🎉 Tabriklaymiz! Jamoa 2-hudud kalitini qo‘lga kiritdi! Endi «3-hududga o‘tish» tugmasini bosing.", 5500);
      } else showToast("🔒 Jamoa portali 10 ta bosqich bajarilgach ochiladi. Bajarilgan: " + r2DoneCount() + " / 10.");
      break;
    case "zuko":
      showToast("🤖 ZUKO: 2-hududda metod va o‘yinlar navbatlashadi. Jamoa bo‘lib ishlang! Hozirgi bosqich: " + r2Current() + ".");
      break;
    case "castle":
      showToast("🏰 Jamoa qal’asi: 2-hudud kaliti bilan 3-hududga yo‘l ochiladi.");
      break;
    case "home":
      goHome();
      break;
  }
}

function activateRegion2(target) {
  const st = target.closest("[data-r2-stage]");
  if (st) return openRegion2StageInfo(Number(st.dataset.r2Stage));
  const ac = target.closest("[data-r2-action]");
  if (ac) handleRegion2Action(ac.dataset.r2Action);
}

if (region2Hotspots) {
  makeFocusable(region2Hotspots, "[data-r2-stage], [data-r2-action]");
  region2Hotspots.addEventListener("click", (e) => activateRegion2(e.target));
  region2Hotspots.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activateRegion2(e.target);
    }
  });
  continueButton.addEventListener("click", () => {
    if (currentPage && currentPage.startsWith("r2stage:")) {
      const n = Number(currentPage.split(":")[1]);
      closeModal();
      startRegion2Stage(n);
    }
  });
  renderRegion2();
}

/* 1-hudud xaritasidagi «Amaliy qism» yo‘li bilan birga: 1-hudud kaliti olinganda xabar */
window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-xaritasi.webp";
});
