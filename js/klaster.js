"use strict";

/* =========================================
   TAFAKKUR SAROYI · 3-QISM: KLASTER METODI
   Mavzu: Word buyruqlari va ularning vazifalari.
   Javobni tanlang (yoki sudrang) → klasterdagi mos katakka qo‘ying → Tekshirish.
   Koordinatalar rasm o‘lchamida (1280 × 720): [x1, y1, x2, y2]
========================================= */

const KL_XP = 30;

const klasterGroups = [
  { id: "create", name: "Hujjat yaratish va saqlash", box: [551, 196, 834, 311], slot: [576, 256, 810, 301] },
  { id: "format", name: "Matnni formatlash", box: [311, 253, 540, 380], slot: [335, 318, 516, 366] },
  { id: "insert", name: "Jadval va rasm kiritish", box: [860, 253, 1130, 380], slot: [886, 318, 1104, 366] },
  { id: "page", name: "Sahifa sozlamalari", box: [324, 403, 579, 529], slot: [350, 466, 556, 516] },
  { id: "review", name: "Hujjatni ko‘rib chiqish", box: [823, 403, 1091, 529], slot: [848, 466, 1067, 516] },
];

/* accept — qaysi katak(lar) to‘g‘ri hisoblanadi */
const klasterAnswers = [
  { id: "save", label: "Saqlash", short: "💾 Saqlash", accept: ["create"], chip: [252, 566, 437, 618] },
  { id: "biu", label: "Qalin, kursiv, tagiga chizish", short: "B I U", accept: ["format"], chip: [448, 566, 650, 618] },
  { id: "table", label: "Jadval kiritish", short: "▦ Jadval", accept: ["insert"], chip: [660, 566, 847, 618] },
  { id: "size", label: "Sahifa o‘lchami", short: "📄 Sahifa o‘lchami", accept: ["page"], chip: [857, 566, 1033, 618] },
  { id: "new", label: "Yangi hujjat yaratish", short: "➕ Yangi hujjat", accept: ["create"], chip: [252, 631, 437, 687] },
  { id: "image", label: "Rasm kiritish", short: "🖼 Rasm", accept: ["insert"], chip: [448, 631, 650, 687] },
  { id: "find", label: "Topish (izlash)", short: "🔍 Topish", accept: ["review"], chip: [660, 631, 847, 687] },
  { id: "print", label: "Chop etish", short: "🖨 Chop etish", accept: ["review", "create"], chip: [857, 631, 1033, 687] },
];

const klasterState = {
  placed: {}, // answerId -> groupId
  locked: new Set(), // tekshirilib, to‘g‘ri chiqqanlar
  wrongFlash: new Set(),
  selected: null,
  mistakes: 0,
  finished: false,
  bestStars: 0,
};

const klasterPage = document.getElementById("klasterPage");
const klasterLayer = document.getElementById("klasterLayer");

function klStarsFor(mistakes) {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

function klPos(el, r) {
  el.style.left = (r[0] / 1280) * 100 + "%";
  el.style.top = (r[1] / 720) * 100 + "%";
  el.style.width = ((r[2] - r[0]) / 1280) * 100 + "%";
  el.style.height = ((r[3] - r[1]) / 720) * 100 + "%";
}

/* OCHISH / YOPISH */

function openKlaster() {
  hideRegionPages();
  modal.classList.add("hidden");
  klasterPage.classList.remove("hidden");
  renderKlaster();
}

function closeKlaster() {
  klasterPage.classList.add("hidden");
  if (window.stageReturn === "region1" && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (typeof openFarqGame === "function") {
    const back = farqState.returnTo;
    openFarqGame();
    farqState.returnTo = back;
  }
}

function resetKlaster() {
  klasterState.placed = {};
  klasterState.locked = new Set();
  klasterState.wrongFlash = new Set();
  klasterState.selected = null;
  klasterState.mistakes = 0;
  klasterState.finished = false;
  renderKlaster();
}

/* JOYLASHTIRISH */

function placeAnswer(answerId, groupId) {
  if (klasterState.locked.has(answerId)) return;
  klasterState.placed[answerId] = groupId;
  klasterState.selected = null;
  klasterState.wrongFlash.delete(answerId);
  renderKlaster();
}

function returnAnswer(answerId) {
  if (klasterState.locked.has(answerId)) {
    showToast("✓ Bu javob to‘g‘ri joylashgan va tekshirilgan.");
    return;
  }
  delete klasterState.placed[answerId];
  klasterState.wrongFlash.delete(answerId);
  renderKlaster();
}

function selectAnswer(answerId) {
  if (klasterState.placed[answerId]) return;
  klasterState.selected = klasterState.selected === answerId ? null : answerId;
  renderKlaster();
}

/* CHIZISH */

function renderKlaster() {
  klasterLayer.replaceChildren();

  // klaster kataklari (bosish va sudrab tashlash uchun)
  klasterGroups.forEach((g) => {
    const box = document.createElement("button");
    box.type = "button";
    box.className = "kl-box" + (klasterState.selected ? " ready" : "");
    box.setAttribute("aria-label", "Katak: " + g.name);
    klPos(box, g.box);
    box.addEventListener("click", () => {
      if (klasterState.selected) placeAnswer(klasterState.selected, g.id);
      else showToast("Avval pastdan javobni tanlang, so‘ng shu katakni bosing.");
    });
    box.addEventListener("dragover", (e) => {
      e.preventDefault();
      box.classList.add("over");
    });
    box.addEventListener("dragleave", () => box.classList.remove("over"));
    box.addEventListener("drop", (e) => {
      e.preventDefault();
      const id = e.dataTransfer.getData("text/plain");
      if (id) placeAnswer(id, g.id);
    });
    klasterLayer.append(box);

    const slot = document.createElement("div");
    slot.className = "kl-slot";
    klPos(slot, g.slot);
    klasterAnswers
      .filter((a) => klasterState.placed[a.id] === g.id)
      .forEach((a) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "kl-pill";
        if (klasterState.locked.has(a.id)) pill.classList.add("ok");
        if (klasterState.wrongFlash.has(a.id)) pill.classList.add("bad");
        pill.textContent = a.short;
        pill.title = klasterState.locked.has(a.id) ? a.label + " — to‘g‘ri" : a.label + " — qaytarish uchun bosing";
        pill.setAttribute("aria-label", a.label + (klasterState.locked.has(a.id) ? ", to‘g‘ri" : ", qaytarish"));
        pill.addEventListener("click", () => returnAnswer(a.id));
        slot.append(pill);
      });
    klasterLayer.append(slot);
  });

  // pastdagi javoblar
  klasterAnswers.forEach((a) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "kl-chip";
    klPos(chip, a.chip);
    const used = Boolean(klasterState.placed[a.id]);
    if (used) {
      chip.classList.add("used");
      chip.setAttribute("aria-label", a.label + " (joylashtirilgan)");
    } else {
      chip.setAttribute("aria-label", "Javob: " + a.label);
      chip.draggable = true;
      chip.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", a.id);
        klasterState.selected = a.id;
      });
    }
    if (klasterState.selected === a.id) {
      chip.classList.add("selected");
      chip.setAttribute("aria-pressed", "true");
    }
    chip.addEventListener("click", () => selectAnswer(a.id));
    klasterLayer.append(chip);
  });

  const replay = document.createElement("button");
  replay.type = "button";
  replay.className = "farq-replay" + (klasterState.finished ? "" : " hidden");
  replay.textContent = "↻ Qayta o‘ynash";
  replay.addEventListener("click", resetKlaster);
  klasterLayer.append(replay);
}

/* TEKSHIRISH */

function checkKlaster() {
  const left = klasterAnswers.filter((a) => !klasterState.placed[a.id]).length;
  if (left > 0) {
    showToast("🧩 Hali " + left + " ta javob joylashtirilmagan. Barchasini klasterga qo‘ying!");
    return;
  }

  const wrong = klasterAnswers.filter(
    (a) => !klasterState.locked.has(a.id) && !a.accept.includes(klasterState.placed[a.id])
  );
  klasterAnswers.forEach((a) => {
    if (!wrong.includes(a)) klasterState.locked.add(a.id);
  });

  if (wrong.length > 0) {
    klasterState.mistakes += wrong.length;
    wrong.forEach((a) => klasterState.wrongFlash.add(a.id));
    renderKlaster();
    showToast(
      "✗ " + wrong.length + " ta javob noto‘g‘ri katakda (qizil). Ular javoblar qatoriga qaytarildi — qayta joylashtiring.",
      4500
    );
    setTimeout(() => {
      wrong.forEach((a) => {
        delete klasterState.placed[a.id];
        klasterState.wrongFlash.delete(a.id);
      });
      renderKlaster();
    }, 1400);
    return;
  }

  const stars = klStarsFor(klasterState.mistakes);
  const first = !klasterState.finished;
  klasterState.finished = true;
  klasterState.bestStars = Math.max(klasterState.bestStars, stars);
  if (typeof completeRegion1Stage === "function") completeRegion1Stage(3, stars);
  if (first && window.playerStats) window.playerStats.xp += KL_XP;
  renderKlaster();

  previousFocus = document.activeElement;
  currentPage = "klaster-result";
  modalIcon.textContent = "🧠";
  modalTitle.textContent = "Klaster to‘liq va to‘g‘ri tuzildi!";
  modalDescription.textContent =
    "Barcha 8 ta buyruq o‘z guruhiga joylashtirildi. Xatolar: " + klasterState.mistakes + ". Baho: " +
    "★".repeat(stars) + "☆".repeat(3 - stars) + (first ? ". Mukofot: +" + KL_XP + " XP." : ".") +
    " Eslatma: «Chop etish» Fayl menyusida joylashgan, chop etishdan oldin hujjat ko‘rib chiqiladi.";
  continueButton.textContent = "4-qism: Tezkor tahrirchi →";
  modal.classList.remove("hidden");
  closeButton.focus();
}

/* ULASH */

if (klasterPage) {
  const runAction = (action) => {
    switch (action) {
      case "back":
        closeKlaster();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Har bir buyruq qaysi menyuda turishini eslang: Fayl, Bosh sahifa, Qo‘shish, Maket yoki Ko‘rib chiqish.", 5000);
        break;
      case "method":
        showToast("📖 Klaster metodi tushunchalarni guruhlab, ular orasidagi bog‘lanishni ko‘rsatadi va bilimni mustahkamlaydi.", 5000);
        break;
      case "check":
        checkKlaster();
        break;
    }
  };

  klasterPage.querySelectorAll("[data-kl-action]").forEach((el) => {
    el.addEventListener("click", () => runAction(el.dataset.klAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        runAction(el.dataset.klAction);
      }
    });
  });

  continueButton.addEventListener("click", () => {
    if (currentPage === "klaster-result") {
      closeModal();
      if (typeof openTezkor === "function") {
        klasterPage.classList.add("hidden");
        openTezkor();
      }
    }
  });

  renderKlaster();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/tafakkur-klaster.webp";
});
