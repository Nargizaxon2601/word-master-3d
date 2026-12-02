"use strict";

/* =========================================
   2-HUDUD 11-BOSQICH: TBL (Team-Based Learning) METODI
   1) Individual test (iRAT)  2) Jamoaviy muhokama (tRAT, urinishlar bilan)
   3) Amaliy vazifa (Word’da tartibli hujjat)  4) Taqdimot (o‘zaro baholash)
   5) Baholash (natija va g‘olib)
========================================= */

const TBL_XP = 50;

const tblTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#8a3fd1", icon: "🟣" },
];

const tblQuestions = [
  { q: "Bir nechta kishi bitta hujjat ustida ishlaganda Word’da o‘zgarishlarni kuzatish uchun qaysi rejim yoqiladi?", options: ["Tuzatishlarni kuzatish (Track Changes)", "O‘qish rejimi", "Butun ekran", "Chop etish ko‘rinishi"], answer: 0 },
  { q: "Hujjatdagi matnga sharh (fikr) qoldirish uchun qaysi buyruq ishlatiladi?", options: ["Sahifa raqami", "Izoh (Comment)", "Kolontitul", "WordArt"], answer: 1 },
  { q: "Jamoa a’zolari ro‘yxatini tartibli ko‘rsatish uchun nima qulay?", options: ["Har birini alohida sahifaga yozish", "Markerli yoki raqamli ro‘yxat", "Faqat katta shrift", "Rasm qo‘yish"], answer: 1 },
  { q: "Hujjatni boshqalar bilan birga tahrirlash uchun u qayerda saqlanadi?", options: ["Faqat fleshkada", "Bulutda (OneDrive / Google Drive)", "Qog‘ozda", "Savatda"], answer: 1 },
  { q: "Jamoaviy hujjatning sarlavhasi odatda qanday formatlanadi?", options: ["Kichik, chapda", "Qalin va markazda", "Qiya va o‘ngda", "Formatlanmaydi"], answer: 1 },
];

const TBL_PHASES = ["Individual test", "Jamoaviy muhokama", "Amaliy vazifa", "Taqdimot", "Baholash"];

/* Har bir faza uchun maksimal ball: iRAT 5×2=10, tRAT 5×4=20, amaliy 10, taqdimot 10 */
const tbl = {
  phase: 1,
  team: 0,
  qIndex: 0,
  irat: [[], []],
  trat: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]],
  tratTries: [[], []],
  doc: ["", ""],
  docScore: [0, 0],
  peer: [0, 0], // jamoa i ning olgan bahosi (1–5)
  doneUpTo: 0,
  finished: false,
};

const tblPage = document.getElementById("tblPage");
const tblGame = document.getElementById("tblGame");
const tblBody = document.getElementById("tblBody");
const tblSteps = document.getElementById("tblSteps");

function tEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function tBtn(cls, text, fn) {
  const b = tEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function tblIrat(t) {
  return tbl.irat[t].filter((a, i) => a === tblQuestions[i].answer).length * 2;
}

function tblTrat(t) {
  return tbl.trat[t].reduce((a, b) => a + b, 0);
}

function tblTotal(t) {
  return tblIrat(t) + tblTrat(t) + tbl.docScore[t] + tbl.peer[t] * 2;
}

/* ---------- Sahifa ---------- */

function openTbl() {
  hideRegionPages();
  modal.classList.add("hidden");
  tblPage.classList.remove("hidden");
  tblRenderPage();
}

function closeTbl() {
  tblGame.classList.add("hidden");
  tblPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

function tblRenderPage() {
  const marks = document.getElementById("tblMarks");
  marks.replaceChildren();
  const pos = [[540, 612], [775, 612], [1005, 612], [1240, 612], [1470, 612]];
  pos.forEach(([x, y], i) => {
    if (i + 1 > tbl.doneUpTo) return;
    const b = tEl("span", "r1-badge done", "✓");
    b.style.left = (x / 1672) * 100 + "%";
    b.style.top = (y / 941) * 100 + "%";
    marks.append(b);
  });
  [0, 1].forEach((t) => {
    const el = document.getElementById("tblScore" + t);
    el.textContent = tblTotal(t) + " ball";
    el.style.background = tblTeams[t].color;
  });
  document.getElementById("tblStart").textContent = tbl.finished ? "↻ Qayta o‘tkazish" : tbl.doneUpTo > 0 ? "▶ Davom ettirish" : "▶ TBL’ni boshlash";
}

/* ---------- Oyna ---------- */

function tblOpenGame() {
  if (tbl.finished) tblReset();
  tbl.phase = Math.min(tbl.doneUpTo + 1, 5);
  tblGame.classList.remove("hidden");
  tblRender();
  document.getElementById("tblClose").focus();
}

function tblReset() {
  tbl.phase = 1;
  tbl.team = 0;
  tbl.qIndex = 0;
  tbl.irat = [[], []];
  tbl.trat = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
  tbl.tratTries = [[], []];
  tbl.doc = ["", ""];
  tbl.docScore = [0, 0];
  tbl.peer = [0, 0];
  tbl.doneUpTo = 0;
  tbl.finished = false;
}

function tblRenderSteps() {
  tblSteps.replaceChildren();
  TBL_PHASES.forEach((name, i) => {
    const n = i + 1;
    const s = tEl("div", "mission-step" + (n <= tbl.doneUpTo ? " done" : n === tbl.phase ? " current" : " locked"));
    s.append(tEl("span", "mission-step-num", n <= tbl.doneUpTo ? "✓" : String(n)), tEl("span", "mission-step-name", name));
    tblSteps.append(s);
  });
  const m = tEl("div", "mission-meta", tblTeams.map((t, i) => t.icon + " " + tblTotal(i)).join("  ·  "));
  tblSteps.append(m);
}

function tblHeader(eyebrow, title, lead) {
  tblBody.append(tEl("div", "quiz-eyebrow", eyebrow));
  const h = tEl("h2", "quiz-title", title);
  h.id = "tblTitle";
  tblBody.append(h);
  if (lead) tblBody.append(tEl("p", "quiz-lead", lead));
}

function tblTeamBanner(t, text) {
  const b = tEl("div", "es-turn-team tbl-banner", tblTeams[t].icon + " " + (t + 1) + "-jamoa «" + tblTeams[t].name + "» — " + text);
  b.style.borderColor = tblTeams[t].color;
  b.style.color = tblTeams[t].color;
  return b;
}

function tblRender() {
  tblRenderSteps();
  tblBody.replaceChildren();
  tblBody.scrollTop = 0;
  [null, tblRenderIrat, tblRenderTrat, tblRenderTask, tblRenderPresent, tblRenderResult][tbl.phase]();
}

function tblNextPhase() {
  tbl.doneUpTo = Math.max(tbl.doneUpTo, tbl.phase);
  tbl.phase += 1;
  tbl.team = 0;
  tbl.qIndex = 0;
  tblRenderPage();
  tblRender();
}

/* ---------- 1. Individual test ---------- */

function tblRenderIrat() {
  tblHeader("1-bosqich · Individual test", "Boshlang‘ich bilimni tekshirish", "Har bir jamoa vakili savollarga mustaqil javob beradi. To‘g‘ri-noto‘g‘ri hozir aytilmaydi — natija keyin ko‘rinadi. Har bir to‘g‘ri javob: 2 ball.");
  const t = tbl.team;
  tblBody.append(tblTeamBanner(t, "savol " + (tbl.qIndex + 1) + " / 5"));
  const item = tblQuestions[tbl.qIndex];
  const box = tEl("div", "mission-question");
  box.append(tEl("p", "quiz-question", item.q));
  const list = tEl("div", "quiz-options");
  item.options.forEach((text, k) => {
    const o = tBtn("quiz-option", "", () => {
      tbl.irat[t][tbl.qIndex] = k;
      if (tbl.qIndex < 4) tbl.qIndex += 1;
      else if (t === 0) {
        tbl.team = 1;
        tbl.qIndex = 0;
        showToast("✅ 1-jamoa testni tugatdi. Endi 2-jamoa vakili!");
      } else {
        showToast("✅ Individual test yakunlandi! Natijalar: " + tblTeams.map((tm, i) => tm.name + " — " + tblIrat(i) + " / 10").join(", "), 5000);
        return tblNextPhase();
      }
      tblRender();
    });
    o.append(tEl("span", "quiz-letter", "ABCD"[k]), tEl("span", "quiz-option-text", text));
    list.append(o);
  });
  box.append(list);
  tblBody.append(box);
}

/* ---------- 2. Jamoaviy muhokama ---------- */

function tblRenderTrat() {
  tblHeader(
    "2-bosqich · Jamoaviy muhokama",
    "Test savollarini birgalikda yeching",
    "Jamoa muhokama qilib, bitta javob tanlaydi. 1-urinishda to‘g‘ri — 4 ball, 2-urinish — 2 ball, 3-urinish — 1 ball."
  );
  const t = tbl.team;
  const qi = tbl.qIndex;
  tblBody.append(tblTeamBanner(t, "savol " + (qi + 1) + " / 5"));
  const tries = (tbl.tratTries[t][qi] = tbl.tratTries[t][qi] || []);
  const item = tblQuestions[qi];
  const solved = tries.includes(item.answer);
  const box = tEl("div", "mission-question");
  box.append(tEl("p", "quiz-question", item.q));
  const list = tEl("div", "quiz-options");
  item.options.forEach((text, k) => {
    const o = tBtn("quiz-option", "", () => {
      if (solved || tries.includes(k)) return;
      tries.push(k);
      if (k === item.answer) {
        tbl.trat[t][qi] = [4, 2, 1, 0][tries.length - 1];
        showToast("✅ To‘g‘ri! +" + tbl.trat[t][qi] + " ball", 1800);
      } else {
        showToast("✗ Noto‘g‘ri — yana muhokama qiling!", 1800);
      }
      tblRender();
    });
    if (tries.includes(k)) {
      o.classList.add(k === item.answer ? "correct" : "wrong");
      o.disabled = true;
    }
    if (solved) o.disabled = true;
    o.append(tEl("span", "quiz-letter", "ABCD"[k]), tEl("span", "quiz-option-text", text));
    list.append(o);
  });
  box.append(list);
  tblBody.append(box);

  const iratAns = tbl.irat[t][qi];
  tblBody.append(
    tEl(
      "p",
      "tz-help",
      "Individual testda bu savolga berilgan javob: " + "ABCD"[iratAns] + (iratAns === item.answer ? " (to‘g‘ri edi)" : " (noto‘g‘ri edi)")
    )
  );

  if (solved) {
    const row = tEl("div", "quiz-actions");
    row.append(
      tBtn("quiz-btn quiz-btn-primary", qi < 4 ? "Keyingi savol →" : t === 0 ? "2-jamoa navbati →" : "3-bosqich: Amaliy vazifa →", () => {
        if (qi < 4) tbl.qIndex += 1;
        else if (t === 0) {
          tbl.team = 1;
          tbl.qIndex = 0;
        } else return tblNextPhase();
        tblRender();
      })
    );
    tblBody.append(row);
  }
}

/* ---------- 3. Amaliy vazifa ---------- */

const TBL_DOC_START =
  "<p>jamoa hisoboti</p>" +
  "<p>Biz Word dasturida jamoaviy hujjat tayyorladik.</p>" +
  "<p>A’zo 1</p><p>A’zo 2</p><p>A’zo 3</p>";

function tblDocChecks(page) {
  const c = { title: false, members: false, text: false };
  const first = page.querySelector("p, li");
  if (first) {
    let bold = true;
    const walker = document.createTreeWalker(first, NodeFilter.SHOW_TEXT);
    let n;
    let any = false;
    while ((n = walker.nextNode())) {
      if (!n.textContent.trim()) continue;
      any = true;
      if (parseInt(getComputedStyle(n.parentElement).fontWeight, 10) < 600) bold = false;
    }
    c.title = any && bold && getComputedStyle(first).textAlign === "center" && /^[A-ZА-Я]/.test(first.textContent.trim());
  }
  const items = [...page.querySelectorAll("ul li, ol li")].filter((li) => li.textContent.trim());
  c.members = items.length >= 3 && !items.some((li) => /^a’?zo\s*\d/i.test(li.textContent.trim().replace(/'/g, "’")));
  const words = page.textContent.trim().split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
  c.text = words >= 25;
  return c;
}

function tblRenderTask() {
  tblHeader("3-bosqich · Amaliy vazifa", "Word’da tartibli jamoaviy hujjat tayyorlang", "Har bir talaba bitta qism uchun javob beradi — vazifani bo‘lib oling!");
  const t = tbl.team;
  tblBody.append(tblTeamBanner(t, "hujjat tayyorlamoqda"));

  const wrap = tEl("div", "mw-wrap");
  const mw = tEl("div", "mw");
  const tb = tEl("div", "mw-titlebar");
  tb.append(tEl("span", "mw-logo", "W"), tEl("span", "mw-docname", t + 1 + "-jamoa_hisoboti.docx"), tEl("span", "mw-app", " — Word"));
  mw.append(tb);
  const ribbon = tEl("div", "mw-ribbon");
  const tool = (label, title, fn, cls) => {
    const b = tBtn("mw-btn " + (cls || ""), label, fn);
    b.title = title;
    b.setAttribute("aria-label", title);
    b.addEventListener("mousedown", (e) => e.preventDefault());
    return b;
  };
  const exec = (cmd) => {
    const page = document.getElementById("tblDoc");
    const sel = window.getSelection();
    if (!sel.rangeCount || !page.contains(sel.anchorNode)) return showToast("Avval hujjatdagi kerakli joyni belgilang.");
    document.execCommand(cmd, false, null);
    update();
  };
  ribbon.append(
    tool("B", "Qalin", () => exec("bold"), "mw-b"),
    tool("I", "Kursiv", () => exec("italic"), "mw-i"),
    tool("≡", "Markazga tekislash", () => exec("justifyCenter")),
    tool("⯇≡", "Chapga tekislash", () => exec("justifyLeft")),
    tool("☰•", "Markerli ro‘yxat", () => exec("insertUnorderedList"))
  );
  mw.append(ribbon);
  const pw = tEl("div", "mw-page-wrap");
  const page = tEl("div", "mw-page");
  page.id = "tblDoc";
  page.contentEditable = "true";
  page.spellcheck = false;
  page.setAttribute("role", "textbox");
  page.setAttribute("aria-multiline", "true");
  page.setAttribute("aria-label", "Jamoa hujjati");
  page.innerHTML = tbl.doc[t] || TBL_DOC_START;
  pw.append(page);
  mw.append(pw);
  wrap.append(mw);

  const side = tEl("aside", "mw-side");
  side.append(tEl("h3", "mw-side-title", "Tekshiruv ro‘yxati"));
  const list = tEl("ul", "mw-checklist");
  side.append(list);
  const hint = tEl("details", "mw-hint");
  hint.append(
    tEl("summary", "", "💡 Vazifani bo‘lish"),
    tEl("p", "", "1-a’zo: sarlavhani bosh harf bilan yozib, qalin va markazga qiladi."),
    tEl("p", "", "2-a’zo: «A’zo 1…3» o‘rniga haqiqiy ismlarni yozib, markerli ro‘yxatga aylantiradi."),
    tEl("p", "", "3-a’zo: jamoa nima o‘rgangani haqida 2–3 gap qo‘shadi (jami kamida 25 so‘z).")
  );
  side.append(hint);
  const next = tBtn("quiz-btn quiz-btn-primary mw-next", t === 0 ? "Hujjatni topshirish → 2-jamoa" : "Hujjatni topshirish → Taqdimot", () => {
    const c = tblDocChecks(page);
    tbl.doc[t] = page.innerHTML;
    tbl.docScore[t] = (c.title ? 4 : 0) + (c.members ? 3 : 0) + (c.text ? 3 : 0);
    showToast("📄 " + tblTeams[t].name + ": amaliy vazifa uchun " + tbl.docScore[t] + " / 10 ball.", 3000);
    if (t === 0) {
      tbl.team = 1;
      tblRender();
    } else tblNextPhase();
  });
  side.append(next);
  wrap.append(side);
  tblBody.append(wrap);

  const update = () => {
    tbl.doc[t] = page.innerHTML;
    const c = tblDocChecks(page);
    list.replaceChildren();
    [
      [c.title, "Sarlavha: bosh harf, qalin, markazda (4 ball)"],
      [c.members, "A’zolar ismlari markerli ro‘yxatda (3 ball)"],
      [c.text, "Hujjatda kamida 25 so‘z (3 ball)"],
    ].forEach(([ok, text]) => {
      const li = tEl("li", ok ? "ok" : "");
      li.append(tEl("span", "mw-check", ok ? "✓" : "○"), tEl("span", "", text));
      list.append(li);
    });
  };
  page.addEventListener("input", update);
  page.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && ["b", "e", "i"].includes(e.key.toLowerCase())) {
      e.preventDefault();
      exec({ b: "bold", e: "justifyCenter", i: "italic" }[e.key.toLowerCase()]);
    }
  });
  page.addEventListener("paste", (e) => {
    e.preventDefault();
    document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain"));
  });
  document.execCommand("defaultParagraphSeparator", false, "p");
  update();
}

/* ---------- 4. Taqdimot ---------- */

function tblRenderPresent() {
  tblHeader("4-bosqich · Taqdimot", "Jamoa yechimini himoya qilish", "Jamoa o‘z hujjatini ko‘rsatib, qanday ishlaganini tushuntiradi. Raqib jamoa 1–5 yulduz bilan baholaydi (har yulduz — 2 ball).");
  const presenter = tbl.team;
  const judge = 1 - presenter;
  tblBody.append(tblTeamBanner(presenter, "taqdimot qilmoqda"));
  const paper = tEl("div", "mission-paper");
  paper.innerHTML = tbl.doc[presenter] || "<p>(hujjat bo‘sh)</p>";
  tblBody.append(paper);

  const rate = tEl("div", "tbl-rate");
  rate.append(tEl("p", "tq-label", tblTeams[judge].icon + " «" + tblTeams[judge].name + "» jamoasining bahosi:"));
  const stars = tEl("div", "tbl-stars");
  for (let k = 1; k <= 5; k++) {
    const s = tBtn("tbl-star" + (tbl.peer[presenter] >= k ? " on" : ""), "★", () => {
      tbl.peer[presenter] = k;
      tblRender();
    });
    s.setAttribute("aria-label", k + " yulduz");
    stars.append(s);
  }
  rate.append(stars);
  tblBody.append(rate);

  const row = tEl("div", "quiz-actions");
  const next = tBtn("quiz-btn quiz-btn-primary", presenter === 0 ? "2-jamoa taqdimoti →" : "5-bosqich: Baholash →", () => {
    if (presenter === 0) {
      tbl.team = 1;
      tblRender();
    } else tblNextPhase();
  });
  next.disabled = !tbl.peer[presenter];
  row.append(next);
  tblBody.append(row);
}

/* ---------- 5. Baholash ---------- */

function tblRenderResult() {
  const totals = [tblTotal(0), tblTotal(1)];
  const winner = totals[0] === totals[1] ? -1 : totals[0] > totals[1] ? 0 : 1;
  tblHeader("5-bosqich · Baholash", winner < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + tblTeams[winner].name + "»", "Natijalar tahlili: har bir bosqichda jamoalar qancha ball to‘pladi.");

  const table = tEl("table", "quiz-scale es-results");
  const hr = tEl("tr");
  ["Bosqich", tblTeams[0].icon + " " + tblTeams[0].name, tblTeams[1].icon + " " + tblTeams[1].name].forEach((x) => hr.append(tEl("th", "", x)));
  table.append(hr);
  [
    ["Individual test (10)", tblIrat(0), tblIrat(1)],
    ["Jamoaviy muhokama (20)", tblTrat(0), tblTrat(1)],
    ["Amaliy vazifa (10)", tbl.docScore[0], tbl.docScore[1]],
    ["Taqdimot (10)", tbl.peer[0] * 2, tbl.peer[1] * 2],
    ["Jami (50)", totals[0], totals[1]],
  ].forEach((r) => {
    const tr = tEl("tr");
    r.forEach((x) => tr.append(tEl("td", "", String(x))));
    table.append(tr);
  });
  tblBody.append(table);

  const gain = [0, 1].map((t) => tblTrat(t) / 2 - tblIrat(t));
  tblBody.append(
    tEl(
      "p",
      "mission-feedback ok",
      "📈 Jamoaviy muhokama samarasi: " +
        tblTeams.map((tm, i) => tm.name + " " + (gain[i] >= 0 ? "+" : "") + gain[i] + " ball (individual testga nisbatan)").join(" · ") +
        ". TBL’ning kuchi shunda — jamoa birga ko‘proq biladi!"
    )
  );

  const best = Math.max(...totals);
  const stars = best >= 40 ? 3 : best >= 28 ? 2 : 1;
  const row = tEl("div", "quiz-actions");
  row.append(
    tBtn("quiz-btn quiz-btn-finish", "✓ Bosqichni yakunlash", () => {
      const first = !tbl.finished;
      tbl.finished = true;
      tbl.doneUpTo = 5;
      if (first && window.playerStats) window.playerStats.xp += TBL_XP;
      if (typeof completeRegion2Stage === "function") completeRegion2Stage(11, stars);
      tblRenderPage();
      tblGame.classList.add("hidden");
      if (first) showToast("🎉 TBL yakunlandi! " + "★".repeat(stars) + " · +" + TBL_XP + " XP. 12-bosqich ochildi!", 5000);
    })
  );
  tblBody.append(row);
}

/* ---------- Ulash ---------- */

if (tblPage) {
  const run = (a) => {
    switch (a) {
      case "home":
        goHome();
        break;
      case "back":
        closeTbl();
        break;
      case "zuko":
        showToast("🤖 ZUKO: Avval har kim o‘zi o‘ylaydi, keyin jamoa bilan maslahatlashadi — shunda xato kamayadi!", 4500);
        break;
      case "method":
        showToast("👥 TBL: individual tayyorgarlik → jamoaviy muhokama → amaliy vazifa → taqdimot → baholash.", 5000);
        break;
      case "goal":
        showToast("🎯 Maqsad: individual mas’uliyat, jamoaviy qaror qabul qilish va hamkorlikda muammo yechish.", 4500);
        break;
    }
  };
  tblPage.querySelectorAll("[data-tbl-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.tblAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.tblAction);
      }
    });
  });
  tblPage.querySelectorAll("[data-tbl-team]").forEach((el) => {
    el.addEventListener("click", () => {
      const t = Number(el.dataset.tblTeam);
      showToast(tblTeams[t].icon + " " + (t + 1) + "-jamoa «" + tblTeams[t].name + "»: " + tblTotal(t) + " ball.");
    });
  });
  tblPage.querySelectorAll("[data-tbl-phase]").forEach((el) => {
    el.addEventListener("click", () => {
      const n = Number(el.dataset.tblPhase);
      if (n <= tbl.doneUpTo + 1) tblOpenGame();
      else showToast("🔒 " + n + "-bosqich: avval «" + TBL_PHASES[n - 2] + "»ni yakunlang.");
    });
  });
  document.getElementById("tblStart").addEventListener("click", tblOpenGame);
  document.getElementById("tblClose").addEventListener("click", () => {
    tblGame.classList.add("hidden");
    tblRenderPage();
  });
  if (typeof region2StagePages === "object") region2StagePages[11] = openTbl;
  tblRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-tbl.webp";
});
