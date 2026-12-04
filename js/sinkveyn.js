"use strict";

/* =========================================
   2-HUDUD 19-BOSQICH: SINKVEYN METODI
   Har bir jamoa «Microsoft Word» mavzusida 5 qatorli sinkveyn tuzadi:
   1) 1 ta ot  2) 2 ta sifat  3) 3 ta fe’l  4) 4 so‘zli jumla  5) 1 so‘z xulosa
   So‘z turlari haqiqatan tekshiriladi. Oxirida jamoalar sinkveynlarini
   taqdim etadi va bir-birini mezonlar bo‘yicha baholaydi.
   Sinkveynni Word (.doc) fayl sifatida yuklab olish mumkin.
========================================= */

const SK_XP = 40;

const skTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#c8323c", icon: "🔴" },
];

/* So‘z banki: t — so‘z turkumi */
const skBank = [
  { w: "Word", t: "ot" },
  { w: "Hujjat", t: "ot" },
  { w: "Matn muharriri", t: "ot" },
  { w: "qulay", t: "sifat" },
  { w: "foydali", t: "sifat" },
  { w: "zamonaviy", t: "sifat" },
  { w: "ko‘p funksiyali", t: "sifat" },
  { w: "tezkor", t: "sifat" },
  { w: "oson", t: "sifat" },
  { w: "yozadi", t: "fel" },
  { w: "tahrirlaydi", t: "fel" },
  { w: "formatlaydi", t: "fel" },
  { w: "saqlaydi", t: "fel" },
  { w: "chop etadi", t: "fel" },
  { w: "bezaydi", t: "fel" },
  { w: "tez", t: "ravish" },
  { w: "chiroyli", t: "ravish" },
];

const SK_TYPE_NAME = { ot: "ot", sifat: "sifat", fel: "fe’l", ravish: "ravish" };

const SK_ROWS = [
  { n: 1, name: "1 ta ot", need: "ot", count: 1, lead: "Mavzu nomini bildiruvchi 1 ta OT tanlang (Kim? Nima?)." },
  { n: 2, name: "2 ta sifat", need: "sifat", count: 2, lead: "Mavzuning belgilarini bildiruvchi 2 ta SIFAT tanlang (Qanday?)." },
  { n: 3, name: "3 ta fe’l", need: "fel", count: 3, lead: "Mavzuga oid harakatlarni bildiruvchi 3 ta FE’L tanlang (Nima qiladi?)." },
  { n: 4, name: "4 so‘zli jumla", lead: "Mavzu haqidagi fikringizni aynan 4 ta so‘zdan iborat jumla bilan yozing." },
  { n: 5, name: "1 so‘z xulosa", lead: "Mavzuni umumlashtiruvchi 1 ta so‘z yozing (sinonim yoki xulosa)." },
];

const SK_CRITERIA = ["Mavzuga mos", "Ijodiy va qiziqarli", "Imlosi to‘g‘ri"];

function skEmpty() {
  return { ot: [], sifat: [], fel: [], jumla: "", xulosa: "", pts: [0, 0, 0, 0, 0], tries: [0, 0, 0, 0, 0] };
}

const sk = {
  team: 0,
  row: 1, // 1..5, 6 = taqdimot
  data: [skEmpty(), skEmpty()],
  pick: [],
  peer: [[false, false, false], [false, false, false]], // peer[t] — t jamoaning sinkveyniga raqib bahosi
  scores: [0, 0],
  view: 0, // sahifadagi blankada ko‘rsatiladigan jamoa
  finished: false,
  feedback: null,
};

const skPage = document.getElementById("skPage");
const skGame = document.getElementById("skGame");
const skBody = document.getElementById("skBody");
const skSteps = document.getElementById("skSteps");

function skEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function skBtn(cls, text, fn) {
  const b = skEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function skWords(s) {
  return s.trim().split(/\s+/).filter((w) => /[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ‘’ʻʼ']/.test(w));
}

function skLines(t) {
  const d = sk.data[t];
  return [d.ot.join(""), d.sifat.join(", "), d.fel.join(", "), d.jumla.trim(), d.xulosa.trim()];
}

function skTeamDone(t) {
  return sk.data[t].xulosa.trim() !== "";
}

/* ---------- Sahifa ---------- */

function openSinkveyn() {
  hideRegionPages();
  modal.classList.add("hidden");
  skPage.classList.remove("hidden");
  skRenderPage();
}

function closeSinkveyn() {
  skGame.classList.add("hidden");
  skPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

/* Blankadagi kataklar (1280 × 720) */
const SK_SLOTS = [
  [[678, 333, 234, 36]],
  [[643, 378, 144, 36], [798, 378, 154, 36]],
  [[638, 422, 100, 36], [746, 422, 96, 36], [853, 422, 100, 36]],
  [[643, 468, 310, 37]],
  [[678, 516, 234, 36]],
];

function skRenderPage() {
  [0, 1].forEach((t) => (document.getElementById("skScore" + t).textContent = sk.scores[t] + " ball"));
  const fill = document.getElementById("skFill");
  fill.replaceChildren();
  const d = sk.data[sk.view];
  const vals = [d.ot, d.sifat, d.fel, [d.jumla.trim()], [d.xulosa.trim()]];
  SK_SLOTS.forEach((slots, r) => {
    slots.forEach(([x, y, w, h], i) => {
      const v = vals[r][i];
      if (!v) return;
      const box = skEl("div", "sk-slot", v);
      box.style.left = (x / 1280) * 100 + "%";
      box.style.top = (y / 720) * 100 + "%";
      box.style.width = (w / 1280) * 100 + "%";
      box.style.height = (h / 720) * 100 + "%";
      box.style.color = skTeams[sk.view].color;
      fill.append(box);
    });
  });
  const lbl = document.getElementById("skViewLabel");
  const any = skTeamDone(0) || skTeamDone(1) || sk.data[sk.view].ot.length;
  lbl.textContent = any ? skTeams[sk.view].icon + " " + skTeams[sk.view].name : "";
  lbl.style.display = any ? "" : "none";
  document.getElementById("skStart").textContent = sk.finished ? "↻ Qayta" : sk.data[0].ot.length ? "▶ Davom" : "▶ Boshlash";
}

function skReset() {
  sk.team = 0;
  sk.row = 1;
  sk.data = [skEmpty(), skEmpty()];
  sk.pick = [];
  sk.peer = [[false, false, false], [false, false, false]];
  sk.scores = [0, 0];
  sk.view = 0;
  sk.finished = false;
  sk.feedback = null;
}

function skOpenGame() {
  if (sk.finished) skReset();
  sk.feedback = null;
  skGame.classList.remove("hidden");
  skRender();
  document.getElementById("skClose").focus();
}

/* ---------- Chizish ---------- */

function skRender() {
  skSteps.replaceChildren();
  const names = SK_ROWS.map((r) => r.name).concat("Taqdimot");
  names.forEach((n, i) => {
    const k = i + 1;
    const done = k < sk.row;
    const s = skEl("div", "mission-step" + (done ? " done" : k === sk.row ? " current" : " locked"));
    s.append(skEl("span", "mission-step-num", done ? "✓" : String(k)), skEl("span", "mission-step-name", n));
    skSteps.append(s);
  });
  skSteps.append(skEl("div", "mission-meta", skTeams.map((t, i) => t.icon + " " + sk.scores[i]).join("  ·  ")));
  skBody.replaceChildren();
  skBody.scrollTop = 0;
  if (sk.row <= 5) skRenderRow();
  else skRenderPresent();
}

function skHeader(e, t, l) {
  skBody.append(skEl("div", "quiz-eyebrow", e));
  const h = skEl("h2", "quiz-title", t);
  h.id = "skTitle";
  skBody.append(h);
  if (l) skBody.append(skEl("p", "quiz-lead", l));
}

function skBanner(t, text) {
  const b = skEl("div", "es-turn-team tbl-banner", skTeams[t].icon + " " + skTeams[t].name + " — " + text);
  b.style.borderColor = skTeams[t].color;
  b.style.color = skTeams[t].color;
  return b;
}

/* Hozirgacha tuzilgan sinkveyn (Word varag‘i ko‘rinishida) */
function skSheet(t, upTo) {
  const sheet = skEl("div", "sk-sheet");
  sheet.style.borderTopColor = skTeams[t].color;
  sheet.append(skEl("div", "sk-sheet-title", "Microsoft Word"));
  skLines(t).forEach((line, i) => {
    if (i + 1 > upTo) return;
    const p = skEl("div", "sk-line sk-line" + (i + 1));
    p.append(skEl("span", "sk-line-num", String(i + 1)), skEl("span", "sk-line-text", line || "…"));
    sheet.append(p);
  });
  return sheet;
}

function skRenderRow() {
  const r = SK_ROWS[sk.row - 1];
  const t = sk.team;
  skHeader(sk.row + "-qator · " + r.name, "«Microsoft Word» sinkveyni", r.lead);
  skBody.append(skBanner(t, "sinkveyn tuzmoqda"));

  const wrap = skEl("div", "sk-work");
  const left = skEl("div", "sk-left");
  wrap.append(left, skSheet(t, sk.row - 1));
  skBody.append(wrap);

  if (r.need) {
    left.append(skEl("p", "sk-hint", "So‘z bankidan " + r.count + " ta so‘z tanlang (" + sk.pick.length + "/" + r.count + "):"));
    const bank = skEl("div", "sk-bank");
    const used = [...sk.data[t].ot, ...sk.data[t].sifat, ...sk.data[t].fel];
    skBank.forEach((b, i) => {
      if (used.includes(b.w)) return;
      const on = sk.pick.includes(i);
      const wrong = sk.feedback && sk.feedback.bad && sk.feedback.bad.includes(i);
      const chip = skBtn("sk-chip" + (on ? " on" : "") + (wrong ? " wrong" : ""), b.w, () => {
        sk.feedback = null;
        if (on) sk.pick = sk.pick.filter((x) => x !== i);
        else if (sk.pick.length < r.count) sk.pick.push(i);
        else showToast("Bu qatorga faqat " + r.count + " ta so‘z kerak.");
        skRender();
      });
      chip.setAttribute("aria-pressed", on ? "true" : "false");
      bank.append(chip);
    });
    left.append(bank);
  } else {
    const isJ = sk.row === 4;
    const inp = skEl("input", "sk-input");
    inp.type = "text";
    inp.id = "skInput";
    inp.maxLength = 80;
    inp.placeholder = isJ ? "Masalan: Word ishimizni ancha osonlashtiradi" : "Masalan: Yordamchi";
    inp.value = sk.draft || "";
    const counter = skEl("p", "sk-hint", "");
    const upd = () => {
      sk.draft = inp.value;
      const c = skWords(inp.value).length;
      counter.textContent = "So‘zlar soni: " + c + " / " + (isJ ? 4 : 1);
      counter.classList.toggle("ok", c === (isJ ? 4 : 1));
    };
    inp.addEventListener("input", upd);
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") skCheck();
    });
    upd();
    left.append(inp, counter);
    const ideas = isJ
      ? ["Word matnni chiroyli bezaydi", "Hujjat yaratish juda oson", "Word har kuni kerak bo‘ladi"]
      : ["Yordamchi", "Muharrir", "Ijod", "Bilim"];
    const ib = skEl("div", "sk-ideas");
    ib.append(skEl("span", "", "💡 G‘oya: "));
    ideas.forEach((s) =>
      ib.append(
        skBtn("sk-idea", s, () => {
          inp.value = s;
          upd();
          inp.focus();
        })
      )
    );
    left.append(ib);
    setTimeout(() => inp.focus(), 0);
  }

  if (sk.feedback) {
    const f = skEl("div", "mission-feedback " + (sk.feedback.ok ? "ok" : "bad"), sk.feedback.text);
    left.append(f);
  }

  const row = skEl("div", "quiz-actions");
  row.append(skBtn("quiz-btn quiz-btn-primary", "✓ Tekshirish", skCheck));
  skBody.append(row);
}

function skCheck() {
  const r = SK_ROWS[sk.row - 1];
  const t = sk.team;
  const d = sk.data[t];
  if (r.need) {
    if (sk.pick.length !== r.count) {
      sk.feedback = { ok: false, text: "Yana " + (r.count - sk.pick.length) + " ta so‘z tanlang." };
      return skRender();
    }
    const bad = sk.pick.filter((i) => skBank[i].t !== r.need);
    d.tries[sk.row - 1] += 1;
    if (bad.length) {
      sk.feedback = {
        ok: false,
        bad,
        text:
          "❌ " +
          bad.map((i) => "«" + skBank[i].w + "» — " + SK_TYPE_NAME[skBank[i].t]).join(", ") +
          ". Bu qatorga " + SK_TYPE_NAME[r.need] + " kerak. Qizil so‘zni almashtiring.",
      };
      sk.pick = sk.pick.filter((i) => !bad.includes(i));
      return skRender();
    }
    d[r.need] = sk.pick.map((i) => skBank[i].w);
  } else {
    const isJ = sk.row === 4;
    const val = (sk.draft || "").trim();
    const c = skWords(val).length;
    const need = isJ ? 4 : 1;
    d.tries[sk.row - 1] += 1;
    if (c !== need) {
      sk.feedback = { ok: false, text: "❌ Siz " + c + " ta so‘z yozdingiz. Bu qatorda aynan " + need + " ta so‘z bo‘lishi kerak." };
      return skRender();
    }
    if (isJ) d.jumla = val;
    else d.xulosa = val;
  }
  d.pts[sk.row - 1] = d.tries[sk.row - 1] === 1 ? 2 : 1;
  sk.pick = [];
  sk.draft = "";
  sk.view = t;
  skRecount();
  showToast((d.pts[sk.row - 1] === 2 ? "✅ Birinchi urinishda to‘g‘ri! +2" : "✅ To‘g‘ri! +1") + " · " + sk.row + "-qator tayyor.", 2500);
  sk.feedback = null;
  if (sk.row < 5) sk.row += 1;
  else if (t === 0) {
    sk.team = 1;
    sk.row = 1;
    showToast("🔵 Word ustalari sinkveyni tayyor! Endi 🔴 ZUKO yordamchilari navbati.", 4000);
  } else sk.row = 6;
  skRenderPage();
  skRender();
}

function skRecount() {
  sk.scores = [0, 1].map((t) => sk.data[t].pts.reduce((a, b) => a + b, 0) + sk.peer[t].filter(Boolean).length * 2);
}

/* ---------- Word faylga yuklab olish ---------- */

function skDownload(t) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const lines = skLines(t);
  const html =
    "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'><title>Sinkveyn</title></head>" +
    "<body style=\"font-family:Calibri,Arial;font-size:16pt\">" +
    "<h1 style=\"text-align:center;color:#2b579a\">Sinkveyn: «Microsoft Word»</h1>" +
    "<p style=\"text-align:center;font-size:12pt\">Jamoa: " + esc(skTeams[t].name) + "</p>" +
    lines.map((l, i) => "<p style=\"text-align:center\"><b>" + (i + 1) + ".</b> " + esc(l) + "</p>").join("") +
    "</body></html>";
  const blob = new Blob(["﻿", html], { type: "application/msword" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sinkveyn-" + (t === 0 ? "word-ustalari" : "zuko-yordamchilari") + ".doc";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  showToast("📄 Sinkveyn Word faylga saqlandi.");
}

/* ---------- 6. Taqdimot va o‘zaro baholash ---------- */

function skRenderPresent() {
  skHeader("Taqdimot · o‘zaro baholash", "Sinkveynlarni taqdim eting", "Har bir jamoa sinkveynini ovoz chiqarib o‘qiydi. Raqib jamoa mezonlar bo‘yicha baholaydi: har bir belgilangan mezon +2 ball.");
  const grid = skEl("div", "sk-present");
  [0, 1].forEach((t) => {
    const col = skEl("div", "sk-col");
    col.append(skEl("h3", "", skTeams[t].icon + " " + skTeams[t].name));
    col.firstChild.style.color = skTeams[t].color;
    col.append(skSheet(t, 5));
    const judge = 1 - t;
    const box = skEl("div", "sk-judge");
    box.append(skEl("p", "sk-hint", skTeams[judge].icon + " " + skTeams[judge].name + " baholaydi:"));
    SK_CRITERIA.forEach((c, i) => {
      const on = sk.peer[t][i];
      const b = skBtn("sk-crit" + (on ? " on" : ""), (on ? "☑ " : "☐ ") + c, () => {
        sk.peer[t][i] = !sk.peer[t][i];
        skRecount();
        skRenderPage();
        skRender();
      });
      b.setAttribute("aria-pressed", on ? "true" : "false");
      box.append(b);
    });
    col.append(box, skBtn("quiz-btn sk-dl", "📄 Word’ga yuklab olish", () => skDownload(t)));
    grid.append(col);
  });
  skBody.append(grid);
  const row = skEl("div", "quiz-actions");
  row.append(skBtn("quiz-btn quiz-btn-finish", "🏁 Natijani ko‘rish", skRenderResult));
  skBody.append(row);
}

function skRenderResult() {
  skRecount();
  skSteps.querySelectorAll(".mission-step").forEach((s) => {
    s.className = "mission-step done";
    s.querySelector(".mission-step-num").textContent = "✓";
  });
  skBody.replaceChildren();
  const [a, b] = sk.scores;
  const w = a === b ? -1 : a > b ? 0 : 1;
  skHeader("Natija", w < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + skTeams[w].name + "»", skTeams.map((t, i) => t.icon + " " + t.name + ": " + sk.scores[i] + " / 16 ball").join("   ·   "));
  [0, 1].forEach((t) => {
    const d = sk.data[t];
    skBody.append(skEl("h3", "quiz-subtitle", skTeams[t].icon + " " + skTeams[t].name));
    SK_ROWS.forEach((r, i) => {
      const line = skEl("div", "bm-res " + (d.pts[i] === 2 ? "ok" : "bad"));
      line.textContent = r.n + ". " + r.name + ": " + skLines(t)[i] + " — " + (d.pts[i] === 2 ? "birinchi urinishda to‘g‘ri (+2)" : "tuzatildi (+1)");
      skBody.append(line);
    });
    const n = sk.peer[t].filter(Boolean).length;
    const pl = skEl("div", "bm-res " + (n >= 2 ? "ok" : "bad"));
    pl.textContent = "Raqib bahosi: " + (n ? SK_CRITERIA.filter((_, i) => sk.peer[t][i]).join(", ") : "mezon belgilanmadi") + " (+" + n * 2 + ")";
    skBody.append(pl);
  });
  const total = a + b;
  const stars = total >= 26 ? 3 : total >= 18 ? 2 : 1;
  const row = skEl("div", "quiz-actions");
  row.append(
    skBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
      const first = !sk.finished;
      sk.finished = true;
      if (first && window.playerStats) window.playerStats.xp += SK_XP;
      if (typeof completeRegion2Stage === "function") completeRegion2Stage(19, stars);
      skGame.classList.add("hidden");
      skRenderPage();
      if (first) showToast("🎉 Sinkveyn yakunlandi! " + "★".repeat(stars) + " · +" + SK_XP + " XP. 20-bosqich ochildi!", 5000);
    })
  );
  skBody.append(row);
}

/* ---------- Ulash ---------- */

if (skPage) {
  const rowTips = [
    "1-qator: 1 ta OT — mavzu nomi. Masalan: «Word».",
    "2-qator: 2 ta SIFAT — mavzuning belgilari. Masalan: «qulay, zamonaviy».",
    "3-qator: 3 ta FE’L — mavzuga oid harakatlar. Masalan: «yozadi, tahrirlaydi, saqlaydi».",
    "4-qator: 4 ta so‘zdan iborat jumla — mavzu haqidagi fikr.",
    "5-qator: 1 ta so‘z — umumlashtiruvchi xulosa (sinonim). Masalan: «Yordamchi».",
  ];
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: Sinkveyn — 5 qatorli she’r! Har bir qatorda so‘z turkumi va so‘zlar soni qat’iy belgilangan.",
      method: "📚 Sinkveyn — mavzu bo‘yicha fikrni 5 qatorda qisqa, mazmunli va ijodiy ifodalash metodi.",
      team0: null,
      team1: null,
    };
    if (a === "back") return closeSinkveyn();
    if (a === "form" || a === "task") return skOpenGame();
    if (a === "team0" || a === "team1") {
      sk.view = a === "team0" ? 0 : 1;
      skRenderPage();
      return showToast(skTeams[sk.view].icon + " " + skTeams[sk.view].name + ": " + sk.scores[sk.view] + " ball. Blankada shu jamoa sinkveyni ko‘rsatildi.", 3500);
    }
    if (a.startsWith("row")) return showToast(rowTips[Number(a.slice(3)) - 1], 4500);
    showToast(msgs[a], 4500);
  };
  skPage.querySelectorAll("[data-sk-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.skAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.skAction);
      }
    });
  });
  document.getElementById("skStart").addEventListener("click", skOpenGame);
  document.getElementById("skClose").addEventListener("click", () => {
    skGame.classList.add("hidden");
    skRenderPage();
  });
  if (typeof region2StagePages === "object") region2StagePages[19] = openSinkveyn;
  skRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-sinkveyn.webp";
});
