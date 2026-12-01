"use strict";

/* =========================================
   TAFAKKUR SAROYI · 5-QISM: KEYS-STADI METODI
   Keys: "Hujjatni tartibga keltiring"
   1) Muammolarni aniqlang  2) Word vositalari bilan bartaraf eting
   3) Hujjatni to‘g‘ri formatda saqlang
========================================= */

const KS_FILE_BASE = "Word_imkoniyatlari";
const KS_FILE_NAME = KS_FILE_BASE + ".docx";
const KS_XP = 50;

/* Muammoli hujjat: sarlavha formatlanmagan, bo‘sh qatorlar va har xil oraliqlar,
   ro‘yxat qo‘lda «-» bilan yozilgan, hujjat saqlanmagan */
const KS_DOC_HTML =
  "<p>word imkoniyatlari</p>" +
  "<p><br></p>" +
  "<p><br></p>" +
  '<p style="line-height: 1;">Word dasturi matn bilan ishlash uchun mo‘ljallangan.</p>' +
  "<p><br></p>" +
  '<p style="line-height: 2.6;">Dasturda quyidagi imkoniyatlar mavjud:</p>' +
  "<p>- Matnni tahrirlash</p>" +
  "<p>-  Formatlash</p>" +
  "<p>-Jadval yaratish</p>" +
  "<p>- Rasm qo‘shish</p>";

const KS_LIST_ITEMS = ["matnni tahrirlash", "formatlash", "jadval yaratish", "rasm qo'shish"];

/* 1-qadam: haqiqiy muammolar (real: true) va chalg‘ituvchilar */
const ksProblems = [
  { text: "Sarlavha formatlanmagan (oddiy, kichik harf, chapda)", real: true },
  { text: "Hujjatda imlo xatolari juda ko‘p", real: false },
  { text: "Matn oraliqlari tartibsiz (bo‘sh qatorlar, har xil oraliq)", real: true },
  { text: "Ro‘yxat to‘g‘ri tuzilmagan (qo‘lda «-» bilan yozilgan)", real: true },
  { text: "Hujjatda rasm yo‘q", real: false },
  { text: "Hujjat saqlanmagan", real: true },
];

const KS_STEPS = ["Muammolarni aniqlang", "Word vositalari bilan tuzating", "To‘g‘ri formatda saqlang"];

const ks = {
  completed: 0,
  current: 1,
  mistakes: 0,
  picked: new Set(),
  pickResult: null,
  html: KS_DOC_HTML,
  savedHtml: null,
  savedName: null,
  dirty: false,
  submitted: false,
};

const keysPage = document.getElementById("keysPage");
const keysGame = document.getElementById("keysGame");
const ksBody = document.getElementById("ksBody");
const ksSteps = document.getElementById("ksSteps");

function ksStars() {
  if (ks.mistakes <= 1) return 3;
  if (ks.mistakes <= 4) return 2;
  return 1;
}

function ksEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function ksBtn(cls, text, fn) {
  const b = ksEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function ksNorm(t) {
  return t.replace(/[’‘`ʼʻ']/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
}

/* ---------- Sahifa ---------- */

function openKeys() {
  hideRegionPages();
  modal.classList.add("hidden");
  keysPage.classList.remove("hidden");
}

function closeKeys() {
  closeKeysGame();
  keysPage.classList.add("hidden");
  if (window.stageReturn === "region1" && typeof openRegion1 === "function") {
    openRegion1();
    return;
  }
  if (typeof openTezkor === "function") openTezkor();
}

function openKeysGame(step) {
  ks.current = step || Math.min(ks.completed + 1, 3);
  keysGame.classList.remove("hidden");
  ksRender();
  document.getElementById("ksClose").focus();
}

function closeKeysGame() {
  const page = document.getElementById("ksPage");
  if (page) ks.html = page.innerHTML;
  keysGame.classList.add("hidden");
}

function ksResetAll() {
  ks.completed = 0;
  ks.current = 1;
  ks.mistakes = 0;
  ks.picked = new Set();
  ks.pickResult = null;
  ks.html = KS_DOC_HTML;
  ks.savedHtml = null;
  ks.savedName = null;
  ks.dirty = false;
  ks.submitted = false;
}

function ksComplete(n) {
  ks.completed = Math.max(ks.completed, n);
}

/* ---------- Chizish ---------- */

function ksRenderSteps() {
  ksSteps.replaceChildren();
  KS_STEPS.forEach((name, i) => {
    const n = i + 1;
    const open = n <= ks.completed + 1;
    const b = ksEl("button", "mission-step");
    b.type = "button";
    if (n <= ks.completed) b.classList.add("done");
    if (n === ks.current) b.classList.add("current");
    if (!open) b.classList.add("locked");
    b.append(ksEl("span", "mission-step-num", n <= ks.completed ? "✓" : open ? String(n) : "🔒"), ksEl("span", "mission-step-name", name));
    b.addEventListener("click", () => {
      if (!open) return showToast("🔒 Avval " + (n - 1) + "-qadamni bajaring.");
      const page = document.getElementById("ksPage");
      if (page) ks.html = page.innerHTML;
      ks.current = n;
      ksRender();
    });
    ksSteps.append(b);
  });
  ksSteps.append(ksEl("div", "mission-meta", "Xatolar: " + ks.mistakes + " · Baho: " + "★".repeat(ksStars()) + "☆".repeat(3 - ksStars())));
}

function ksHeader(eyebrow, title, lead) {
  ksBody.append(ksEl("div", "quiz-eyebrow", eyebrow));
  const h = ksEl("h2", "quiz-title", title);
  h.id = "ksTitle";
  ksBody.append(h);
  if (lead) ksBody.append(ksEl("p", "quiz-lead", lead));
}

function ksRender() {
  ksRenderSteps();
  ksBody.replaceChildren();
  ksBody.scrollTop = 0;
  if (ks.current === 1) ksRenderIdentify();
  else ksRenderEditor();
}

/* ---------- 1-qadam: muammolarni aniqlash ---------- */

function ksRenderIdentify() {
  ksHeader("1-qadam", "Hujjatdagi muammolarni aniqlang", "Quyidagi hujjatni diqqat bilan ko‘ring va undagi HAQIQIY kamchiliklarni belgilang.");

  const wrap = ksEl("div", "ks-identify");
  const paper = ksEl("div", "mission-paper ks-paper");
  paper.innerHTML = KS_DOC_HTML;
  const status = ksEl("p", "ks-file-status", "📄 Hujjat1 — saqlanmagan");
  const left = ksEl("div", "");
  left.append(status, paper);

  const list = ksEl("div", "ks-problems");
  ksProblems.forEach((p, i) => {
    const label = ksEl("label", "ks-problem");
    const box = ksEl("input");
    box.type = "checkbox";
    box.checked = ks.picked.has(i);
    box.disabled = ks.completed >= 1;
    box.addEventListener("change", () => {
      if (box.checked) ks.picked.add(i);
      else ks.picked.delete(i);
      ks.pickResult = null;
      label.classList.remove("ok", "bad", "miss");
    });
    if (ks.pickResult) {
      if (ks.picked.has(i) && p.real) label.classList.add("ok");
      if (ks.picked.has(i) && !p.real) label.classList.add("bad");
      if (!ks.picked.has(i) && p.real && ks.pickResult === "fail") label.classList.add("miss");
    }
    label.append(box, ksEl("span", "", p.text));
    list.append(label);
  });

  wrap.append(left, list);
  ksBody.append(wrap);

  if (ks.pickResult === "fail") {
    ksBody.append(ksEl("p", "mission-feedback bad", "Hali to‘liq emas: qizil — ortiqcha belgilangan, sariq — topilmagan muammo bor. Tuzatib, qayta tekshiring."));
  }

  const row = ksEl("div", "quiz-actions");
  if (ks.completed >= 1) {
    ksBody.append(ksEl("p", "mission-feedback ok", "✓ To‘g‘ri! Hujjatda 4 ta muammo bor: sarlavha, oraliqlar, ro‘yxat va saqlanmaganlik."));
    row.append(
      ksBtn("quiz-btn quiz-btn-primary", "2-qadam: Tuzatish →", () => {
        ks.current = 2;
        ksRender();
      })
    );
  } else {
    row.append(ksBtn("quiz-btn quiz-btn-finish", "Tekshirish ✓", ksCheckIdentify));
  }
  ksBody.append(row);
}

function ksCheckIdentify() {
  let wrong = 0;
  ksProblems.forEach((p, i) => {
    if (p.real !== ks.picked.has(i)) wrong++;
  });
  if (wrong === 0) {
    ks.pickResult = "ok";
    ksComplete(1);
    showToast("✅ 1-qadam bajarildi: muammolar to‘g‘ri aniqlandi!");
  } else {
    ks.mistakes += 1;
    ks.pickResult = "fail";
  }
  ksRender();
}

/* ---------- 2–3-qadam: Word oynasi ---------- */

function ksBlocks(page) {
  return [...page.children];
}

function ksChecks() {
  const page = document.getElementById("ksPage");
  const r = { title: false, spacing: false, list: false, saved: false };
  if (!page) return r;

  const blocks = ksBlocks(page);
  const first = blocks.find((b) => b.textContent.trim());

  // 1) sarlavha: «Word imkoniyatlari», qalin, markazda, bosh harf bilan
  if (first && first.tagName === "P") {
    const text = first.textContent.trim();
    const walker = document.createTreeWalker(first, NodeFilter.SHOW_TEXT);
    let allBold = true;
    let n;
    while ((n = walker.nextNode())) {
      if (n.textContent.trim() && parseInt(getComputedStyle(n.parentElement).fontWeight, 10) < 600) allBold = false;
    }
    r.title =
      ksNorm(text) === "word imkoniyatlari" &&
      /^[A-ZА-ЯЎҚҒҲ]/.test(text) &&
      allBold &&
      getComputedStyle(first).textAlign === "center";
  }

  // 2) oraliqlar: bo‘sh qatorlar yo‘q va barcha matn qatorlari bir xil oraliqda
  const emptyBlocks = blocks.filter((b) => !b.textContent.trim() && !b.querySelector("img, table"));
  const textBlocks = [];
  blocks.forEach((b) => {
    if (b.tagName === "UL" || b.tagName === "OL") textBlocks.push(...b.querySelectorAll("li"));
    else if (b.textContent.trim()) textBlocks.push(b);
  });
  const heights = new Set(textBlocks.map((b) => getComputedStyle(b).lineHeight));
  r.spacing = emptyBlocks.length === 0 && heights.size === 1;

  // 3) ro‘yxat: 4 ta band markerli ro‘yxatda, qo‘lda yozilgan «-» yo‘q
  const ul = page.querySelector("ul");
  if (ul) {
    const items = [...ul.querySelectorAll("li")].map((li) => ksNorm(li.textContent));
    r.list =
      items.length === KS_LIST_ITEMS.length &&
      KS_LIST_ITEMS.every((t, i) => items[i] === t) &&
      ![...page.querySelectorAll("p")].some((p) => /^\s*-/.test(p.textContent));
  }

  r.saved = ks.savedName === KS_FILE_NAME && !ks.dirty;
  return r;
}

function ksRenderEditor() {
  const step3 = ks.current === 3;
  ksHeader(
    step3 ? "3-qadam" : "2-qadam",
    step3 ? "Hujjatni to‘g‘ri formatda saqlang" : "Word vositalari bilan tuzating",
    step3
      ? "Fayl → Saqlash (yoki Ctrl+S): nomi «" + KS_FILE_BASE + "», turi — Word hujjati (*.docx)."
      : "Sarlavhani formatlang, bo‘sh qatorlarni o‘chirib oraliqni bir xil qiling va ro‘yxatni to‘g‘ri tuzing."
  );

  const wrap = ksEl("div", "mw-wrap");
  const mw = ksEl("div", "mw");

  const titlebar = ksEl("div", "mw-titlebar");
  const name = ksEl("span", "mw-docname", ks.savedName || "Hujjat1");
  name.id = "ksDocName";
  titlebar.append(ksEl("span", "mw-logo", "W"), name, ksEl("span", "mw-app", " — Word (keys)"));
  mw.append(titlebar);

  const ribbon = ksEl("div", "mw-ribbon");
  const fileWrap = ksEl("div", "mw-file");
  const fileMenu = ksEl("div", "mw-file-menu hidden");
  fileWrap.append(
    ksBtn("mw-btn mw-file-btn", "Fayl ▾", () => fileMenu.classList.toggle("hidden")),
    fileMenu
  );
  fileMenu.append(
    ksBtn("mw-menu-item", "💾 Saqlash   Ctrl+S", () => {
      fileMenu.classList.add("hidden");
      ksOpenSave();
    }),
    ksBtn("mw-menu-item", "💾 Boshqacha saqlash…", () => {
      fileMenu.classList.add("hidden");
      ksOpenSave(true);
    })
  );
  ribbon.append(fileWrap, ksEl("span", "mw-sep"));

  const tool = (label, title, fn, cls) => {
    const b = ksBtn("mw-btn " + (cls || ""), label, fn);
    b.title = title;
    b.setAttribute("aria-label", title);
    b.addEventListener("mousedown", (e) => e.preventDefault());
    return b;
  };
  ribbon.append(
    tool("B", "Qalin (Ctrl+B)", () => ksExec("bold"), "mw-b"),
    tool("I", "Kursiv (Ctrl+I)", () => ksExec("italic"), "mw-i"),
    tool("U", "Tagiga chizish (Ctrl+U)", () => ksExec("underline"), "mw-u"),
    ksEl("span", "mw-sep"),
    tool("⯇≡", "Chapga tekislash", () => ksExec("justifyLeft")),
    tool("≡", "Markazga tekislash (Ctrl+E)", () => ksExec("justifyCenter")),
    ksEl("span", "mw-sep"),
    tool("☰•", "Markerli ro‘yxat", ksMakeList),
    tool("↕ 1,5", "Qatorlar oralig‘i 1,5 (belgilangan qatorlarga)", ksSpacing),
    tool("Aa", "Bosh harf bilan boshlash (belgilangan matn)", ksCapitalize)
  );
  mw.append(ribbon);

  const pageWrap = ksEl("div", "mw-page-wrap");
  const page = ksEl("div", "mw-page");
  page.id = "ksPage";
  page.contentEditable = "true";
  page.spellcheck = false;
  page.setAttribute("role", "textbox");
  page.setAttribute("aria-multiline", "true");
  page.setAttribute("aria-label", "Hujjat matni");
  page.innerHTML = ks.html;
  pageWrap.append(page);
  mw.append(pageWrap);

  const status = ksEl("div", "mw-status");
  status.id = "ksStatus";
  mw.append(status);

  // saqlash oynasi
  const dlg = ksEl("div", "mw-save hidden");
  dlg.id = "ksSave";
  dlg.append(ksEl("h3", "mw-save-title", "💾 Hujjatni saqlash"));
  const f1 = ksEl("label", "mw-field");
  const nameInput = ksEl("input", "mw-input");
  nameInput.id = "ksFileName";
  nameInput.autocomplete = "off";
  f1.append(ksEl("span", "", "Fayl nomi:"), nameInput);
  const f2 = ksEl("label", "mw-field");
  const typeSel = ksEl("select", "mw-input");
  typeSel.id = "ksFileType";
  [[".docx", "Word hujjati (*.docx)"], [".txt", "Oddiy matn (*.txt)"], [".pdf", "PDF (*.pdf)"]].forEach(([v, t]) => {
    const o = ksEl("option", "", t);
    o.value = v;
    typeSel.append(o);
  });
  f2.append(ksEl("span", "", "Fayl turi:"), typeSel);
  const msg = ksEl("p", "mw-save-msg");
  msg.id = "ksSaveMsg";
  const row = ksEl("div", "mw-save-row");
  row.append(ksBtn("quiz-btn", "Bekor qilish", () => dlg.classList.add("hidden")), ksBtn("quiz-btn quiz-btn-finish", "Saqlash", ksConfirmSave));
  dlg.append(f1, f2, msg, row);
  mw.append(dlg);
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      ksConfirmSave();
    }
  });

  wrap.append(mw);

  const side = ksEl("aside", "mw-side");
  side.append(ksEl("h3", "mw-side-title", "Kutiladigan natija"));
  const list = ksEl("ul", "mw-checklist");
  list.id = "ksChecklist";
  side.append(list);
  const hint = ksEl("details", "mw-hint");
  hint.append(
    ksEl("summary", "", "💡 Yordam"),
    ksEl("p", "", "Sarlavha: birinchi qatorni belgilang → «Aa» (bosh harf) → B → markazga."),
    ksEl("p", "", "Oraliq: bo‘sh qatorlarni Backspace/Delete bilan o‘chiring, so‘ng Ctrl+A → «↕ 1,5»."),
    ksEl("p", "", "Ro‘yxat: 4 ta «-» li qatorni belgilang → «☰•» (tire avtomatik olib tashlanadi)."),
    ksEl("p", "", "Saqlash: Ctrl+S → «" + KS_FILE_BASE + "», Word hujjati (*.docx).")
  );
  side.append(hint);
  const next = ksBtn("quiz-btn quiz-btn-primary mw-next", step3 ? "Natijani topshirish ✓" : "3-qadam: Saqlash →", () => {
    ks.html = page.innerHTML;
    if (step3) ksSubmit();
    else {
      ksComplete(2);
      ks.current = 3;
      ksRender();
    }
  });
  next.id = "ksNext";
  side.append(next);
  wrap.append(side);
  ksBody.append(wrap);

  const onChange = () => {
    ks.html = page.innerHTML;
    if (ks.savedHtml !== null) ks.dirty = page.innerHTML !== ks.savedHtml;
    ksUpdate();
  };
  page.addEventListener("input", onChange);
  page.addEventListener("keyup", ksUpdate);
  page.addEventListener("paste", (e) => {
    e.preventDefault();
    document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain"));
  });
  page.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    const map = { b: "bold", i: "italic", u: "underline", e: "justifyCenter", l: "justifyLeft" };
    if (map[k]) {
      e.preventDefault();
      ksExec(map[k]);
    }
  });
  document.execCommand("defaultParagraphSeparator", false, "p");
  ksUpdate();
}

function ksAfterEdit() {
  const page = document.getElementById("ksPage");
  ks.html = page.innerHTML;
  if (ks.savedHtml !== null) ks.dirty = page.innerHTML !== ks.savedHtml;
  ksUpdate();
}

function ksEnsureSelection() {
  const page = document.getElementById("ksPage");
  const sel = window.getSelection();
  if (!sel.rangeCount || !page.contains(sel.anchorNode)) {
    showToast("Avval hujjatdagi kerakli qatorni belgilang.");
    return null;
  }
  return sel;
}

function ksExec(cmd) {
  if (!ksEnsureSelection()) return;
  document.execCommand(cmd, false, null);
  ksAfterEdit();
}

function ksSelectedBlocks() {
  const page = document.getElementById("ksPage");
  const sel = ksEnsureSelection();
  if (!sel) return [];
  const range = sel.getRangeAt(0);
  const blocks = [...page.querySelectorAll("p, li")].filter((b) => range.intersectsNode(b));
  if (!blocks.length) {
    const b = sel.anchorNode.nodeType === 1 ? sel.anchorNode.closest("p, li") : sel.anchorNode.parentElement.closest("p, li");
    if (b) blocks.push(b);
  }
  return blocks;
}

function ksSpacing() {
  const blocks = ksSelectedBlocks();
  if (!blocks.length) return;
  blocks.forEach((b) => (b.style.lineHeight = "1.5"));
  showToast("↕ " + blocks.length + " ta qatorga 1,5 oraliq berildi.", 1800);
  ksAfterEdit();
}

function ksCapitalize() {
  const blocks = ksSelectedBlocks();
  if (!blocks.length) return;
  blocks.forEach((b) => {
    const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    const t = walker.nextNode();
    if (t) {
      const i = t.textContent.search(/\S/);
      if (i >= 0) t.textContent = t.textContent.slice(0, i) + t.textContent[i].toUpperCase() + t.textContent.slice(i + 1);
    }
  });
  ksAfterEdit();
}

function ksMakeList() {
  const blocks = ksSelectedBlocks().filter((b) => b.tagName === "P" && b.textContent.trim());
  if (!blocks.length) return;
  const ul = document.createElement("ul");
  blocks[0].before(ul);
  blocks.forEach((p) => {
    const li = document.createElement("li");
    if (p.style.lineHeight) li.style.lineHeight = p.style.lineHeight;
    li.textContent = p.textContent.replace(/^\s*[-–—•]\s*/, "");
    ul.append(li);
    p.remove();
  });
  window.getSelection().removeAllRanges();
  showToast("☰ Markerli ro‘yxat yaratildi.", 1800);
  ksAfterEdit();
}

function ksOpenSave(force) {
  const page = document.getElementById("ksPage");
  if (!force && ks.savedName === KS_FILE_NAME) {
    ks.savedHtml = page.innerHTML;
    ks.dirty = false;
    showToast("💾 O‘zgarishlar saqlandi.");
    ksUpdate();
    return;
  }
  const dlg = document.getElementById("ksSave");
  dlg.classList.remove("hidden");
  const input = document.getElementById("ksFileName");
  input.value = ks.savedName ? ks.savedName.replace(/\.[^.]+$/, "") : "Hujjat1";
  document.getElementById("ksFileType").value = ".docx";
  document.getElementById("ksSaveMsg").textContent = "";
  input.focus();
  input.select();
}

function ksConfirmSave() {
  const type = document.getElementById("ksFileType").value;
  const msg = document.getElementById("ksSaveMsg");
  let name = document.getElementById("ksFileName").value.trim();
  if (name.toLowerCase().endsWith(type)) name = name.slice(0, -type.length);
  if (!name) {
    msg.textContent = "Fayl nomini kiriting.";
    return;
  }
  if (type !== ".docx") {
    ks.mistakes += 1;
    msg.textContent = "✗ Hujjat Word formatida (*.docx) saqlanishi kerak.";
    ksRenderSteps();
    return;
  }
  if (name.toLowerCase() !== KS_FILE_BASE.toLowerCase()) {
    ks.mistakes += 1;
    msg.textContent =
      name.replace(/\s+/g, "_").toLowerCase() === KS_FILE_BASE.toLowerCase()
        ? "✗ Deyarli to‘g‘ri! Bo‘sh joy o‘rniga «_» belgisini ishlating."
        : "✗ Fayl nomi «" + KS_FILE_BASE + "» bo‘lishi kerak (hujjat sarlavhasiga mos).";
    ksRenderSteps();
    return;
  }
  const page = document.getElementById("ksPage");
  ks.savedName = KS_FILE_NAME;
  ks.savedHtml = page.innerHTML;
  ks.dirty = false;
  document.getElementById("ksSave").classList.add("hidden");
  document.getElementById("ksDocName").textContent = KS_FILE_NAME;
  showToast("💾 Hujjat «" + KS_FILE_NAME + "» nomi bilan saqlandi!");
  ksUpdate();
}

function ksUpdate() {
  const list = document.getElementById("ksChecklist");
  if (!list) return;
  const c = ksChecks();
  const items = [
    [c.title, "Sarlavha: «Word imkoniyatlari» — bosh harf, qalin, markazda"],
    [c.spacing, "Oraliqlar tartibli: bo‘sh qatorlar yo‘q, oraliq bir xil"],
    [c.list, "Ro‘yxat markerli, qo‘lda yozilgan «-» yo‘q"],
    [c.saved, "Hujjat «" + KS_FILE_NAME + "» nomi bilan saqlangan" + (ks.dirty ? " — o‘zgarishlar saqlanmagan!" : "")],
  ];
  list.replaceChildren();
  items.forEach(([ok, text]) => {
    const li = ksEl("li", ok ? "ok" : "");
    li.append(ksEl("span", "mw-check", ok ? "✓" : "○"), ksEl("span", "", text));
    list.append(li);
  });
  const status = document.getElementById("ksStatus");
  if (status) status.textContent = ks.savedName ? (ks.dirty ? "Saqlanmagan o‘zgarishlar bor" : "Saqlangan: " + ks.savedName) : "Saqlanmagan";

  const next = document.getElementById("ksNext");
  const fixed = c.title && c.spacing && c.list;
  if (next) next.disabled = ks.current === 3 ? !(fixed && c.saved) : !fixed;
  if (fixed && ks.completed < 2) {
    ksComplete(2);
    ksRenderSteps();
    showToast("✅ 2-qadam bajarildi: hujjat tartibga keltirildi! Endi saqlang.");
  }
}

function ksSubmit() {
  const first = !ks.submitted;
  ks.submitted = true;
  ksComplete(3);
  const stars = ksStars();
  if (first && window.playerStats) window.playerStats.xp += KS_XP;
  if (typeof completeRegion1Stage === "function") completeRegion1Stage(5, stars);
  ksRenderSteps();
  ksBody.replaceChildren();
  ksHeader("Keys yechildi", "🎉 Hujjat tartibga keltirildi!", null);
  const paper = ksEl("div", "mission-paper");
  paper.innerHTML = ks.savedHtml;
  const prev = ksEl("div", "mission-preview");
  prev.append(ksEl("div", "mission-preview-name", "📄 " + KS_FILE_NAME), paper);
  ksBody.append(prev);
  const res = ksEl("div", "quiz-result quiz-result-" + (stars === 3 ? "great" : stars === 2 ? "good" : "ok"));
  res.append(
    ksEl("div", "quiz-score mission-stars", "★".repeat(stars) + "☆".repeat(3 - stars)),
    ksEl("div", "quiz-grade", stars + " ta yulduz · +" + KS_XP + " XP"),
    ksEl("div", "quiz-result-meta", "Xatolar: " + ks.mistakes + " · Muammo aniqlandi → Word vositalari bilan bartaraf etildi → to‘g‘ri formatda saqlandi.")
  );
  ksBody.append(res);
  const row = ksEl("div", "quiz-actions");
  row.append(
    ksBtn("quiz-btn", "↻ Keysni qayta yechish", () => {
      ksResetAll();
      ksRender();
    }),
    ksBtn("quiz-btn quiz-btn-primary", "1-hudud xaritasiga →", () => {
      closeKeysGame();
      keysPage.classList.add("hidden");
      if (typeof openRegion1 === "function") openRegion1();
    })
  );
  ksBody.append(row);
  if (first) showToast("🎉 Keys-stadi yechildi! +" + KS_XP + " XP", 4000);
}

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && !keysGame.classList.contains("hidden") && document.getElementById("ksPage")) {
    e.preventDefault();
    ksOpenSave();
  }
});

/* ---------- Ulash ---------- */

if (keysPage) {
  const run = (a) => {
    switch (a) {
      case "back":
        closeKeys();
        break;
      case "map":
        keysPage.classList.add("hidden");
        if (typeof openRegion1 === "function") openRegion1();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Avval muammoni aniqlang, keyin yechim toping. «Topshiriqni bajarish»ni bosing!", 4500);
        break;
      case "method":
        showToast("📖 Keys-stadi — real vaziyatni tahlil qilib, muammoning yechimini topish metodi.", 4500);
        break;
      case "situation":
        showToast("⚠️ Vaziyat: sarlavha formatlanmagan, oraliqlar tartibsiz, ro‘yxat noto‘g‘ri, hujjat saqlanmagan.", 5000);
        break;
      case "sample":
        showToast("📄 Hujjat namunasi: «Word imkoniyatlari» — tahrirlash, formatlash, jadval, rasm.", 4500);
        break;
      case "task":
        showToast("🎯 Vazifa: 1) muammolarni aniqlang 2) Word vositalari bilan tuzating 3) to‘g‘ri formatda saqlang.", 5000);
        break;
      case "goal":
        showToast("🎯 Maqsad: tahrirlash, formatlash va saqlash ko‘nikmalarini real vaziyatda rivojlantirish.", 4500);
        break;
      case "result":
        showToast("📊 Natija: hujjat tartibli, formatlangan va «" + KS_FILE_NAME + "» deb saqlangan bo‘ladi.", 4500);
        break;
      case "start":
        openKeysGame(ks.submitted ? 3 : undefined);
        if (ks.submitted) ksSubmit();
        break;
    }
  };
  keysPage.querySelectorAll("[data-ks-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.ksAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.ksAction);
      }
    });
  });
  document.getElementById("ksClose").addEventListener("click", closeKeysGame);
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/tafakkur-keys-stadi.webp";
});
