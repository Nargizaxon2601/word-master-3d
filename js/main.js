"use strict";

/* WORD MASTER 3D — BO‘LIMLAR */

const pages = {
  region1: { icon: "📝", title: "1-hudud — Hujjatni yaratish va boshqarish", description: "Yangi hujjat yarating, matn kiriting va fayllarni ochish hamda saqlash amallarini bajaring." },
  region2: { icon: "Aa", title: "2-hudud — Matnni tahrirlash va formatlash", description: "Matnni tahrirlang, shrift va abzatslarni sozlang, hujjatni tartibli ko‘rinishga keltiring." },
  region3: { icon: "📊", title: "3-hudud — Jadval va obyektlar bilan ishlash", description: "Jadval, rasm va boshqa obyektlarni hujjatga joylashtirib, ularni boshqaring." },
  region4: { icon: "🎨", title: "4-hudud — Sahifa dizayni va uslublar", description: "Sahifa ko‘rinishini, dizaynini va matn uslublarini sozlang." },
  region5: { icon: "🔗", title: "5-hudud — Havolalar va avtomatlashtirish", description: "Havolalar hamda hujjat bilan ishlashni tezlashtiruvchi vositalarni o‘rganing." },
  region6: { icon: "✅", title: "6-hudud — Ko‘rib chiqish, himoya va yakuniy tayyorlash", description: "Hujjatni tekshiring, himoyalang va yakuniy topshirishga tayyorlang." },
  home: {
    icon: "🏠",
    title: "Bosh sahifa",
    description: "WORD MASTER 3D — sirli bilimlar olamiga xush kelibsiz!",
  },
  theory: {
    icon: "📖",
    title: "Nazariy qism",
    description:
      "Matn protsessori bilan ishlash mavzusini amaliy topshiriqlar asosida o‘qitish: nazariy asoslar, o‘qitish metodikasi, interfaol metodlar va baholash.",
  },
  territories: {
    icon: "🗺️",
    title: "Bilimlar hududlari",
    description:
      "Oltita bilim hududi va jami 60 ta interaktiv metod bilan tanishing.",
  },
  methods: {
    icon: "🎮",
    title: "60 ta interaktiv metod",
    description:
      "Har bir hududda 10 tadan metod, topshiriq va bilim sinovlari mavjud.",
  },
  word: {
    icon: "🖥️",
    title: "Word laboratoriyasi",
    description:
      "Matn yaratish, tahrirlash, formatlash, jadval, rasm va diagrammalar bilan ishlash bo‘yicha amaliy mashg‘ulotlar.",
  },
  team: {
    icon: "👥",
    title: "Jamoaviy missiyalar",
    description:
      "Jamoa bilan hamkorlikda topshiriqlarni bajaring va natijalaringizni solishtiring.",
  },
  competition: {
    icon: "🏆",
    title: "Musobaqa",
    description: "Vaqtli savollar va bilim bellashuvlarida qatnashing.",
  },
  arena: {
    icon: "⚔️",
    title: "Bilimlar arenasi",
    description:
      "Word va matn protsessorlari bo‘yicha bilimingizni sinab ko‘ring.",
  },
  winners: {
    icon: "👑",
    title: "G‘oliblar taxti",
    description: "Ishtirokchilarning natijalari va yutuqlari.",
  },
  certificate: {
    icon: "📜",
    title: "Sertifikat",
    description:
      "Kurs bosqichlarini yakunlaganingizdan so‘ng sertifikat olish imkoniyati.",
  },
  help: {
    icon: "❔",
    title: "Yordam",
    description: "Platformadan foydalanish bo‘yicha yo‘riqnoma.",
  },
  thinking: {
    icon: "🧠",
    title: "Tafakkur saroyi",
    description:
      "Klaster, Fishbone, Sinkveyn, Venn diagrammasi va boshqa 10 ta fikrlash metodi.",
  },
  puzzles: {
    icon: "🧩",
    title: "Sirli jumboqlar olami",
    description:
      "Mantiqiy savollar, krossvordlar va boshqotirmalardan iborat 10 ta metod.",
  },
  national: {
    icon: "🎯",
    title: "Milliy o‘yinlar maydoni",
    description: "Milliy o‘yinlar asosida tuzilgan 10 ta interaktiv topshiriq.",
  },
  zuko: {
    icon: "🤖",
    title: "ZUKO — sening yo‘lboshching",
    description:
      "Salom, tadqiqotchi! Men ZUKO. Keling, bilimlar olamiga birgalikda sayohat qilamiz!",
  },
  treasure: {
    icon: "🔐",
    title: "Sirli xazina",
    description:
      "Topshiriqlarni bajarib, bilim kalitlarini yig‘ing va sirli xazinani oching.",
  },
  settings: {
    icon: "⚙️",
    title: "Sozlamalar",
    description: "Platformaning ovoz va ko‘rinish sozlamalari.",
  },
};

/* HTML ELEMENTLARI */

const modal = document.getElementById("modal");
const modalIcon = document.getElementById("modalIcon");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const closeButton = document.getElementById("closeModal");
const continueButton = document.getElementById("continueButton");
const interactionLayer = document.querySelector(".interaction-layer");
const theoryPage = document.getElementById("theoryPage");
const territoriesPage = document.getElementById("territoriesPage");
const territoriesHotspots = document.querySelector(".territories-hotspots");
const toastBox = document.getElementById("toast");

let currentPage = null;
let previousFocus = null;

/* QISQA XABAR (alert o‘rniga) */

let toastTimer = null;

function showToast(message, duration = 3800) {
  if (!toastBox) return;
  toastBox.textContent = message;
  toastBox.classList.remove("hidden");
  // animatsiyani qayta ishga tushirish
  toastBox.classList.remove("toast-show");
  void toastBox.offsetWidth;
  toastBox.classList.add("toast-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.add("hidden"), duration);
}

/* SVG ichidagi tugmalarni klaviatura uchun tayyorlash */

function makeFocusable(root, selector) {
  if (!root) return;
  root.querySelectorAll(selector).forEach((el) => {
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    const title = el.querySelector("title");
    if (title && !el.getAttribute("aria-label")) {
      el.setAttribute("aria-label", title.textContent.trim());
    }
  });
}

/* BOSH SAHIFAGA QAYTISH: barcha qatlamlarni yopadi */

function goHome() {
  [
    modal,
    territoriesPage,
    theoryPage,
    document.getElementById("region1Page"),
    document.getElementById("stage1Page"),
    document.getElementById("missionPage"),
    document.getElementById("tezkorGame"),
    document.getElementById("keysGame"),
    document.getElementById("tqGame"),
    document.getElementById("esGame"),
    document.getElementById("tblGame"),
    document.getElementById("arraGame"),
    document.getElementById("barGame"),
    document.getElementById("ptGame"),
    document.getElementById("kcGame"),
    document.getElementById("insGame"),
    document.getElementById("bmGame"),
    document.getElementById("skGame"),
    document.getElementById("pmGame"),
    document.getElementById("fsGame"),
    document.getElementById("lbGame"),
    document.getElementById("bbGame"),
    document.getElementById("aqGame"),
    document.getElementById("lessonVisualPage"),
    document.getElementById("theoryLessonOverlay"),
  ].forEach((el) => el && el.classList.add("hidden"));
  currentPage = null;
}

/* HUDUD SAHIFALARINI YOPISH */

function hideRegionPages() {
  document.querySelectorAll(".region-page").forEach((el) => el.classList.add("hidden"));
}

/* BO‘LIMNI OCHISH */

function openPage(pageName) {
  if (pageName === "home") {
    goHome();
    return;
  }
  if (pageName === "territories") {
    modal.classList.add("hidden");
    theoryPage.classList.add("hidden");
    hideRegionPages();
    territoriesPage.classList.remove("hidden");
    if (typeof renderTerritories === "function") renderTerritories();
    return;
  }
  if (pageName === "theory") {
    modal.classList.add("hidden");
    territoriesPage.classList.add("hidden");
    hideRegionPages();
    theoryPage.classList.remove("hidden");
    return;
  }

  // Tafakkur saroyi → "Farqni top" o‘yini
  if (pageName === "thinking" && typeof openFarqGame === "function") {
    window.stageReturn = null;
    openFarqGame();
    return;
  }

  const page = pages[pageName];

  if (!page) {
    console.error("Bo‘lim topilmadi:", pageName);
    return;
  }

  currentPage = pageName;
  previousFocus = document.activeElement;

  modalIcon.textContent = page.icon;
  modalTitle.textContent = page.title;
  modalDescription.textContent = page.description;
  continueButton.textContent =
    pageName === "competition" ? "Testni boshlash →" : "Davom etish →";

  modal.classList.remove("hidden");
  closeButton.focus();
}

/* MODALNI YOPISH */

function closeModal() {
  modal.classList.add("hidden");
  currentPage = null;

  if (previousFocus && typeof previousFocus.focus === "function") {
    previousFocus.focus();
  }
}

/* BOSH SAHIFA TUGMALARI */

if (interactionLayer) {
  makeFocusable(interactionLayer, "[data-page]");

  interactionLayer.addEventListener("click", (event) => {
    const button = event.target.closest("[data-page]");
    if (!button || !interactionLayer.contains(button)) return;
    openPage(button.getAttribute("data-page"));
  });

  interactionLayer.addEventListener("keydown", (event) => {
    const button = event.target.closest("[data-page]");
    if (!button) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPage(button.getAttribute("data-page"));
    }
  });
} else {
  console.error("SVG interaktiv qatlam topilmadi.");
}

closeButton.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

/* DAVOM ETISH */

continueButton.addEventListener("click", () => {
  if (currentPage && currentPage.startsWith("r1stage:")) {
    const stageNumber = Number(currentPage.split(":")[1]);
    closeModal();
    startRegion1Stage(stageNumber);
    return;
  }

  if (currentPage === "competition") {
    closeModal();
    openQuiz();
    return;
  }

  if (currentPage === "theory") {
    modalIcon.textContent = "📚";
    modalTitle.textContent = "Nazariy qism";
    modalDescription.textContent =
      "Bu yerda mavzuning kirish qismi, matn protsessori tushunchasi, o‘qitish maqsadlari, metodikasi, amaliy topshiriqlar, interfaol metodlar va baholash yoritiladi.";
    currentPage = "theory-intro";
    return;
  }

  if (currentPage === "theory-intro") {
    closeModal();
    return;
  }

  modalDescription.textContent =
    "Bu bo‘limning interaktiv mazmuni alohida sahifa sifatida ishlab chiqiladi.";
});

/* AMALIY QISM XARITASI */

if (territoriesHotspots) {
  makeFocusable(territoriesHotspots, "[data-region], [data-territories-action]");

  const activateTerritoriesHotspot = (target) => {
    // yangi xarita mantig‘i (territories.js): hududlar, kalitlar, rejim va boshqalar
    if (typeof handleTerritoriesTarget === "function" && handleTerritoriesTarget(target)) {
      return;
    }
    const region = target.closest("[data-region]");
    if (region) {
      if (region.dataset.region === "1" && typeof openRegion1 === "function") {
        openRegion1();
      } else {
        openPage("region" + region.dataset.region);
      }
      return;
    }
    const action = target.closest("[data-territories-action]");
    if (!action) return;
    const name = action.dataset.territoriesAction;
    if (name === "stay") {
      showToast("Siz hozir Amaliy qism xaritasidasiz.");
      return;
    }
    openPage(name);
  };

  territoriesHotspots.addEventListener("click", (event) => {
    activateTerritoriesHotspot(event.target);
  });
  territoriesHotspots.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activateTerritoriesHotspot(event.target);
    }
  });
}


/* =========================================
   NAZARIY SAYOHAT — 9 BO‘LIM
========================================= */

const theoryLessons = [
  {
    title: "Kirish",
    content: `
      <h3>Mavzuning dolzarbligi</h3>
      <p>
        Zamonaviy ta’lim jarayonida raqamli savodxonlikni
        rivojlantirish muhim vazifalardan biridir.
        Matn protsessorlaridan foydalanish o‘quvchilarga
        elektron hujjatlar yaratish, ma’lumotni tartibli
        ifodalash va natijalarni taqdim etish imkonini beradi.
      </p>

      <h3>Amaliy topshiriqlar asosida o‘qitish</h3>
      <p>
        Ushbu yondashuvda o‘quvchi bilimni faqat tinglab
        o‘zlashtirmaydi. U o‘qituvchi ko‘rsatmasi asosida
        matn yaratadi, tahrirlaydi, bezaydi va natijasini
        baholaydi. Shu tariqa nazariya amaliy ko‘nikmaga
        aylanadi.
      </p>

      <h3>Mavzuning ahamiyati</h3>
      <ul>
        <li>Raqamli savodxonlikni rivojlantiradi.</li>
        <li>Hujjatlar bilan ishlash madaniyatini shakllantiradi.</li>
        <li>Mustaqil va ijodiy faoliyatni qo‘llab-quvvatlaydi.</li>
        <li>Ta’limda faol ishtirokni ta’minlaydi.</li>
      </ul>

      <div class="lesson-example">
        <strong>Pedagogik misol:</strong>
        O‘quvchilar “Mening maktabim” mavzusida hujjat
        yaratib, unga sarlavha, matn va rasm joylashtiradilar.
        O‘qituvchi jarayonni kuzatib, natijani mezon
        asosida baholaydi.
      </div>
    `,
  },
  {
    title: "Matn protsessori tushunchasi",
    content: `
      <h3>Matn protsessori nima?</h3>
      <p>
        Matn protsessori — elektron matnli hujjatlarni
        yaratish, tahrirlash, formatlash, saqlash va
        chop etishga mo‘ljallangan dastur.
        Microsoft Word keng qo‘llaniladigan matn
        protsessorlaridan biridir.
      </p>

      <h3>Asosiy imkoniyatlari</h3>
      <ul>
        <li>Matn kiritish va xatolarni tuzatish.</li>
        <li>Shrift, o‘lcham, rang va abzatsni sozlash.</li>
        <li>Jadval, rasm va shakllar joylashtirish.</li>
        <li>Sahifa maydonlari va yo‘nalishini belgilash.</li>
        <li>Hujjatni saqlash, ulashish va chop etish.</li>
      </ul>

      <h3>O‘qitishdagi o‘rni</h3>
      <p>
        Matn protsessori bilan ishlashni o‘rgatishda
        buyruqlarni yodlatishdan ko‘ra, ularni
        muayyan vazifani bajarishda qo‘llash samaraliroq.
      </p>

      <div class="lesson-example">
        <strong>Misol:</strong>
        “Sinf e’loni” hujjatini yaratish orqali
        o‘quvchi sarlavhani formatlash, matnni tekislash
        va faylni saqlashni birgalikda o‘rganadi.
      </div>
    `,
  },
  {
    title: "Maqsad va vazifalar",
    content: `
      <h3>O‘qitishning asosiy maqsadi</h3>
      <p>
        O‘quvchilarda matn protsessoridan mustaqil,
        maqsadga muvofiq va samarali foydalanish
        ko‘nikmalarini shakllantirish.
      </p>

      <h3>Ta’limiy vazifalar</h3>
      <ul>
        <li>Matn protsessori imkoniyatlarini tushuntirish.</li>
        <li>Hujjat yaratish va tahrirlashni o‘rgatish.</li>
        <li>Formatlash vositalarini amalda qo‘llash.</li>
      </ul>

      <h3>Rivojlantiruvchi vazifalar</h3>
      <ul>
        <li>Mantiqiy va ijodiy fikrlashni rivojlantirish.</li>
        <li>Muammoni mustaqil hal qilishga o‘rgatish.</li>
        <li>O‘z ishini tekshirish va takomillashtirish.</li>
      </ul>

      <h3>Tarbiyaviy vazifalar</h3>
      <p>
        Mas’uliyat, aniqlik, axborot madaniyati va
        hamkorlikda ishlash odatlarini shakllantirish.
      </p>

      <div class="lesson-example">
        <strong>Kutiladigan natija:</strong>
        O‘quvchi berilgan talablar asosida hujjat
        tayyorlaydi, saqlaydi va o‘z ishini tushuntiradi.
      </div>
    `,
  },
  {
    title: "O‘qitish metodikasi",
    content: `
      <h3>Metodik yondashuv</h3>
      <p>
        Mavzuni o‘qitishda tushuntirish, namoyish,
        amaliy mashq, mustaqil ish va teskari aloqa
        bosqichlari o‘zaro bog‘lanadi.
      </p>

      <h3>Darsni tashkil etish ketma-ketligi</h3>
      <ol>
        <li>O‘quvchilarni mavzuga qiziqtirish.</li>
        <li>Oldingi bilimlarni faollashtirish.</li>
        <li>Yangi amalni ko‘rsatib tushuntirish.</li>
        <li>O‘qituvchi bilan birga mashq bajarish.</li>
        <li>Mustaqil amaliy topshiriq bajarish.</li>
        <li>Natijani tekshirish va fikr bildirish.</li>
      </ol>

      <h3>Differensial yondashuv</h3>
      <p>
        Topshiriqlar o‘quvchilarning tayyorgarlik
        darajasiga moslashtiriladi: boshlang‘ich
        darajada namunaga asoslaniladi, yuqori darajada
        esa mustaqil loyihalash talab etiladi.
      </p>

      <div class="lesson-example">
        <strong>Metodik tavsiya:</strong>
        Avval tayyor hujjat namunasi ko‘rsatiladi.
        So‘ng o‘quvchilar shu namunani yaratib,
        oxirida o‘z dizaynlarini ishlab chiqadilar.
      </div>
    `,
  },
  {
    title: "Amaliy topshiriqlar",
    content: `
      <h3>Amaliy topshiriqning vazifasi</h3>
      <p>
        Amaliy topshiriq nazariy bilimni faoliyatda
        qo‘llash, mustaqillikni rivojlantirish va
        o‘zlashtirish darajasini aniqlashga xizmat qiladi.
      </p>

      <h3>Topshiriqlar darajalari</h3>
      <ol>
        <li>
          <strong>Reproduktiv:</strong>
          namunaga qarab matnni formatlash.
        </li>
        <li>
          <strong>Amaliy:</strong>
          berilgan talablarga mos hujjat yaratish.
        </li>
        <li>
          <strong>Ijodiy:</strong>
          hujjatning mazmuni va dizaynini
          mustaqil ishlab chiqish.
        </li>
      </ol>

      <h3>Topshiriq tuzish talablari</h3>
      <ul>
        <li>Maqsad aniq ko‘rsatilishi.</li>
        <li>Bajarish bosqichlari tushunarli bo‘lishi.</li>
        <li>Natija tekshiriladigan bo‘lishi.</li>
        <li>Baholash mezonlari oldindan berilishi.</li>
      </ul>

      <div class="lesson-example">
        <strong>Amaliy namuna:</strong>
        “Dars jadvali” nomli hujjat yarating.
        Jadval kiriting, sarlavhani bezang,
        sahifani sozlang va faylni saqlang.
      </div>
    `,
  },
  {
    title: "Interfaol metodlar",
    content: `
      <h3>Interfaol o‘qitishning mohiyati</h3>
      <p>
        Interfaol metodlar o‘quvchini faol fikrlash,
        muhokama qilish, hamkorlikda ishlash va
        mustaqil xulosa chiqarishga undaydi.
      </p>

      <h3>Mavzuga mos metodlar</h3>
      <ul>
        <li>
          <strong>Klaster:</strong>
          matn protsessorining imkoniyatlarini guruhlash.
        </li>
        <li>
          <strong>Venn diagrammasi:</strong>
          matn muharriri va matn protsessorini taqqoslash.
        </li>
        <li>
          <strong>Fishbone:</strong>
          hujjat formatlashdagi xatolar sababini tahlil qilish.
        </li>
        <li>
          <strong>Aqliy hujum:</strong>
          sifatli hujjat talablarini aniqlash.
        </li>
        <li>
          <strong>BBB:</strong>
          bilaman, bilishni xohlayman, bilib oldim
          jadvali bilan o‘zlashtirishni kuzatish.
        </li>
      </ul>

      <div class="lesson-example">
        <strong>Misol:</strong>
        Guruhlar “Sifatli hujjat qanday bo‘lishi kerak?”
        savoliga klaster tuzadilar, so‘ng xulosalarini
        Word hujjatida rasmiylashtiradilar.
      </div>
    `,
  },
  {
    title: "Baholash va nazorat",
    content: `
      <h3>Baholashning maqsadi</h3>
      <p>
        Baholash o‘quvchining bilimini, amaliy
        ko‘nikmasini va topshiriqni mustaqil bajarish
        darajasini aniqlashga xizmat qiladi.
      </p>

      <h3>Baholash mezonlari</h3>
      <ul>
        <li>Topshiriq talablariga moslik — 30 ball.</li>
        <li>Matnni to‘g‘ri formatlash — 25 ball.</li>
        <li>Hujjat tuzilishi va tartibi — 20 ball.</li>
        <li>Mustaqillik va ijodkorlik — 15 ball.</li>
        <li>Faylni to‘g‘ri saqlash — 10 ball.</li>
      </ul>

      <h3>Nazorat shakllari</h3>
      <p>
        Og‘zaki savol-javob, qisqa test, amaliy
        topshiriq, o‘z-o‘zini baholash va o‘zaro
        baholashdan foydalanish mumkin.
      </p>

      <div class="lesson-example">
        <strong>Teskari aloqa:</strong>
        O‘qituvchi faqat ball qo‘ymaydi, balki
        muvaffaqiyatli bajarilgan ishlarni va
        yaxshilanishi kerak bo‘lgan jihatlarni
        ham ko‘rsatadi.
      </div>
    `,
  },
  {
    title: "Xulosa",
    content: `
      <h3>Umumiy xulosa</h3>
      <p>
        Matn protsessori bilan ishlash mavzusini
        amaliy topshiriqlar asosida o‘qitish
        nazariy bilim va amaliy faoliyatni
        birlashtirish imkonini beradi.
      </p>

      <p>
        O‘quvchi matn protsessorining vazifalarini
        tushunish bilan birga, hujjat yaratish,
        tahrirlash, formatlash va natijani
        baholash tajribasiga ega bo‘ladi.
      </p>

      <h3>Samarali o‘qitish shartlari</h3>
      <ul>
        <li>Aniq maqsad va kutiladigan natija.</li>
        <li>Bosqichma-bosqich amaliy faoliyat.</li>
        <li>Interfaol va hamkorlikdagi mashg‘ulotlar.</li>
        <li>Adolatli baholash va muntazam teskari aloqa.</li>
      </ul>

      <div class="lesson-example">
        <strong>Asosiy g‘oya:</strong>
        Bilimni amaliyotda qo‘llash orqali
        o‘quvchining mustaqil ishlash
        kompetensiyasi rivojlanadi.
      </div>
    `,
  },
  {
    title: "Bilimni tekshirish",
    content: `
      <h3>O‘z bilimingizni tekshiring</h3>
      <p>
        Quyidagi savollarga javob bera olishingizni
        tekshiring:
      </p>

      <ol>
        <li>Matn protsessori nima va uning vazifalari qanday?</li>
        <li>Amaliy topshiriqlar asosida o‘qitishning afzalligi nimada?</li>
        <li>O‘qitish metodikasining asosiy bosqichlarini sanang.</li>
        <li>Klaster va Venn diagrammasini mavzuda qanday qo‘llash mumkin?</li>
        <li>Amaliy ishni qanday mezonlar bilan baholash mumkin?</li>
      </ol>

      <h3>Vaziyatli topshiriq</h3>
      <p>
        O‘quvchilar Word dasturida jadval yaratishni
        o‘rganmoqdalar. Ular uchun kirish mashqi,
        mustaqil topshiriq va uchta baholash mezonini
        ishlab chiqing.
      </p>

      <div class="lesson-example">
        <strong>Yakuniy vazifa:</strong>
        O‘z javoblaringizni tahlil qiling.
        Keyingi bosqichda avtomatik baholanadigan
        test savollarini bajarasiz.
      </div>
    `,
  },
];

/* ELEMENTLAR */

const theoryRoot = document.getElementById("theoryPage");
const theoryHotspots = theoryRoot.querySelector(".theory-hotspots");
const lessonVisualPage = document.getElementById("lessonVisualPage");
const lessonVisualImage = lessonVisualPage.querySelector(".lesson-visual-image");
const lessonVisualHotspots = lessonVisualPage.querySelector(
  ".lesson-visual-hotspots"
);
const lessonPracticeHotspot = document.getElementById("lessonPracticeHotspot");
const lessonTextButton = document.getElementById("lessonTextButton");

const visualLessonImages = {
  0: "assets/images/kirish-nazariyasi.webp",
  1: "assets/images/matn-protsessori-nazariyasi.webp",
  2: "assets/images/maqsad-va-vazifalar.webp",
  3: "assets/images/oqitish-metodikasi.webp",
  4: "assets/images/amaliy-topshiriqlar.webp",
  5: "assets/images/interfaol-metodlar.webp",
  6: "assets/images/baholash-va-nazorat.webp",
  7: "assets/images/xulosa.webp",
  8: "assets/images/bilimni-tekshirish.webp",
};

const theoryOverlay = document.getElementById("theoryLessonOverlay");
const theoryTitle = document.getElementById("theoryLessonTitle");
const theoryContent = document.getElementById("theoryLessonContent");
const theoryNumber = document.getElementById("theoryLessonNumber");
const theoryCounter = document.getElementById("theoryLessonCounter");
const theoryPrevious = document.getElementById("theoryPrevious");
const theoryNext = document.getElementById("theoryNext");
const theoryClose = document.getElementById("closeTheoryLesson");

const LESSON_COUNT = theoryLessons.length;

/* HOLAT */

let activeTheoryLesson = 0;
const completedTheoryLessons = new Set();
let theorySoundEnabled = true;
let theoryFinishedAnnounced = false;

/* PROGRESS */

function getTheoryProgress() {
  return Math.round((completedTheoryLessons.size / LESSON_COUNT) * 100);
}

function updateProgressViews() {
  const percent = getTheoryProgress();
  document.querySelectorAll("[data-progress-value]").forEach((el) => {
    el.textContent = percent + "%";
  });
  document.querySelectorAll("[data-progress-fill]").forEach((el) => {
    el.style.width = percent + "%";
  });
  document.querySelectorAll("[data-progress-bar]").forEach((el) => {
    el.setAttribute("aria-valuenow", String(percent));
  });
}

function completeTheoryLesson(index) {
  if (index < 0 || index >= LESSON_COUNT) return;
  completedTheoryLessons.add(index);
  updateProgressViews();

  if (completedTheoryLessons.size === LESSON_COUNT && !theoryFinishedAnnounced) {
    theoryFinishedAnnounced = true;
    showToast(
      "🎉 Nazariy sayohat yakunlandi! Endi «Yakuniy test» ochiq.",
      5000
    );
  }
}

function isTheoryFinished() {
  return completedTheoryLessons.size === LESSON_COUNT;
}

/* DARSNI RASM KO‘RINISHIDA OCHISH */

function showTheoryLesson(index) {
  if (index < 0 || index >= LESSON_COUNT) return;

  activeTheoryLesson = index;
  theoryOverlay.classList.add("hidden");

  lessonVisualImage.src = visualLessonImages[index];
  lessonVisualImage.alt = theoryLessons[index].title + " — nazariy dars";

  // "Amaliy topshiriq" kartasi faqat Kirish rasmida shu joyda turadi
  if (lessonPracticeHotspot) {
    lessonPracticeHotspot.style.display = index === 0 ? "" : "none";
  }

  lessonVisualPage.classList.remove("hidden");
  completeTheoryLesson(index);
}

/* DARSNI MATN KO‘RINISHIDA OCHISH */

function showTheoryText(index) {
  if (index < 0 || index >= LESSON_COUNT) return;

  activeTheoryLesson = index;
  const lesson = theoryLessons[index];

  theoryTitle.textContent = lesson.title;
  theoryContent.innerHTML = lesson.content;
  theoryNumber.textContent =
    String(index + 1).padStart(2, "0") + " / " + String(LESSON_COUNT).padStart(2, "0");
  theoryCounter.textContent = index + 1 + " / " + LESSON_COUNT;

  theoryPrevious.disabled = index === 0;
  theoryNext.textContent = index === LESSON_COUNT - 1 ? "Yakunlash ✓" : "Keyingi →";

  theoryOverlay.classList.remove("hidden");
  theoryContent.scrollTop = 0;
  completeTheoryLesson(index);
  theoryClose.focus();
}

function closeTheoryLesson() {
  theoryOverlay.classList.add("hidden");
  // rasm sahifasi ochiq bo‘lsa, o‘sha darsning rasmini ko‘rsatamiz
  if (!lessonVisualPage.classList.contains("hidden")) {
    showTheoryLesson(activeTheoryLesson);
  }
}

function closeLessonVisualPage() {
  lessonVisualPage.classList.add("hidden");
}

/* Oxirgi darsdan keyin: nazariy sahifaga qaytish */

function finishTheoryJourney() {
  theoryOverlay.classList.add("hidden");
  closeLessonVisualPage();
  // 9-darsdan keyin: Amaliy qism — 6 hududli xaritaga o‘tamiz
  openPage("territories");
  showToast(
    "🎉 Nazariy qism yakunlandi! Endi Amaliy qism: 1-hududdan boshlang.",
    5500
  );
}

/* MATNLI OYNA TUGMALARI */

theoryPrevious.addEventListener("click", () => {
  showTheoryText(activeTheoryLesson - 1);
});

theoryNext.addEventListener("click", () => {
  if (activeTheoryLesson < LESSON_COUNT - 1) {
    showTheoryText(activeTheoryLesson + 1);
  } else {
    finishTheoryJourney();
  }
});

theoryClose.addEventListener("click", closeTheoryLesson);

theoryOverlay.addEventListener("click", (event) => {
  if (event.target === theoryOverlay) closeTheoryLesson();
});

if (lessonTextButton) {
  lessonTextButton.addEventListener("click", () => {
    showTheoryText(activeTheoryLesson);
  });
}

/* RASMLI DARS SAHIFASI TUGMALARI */

makeFocusable(lessonVisualHotspots, "[data-lesson], [data-visual-action]");

function activateLessonVisualHotspot(target) {
  const lessonButton = target.closest("[data-lesson]");

  if (lessonButton) {
    showTheoryLesson(Number(lessonButton.dataset.lesson));
    return;
  }

  const action = target.closest("[data-visual-action]")?.dataset.visualAction;

  if (action === "next") {
    if (activeTheoryLesson < LESSON_COUNT - 1) {
      showTheoryLesson(activeTheoryLesson + 1);
    } else {
      finishTheoryJourney();
    }
  } else if (action === "previous") {
    if (activeTheoryLesson > 0) {
      showTheoryLesson(activeTheoryLesson - 1);
    } else {
      closeLessonVisualPage();
    }
  } else if (action === "close") {
    closeLessonVisualPage();
  } else if (action === "practice") {
    showTheoryLesson(4);
  } else if (action === "zuko") {
    showToast("🤖 Salom! Men ZUKO. Chap menyudan bo‘lim tanlang yoki «Keyingi →» ni bosing.");
  }
}

lessonVisualHotspots.addEventListener("click", (event) => {
  activateLessonVisualHotspot(event.target);
});

lessonVisualHotspots.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    activateLessonVisualHotspot(event.target);
  }
});

/* NAZARIY SAHIFA TUGMALARI */

function handleTheoryAction(action) {
  switch (action) {
    case "home":
      goHome();
      break;

    case "start":
    case "theory-info":
      showTheoryLesson(0);
      break;

    case "practice":
      showTheoryLesson(4);
      break;

    case "interactive":
      showTheoryLesson(5);
      break;

    case "assessment":
      showTheoryLesson(6);
      break;

    case "zuko":
      showToast(
        "🤖 Salom! Men ZUKO. Chap menyudan bo‘lim tanlang yoki «Kursni boshlash» tugmasini bosing!"
      );
      break;

    case "map":
      showToast(
        "🗺️ Nazariy sayohat: " +
          LESSON_COUNT +
          " ta bo‘lim. Ko‘rilgani: " +
          completedTheoryLessons.size +
          " / " +
          LESSON_COUNT +
          " (" +
          getTheoryProgress() +
          "%)."
      );
      break;

    case "test":
      if (!isTheoryFinished()) {
        showToast(
          "🔒 Yakuniy test uchun avval barcha " +
            LESSON_COUNT +
            " ta bo‘limni ko‘ring. Hozir: " +
            completedTheoryLessons.size +
            " / " +
            LESSON_COUNT +
            "."
        );
      } else {
        openQuiz();
      }
      break;

    case "certificate": {
      const result = getQuizBestResult();
      if (result && result.passed) {
        showToast(
          "📜 Tabriklaymiz! Siz testdan " +
            result.score +
            " ball bilan o‘tdingiz. Sertifikat sahifasi keyingi bosqichda qo‘shiladi.",
          5000
        );
      } else {
        showToast(
          "🔒 Sertifikat yakuniy testdan kamida 70 ball olgandan keyin ochiladi."
        );
      }
      break;
    }

    case "rewards":
    case "achievements": {
      const best = getQuizBestResult();
      showToast(
        "🏆 Ko‘rilgan bo‘limlar: " +
          completedTheoryLessons.size +
          " / " +
          LESSON_COUNT +
          (best ? ". Eng yaxshi test natijasi: " + best.score + " ball." : ".")
      );
      break;
    }

    case "settings":
      showToast("⚙️ Sozlamalar oynasi keyingi bosqichda qo‘shiladi.");
      break;

    case "sound":
      theorySoundEnabled = !theorySoundEnabled;
      showToast("🔊 Ovoz: " + (theorySoundEnabled ? "yoqilgan" : "o‘chirilgan"));
      break;
  }
}

makeFocusable(theoryHotspots, "[data-lesson], [data-theory-action]");

function activateTheoryHotspot(target) {
  const lessonButton = target.closest("[data-lesson]");

  if (lessonButton) {
    showTheoryLesson(Number(lessonButton.dataset.lesson));
    return;
  }

  const actionButton = target.closest("[data-theory-action]");
  if (actionButton) {
    handleTheoryAction(actionButton.dataset.theoryAction);
  }
}

theoryHotspots.addEventListener("click", (event) => {
  activateTheoryHotspot(event.target);
});

theoryHotspots.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    activateTheoryHotspot(event.target);
  }
});

/* ESC: faqat eng ustdagi oynani yopadi */

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  if (isQuizOpen()) {
    requestCloseQuiz();
    return;
  }
  if (!modal.classList.contains("hidden")) {
    closeModal();
    return;
  }
  if (!theoryOverlay.classList.contains("hidden")) {
    closeTheoryLesson();
    return;
  }
  if (!lessonVisualPage.classList.contains("hidden")) {
    closeLessonVisualPage();
    return;
  }
  const cwPage = document.getElementById("cwPage");
  if (cwPage && !cwPage.classList.contains("hidden")) {
    closeKrossvord();
    return;
  }
  const vennPage = document.getElementById("vennPage");
  if (vennPage && !vennPage.classList.contains("hidden")) {
    closeVenn();
    return;
  }
  const esGame = document.getElementById("esGame");
  if (esGame && !esGame.classList.contains("hidden")) {
    requestCloseEsGame();
    return;
  }
  const esPage = document.getElementById("esPage");
  if (esPage && !esPage.classList.contains("hidden")) {
    closeEstafeta();
    return;
  }
  const tqGame = document.getElementById("tqGame");
  if (tqGame && !tqGame.classList.contains("hidden")) {
    closeTqGame();
    return;
  }
  const tqPage = document.getElementById("tqPage");
  if (tqPage && !tqPage.classList.contains("hidden")) {
    closeTadqiqot();
    return;
  }
  const bingoPage = document.getElementById("bingoPage");
  if (bingoPage && !bingoPage.classList.contains("hidden")) {
    closeBingo();
    return;
  }
  const keysGame = document.getElementById("keysGame");
  if (keysGame && !keysGame.classList.contains("hidden")) {
    closeKeysGame();
    return;
  }
  const keysPage = document.getElementById("keysPage");
  if (keysPage && !keysPage.classList.contains("hidden")) {
    closeKeys();
    return;
  }
  const tezkorGame = document.getElementById("tezkorGame");
  if (tezkorGame && !tezkorGame.classList.contains("hidden")) {
    requestCloseTezkorGame();
    return;
  }
  const tezkorPage = document.getElementById("tezkorPage");
  if (tezkorPage && !tezkorPage.classList.contains("hidden")) {
    closeTezkor();
    return;
  }
  const klasterPage = document.getElementById("klasterPage");
  if (klasterPage && !klasterPage.classList.contains("hidden")) {
    closeKlaster();
    return;
  }
  const farqPage = document.getElementById("farqPage");
  if (farqPage && !farqPage.classList.contains("hidden")) {
    closeFarqGame();
    return;
  }
  const missionPage = document.getElementById("missionPage");
  if (missionPage && !missionPage.classList.contains("hidden")) {
    closeMission();
    return;
  }
  const stage1Page = document.getElementById("stage1Page");
  if (stage1Page && !stage1Page.classList.contains("hidden")) {
    backToRegion1Map();
    return;
  }
  const aqGame = document.getElementById("aqGame");
  if (aqGame && !aqGame.classList.contains("hidden")) {
    aqGame.classList.add("hidden");
    if (typeof aqRenderPage === "function") aqRenderPage();
    return;
  }
  const aqPage = document.getElementById("aqPage");
  if (aqPage && !aqPage.classList.contains("hidden")) {
    closeArqon();
    return;
  }
  const bbGame = document.getElementById("bbGame");
  if (bbGame && !bbGame.classList.contains("hidden")) {
    if (typeof bbSyncText === "function" && bb.phase === 3) bbSyncText();
    bbGame.classList.add("hidden");
    if (typeof bbRenderPage === "function") bbRenderPage();
    return;
  }
  const bbPage = document.getElementById("bbPage");
  if (bbPage && !bbPage.classList.contains("hidden")) {
    closeBbb();
    return;
  }
  const lbGame = document.getElementById("lbGame");
  if (lbGame && !lbGame.classList.contains("hidden")) {
    lbGame.classList.add("hidden");
    if (typeof lbRenderPage === "function") lbRenderPage();
    return;
  }
  const lbPage = document.getElementById("lbPage");
  if (lbPage && !lbPage.classList.contains("hidden")) {
    closeLabirint();
    return;
  }
  const fsGame = document.getElementById("fsGame");
  if (fsGame && !fsGame.classList.contains("hidden")) {
    fsGame.classList.add("hidden");
    if (typeof fsRenderPage === "function") fsRenderPage();
    return;
  }
  const fsPage = document.getElementById("fsPage");
  if (fsPage && !fsPage.classList.contains("hidden")) {
    closeFsmu();
    return;
  }
  const pmGame = document.getElementById("pmGame");
  if (pmGame && !pmGame.classList.contains("hidden")) {
    if (typeof pmStopTimer === "function") pmStopTimer();
    pmGame.classList.add("hidden");
    if (typeof pmRenderPage === "function") pmRenderPage();
    return;
  }
  const pmPage = document.getElementById("pmPage");
  if (pmPage && !pmPage.classList.contains("hidden")) {
    closePantomima();
    return;
  }
  const skGame = document.getElementById("skGame");
  if (skGame && !skGame.classList.contains("hidden")) {
    skGame.classList.add("hidden");
    return;
  }
  const skPage = document.getElementById("skPage");
  if (skPage && !skPage.classList.contains("hidden")) {
    closeSinkveyn();
    return;
  }
  const bmGame = document.getElementById("bmGame");
  if (bmGame && !bmGame.classList.contains("hidden")) {
    bmGame.classList.add("hidden");
    return;
  }
  const bmPage = document.getElementById("bmPage");
  if (bmPage && !bmPage.classList.contains("hidden")) {
    closeBumerang();
    return;
  }
  const insGame = document.getElementById("insGame");
  if (insGame && !insGame.classList.contains("hidden")) {
    insGame.classList.add("hidden");
    return;
  }
  const insPage = document.getElementById("insPage");
  if (insPage && !insPage.classList.contains("hidden")) {
    closeInsert();
    return;
  }
  const kcGame = document.getElementById("kcGame");
  if (kcGame && !kcGame.classList.contains("hidden")) {
    kcRequestClose();
    return;
  }
  const kcPage = document.getElementById("kcPage");
  if (kcPage && !kcPage.classList.contains("hidden")) {
    closeKimChaqqon();
    return;
  }
  const ptGame = document.getElementById("ptGame");
  if (ptGame && !ptGame.classList.contains("hidden")) {
    ptGame.classList.add("hidden");
    return;
  }
  const ptPage = document.getElementById("ptPage");
  if (ptPage && !ptPage.classList.contains("hidden")) {
    closePeer();
    return;
  }
  const barPage = document.getElementById("barPage");
  if (barPage && !barPage.classList.contains("hidden")) {
    if (document.getElementById("barGame").classList.contains("hidden")) closeBaraban();
    return;
  }
  const arraGame = document.getElementById("arraGame");
  if (arraGame && !arraGame.classList.contains("hidden")) {
    arraGame.classList.add("hidden");
    return;
  }
  const arraPage = document.getElementById("arraPage");
  if (arraPage && !arraPage.classList.contains("hidden")) {
    closeArra();
    return;
  }
  const domPage = document.getElementById("domPage");
  if (domPage && !domPage.classList.contains("hidden")) {
    closeDomino();
    return;
  }
  const tblGame = document.getElementById("tblGame");
  if (tblGame && !tblGame.classList.contains("hidden")) {
    tblGame.classList.add("hidden");
    return;
  }
  const tblPage = document.getElementById("tblPage");
  if (tblPage && !tblPage.classList.contains("hidden")) {
    closeTbl();
    return;
  }
  const region3Page = document.getElementById("region3Page");
  if (region3Page && !region3Page.classList.contains("hidden")) {
    openPage("territories");
    return;
  }
  const region2Page = document.getElementById("region2Page");
  if (region2Page && !region2Page.classList.contains("hidden")) {
    openPage("territories");
    return;
  }
  const region1Page = document.getElementById("region1Page");
  if (region1Page && !region1Page.classList.contains("hidden")) {
    openPage("territories");
    return;
  }
  if (!territoriesPage.classList.contains("hidden")) {
    territoriesPage.classList.add("hidden");
  }
});

updateProgressViews();
console.log("WORD MASTER 3D yuklandi.");

/* Dars rasmlarini oldindan yuklab qo‘yish (bo‘limlar tez almashadi) */
window.addEventListener("load", () => {
  Object.values(visualLessonImages).forEach((src) => {
    const img = new Image();
    img.src = src;
  });
});
