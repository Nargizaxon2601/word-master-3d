"use strict";

/* =========================================
   3-HUDUD 21-BOSQICH: FSMU METODI
   Topshiriq: «Milliy o‘yinlar yoshlar tarbiyasida muhim ahamiyatga ega»
   1) Tanishish — jamoa munosabatini tanlaydi
   2) Tayyorlash — F, S, M, U qismlarini yozadi (har biri tekshiriladi)
   3) Himoya — raqib savoliga javob beradi
   4) Mulohaza — raqib FSMU’ni mezonlar bo‘yicha baholaydi
========================================= */

const FS_XP = 50;
const FS_THESIS = "Milliy o‘yinlar yoshlar tarbiyasida muhim ahamiyatga ega";

const fsTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#c8323c", icon: "🔴" },
];

const FS_PHASES = ["Tanishish", "Tayyorlash", "Himoya", "Mulohaza"];

/* Milliy o‘yinlar (misol qismida tanib olish uchun) */
const FS_GAMES = [
  "chillak", "lanka", "oshiq", "arqon tortish", "kurash", "ko‘pkari", "kopkari", "beshtosh", "besh tosh",
  "to‘qqiz tosh", "toqqiz tosh", "mangala", "oq terakmi", "ko‘k terak", "bekinmachoq", "quvlashmachoq",
  "arg‘imchoq", "dor o‘yini", "poyga", "chavgon", "durra", "xo‘rozlar", "topaloq", "lappak", "dumaloq",
  "belbog‘li kurash", "chim-chim", "sakrash", "uloq", "zuvillak", "varrak", "chak-chak", "yashirinmachoq",
];

const FS_PARTS = [
  { k: "F", name: "Fikr", color: "#e23b6a", lead: "Fikringizni bildiring: siz bu fikrga qanday munosabatdasiz?", starter: "Menimcha, ", min: 5,
    hint: "Kamida 5 ta so‘z. Munosabatingiz aniq bo‘lsin.", need: null },
  { k: "S", name: "Sabab", color: "#2f8fe0", lead: "Fikringiz nima uchun shunday ekanini asoslang.", starter: "Chunki ", min: 5,
    hint: "Kamida 5 ta so‘z va sabab bildiruvchi so‘z: chunki, sababi, tufayli, uchun.", need: ["chunki", "sababi", "sabab", "tufayli", "uchun", "negaki", "zero"] },
  { k: "M", name: "Misol", color: "#27a54a", lead: "Hayotiy yoki milliy o‘yinlardan misol keltiring.", starter: "Masalan, ", min: 5,
    hint: "Kamida 5 ta so‘z. Biror milliy o‘yin nomini keltiring (chillak, lanka, oshiq, kurash, arqon tortish…).", need: "game" },
  { k: "U", name: "Umumlashtirish", color: "#8a3fd1", lead: "Fikringizni yakunlab, xulosa chiqaring.", starter: "Xulosa qilib aytganda, ", min: 5,
    hint: "Kamida 5 ta so‘z va xulosa so‘zi: xulosa, demak, shunday qilib, xullas, umuman olganda.", need: ["xulosa", "demak", "shunday qilib", "xullas", "umuman", "yakunida", "natijada"] },
];

const FS_STANCES = [
  { id: "agree", icon: "👍", text: "Qo‘shilamiz" },
  { id: "partly", icon: "🤔", text: "Qisman qo‘shilamiz" },
  { id: "disagree", icon: "👎", text: "Qo‘shilmaymiz" },
];

/* Himoya savollari: raqib jamoa tanlaydi, himoyachi to‘g‘ri javobni topadi */
const FS_QUESTIONS = [
  { q: "Arqon tortish o‘yini asosan qaysi fazilatni rivojlantiradi?", o: ["Yolg‘iz ishlashni", "Jamoaviy hamjihatlikni", "Uyquchanlikni"], a: 1 },
  { q: "Chillak o‘yini qaysi qobiliyatni yaxshi rivojlantiradi?", o: ["Chaqqonlik va mo‘ljalni", "Faqat xotirani", "Rasm chizishni"], a: 0 },
  { q: "FSMU’da «S» qismi nima uchun kerak?", o: ["Misol keltirish uchun", "Fikrni asoslash uchun", "Xulosa chiqarish uchun"], a: 1 },
  { q: "Milliy o‘yinlar bolani qaysi qadriyatga yaqinlashtiradi?", o: ["Xalq urf-odatlari va an’analariga", "Faqat kompyuter o‘yinlariga", "Hech qaysisiga"], a: 0 },
  { q: "Kurash milliy o‘yinida qaysi qoida eng muhim?", o: ["Raqibni hurmat qilish va halollik", "Har qanday yo‘l bilan yutish", "Qoidasiz o‘ynash"], a: 0 },
  { q: "Umumlashtirish (U) qismida nima qilinadi?", o: ["Yangi mavzu boshlanadi", "Fikr yakunlanib, xulosa chiqariladi", "Faqat savol beriladi"], a: 1 },
];

const FS_CRITERIA = ["Fikr aniq", "Sabab asosli", "Misol mos", "Xulosa mantiqiy"];

function fsTeamData() {
  return { stance: null, text: ["", "", "", ""], tries: [0, 0, 0, 0], pts: [0, 0, 0, 0], ok: [false, false, false, false], qs: [], defense: 0 };
}

const fs = {
  phase: 1,
  doneUpTo: 0,
  team: 0,
  data: [fsTeamData(), fsTeamData()],
  part: 0,
  fb: null,
  defIdx: 0, // himoya: 0..3 (t0 q1, t1 q1, t0 q2, t1 q2)
  defPick: null,
  peer: [[false, false, false, false], [false, false, false, false]],
  scores: [0, 0],
  finished: false,
};

const fsPage = document.getElementById("fsPage");
const fsGame = document.getElementById("fsGame");
const fsBody = document.getElementById("fsBody");
const fsSteps = document.getElementById("fsSteps");

function fsEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function fsBtn(cls, text, fn) {
  const b = fsEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function fsNorm(s) {
  return s.toLowerCase().replace(/[‘’ʻʼ`'´]/g, "").replace(/\s+/g, " ");
}

function fsWordCount(s) {
  return s.trim().split(/\s+/).filter((w) => /[a-zа-яёўқғҳ]/i.test(w)).length;
}

/* Qismni tekshirish: [to‘g‘rimi, izoh] */
function fsCheckPart(i, text) {
  const p = FS_PARTS[i];
  const n = fsNorm(text);
  const wc = fsWordCount(text);
  const starter = fsNorm(p.starter).trim().replace(/,$/, "");
  const ownWords = fsWordCount(text) - fsWordCount(p.starter);
  if (wc < p.min || ownWords < 3) return [false, "Juda qisqa: " + wc + " ta so‘z. Kamida " + p.min + " ta so‘z yozing (tayyor boshlanmadan tashqari kamida 3 ta o‘z so‘zingiz)."];
  if (p.need === "game") {
    const found = FS_GAMES.find((g) => n.includes(fsNorm(g)));
    if (!found) return [false, "Misolda milliy o‘yin nomi topilmadi. Masalan: chillak, lanka, oshiq, kurash, arqon tortish, beshtosh."];
    return [true, "Misol keltirildi: «" + found + "» ✓"];
  }
  if (p.need) {
    const found = p.need.find((w) => n.includes(fsNorm(w)));
    if (!found) return [false, p.k === "S" ? "Sabab ko‘rsatilmadi. «chunki», «sababi», «tufayli» kabi so‘z bilan asoslang." : "Xulosa so‘zi yo‘q. «xulosa», «demak», «shunday qilib» kabi so‘zdan foydalaning."];
    return [true, "«" + found + "» so‘zi bilan " + (p.k === "S" ? "asoslandi" : "xulosa qilindi") + " ✓"];
  }
  if (n.trim() === starter) return [false, "Fikringizni davom ettiring."];
  return [true, "Fikr bildirildi ✓"];
}

/* ---------- Sahifa ---------- */

function openFsmu() {
  hideRegionPages();
  modal.classList.add("hidden");
  fsPage.classList.remove("hidden");
  fsRenderPage();
}

function closeFsmu() {
  fsGame.classList.add("hidden");
  fsPage.classList.add("hidden");
  if (typeof openRegion3 === "function") openRegion3();
}

function fsRenderPage() {
  fsRecount();
  [0, 1].forEach((t) => (document.getElementById("fsScore" + t).textContent = fs.scores[t] + " ball"));
  const marks = document.getElementById("fsMarks");
  marks.replaceChildren();
  [440, 632, 805, 1000].forEach((x, i) => {
    if (i + 1 > fs.doneUpTo) return;
    const b = fsEl("span", "r1-badge done", "✓");
    b.style.left = (x / 1280) * 100 + "%";
    b.style.top = (688 / 720) * 100 + "%";
    marks.append(b);
  });
  /* F-S-M-U kartalari: ikkala jamoa to‘ldirgan qismlar */
  [388, 555, 720, 890].forEach((x, i) => {
    const n = fs.data.filter((d) => d.ok[i]).length;
    if (!n) return;
    const b = fsEl("span", "fs-part-mark", n === 2 ? "🔵🔴" : fs.data[0].ok[i] ? "🔵" : "🔴");
    b.style.left = (x / 1280) * 100 + "%";
    b.style.top = (548 / 720) * 100 + "%";
    marks.append(b);
  });
  document.getElementById("fsStart").textContent = fs.finished ? "↻ Qayta" : fs.doneUpTo > 0 || fs.data[0].stance ? "▶ Davom" : "▶ Boshlash";
}

function fsReset() {
  Object.assign(fs, {
    phase: 1, doneUpTo: 0, team: 0, data: [fsTeamData(), fsTeamData()], part: 0, fb: null,
    defIdx: 0, defPick: null, peer: [[false, false, false, false], [false, false, false, false]], scores: [0, 0], finished: false,
  });
}

function fsOpenGame() {
  if (fs.finished) fsReset();
  fs.phase = Math.min(fs.doneUpTo + 1, 4);
  fsGame.classList.remove("hidden");
  fsRender();
  document.getElementById("fsClose").focus();
}

function fsNextPhase() {
  fs.doneUpTo = Math.max(fs.doneUpTo, fs.phase);
  fs.phase += 1;
  fs.team = 0;
  fs.fb = null;
  fsRenderPage();
  fsRender();
}

function fsRecount() {
  fs.scores = [0, 1].map((t) => {
    const d = fs.data[t];
    return d.pts.reduce((a, b) => a + b, 0) + d.defense + fs.peer[t].filter(Boolean).length;
  });
}

/* ---------- Chizish ---------- */

function fsRender() {
  fsRecount();
  fsSteps.replaceChildren();
  FS_PHASES.forEach((n, i) => {
    const k = i + 1;
    const done = k <= fs.doneUpTo;
    const s = fsEl("div", "mission-step" + (done ? " done" : k === fs.phase ? " current" : " locked"));
    s.append(fsEl("span", "mission-step-num", done ? "✓" : String(k)), fsEl("span", "mission-step-name", n));
    fsSteps.append(s);
  });
  fsSteps.append(fsEl("div", "mission-meta", fsTeams.map((t, i) => t.icon + " " + fs.scores[i]).join("  ·  ")));
  fsBody.replaceChildren();
  fsBody.scrollTop = 0;
  [null, fsRenderIntro, fsRenderPrep, fsRenderDefense, fsRenderPeer][fs.phase]();
}

function fsHeader(e, t, l) {
  fsBody.append(fsEl("div", "quiz-eyebrow", e));
  const h = fsEl("h2", "quiz-title", t);
  h.id = "fsTitle";
  fsBody.append(h);
  if (l) fsBody.append(fsEl("p", "quiz-lead", l));
}

function fsBanner(t, text) {
  const b = fsEl("div", "es-turn-team tbl-banner", fsTeams[t].icon + " " + fsTeams[t].name + " — " + text);
  b.style.borderColor = fsTeams[t].color;
  b.style.color = fsTeams[t].color;
  return b;
}

function fsThesis() {
  return fsEl("div", "fs-thesis", "“" + FS_THESIS + "”");
}

/* 1. Tanishish */
function fsRenderIntro() {
  fsHeader("1-bosqich · Tanishish", "Topshiriq bilan tanishing", "Fikrni o‘qing. Har bir jamoa unga munosabatini tanlaydi — keyingi bosqichda shu munosabatni F-S-M-U tartibida asoslaydi.");
  fsBody.append(fsThesis());
  const grid = fsEl("div", "fs-stances");
  [0, 1].forEach((t) => {
    const col = fsEl("div", "fs-stance-col");
    const h = fsEl("h3", "", fsTeams[t].icon + " " + fsTeams[t].name);
    h.style.color = fsTeams[t].color;
    col.append(h);
    FS_STANCES.forEach((st) => {
      const on = fs.data[t].stance === st.id;
      const b = fsBtn("sk-crit" + (on ? " on" : ""), st.icon + " " + st.text, () => {
        fs.data[t].stance = st.id;
        fsRender();
      });
      b.setAttribute("aria-pressed", on ? "true" : "false");
      col.append(b);
    });
    grid.append(col);
  });
  fsBody.append(grid);
  const row = fsEl("div", "quiz-actions");
  row.append(
    fsBtn("quiz-btn quiz-btn-primary", "Keyingi: Tayyorlash →", () => {
      if (!fs.data[0].stance || !fs.data[1].stance) return showToast("Ikkala jamoa ham munosabatini tanlasin.");
      fs.part = 0;
      fsNextPhase();
    })
  );
  fsBody.append(row);
}

/* 2. Tayyorlash */
function fsRenderPrep() {
  const t = fs.team;
  const d = fs.data[t];
  const p = FS_PARTS[fs.part];
  fsHeader("2-bosqich · Tayyorlash · " + p.k + " — " + p.name, p.lead, p.hint);
  fsBody.append(fsBanner(t, "FSMU tayyorlamoqda (" + FS_STANCES.find((s) => s.id === d.stance).text.toLowerCase() + ")"));

  const wrap = fsEl("div", "sk-work");
  const left = fsEl("div", "sk-left");
  const letter = fsEl("div", "fs-letter", p.k);
  letter.style.background = p.color;
  const ta = fsEl("textarea", "sk-input fs-text");
  ta.id = "fsInput";
  ta.rows = 4;
  ta.maxLength = 400;
  ta.value = d.text[fs.part] || p.starter;
  const counter = fsEl("p", "sk-hint", "");
  const upd = () => {
    d.text[fs.part] = ta.value;
    counter.textContent = "So‘zlar soni: " + fsWordCount(ta.value);
  };
  ta.addEventListener("input", upd);
  upd();
  const head = fsEl("div", "fs-part-head");
  head.append(letter, fsEl("strong", "", p.name));
  left.append(head, ta, counter);
  if (fs.fb) left.append(fsEl("div", "mission-feedback " + (fs.fb.ok ? "ok" : "bad"), fs.fb.text));
  wrap.append(left, fsSheet(t, fs.part));
  fsBody.append(wrap);

  const row = fsEl("div", "quiz-actions");
  if (fs.part > 0)
    row.append(
      fsBtn("quiz-btn", "← Orqaga", () => {
        fs.part -= 1;
        fs.fb = null;
        fsRender();
      })
    );
  row.append(fsBtn("quiz-btn quiz-btn-primary", "✓ Tekshirish", fsCheckCurrent));
  fsBody.append(row);
  setTimeout(() => {
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }, 0);
}

function fsCheckCurrent() {
  const t = fs.team;
  const d = fs.data[t];
  const i = fs.part;
  if (d.ok[i]) return fsAdvance();
  d.tries[i] += 1;
  const [ok, msg] = fsCheckPart(i, d.text[i]);
  if (!ok) {
    fs.fb = { ok: false, text: "❌ " + msg };
    return fsRender();
  }
  d.ok[i] = true;
  d.pts[i] = d.tries[i] === 1 ? 2 : 1;
  showToast("✅ " + FS_PARTS[i].name + ": " + msg + " +" + d.pts[i], 2800);
  fsAdvance();
}

function fsAdvance() {
  fs.fb = null;
  if (fs.part < 3) fs.part += 1;
  else if (fs.team === 0) {
    fs.team = 1;
    fs.part = 0;
    showToast("🔵 Word ustalari FSMU’ni tayyorladi! Endi 🔴 ZUKO yordamchilari navbati.", 4000);
  } else {
    fs.doneUpTo = Math.max(fs.doneUpTo, 2);
    fs.phase = 3;
    fs.team = 0;
    fs.defIdx = 0;
    fs.defPick = null;
  }
  fsRenderPage();
  fsRender();
}

/* Jamoa FSMU varag‘i */
function fsSheet(t, upTo) {
  const sheet = fsEl("div", "sk-sheet");
  sheet.style.borderTopColor = fsTeams[t].color;
  sheet.append(fsEl("div", "sk-sheet-title", "FSMU · " + fsTeams[t].name));
  FS_PARTS.forEach((p, i) => {
    if (upTo !== undefined && i >= upTo) return;
    const line = fsEl("div", "fs-line");
    const l = fsEl("span", "sk-line-num", p.k);
    l.style.background = p.color;
    line.append(l, fsEl("span", "", fs.data[t].text[i].trim() || "…"));
    sheet.append(line);
  });
  return sheet;
}

/* 3. Himoya */
function fsDefOrder() {
  // [himoyachi jamoa, savol indeksi]
  return [[0, 0], [1, 1], [0, 2], [1, 3]];
}

function fsQuestionFor(i) {
  const pool = [[0, 3, 4], [1, 4, 0], [2, 5, 1], [5, 2, 3]][i];
  return pool;
}

function fsRenderDefense() {
  const order = fsDefOrder();
  const [def] = order[fs.defIdx];
  const asker = 1 - def;
  const d = fs.data[def];
  fsHeader("3-bosqich · Himoya (" + (fs.defIdx + 1) + "/4)", "Taqdimotni himoya qiling", "Jamoa FSMU’sini o‘qiydi. Raqib jamoa savol tanlaydi, himoyachilar to‘g‘ri javobni topadi: +2 ball.");
  const wrap = fsEl("div", "sk-work");
  const left = fsEl("div", "sk-left");
  left.append(fsBanner(def, "himoya qilmoqda"));
  const qi = d.qs[d.qs.length - 1];
  const waiting = d.qs.length < (fs.defIdx < 2 ? 1 : 2);
  if (waiting) {
    left.append(fsEl("p", "sk-hint", fsTeams[asker].icon + " " + fsTeams[asker].name + ", savolni tanlang:"));
    fsQuestionFor(fs.defIdx).forEach((q) => {
      const used = fs.data[def].qs.includes(q);
      const b = fsBtn("fs-q", "❓ " + FS_QUESTIONS[q].q, () => {
        d.qs.push(q);
        fs.defPick = null;
        fsRender();
      });
      b.disabled = used;
      left.append(b);
    });
  } else {
    const Q = FS_QUESTIONS[qi];
    left.append(fsEl("p", "fs-asked", "❓ " + Q.q));
    Q.o.forEach((o, i) => {
      const cls = fs.defPick === null ? "" : i === Q.a ? " correct" : i === fs.defPick ? " wrong" : "";
      const b = fsBtn("quiz-option" + cls, o, () => {
        if (fs.defPick !== null) return;
        fs.defPick = i;
        if (i === Q.a) d.defense += 2;
        fsRenderPage();
        fsRender();
      });
      left.append(b);
    });
    if (fs.defPick !== null) {
      const ok = fs.defPick === Q.a;
      left.append(fsEl("div", "mission-feedback " + (ok ? "ok" : "bad"), ok ? "✅ Himoya muvaffaqiyatli! +2 ball" : "❌ To‘g‘ri javob: " + Q.o[Q.a]));
    }
  }
  wrap.append(left, fsSheet(def));
  fsBody.append(wrap);
  if (fs.defPick !== null && !waiting) {
    const row = fsEl("div", "quiz-actions");
    row.append(
      fsBtn("quiz-btn quiz-btn-primary", fs.defIdx < 3 ? "Keyingi savol →" : "Keyingi: Mulohaza →", () => {
        fs.defPick = null;
        if (fs.defIdx < 3) {
          fs.defIdx += 1;
          fsRender();
        } else fsNextPhase();
      })
    );
    fsBody.append(row);
  }
}

/* 4. Mulohaza (o‘zaro baholash) */
function fsRenderPeer() {
  fsHeader("4-bosqich · Savol-javob va mulohaza", "Raqib FSMU’sini baholang", "Har bir jamoa raqibning FSMU’sini 4 mezon bo‘yicha baholaydi: har bir belgilangan mezon +1 ball.");
  const grid = fsEl("div", "sk-present");
  [0, 1].forEach((t) => {
    const col = fsEl("div", "sk-col");
    const h = fsEl("h3", "", fsTeams[t].icon + " " + fsTeams[t].name);
    h.style.color = fsTeams[t].color;
    col.append(h, fsSheet(t));
    const judge = 1 - t;
    const box = fsEl("div", "sk-judge");
    box.append(fsEl("p", "sk-hint", fsTeams[judge].icon + " " + fsTeams[judge].name + " baholaydi:"));
    FS_CRITERIA.forEach((c, i) => {
      const on = fs.peer[t][i];
      const b = fsBtn("sk-crit" + (on ? " on" : ""), (on ? "☑ " : "☐ ") + c, () => {
        fs.peer[t][i] = !fs.peer[t][i];
        fsRenderPage();
        fsRender();
      });
      b.setAttribute("aria-pressed", on ? "true" : "false");
      box.append(b);
    });
    col.append(box, fsBtn("quiz-btn sk-dl", "📄 Word’ga yuklab olish", () => fsDownload(t)));
    grid.append(col);
  });
  fsBody.append(grid);
  const row = fsEl("div", "quiz-actions");
  row.append(fsBtn("quiz-btn quiz-btn-finish", "🏁 Natijani ko‘rish", fsRenderResult));
  fsBody.append(row);
}

function fsDownload(t) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const d = fs.data[t];
  const html =
    "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'><title>FSMU</title></head>" +
    "<body style=\"font-family:Calibri,Arial;font-size:14pt\">" +
    "<h1 style=\"text-align:center;color:#2b579a\">FSMU metodi</h1>" +
    "<p style=\"text-align:center\"><i>“" + esc(FS_THESIS) + "”</i></p>" +
    "<p>Jamoa: <b>" + esc(fsTeams[t].name) + "</b> · Munosabat: " + esc(FS_STANCES.find((s) => s.id === d.stance).text) + "</p>" +
    "<table border='1' cellpadding='8' style='border-collapse:collapse;width:100%'>" +
    FS_PARTS.map((p, i) => "<tr><td style='width:25%;font-weight:bold;color:" + p.color + "'>" + p.k + " — " + p.name + "</td><td>" + esc(d.text[i].trim()) + "</td></tr>").join("") +
    "</table></body></html>";
  const blob = new Blob(["﻿", html], { type: "application/msword" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "fsmu-" + (t === 0 ? "word-ustalari" : "zuko-yordamchilari") + ".doc";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  showToast("📄 FSMU Word faylga saqlandi.");
}

function fsRenderResult() {
  fsRecount();
  fs.doneUpTo = 4;
  fsRenderPage();
  fsSteps.querySelectorAll(".mission-step").forEach((s) => {
    s.className = "mission-step done";
    s.querySelector(".mission-step-num").textContent = "✓";
  });
  fsBody.replaceChildren();
  const [a, b] = fs.scores;
  const w = a === b ? -1 : a > b ? 0 : 1;
  fsHeader("Natija", w < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + fsTeams[w].name + "»", fsTeams.map((t, i) => t.icon + " " + t.name + ": " + fs.scores[i] + " / 16 ball").join("   ·   "));
  [0, 1].forEach((t) => {
    const d = fs.data[t];
    fsBody.append(fsEl("h3", "quiz-subtitle", fsTeams[t].icon + " " + fsTeams[t].name));
    FS_PARTS.forEach((p, i) => {
      const line = fsEl("div", "bm-res " + (d.pts[i] === 2 ? "ok" : "bad"));
      line.textContent = p.k + " — " + p.name + ": " + (d.pts[i] === 2 ? "birinchi urinishda to‘g‘ri (+2)" : "tuzatildi (+1)");
      fsBody.append(line);
    });
    const dl = fsEl("div", "bm-res " + (d.defense === 4 ? "ok" : "bad"), "Himoya: " + d.defense / 2 + " / 2 savolga to‘g‘ri javob (+" + d.defense + ")");
    const n = fs.peer[t].filter(Boolean).length;
    const pl = fsEl("div", "bm-res " + (n >= 3 ? "ok" : "bad"), "Raqib bahosi: " + (n ? FS_CRITERIA.filter((_, i) => fs.peer[t][i]).join(", ") : "mezon belgilanmadi") + " (+" + n + ")");
    fsBody.append(dl, pl);
  });
  const total = a + b;
  const stars = total >= 26 ? 3 : total >= 18 ? 2 : 1;
  const row = fsEl("div", "quiz-actions");
  row.append(
    fsBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
      const first = !fs.finished;
      fs.finished = true;
      if (first && window.playerStats) window.playerStats.xp += FS_XP;
      if (typeof completeRegion3Stage === "function") completeRegion3Stage(21, stars);
      fsGame.classList.add("hidden");
      fsRenderPage();
      if (first) showToast("🎉 FSMU yakunlandi! " + "★".repeat(stars) + " · +" + FS_XP + " XP. 22-bosqich ochildi!", 5000);
    })
  );
  fsBody.append(row);
}

/* ---------- Ulash ---------- */

if (fsPage) {
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: Berilgan fikrni tahlil qilib, o‘z munosabatingizni F–S–M–U tartibida asoslang!",
      steps: "📋 FSMU: F — Fikr bildiring · S — Sababini asoslang · M — Misol keltiring · U — Umumlashtirib, xulosa chiqaring.",
      F: "💡 F — Fikr: o‘z munosabatingizni bildiring. Boshlanma: «Menimcha, …»",
      S: "⚙️ S — Sabab: fikringizni asoslang. Boshlanma: «Chunki …»",
      M: "🔍 M — Misol: hayotiy yoki milliy o‘yinlardan misol. Boshlanma: «Masalan, …»",
      U: "📈 U — Umumlashtirish: xulosa chiqaring. Boshlanma: «Xulosa qilib aytganda, …»",
      board: "🎲 To‘qqiz tosh (mangala) — hisob-kitob va mantiqni o‘stiruvchi qadimiy milliy o‘yin.",
      rope: "🪢 Arqon tortish — kuch va jamoaviy hamjihatlikni talab qiladigan milliy o‘yin.",
      team0: "🔵 Word ustalari: " + fs.scores[0] + " ball.",
      team1: "🔴 ZUKO yordamchilari: " + fs.scores[1] + " ball.",
    };
    if (a === "back") return closeFsmu();
    if (a === "task" || a.startsWith("phase")) return fsOpenGame();
    showToast(msgs[a], 4500);
  };
  fsPage.querySelectorAll("[data-fs-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.fsAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.fsAction);
      }
    });
  });
  document.getElementById("fsStart").addEventListener("click", fsOpenGame);
  document.getElementById("fsClose").addEventListener("click", () => {
    fsGame.classList.add("hidden");
    fsRenderPage();
  });
  if (typeof region3StagePages === "object") region3StagePages[21] = openFsmu;
  fsRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-3-fsmu.webp";
});
