"use strict";

/* =========================================
   1-HUDUD 9-BOSQICH · TAFAKKUR SAROYI 9-QISM: VENN DIAGRAMMASI
   Microsoft Word va Google Docs imkoniyatlarini taqqoslash:
   8 ta imkoniyat → «Word’ga xos», «Umumiy», «Google Docs’ga xos».
   Koordinatalar rasm o‘lchamida (1280 × 720): [x1, y1, x2, y2]
========================================= */

const VN_XP = 40;
const VN_SLOT_YS = [[330, 363], [370, 403], [412, 445]];

const vennRegions = [
  { id: "word", name: "Microsoft Word’ga xos", area: [305, 215, 525, 470], slotX: [347, 510] },
  { id: "both", name: "Umumiy imkoniyatlar", area: [527, 255, 735, 470], slotX: [547, 713] },
  { id: "docs", name: "Google Docs’ga xos", area: [740, 215, 960, 470], slotX: [750, 915] },
];

/* accept — to‘g‘ri hisoblanadigan doira(lar) */
const vennItems = [
  { id: "format", label: "Keng formatlash imkoniyatlari", short: "🅰 Keng formatlash", accept: ["word"], chip: [255, 518, 470, 565] },
  { id: "cloud", label: "Bulutda (onlayn) ishlash", short: "☁ Bulutda ishlash", accept: ["docs"], chip: [485, 518, 710, 565] },
  { id: "coedit", label: "Hujjatni birgalikda tahrirlash", short: "👥 Birgalikda tahrirlash", accept: ["docs", "both"], chip: [722, 518, 950, 565] },
  { id: "templates", label: "Shablonlar (tayyor namunalar)", short: "📄 Shablonlar", accept: ["both"], chip: [962, 518, 1200, 565] },
  { id: "office", label: "Ofis paketiga integratsiya (Excel, PowerPoint)", short: "🧩 Ofis integratsiyasi", accept: ["word"], chip: [255, 575, 470, 622] },
  { id: "realtime", label: "Real vaqt rejimida hamkorlik", short: "📡 Real vaqtda hamkorlik", accept: ["docs"], chip: [485, 575, 710, 622] },
  { id: "offline", label: "Offline (internetsiz) ishlash", short: "📴 Offline ishlash", accept: ["word", "both"], chip: [722, 575, 950, 622] },
  { id: "pdf", label: "Hujjatni PDF formatida saqlash", short: "📕 PDF’ga saqlash", accept: ["both"], chip: [962, 575, 1200, 622] },
];

const vn = {
  placed: {}, // itemId -> regionId
  locked: new Set(),
  wrong: new Set(),
  selected: null,
  mistakes: 0,
  finished: false,
};

const vennPage = document.getElementById("vennPage");
const vennLayer = document.getElementById("vennLayer");

function vnPos(el, r) {
  el.style.left = (r[0] / 1280) * 100 + "%";
  el.style.top = (r[1] / 720) * 100 + "%";
  el.style.width = ((r[2] - r[0]) / 1280) * 100 + "%";
  el.style.height = ((r[3] - r[1]) / 720) * 100 + "%";
}

function vnStars() {
  if (vn.mistakes === 0) return 3;
  if (vn.mistakes <= 2) return 2;
  return 1;
}

/* ---------- Ochish / yopish ---------- */

function openVenn() {
  hideRegionPages();
  modal.classList.add("hidden");
  vennPage.classList.remove("hidden");
  vnRender();
}

function closeVenn() {
  vennPage.classList.add("hidden");
  if (window.stageReturn === "region1" && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (typeof openEstafeta === "function") openEstafeta();
}

/* ---------- Joylashtirish ---------- */

function vnCount(regionId) {
  return vennItems.filter((it) => vn.placed[it.id] === regionId).length;
}

function vnPlace(itemId, regionId) {
  if (vn.locked.has(itemId)) return;
  if (vn.placed[itemId] !== regionId && vnCount(regionId) >= 3) {
    showToast("Bu doirada joy qolmadi (3 ta). Avval undagi imkoniyatni bosib, chiqarib oling.");
    return;
  }
  vn.placed[itemId] = regionId;
  vn.selected = null;
  vn.wrong.delete(itemId);
  vnRender();
}

function vnReturn(itemId) {
  if (vn.locked.has(itemId)) {
    showToast("✓ Bu imkoniyat to‘g‘ri joylashgan.");
    return;
  }
  delete vn.placed[itemId];
  vn.wrong.delete(itemId);
  vnRender();
}

function vnClear() {
  vennItems.forEach((it) => {
    if (!vn.locked.has(it.id)) delete vn.placed[it.id];
  });
  vn.wrong.clear();
  vn.selected = null;
  vnRender();
  showToast("🧹 Tekshirilmagan javoblar tozalandi.");
}

/* ---------- Chizish ---------- */

function vnRender() {
  vennLayer.replaceChildren();

  vennRegions.forEach((rg) => {
    const box = document.createElement("button");
    box.type = "button";
    box.className = "kl-box vn-area" + (vn.selected ? " ready" : "");
    box.setAttribute("aria-label", "Doira: " + rg.name + " (" + vnCount(rg.id) + " / 3)");
    vnPos(box, rg.area);
    box.addEventListener("click", () => {
      if (vn.selected) vnPlace(vn.selected, rg.id);
      else showToast("Avval pastdan imkoniyatni tanlang, so‘ng doirani bosing.");
    });
    box.addEventListener("dragover", (e) => {
      e.preventDefault();
      box.classList.add("over");
    });
    box.addEventListener("dragleave", () => box.classList.remove("over"));
    box.addEventListener("drop", (e) => {
      e.preventDefault();
      const id = e.dataTransfer.getData("text/plain");
      if (id) vnPlace(id, rg.id);
    });
    vennLayer.append(box);

    const inside = vennItems.filter((it) => vn.placed[it.id] === rg.id);
    inside.forEach((it, k) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "kl-pill vn-pill";
      if (vn.locked.has(it.id)) pill.classList.add("ok");
      if (vn.wrong.has(it.id)) pill.classList.add("bad");
      pill.textContent = it.short;
      pill.title = it.label;
      pill.setAttribute("aria-label", it.label + (vn.locked.has(it.id) ? ", to‘g‘ri" : ", qaytarish"));
      vnPos(pill, [rg.slotX[0], VN_SLOT_YS[k][0], rg.slotX[1], VN_SLOT_YS[k][1]]);
      // tanlangan imkoniyat bo‘lsa — shu doiraga joylaymiz, aks holda qaytaramiz
      pill.addEventListener("click", () => {
        if (vn.selected) vnPlace(vn.selected, rg.id);
        else vnReturn(it.id);
      });
      pill.addEventListener("dragover", (e) => e.preventDefault());
      pill.addEventListener("drop", (e) => {
        e.preventDefault();
        const id = e.dataTransfer.getData("text/plain");
        if (id) vnPlace(id, rg.id);
      });
      vennLayer.append(pill);
    });
  });

  vennItems.forEach((it) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "kl-chip";
    vnPos(chip, it.chip);
    if (vn.placed[it.id]) {
      chip.classList.add("used");
      chip.setAttribute("aria-label", it.label + " (joylashtirilgan)");
    } else {
      chip.setAttribute("aria-label", "Imkoniyat: " + it.label);
      chip.draggable = true;
      chip.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", it.id);
        vn.selected = it.id;
      });
    }
    if (vn.selected === it.id) {
      chip.classList.add("selected");
      chip.setAttribute("aria-pressed", "true");
    }
    chip.addEventListener("click", () => {
      if (vn.placed[it.id]) return;
      vn.selected = vn.selected === it.id ? null : it.id;
      vnRender();
    });
    vennLayer.append(chip);
  });
}

/* ---------- Tekshirish ---------- */

function vnCheck() {
  const left = vennItems.filter((it) => !vn.placed[it.id]).length;
  if (left > 0) {
    showToast("🧩 Hali " + left + " ta imkoniyat joylashtirilmagan.");
    return;
  }
  const wrong = vennItems.filter((it) => !vn.locked.has(it.id) && !it.accept.includes(vn.placed[it.id]));
  vennItems.forEach((it) => {
    if (!wrong.includes(it)) vn.locked.add(it.id);
  });

  if (wrong.length) {
    vn.mistakes += wrong.length;
    wrong.forEach((it) => vn.wrong.add(it.id));
    vnRender();
    showToast("✗ " + wrong.length + " ta imkoniyat noto‘g‘ri doirada (qizil). Ular qaytarildi — qayta joylashtiring.", 4500);
    setTimeout(() => {
      wrong.forEach((it) => {
        delete vn.placed[it.id];
        vn.wrong.delete(it.id);
      });
      vnRender();
    }, 1400);
    return;
  }

  const stars = vnStars();
  const first = !vn.finished;
  vn.finished = true;
  if (first && window.playerStats) window.playerStats.xp += VN_XP;
  if (typeof completeRegion1Stage === "function") completeRegion1Stage(9, stars);
  vnRender();

  previousFocus = document.activeElement;
  currentPage = "venn-result";
  modalIcon.textContent = "⭕";
  modalTitle.textContent = "Venn diagrammasi to‘g‘ri tuzildi!";
  modalDescription.textContent =
    "Word’ga xos: keng formatlash, Ofis paketiga integratsiya. Google Docs’ga xos: bulutda ishlash, real vaqtda hamkorlik. Umumiy: shablonlar, PDF’ga saqlash. " +
    "(Birgalikda tahrirlash va offline ishlash bugun ikkala dasturda ham bor, shuning uchun ular «Umumiy»da ham to‘g‘ri.) Xatolar: " +
    vn.mistakes + ". Baho: " + "★".repeat(stars) + "☆".repeat(3 - stars) + (first ? ". Mukofot: +" + VN_XP + " XP." : ".");
  continueButton.textContent = "Qayta o‘ynash ↻";
  modal.classList.remove("hidden");
  closeButton.focus();
}

/* ---------- Ulash ---------- */

if (vennPage) {
  const run = (a) => {
    switch (a) {
      case "back":
        closeVenn();
        break;
      case "map":
        vennPage.classList.add("hidden");
        if (typeof openRegion1 === "function") openRegion1();
        break;
      case "zuko":
        showToast("🤖 ZUKO: O‘ylab ko‘ring — internetsiz ishlay oladimi? Bir vaqtda bir necha kishi yoza oladimi? Ikkalasida ham bormi?", 5000);
        break;
      case "method":
        showToast("⭕ Venn diagrammasi ikki narsaning o‘xshash va farqli tomonlarini ko‘rgazmali taqqoslaydi.", 4500);
        break;
      case "steps":
        showToast("📋 1) imkoniyatni tanlang 2) mos doiraga joylashtiring 3) barchasi joylashgach — «Tekshirish».", 4500);
        break;
      case "check":
        vnCheck();
        break;
      case "clear":
        vnClear();
        break;
    }
  };
  vennPage.querySelectorAll("[data-vn-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.vnAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.vnAction);
      }
    });
  });
  continueButton.addEventListener("click", () => {
    if (currentPage === "venn-result") {
      closeModal();
      vn.placed = {};
      vn.locked = new Set();
      vn.wrong = new Set();
      vn.mistakes = 0;
      vnRender();
    }
  });
  vnRender();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/tafakkur-venn.webp";
});
