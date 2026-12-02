"use strict";

/* =========================================
   2-HUDUD 15-BOSQICH: O‘ZARO TA’LIM (PEER TEACHING)
   Har bir topshiriq juftlikda: 1) Ko‘rsatish (ko‘rsatma bilan, 3 ball)
   2) Takrorlash (maslahatsiz, 4 ball) 3) Tushuntirish (to‘g‘ri ketma-ketlik, 3 ball)
   Jamoalar navbat bilan 3 tadan topshiriq oladi (jami 6).
========================================= */

const PT_XP = 50;

const ptTeams = [
  { name: "Word ustalari", color: "#2f6fd6", icon: "🔵" },
  { name: "ZUKO yordamchilari", color: "#8a3fd1", icon: "🟣" },
];

const PT_RIBBON = {
  "Bosh sahifa": ["Qalin (B)", "Shrift o‘lchami", "Markazga tekislash", "Qatorlar oralig‘i", "Xatboshi chekinishi"],
  "Qo‘shish": ["Rasm", "Jadval", "Sahifa raqami", "Shakllar"],
  "Maket": ["Hoshiyalar", "Yo‘nalish", "Ustunlar"],
  "Dizayn": ["Sahifa chegaralari", "Sahifa rangi"],
  "Jadval maketi": ["Satr qo‘shish", "Kataklarni birlashtirish"],
};

const ptTasks = [
  { title: "Matnni formatlash", icon: "🅰️", goal: "Sarlavhani qalin qiling va shrift o‘lchamini kattalashtiring.", steps: [["Bosh sahifa", "Qalin (B)"], ["Bosh sahifa", "Shrift o‘lchami"]], fx: ["bold", "big"] },
  { title: "Abzats sozlamalari", icon: "☰", goal: "Qatorlar oralig‘ini 1,5 qiling va xatboshi chekinishini bering.", steps: [["Bosh sahifa", "Qatorlar oralig‘i"], ["Bosh sahifa", "Xatboshi chekinishi"]], fx: ["spacing", "indent"] },
  { title: "Rasm joylashtirish", icon: "🖼️", goal: "Hujjatga rasm qo‘ying va uni markazga tekislang.", steps: [["Qo‘shish", "Rasm"], ["Bosh sahifa", "Markazga tekislash"]], fx: ["image", "center"] },
  { title: "Jadval yaratish", icon: "▦", goal: "Jadval qo‘shing va unga yangi satr qo‘shing.", steps: [["Qo‘shish", "Jadval"], ["Jadval maketi", "Satr qo‘shish"]], fx: ["table", "row"] },
  { title: "Sahifa chegarasini sozlash", icon: "▢", goal: "Sahifaga chegara (ramka) qo‘ying va sahifa rangini o‘zgartiring.", steps: [["Dizayn", "Sahifa chegaralari"], ["Dizayn", "Sahifa rangi"]], fx: ["border", "bg"] },
  { title: "Sahifa raqamlarini qo‘yish", icon: "#", goal: "Sahifa raqamini qo‘ying va uni markazga tekislang.", steps: [["Qo‘shish", "Sahifa raqami"], ["Bosh sahifa", "Markazga tekislash"]], fx: ["pagenum", "center"] },
];

const PT_PHASES = ["Ko‘rsatish", "Takrorlash", "Tushuntirish"];

const pt = {
  running: false,
  finished: false,
  turn: 0, // 0..5 — navbat bilan: jamoa = turn % 2
  task: null,
  phase: 0,
  done: [], // {team, task, score}
  scores: [0, 0],
  tab: "Bosh sahifa",
  stepIdx: 0,
  repeatErr: 0,
  showErr: 0,
  fxOn: [],
  explainPick: null,
};

const ptPage = document.getElementById("ptPage");
const ptGame = document.getElementById("ptGame");
const ptBody = document.getElementById("ptBody");
const ptSteps = document.getElementById("ptSteps");

function pEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function pBtn(cls, text, fn) {
  const b = pEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function ptTeam() {
  return pt.turn % 2;
}

function ptUsed(i) {
  return pt.done.some((d) => d.task === i);
}

/* ---------- Sahifa ---------- */

function openPeer() {
  hideRegionPages();
  modal.classList.add("hidden");
  ptPage.classList.remove("hidden");
  ptRenderPage();
}

function closePeer() {
  ptGame.classList.add("hidden");
  ptPage.classList.add("hidden");
  if (typeof openRegion2 === "function") openRegion2();
}

function ptRenderPage() {
  [0, 1].forEach((t) => {
    const el = document.getElementById("ptScore" + t);
    el.textContent = pt.scores[t] + " ball";
    el.style.background = ptTeams[t].color;
    el.classList.toggle("active", pt.running && ptTeam() === t);
  });
  const marks = document.getElementById("ptMarks");
  marks.replaceChildren();
  const xs = [388, 585, 782, 979, 1177, 1376];
  pt.done.forEach((d) => {
    const b = pEl("span", "r1-badge done", "✓");
    b.style.left = (xs[d.task] / 1672) * 100 + "%";
    b.style.top = (690 / 941) * 100 + "%";
    b.style.background = ptTeams[d.team].color;
    b.style.color = "#fff";
    marks.append(b);
  });
  document.getElementById("ptStart").textContent = pt.finished
    ? "↻ Qayta"
    : pt.running
      ? ptTeams[ptTeam()].icon + " Navbat"
      : "▶ Boshlash";
}

function ptStart() {
  if (pt.running) {
    showToast(ptTeams[ptTeam()].icon + " " + ptTeams[ptTeam()].name + ": pastdagi topshiriq kartochkalaridan birini tanlang.");
    return;
  }
  pt.running = true;
  pt.finished = false;
  pt.turn = 0;
  pt.done = [];
  pt.scores = [0, 0];
  ptRenderPage();
  showToast("▶ Boshladik! " + ptTeams[0].name + ": pastdagi 6 ta topshiriqdan birini tanlang.", 3500);
}

function ptChooseTask(i) {
  if (!pt.running) {
    const t = ptTasks[i];
    showToast(t.icon + " " + t.title + ": " + t.goal, 4500);
    return;
  }
  if (ptUsed(i)) {
    showToast("Bu topshiriq allaqachon bajarilgan. Boshqasini tanlang.");
    return;
  }
  pt.task = i;
  pt.phase = 0;
  pt.tab = "Bosh sahifa";
  pt.stepIdx = 0;
  pt.showErr = 0;
  pt.repeatErr = 0;
  pt.fxOn = [];
  pt.explainPick = null;
  pt.explainOpts = null;
  ptGame.classList.remove("hidden");
  ptRender();
  document.getElementById("ptClose").focus();
}

/* ---------- Oyna ---------- */

function ptRender() {
  ptSteps.replaceChildren();
  PT_PHASES.forEach((name, i) => {
    const s = pEl("div", "mission-step" + (i < pt.phase ? " done" : i === pt.phase ? " current" : " locked"));
    s.append(pEl("span", "mission-step-num", i < pt.phase ? "✓" : String(i + 1)), pEl("span", "mission-step-name", name));
    ptSteps.append(s);
  });
  ptSteps.append(pEl("div", "mission-meta", ptTeams.map((t, i) => t.icon + " " + pt.scores[i]).join("  ·  ")));

  ptBody.replaceChildren();
  const task = ptTasks[pt.task];
  const team = ptTeams[ptTeam()];
  const banner = pEl("div", "es-turn-team tbl-banner", team.icon + " " + team.name + " · " + task.icon + " " + task.title);
  banner.style.borderColor = team.color;
  banner.style.color = team.color;
  ptBody.append(banner);

  if (pt.phase === 0) {
    ptBody.append(pEl("div", "quiz-eyebrow", "1-qadam · Ko‘rsatish (Teach)"));
    const h = pEl("h2", "quiz-title", "1-o‘quvchi ko‘rsatadi");
    h.id = "ptTitle";
    ptBody.append(h, pEl("p", "quiz-lead", "Juftlikdagi «ustoz» o‘quvchi buyruqlarni topib, sherigiga ko‘rsatadi. Sherigi diqqat bilan kuzatadi!"));
    const st = task.steps[pt.stepIdx];
    ptBody.append(
      pEl("p", "mission-feedback ok pt-hint", st ? "👉 " + (pt.stepIdx + 1) + "-qadam: «" + st[1] + "» buyrug‘ini toping. (" + task.goal + ")" : "✅ Namoyish tugadi — endi sherik takrorlaydi…")
    );
    ptRenderWord(true);
  } else if (pt.phase === 1) {
    ptBody.append(pEl("div", "quiz-eyebrow", "2-qadam · Takrorlash (Learn)"));
    const h = pEl("h2", "quiz-title", "2-o‘quvchi takrorlaydi — maslahatsiz!");
    h.id = "ptTitle";
    ptBody.append(h, pEl("p", "quiz-lead", "Endi kuzatgan o‘quvchi xuddi shu amallarni o‘zi bajaradi. Vazifa: " + task.goal));
    ptBody.append(pEl("p", "tz-help", "Bajarilgan qadamlar: " + pt.stepIdx + " / " + task.steps.length + " · Xatolar: " + pt.repeatErr));
    ptRenderWord(false);
  } else if (pt.phase === 2) {
    ptRenderExplain();
  }
}

function ptRenderWord(guided) {
  const task = ptTasks[pt.task];
  const mw = pEl("div", "mw");
  const tb = pEl("div", "mw-titlebar");
  tb.append(pEl("span", "mw-logo", "W"), pEl("span", "mw-docname", "Ozaro_talim.docx"), pEl("span", "mw-app", " — Word"));
  mw.append(tb);
  const tabs = pEl("div", "tq-tabs");
  Object.keys(PT_RIBBON).forEach((t) => {
    const b = pBtn("tq-tab" + (t === pt.tab ? " active" : ""), t, () => {
      pt.tab = t;
      ptRender();
    });
    tabs.append(b);
  });
  mw.append(tabs);
  const rib = pEl("div", "tq-ribbon");
  const want = task.steps[pt.stepIdx];
  PT_RIBBON[pt.tab].forEach((name) => {
    const isRight = want && want[0] === pt.tab && want[1] === name;
    const b = pBtn("tq-rbtn" + (guided && isRight ? " pt-glow" : ""), name, () => {
      if (isRight) {
        pt.fxOn.push(task.fx[pt.stepIdx]);
        pt.stepIdx += 1;
        if (pt.stepIdx >= task.steps.length) {
          if (pt.phase === 0) {
            showToast("✅ Namoyish tugadi! Endi 2-o‘quvchi takrorlaydi.", 2500);
            setTimeout(() => {
              pt.phase = 1;
              pt.stepIdx = 0;
              pt.fxOn = [];
              pt.tab = "Bosh sahifa";
              ptRender();
            }, 900);
          } else {
            showToast("✅ Amal to‘g‘ri takrorlandi!", 2000);
            setTimeout(() => {
              pt.phase = 2;
              ptRender();
            }, 900);
          }
        }
        ptRender();
      } else {
        if (pt.phase === 0) pt.showErr += 1;
        else pt.repeatErr += 1;
        b.classList.add("wrong");
        showToast(guided ? "✗ Bu emas. Kerakli buyruq: «" + want[1] + "» — «" + want[0] + "» tabida." : "✗ Noto‘g‘ri buyruq. Sherigingiz nimani ko‘rsatganini eslang!", 2600);
        if (!guided) ptRender();
      }
    });
    rib.append(b);
  });
  mw.append(rib);
  const pw = pEl("div", "mw-page-wrap pt-page-wrap");
  const page = pEl("div", "mw-page pt-doc " + pt.fxOn.map((f) => "fx-" + f).join(" "));
  page.innerHTML = "<p class='pt-h'>Word dasturi</p><p class='pt-p'>Word yordamida matnli hujjatlar yaratiladi, tahrirlanadi va bezatiladi.</p>";
  if (pt.fxOn.includes("image")) page.insertAdjacentHTML("beforeend", '<p class="tz-img pt-img">🖼️ Rasm</p>');
  if (pt.fxOn.includes("table")) page.insertAdjacentHTML("beforeend", '<table class="tz-table"><tr><td>1</td><td>2</td></tr><tr><td>3</td><td>4</td></tr>' + (pt.fxOn.includes("row") ? "<tr><td>+</td><td>+</td></tr>" : "") + "</table>");
  if (pt.fxOn.includes("pagenum")) page.insertAdjacentHTML("beforeend", '<p class="pt-num">— 1 —</p>');
  pw.append(page);
  mw.append(pw);
  ptBody.append(mw);
}

function ptRenderExplain() {
  const task = ptTasks[pt.task];
  ptBody.append(pEl("div", "quiz-eyebrow", "3-qadam · Tushuntirish"));
  const h = pEl("h2", "quiz-title", "2-o‘quvchi jamoaga tushuntiradi");
  h.id = "ptTitle";
  ptBody.append(h, pEl("p", "quiz-lead", "O‘rgangan amalni to‘g‘ri tushuntirish: qaysi ko‘rsatma to‘g‘ri?"));

  if (!pt.explainOpts) {
    const right = task.steps.map((s) => s[0] + " → " + s[1]).join(", keyin ");
    const rev = task.steps.slice().reverse().map((s) => s[0] + " → " + s[1]).join(", keyin ");
    const wrongTab = task.steps.map((s, i) => (i === 0 ? (s[0] === "Maket" ? "Ko‘rib chiqish" : "Maket") : s[0]) + " → " + s[1]).join(", keyin ");
    const opts = [
      { text: right, ok: true },
      { text: wrongTab, ok: false },
      { text: rev, ok: false },
    ];
    pt.explainOpts = opts.sort(() => Math.random() - 0.5);
  }
  const list = pEl("div", "quiz-options");
  pt.explainOpts.forEach((o, k) => {
    const b = pBtn("quiz-option", "", () => {
      if (pt.explainPick !== null) return;
      pt.explainPick = k;
      ptRender();
    });
    if (pt.explainPick !== null) {
      b.disabled = true;
      if (o.ok) b.classList.add("correct");
      else if (k === pt.explainPick) b.classList.add("wrong");
    }
    b.append(pEl("span", "quiz-letter", "ABC"[k]), pEl("span", "quiz-option-text", o.text));
    list.append(b);
  });
  ptBody.append(list);

  if (pt.explainPick !== null) {
    const ok = pt.explainOpts[pt.explainPick].ok;
    const show = Math.max(0, 3 - pt.showErr);
    const rep = Math.max(0, 4 - pt.repeatErr * 2);
    const exp = ok ? 3 : 0;
    const total = show + rep + exp;
    ptBody.append(pEl("p", "mission-feedback " + (total >= 7 ? "ok" : "bad"), "Ko‘rsatish: " + show + "/3 · Takrorlash: " + rep + "/4 · Tushuntirish: " + exp + "/3 → jami " + total + " / 10 ball"));
    const row = pEl("div", "quiz-actions");
    const last = pt.turn === 5;
    row.append(
      pBtn("quiz-btn quiz-btn-primary", last ? "Natijani ko‘rish →" : "Navbat: " + ptTeams[1 - ptTeam()].name + " →", () => {
        const t = ptTeam();
        pt.scores[t] += total;
        pt.done.push({ team: t, task: pt.task, score: total });
        pt.turn += 1;
        ptGame.classList.add("hidden");
        ptRenderPage();
        if (pt.turn >= 6) ptFinish();
        else showToast(ptTeams[ptTeam()].icon + " " + ptTeams[ptTeam()].name + ": keyingi topshiriqni tanlang.", 3000);
      })
    );
    ptBody.append(row);
  }
}

function ptFinish() {
  pt.running = false;
  pt.finished = true;
  ptRenderPage();
  const [a, b] = pt.scores;
  const w = a === b ? -1 : a > b ? 0 : 1;
  const sum = a + b;
  const stars = sum >= 54 ? 3 : sum >= 40 ? 2 : 1;
  if (window.playerStats) window.playerStats.xp += PT_XP;
  if (typeof completeRegion2Stage === "function") completeRegion2Stage(15, stars);
  previousFocus = document.activeElement;
  currentPage = "pt-result";
  modalIcon.textContent = "🤝";
  modalTitle.textContent = w < 0 ? "🤝 Durang!" : "🏆 G‘olib: «" + ptTeams[w].name + "»";
  modalDescription.textContent =
    ptTeams.map((t, i) => t.name + ": " + pt.scores[i] + " / 30").join(" · ") +
    ". Har bir o‘quvchi ham ko‘rsatdi, ham takrorladi, ham tushuntirdi. Baho: " + "★".repeat(stars) + "☆".repeat(3 - stars) + " · +" + PT_XP + " XP. 16-bosqich ochildi!";
  continueButton.textContent = "2-hudud xaritasiga →";
  modal.classList.remove("hidden");
  closeButton.focus();
}

/* ---------- Ulash ---------- */

if (ptPage) {
  const run = (a) => {
    const msgs = {
      zuko: "🤖 ZUKO: Kim o‘rgatsa — ikki marta o‘rganadi! Avval ko‘rsating, keyin sherigingiz takrorlasin.",
      method: "🤝 O‘zaro ta’lim (Peer Teaching): o‘quvchilar bir-biriga amaliy ko‘rsatib o‘rgatadi.",
      rules: "📜 Jamoalarda juftliklar → biri Word’da ko‘rsatadi → ikkinchisi takrorlaydi → so‘ng tushuntiradi → natijaga ko‘ra baholanadi.",
      step1: "1️⃣ Ko‘rsatish: «ustoz» o‘quvchi buyruqni topib, namoyish qiladi (3 ball).",
      step2: "2️⃣ Takrorlash: kuzatgan o‘quvchi maslahatsiz bajaradi (4 ball, har xato −2).",
      step3: "3️⃣ Tushuntirish: to‘g‘ri ketma-ketlikni tanlab, boshqalarga izohlaydi (3 ball).",
      goal: "🎯 Maqsad: Word ko‘nikmalarini o‘zaro o‘rgatish orqali mustahkamlash.",
    };
    if (a === "back") return closePeer();
    showToast(msgs[a], 5000);
  };
  ptPage.querySelectorAll("[data-pt-action]").forEach((el) => {
    el.addEventListener("click", () => run(el.dataset.ptAction));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run(el.dataset.ptAction);
      }
    });
  });
  ptPage.querySelectorAll("[data-pt-task]").forEach((el) => {
    const go = () => ptChooseTask(Number(el.dataset.ptTask));
    el.addEventListener("click", go);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });
  document.getElementById("ptStart").addEventListener("click", ptStart);
  document.getElementById("ptClose").addEventListener("click", () => ptGame.classList.add("hidden"));
  continueButton.addEventListener("click", () => {
    if (currentPage === "pt-result") {
      closeModal();
      closePeer();
    }
  });
  if (typeof region2StagePages === "object") region2StagePages[15] = openPeer;
  ptRenderPage();
}

window.addEventListener("load", () => {
  const img = new Image();
  img.src = "assets/images/hudud-2-peer.webp";
});
