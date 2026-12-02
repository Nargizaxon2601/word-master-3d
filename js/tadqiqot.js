"use strict";

/* =========================================
   1-HUDUD 7-BOSQICH · TAFAKKUR SAROYI 7-QISM: TADQIQOT METODI
   Word’ning qo‘shimcha imkoniyatlarini mustaqil o‘rganish:
   1) imkoniyatni tanlash  2) Word menyusidan izlab topish
   3) namunaviy hujjatda qo‘llash  4) qisqa ko‘rsatma yozish
   5) natijani taqdim etish (taqdimot kartasi + yuklab olish)
========================================= */

const TQ_XP = 50;

const TQ_RIBBON = {
  "Bosh sahifa": ["Qirqish", "Nusxalash", "Qo‘yish", "Shrift", "Qalin (B)", "Tekislash", "Uslublar"],
  "Qo‘shish": ["Jadval", "Rasm", "Shakllar", "Sahifa raqami", "Yuqori kolontitul", "Pastki kolontitul", "Matn maydoni"],
  "Maket": ["Hoshiyalar", "Yo‘nalish", "O‘lcham", "Ustunlar"],
  "Havolalar": ["Mundarija", "Izoh qo‘shish", "Nom qo‘shish"],
  "Ko‘rib chiqish": ["Imlo tekshiruvi", "So‘zlar soni", "Izoh"],
};

const TQ_FEATURES = {
  pagenum: {
    title: "Sahifaga raqam qo‘yish",
    icon: "🔢",
    find: "«Sahifa raqami» buyrug‘ini toping.",
    tab: "Qo‘shish",
    buttons: ["Sahifa raqami"],
    hint: "Raqam hujjatga QO‘SHILADI — qaysi tabda «qo‘shish» buyruqlari bor?",
  },
  header: {
    title: "Kolontitul yaratish",
    icon: "📑",
    find: "Sahifa tepasiga takrorlanuvchi yozuv qo‘yadigan buyruqni toping.",
    tab: "Qo‘shish",
    buttons: ["Yuqori kolontitul", "Pastki kolontitul"],
    hint: "Kolontitul ham hujjatga qo‘shiladigan obyekt.",
  },
  toc: {
    title: "Mundarija shakllantirish",
    icon: "📋",
    find: "Avtomatik «Mundarija» buyrug‘ini toping.",
    tab: "Havolalar",
    buttons: ["Mundarija"],
    hint: "Mundarija, izoh va havolalar bitta tabda joylashgan.",
  },
  styles: {
    title: "Tayyor uslublardan foydalanish",
    icon: "🅰️",
    find: "Tayyor «Uslublar» to‘plamini toping.",
    tab: "Bosh sahifa",
    buttons: ["Uslublar"],
    hint: "Eng ko‘p ishlatiladigan buyruqlar birinchi tabda turadi.",
  },
};

const TQ_ORDER = ["pagenum", "header", "toc", "styles"];

/* Kartalar ustidagi ✓ belgisi joyi (1280 × 720) */
const TQ_BADGES = { pagenum: [455, 330], header: [614, 330], toc: [774, 330], styles: [933, 330] };

const tq = {
  done: {}, // id -> { path, note }
  active: null,
  phase: "list", // list | find | apply | note | present
  openTab: "Bosh sahifa",
  mistakes: 0,
  found: false,
  apply: {},
  submitted: false,
};

const tqPage = document.getElementById("tqPage");
const tqGame = document.getElementById("tqGame");
const tqBody = document.getElementById("tqBody");
const tqSteps = document.getElementById("tqSteps");
const tqMarks = document.getElementById("tqMarks");

function tqEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function tqBtn(cls, text, fn) {
  const b = tqEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function tqDoneCount() {
  return Object.keys(tq.done).length;
}

function tqStars() {
  const n = tqDoneCount();
  let s = n >= 4 ? 3 : n >= 2 ? 2 : 1;
  if (tq.mistakes > 6) s = Math.max(1, s - 1);
  return s;
}

/* ---------- Sahifa ---------- */

function openTadqiqot() {
  hideRegionPages();
  modal.classList.add("hidden");
  tqPage.classList.remove("hidden");
  tqRenderMarks();
}

function closeTadqiqot() {
  closeTqGame();
  tqPage.classList.add("hidden");
  if (window.stageReturn === "region1" && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (typeof openBingo === "function") openBingo();
}

function openTqGame(featureId) {
  tqGame.classList.remove("hidden");
  if (featureId) tqStartFeature(featureId);
  else {
    tq.phase = "list";
    tqRender();
  }
  document.getElementById("tqClose").focus();
}

function closeTqGame() {
  tqGame.classList.add("hidden");
  tqRenderMarks();
}

function tqRenderMarks() {
  tqMarks.replaceChildren();
  TQ_ORDER.forEach((id) => {
    if (!tq.done[id]) return;
    const [x, y] = TQ_BADGES[id];
    const b = tqEl("span", "s1-badge done", "✓");
    b.style.left = (x / 1280) * 100 + "%";
    b.style.top = (y / 720) * 100 + "%";
    tqMarks.append(b);
  });
}

/* ---------- Bosqich chizig‘i ---------- */

function tqRenderSteps() {
  tqSteps.replaceChildren();
  const names = [
    ["list", "1. Imkoniyatni tanlang"],
    ["find", "2. Izlab toping"],
    ["apply", "3. Qo‘llang"],
    ["note", "4. Ko‘rsatma yozing"],
    ["present", "5. Taqdim eting"],
  ];
  const order = names.map((n) => n[0]);
  const cur = order.indexOf(tq.phase);
  names.forEach(([id, label], i) => {
    const s = tqEl("div", "mission-step" + (i < cur ? " done" : i === cur ? " current" : ""));
    s.append(tqEl("span", "mission-step-num", i < cur ? "✓" : String(i + 1)), tqEl("span", "mission-step-name", label.slice(3)));
    tqSteps.append(s);
  });
  tqSteps.append(tqEl("div", "mission-meta", "O‘rganildi: " + tqDoneCount() + " / 4 · Xatolar: " + tq.mistakes));
}

function tqHeader(eyebrow, title, lead) {
  tqBody.append(tqEl("div", "quiz-eyebrow", eyebrow));
  const h = tqEl("h2", "quiz-title", title);
  h.id = "tqTitle";
  tqBody.append(h);
  if (lead) tqBody.append(tqEl("p", "quiz-lead", lead));
}

function tqRender() {
  tqRenderSteps();
  tqBody.replaceChildren();
  tqBody.scrollTop = 0;
  if (tq.phase === "list") tqRenderList();
  else if (tq.phase === "find") tqRenderFind();
  else if (tq.phase === "apply") tqRenderApply();
  else if (tq.phase === "note") tqRenderNote();
  else tqRenderPresent();
}

/* ---------- 1. Tanlash ---------- */

function tqRenderList() {
  tqHeader("Tadqiqot topshirig‘i", "Imkoniyatni tanlang", "Bitta yoki bir nechta imkoniyatni o‘rganing. Qancha ko‘p o‘rgansangiz, shuncha ko‘p yulduz: 1 ta — ★, 2–3 ta — ★★, 4 ta — ★★★.");
  const grid = tqEl("div", "tq-grid");
  TQ_ORDER.forEach((id) => {
    const f = TQ_FEATURES[id];
    const card = tqBtn("tq-card" + (tq.done[id] ? " done" : ""), "", () => tqStartFeature(id));
    card.append(tqEl("span", "tq-card-icon", f.icon), tqEl("span", "tq-card-title", f.title));
    card.append(tqEl("span", "tq-card-status", tq.done[id] ? "✓ O‘rganildi: " + tq.done[id].path : "Tadqiq qilish →"));
    grid.append(card);
  });
  tqBody.append(grid);

  const row = tqEl("div", "quiz-actions");
  const present = tqBtn("quiz-btn quiz-btn-finish", "📢 Natijani taqdim etish", () => {
    tq.phase = "present";
    tqRender();
  });
  present.disabled = tqDoneCount() === 0;
  row.append(present);
  tqBody.append(row);
  if (tqDoneCount() === 0) tqBody.append(tqEl("p", "tz-help", "Taqdimot uchun kamida bitta imkoniyatni o‘rganing."));
}

function tqStartFeature(id) {
  tq.active = id;
  tq.phase = "find";
  tq.found = false;
  tq.openTab = "Bosh sahifa";
  tq.apply = {};
  tq.draft = "";
  tqRender();
}

/* ---------- 2. Izlab topish ---------- */

function tqRenderFind() {
  const f = TQ_FEATURES[tq.active];
  tqHeader(f.icon + " " + f.title, "Word menyusidan izlab toping", f.find + " Tablarni ochib, buyruqni o‘zingiz qidiring.");

  const mw = tqEl("div", "mw tq-ribbon-box");
  const title = tqEl("div", "mw-titlebar");
  title.append(tqEl("span", "mw-logo", "W"), tqEl("span", "mw-docname", "Tadqiqot.docx"), tqEl("span", "mw-app", " — Word"));
  mw.append(title);

  const tabs = tqEl("div", "tq-tabs");
  tabs.setAttribute("role", "tablist");
  Object.keys(TQ_RIBBON).forEach((t) => {
    const b = tqBtn("tq-tab" + (t === tq.openTab ? " active" : ""), t, () => {
      tq.openTab = t;
      tqRender();
    });
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", t === tq.openTab ? "true" : "false");
    tabs.append(b);
  });
  mw.append(tabs);

  const group = tqEl("div", "tq-ribbon");
  TQ_RIBBON[tq.openTab].forEach((name) => {
    const isRight = tq.openTab === f.tab && f.buttons.includes(name);
    const b = tqBtn("tq-rbtn" + (tq.found && isRight ? " found" : ""), name, () => {
      if (tq.found) return;
      if (isRight) {
        tq.found = true;
        tq.foundPath = tq.openTab + " → " + name;
        showToast("🔎 Topildi: " + tq.foundPath);
        tqRender();
      } else {
        tq.mistakes += 1;
        b.classList.add("wrong");
        showToast("✗ «" + name + "» — bu boshqa buyruq. 💡 " + f.hint, 3500);
        tqRenderSteps();
      }
    });
    group.append(b);
  });
  mw.append(group);
  tqBody.append(mw);

  const row = tqEl("div", "quiz-actions");
  row.append(tqBtn("quiz-btn", "← Imkoniyatlar ro‘yxati", () => {
    tq.phase = "list";
    tqRender();
  }));
  if (tq.found) {
    tqBody.append(tqEl("p", "mission-feedback ok", "✓ Buyruq joyi: " + tq.foundPath + ". Endi uni hujjatda qo‘llab ko‘ring."));
    row.append(tqBtn("quiz-btn quiz-btn-primary", "3. Qo‘llash →", () => {
      tq.phase = "apply";
      tqRender();
    }));
  }
  tqBody.append(row);
}

/* ---------- 3. Qo‘llash ---------- */

function tqMiniPages(build) {
  const wrap = tqEl("div", "tq-pages");
  for (let i = 1; i <= 3; i++) {
    const p = tqEl("div", "tq-page");
    build(p, i);
    wrap.append(p);
  }
  return wrap;
}

function tqLines(p, n) {
  for (let k = 0; k < n; k++) p.append(tqEl("span", "tq-line"));
}

function tqRenderApply() {
  const f = TQ_FEATURES[tq.active];
  tqHeader(f.icon + " " + f.title, "Namunaviy hujjatda qo‘llang", "Topgan buyrug‘ingiz qanday ishlashini sinab ko‘ring.");
  const box = tqEl("div", "tq-apply");
  let ready = false;

  if (tq.active === "pagenum") {
    const sel = tqEl("div", "tq-options");
    [["bottom-center", "Sahifa pasti, o‘rtada"], ["bottom-right", "Sahifa pasti, o‘ngda"], ["top-right", "Sahifa tepasi, o‘ngda"]].forEach(([v, label]) => {
      sel.append(tqBtn("mission-chip" + (tq.apply.pos === v ? " picked" : ""), label, () => {
        tq.apply.pos = v;
        tqRender();
      }));
    });
    box.append(tqEl("p", "tq-label", "Sahifa raqami → joylashuvni tanlang:"), sel);
    box.append(tqMiniPages((p, i) => {
      tqLines(p, 6);
      if (tq.apply.pos) {
        const n = tqEl("span", "tq-num " + tq.apply.pos, String(i));
        p.append(n);
      }
    }));
    ready = Boolean(tq.apply.pos);
  }

  if (tq.active === "header") {
    const input = tqEl("input", "mw-input tq-input");
    input.placeholder = "Kolontitul matni, masalan: Word imkoniyatlari — 2-guruh";
    input.value = tq.apply.text || "";
    input.maxLength = 40;
    input.setAttribute("aria-label", "Yuqori kolontitul matni");
    input.addEventListener("input", () => {
      tq.apply.text = input.value;
      document.querySelectorAll(".tq-head").forEach((h) => (h.textContent = input.value));
      const nb = document.getElementById("tqNext");
      if (nb) nb.disabled = input.value.trim().length < 3;
    });
    box.append(tqEl("p", "tq-label", "Yuqori kolontitulga matn yozing — u har bir sahifada takrorlanadi:"), input);
    box.append(tqMiniPages((p) => {
      p.append(tqEl("span", "tq-head", tq.apply.text || ""));
      tqLines(p, 6);
    }));
    ready = (tq.apply.text || "").trim().length >= 3;
  }

  if (tq.active === "toc") {
    const heads = ["Kirish", "I bob. Matn protsessori", "II bob. Formatlash", "Xulosa"];
    tq.apply.styled = tq.apply.styled || {};
    box.append(tqEl("p", "tq-label", "1) Har bir bo‘lim nomini bosib, unga «Sarlavha 1» uslubini bering. 2) «Mundarija qo‘shish»ni bosing."));
    const doc = tqEl("div", "tq-doc");
    heads.forEach((h, i) => {
      const line = tqBtn("tq-head-line" + (tq.apply.styled[i] ? " styled" : ""), (tq.apply.styled[i] ? "Sarlavha 1 · " : "Oddiy · ") + h, () => {
        tq.apply.styled[i] = !tq.apply.styled[i];
        tq.apply.toc = false;
        tqRender();
      });
      doc.append(line);
      doc.append(tqEl("p", "tq-doc-text", "… bo‘lim matni …"));
    });
    const tocBtn = tqBtn("quiz-btn quiz-btn-primary", "📋 Mundarija qo‘shish", () => {
      const all = heads.every((_, i) => tq.apply.styled[i]);
      if (!all) {
        tq.mistakes += 1;
        showToast("✗ Mundarijada faqat «Sarlavha» uslubidagi qatorlar chiqadi. Avval barcha bo‘lim nomlariga «Sarlavha 1» bering!", 4500);
      }
      tq.apply.toc = true;
      tqRender();
    });
    const toc = tqEl("div", "tq-toc");
    toc.append(tqEl("strong", "", "Mundarija"));
    if (tq.apply.toc) {
      heads.forEach((h, i) => {
        if (!tq.apply.styled[i]) return;
        const row = tqEl("div", "tq-toc-row");
        row.append(tqEl("span", "", h), tqEl("span", "tq-dots"), tqEl("span", "", String(i * 2 + 1)));
        toc.append(row);
      });
    } else {
      toc.append(tqEl("p", "tq-doc-text", "(hali qo‘shilmagan)"));
    }
    const two = tqEl("div", "tq-two");
    two.append(doc, toc);
    box.append(two, tocBtn);
    ready = tq.apply.toc && heads.every((_, i) => tq.apply.styled[i]);
  }

  if (tq.active === "styles") {
    const lines = [
      { text: "Word dasturining imkoniyatlari", need: "Sarlavha 1" },
      { text: "Matnni formatlash", need: "Sarlavha 2" },
      { text: "Word matnni chiroyli bezash uchun ko‘plab vositalarga ega.", need: "Oddiy" },
    ];
    tq.apply.st = tq.apply.st || [null, null, "Oddiy"];
    tq.apply.sel = tq.apply.sel ?? 0;
    box.append(tqEl("p", "tq-label", "Qatorni tanlang, so‘ng uslubni bosing: sarlavha — «Sarlavha 1», kichik sarlavha — «Sarlavha 2»."));
    const gallery = tqEl("div", "tq-options");
    ["Oddiy", "Sarlavha 1", "Sarlavha 2"].forEach((st) => {
      gallery.append(tqBtn("mission-chip tq-style-" + st.replace(" ", ""), st, () => {
        tq.apply.st[tq.apply.sel] = st;
        tqRender();
      }));
    });
    box.append(gallery);
    const doc = tqEl("div", "tq-doc");
    lines.forEach((l, i) => {
      const st = tq.apply.st[i] || "Oddiy";
      const b = tqBtn("tq-style-line s-" + st.replace(" ", "") + (tq.apply.sel === i ? " selected" : ""), l.text, () => {
        tq.apply.sel = i;
        tqRender();
      });
      b.title = "Uslub: " + st;
      doc.append(b);
    });
    box.append(doc);
    ready = lines.every((l, i) => (tq.apply.st[i] || "Oddiy") === l.need);
  }

  tqBody.append(box);
  tqBody.append(tqEl("p", "mission-feedback " + (ready ? "ok" : "bad"), ready ? "✓ Ajoyib! Imkoniyat to‘g‘ri qo‘llandi." : "Hali to‘liq emas — yuqoridagi ko‘rsatmani bajaring."));

  const row = tqEl("div", "quiz-actions");
  row.append(tqBtn("quiz-btn", "← Izlash", () => {
    tq.phase = "find";
    tqRender();
  }));
  const next = tqBtn("quiz-btn quiz-btn-primary", "4. Ko‘rsatma yozish →", () => {
    tq.phase = "note";
    tqRender();
  });
  next.id = "tqNext";
  next.disabled = !ready;
  row.append(next);
  tqBody.append(row);
}

/* ---------- 4. Ko‘rsatma ---------- */

function tqRenderNote() {
  const f = TQ_FEATURES[tq.active];
  tqHeader(f.icon + " " + f.title, "Qisqa ko‘rsatma yozing", "Boshqa talaba ham tushunadigan qilib, kamida 3 ta qadam yozing (har bir qadam — yangi qatorda).");
  const ta = tqEl("textarea", "mw-input tq-note");
  ta.rows = 6;
  ta.setAttribute("aria-label", "Ko‘rsatma matni");
  ta.value = (tq.done[tq.active] && tq.done[tq.active].note) || tq.draft || "1. " + tq.foundPath.split(" → ")[0] + " tabini oching.\n2. \n3. ";
  ta.addEventListener("input", () => {
    tq.draft = ta.value;
    tqCheckNote(ta.value);
  });
  tqBody.append(ta);
  const fb = tqEl("p", "mission-feedback bad");
  fb.id = "tqNoteFb";
  tqBody.append(fb);

  const row = tqEl("div", "quiz-actions");
  row.append(tqBtn("quiz-btn", "← Qo‘llash", () => {
    tq.phase = "apply";
    tqRender();
  }));
  const save = tqBtn("quiz-btn quiz-btn-finish", "✓ Tadqiqotni yakunlash", () => {
    if (!tqCheckNote(ta.value)) return;
    tq.done[tq.active] = { path: tq.foundPath, note: ta.value.trim() };
    tq.draft = "";
    showToast("✅ «" + f.title + "» o‘rganildi! (" + tqDoneCount() + " / 4)");
    tq.phase = "list";
    tqRender();
    tqRenderMarks();
  });
  save.id = "tqSaveNote";
  row.append(save);
  tqBody.append(row);
  tqCheckNote(ta.value);
}

function tqCheckNote(text) {
  const steps = text.split("\n").map((l) => l.replace(/^\s*\d+[.)]?\s*/, "").trim()).filter((l) => l.length >= 4);
  const words = text.trim().split(/\s+/).filter((w) => /[\p{L}]/u.test(w)).length;
  const ok = steps.length >= 3 && words >= 10;
  const fb = document.getElementById("tqNoteFb");
  if (fb) {
    fb.className = "mission-feedback " + (ok ? "ok" : "bad");
    fb.textContent = ok
      ? "✓ Ko‘rsatma tayyor: " + steps.length + " ta qadam, " + words + " ta so‘z."
      : "Hozir: " + steps.length + " ta to‘liq qadam, " + words + " ta so‘z. Kerak: kamida 3 ta qadam va 10 ta so‘z.";
  }
  const btn = document.getElementById("tqSaveNote");
  if (btn) btn.disabled = !ok;
  return ok;
}

/* ---------- 5. Taqdim etish ---------- */

function tqRenderPresent() {
  tqHeader("Natijani guruhda taqdim eting", "📢 Tadqiqot natijalari", "Quyidagi kartani ekranda ko‘rsatib, guruhga tushuntiring yoki Word fayli sifatida yuklab oling.");
  const card = tqEl("div", "mission-paper tq-present");
  card.append(tqEl("h3", "", "Word dasturining qo‘shimcha imkoniyatlari — tadqiqot natijasi"));
  TQ_ORDER.forEach((id) => {
    if (!tq.done[id]) return;
    const f = TQ_FEATURES[id];
    card.append(tqEl("h4", "", f.icon + " " + f.title));
    card.append(tqEl("p", "tq-path", "Joylashuvi: " + tq.done[id].path));
    const ol = tqEl("ol", "");
    tq.done[id].note.split("\n").map((l) => l.replace(/^\s*\d+[.)]?\s*/, "").trim()).filter(Boolean).forEach((l) => ol.append(tqEl("li", "", l)));
    card.append(ol);
  });
  tqBody.append(card);

  const stars = tqStars();
  const res = tqEl("div", "quiz-result quiz-result-" + (stars === 3 ? "great" : stars === 2 ? "good" : "ok"));
  res.append(
    tqEl("div", "quiz-score mission-stars", "★".repeat(stars) + "☆".repeat(3 - stars)),
    tqEl("div", "quiz-grade", "O‘rganilgan imkoniyatlar: " + tqDoneCount() + " / 4"),
    tqEl("div", "quiz-result-meta", "Xatolar: " + tq.mistakes + " · 1 ta — ★, 2–3 ta — ★★, 4 ta — ★★★ · Mukofot: +" + TQ_XP + " XP")
  );
  tqBody.append(res);

  const row = tqEl("div", "quiz-actions");
  row.append(
    tqBtn("quiz-btn", "← Yana o‘rganish", () => {
      tq.phase = "list";
      tqRender();
    }),
    tqBtn("quiz-btn", "⬇ Word faylini yuklab olish", tqDownload),
    tqBtn("quiz-btn quiz-btn-finish", "✓ Taqdim etildi — bosqichni yakunlash", () => {
      const first = !tq.submitted;
      tq.submitted = true;
      if (first && window.playerStats) window.playerStats.xp += TQ_XP;
      if (typeof completeRegion1Stage === "function") completeRegion1Stage(7, stars);
      if (first) showToast("🎉 Tadqiqot taqdim etildi! " + "★".repeat(stars) + " · +" + TQ_XP + " XP", 4500);
      closeTqGame();
    })
  );
  tqBody.append(row);
}

function tqDownload() {
  const card = tqBody.querySelector(".tq-present");
  const html =
    "<html><head><meta charset='utf-8'><title>Tadqiqot natijasi</title>" +
    "<style>body{font-family:'Times New Roman';font-size:14pt;line-height:1.5}h3{text-align:center}</style></head><body>" +
    card.innerHTML +
    "</body></html>";
  const blob = new Blob(["﻿", html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Tadqiqot_natijasi.doc";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ---------- Ulash ---------- */

if (tqPage) {
  const run = (a) => {
    switch (a) {
      case "back":
        closeTadqiqot();
        break;
      case "map":
        tqPage.classList.add("hidden");
        if (typeof openRegion1 === "function") openRegion1();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Tadqiqotchi kabi ishlang — tablarni birma-bir ochib, buyruqni o‘zingiz toping!", 4500);
        break;
      case "method":
        showToast("🔍 Tadqiqot metodi: talaba bilimni tayyor holda olmaydi, balki o‘zi izlab topadi va boshqalarga tushuntiradi.", 5000);
        break;
      case "steps":
        showToast("📋 1) imkoniyatni tanlang 2) Word’da izlab toping 3) ko‘rsatma yozing 4) guruhda taqdim eting.", 5000);
        break;
      case "goal":
        showToast("🎯 Maqsad: Word’ning kengaytirilgan imkoniyatlarini mustaqil tadqiq etish va amaliy qo‘llash.", 4500);
        break;
      case "result":
        showToast("📊 Natija: siz qo‘shimcha funksiyalarni topasiz, qo‘llaysiz va boshqalarga tushuntira olasiz.", 4500);
        break;
      case "start":
        openTqGame();
        break;
    }
  };
  tqPage.querySelectorAll("[data-tq-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.tqAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.tqAction);
      }
    });
  });
  tqPage.querySelectorAll("[data-tq-feature]").forEach((el) => {
    const go = () => openTqGame(el.dataset.tqFeature);
    el.addEventListener("click", go);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });
  document.getElementById("tqClose").addEventListener("click", closeTqGame);
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/tafakkur-tadqiqot.webp";
});
