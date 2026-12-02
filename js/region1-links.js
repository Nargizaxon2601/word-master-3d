"use strict";

/* =========================================
   1-HUDUD BOSQICHLARIGA SAHIFALARNI ULASH
   1 — Muammoli vaziyat (stage1.js)
   2 — Farqni top (farq.js)
   3 — Klaster (klaster.js)
   4 — Tezkor tahrirchi (tezkor.js)
   5 — Keys-stadi (keys.js)
   6 — Word Bingo (bingo.js)
   7 — Tadqiqot metodi (tadqiqot.js)
   8 — Word estafetasi (estafeta.js)
   9 — Venn diagrammasi (venn.js)
   10 — Word krossvordi (krossvord.js)
   1-hudud xaritasidan ochilganda «orqaga» tugmalari xaritaga qaytaradi.
========================================= */

window.stageReturn = null;

function openFromRegion1(openFn) {
  return () => {
    window.stageReturn = "region1";
    hideRegionPages();
    openFn();
  };
}

if (typeof region1StagePages === "object") {
  if (typeof openFarqGame === "function") region1StagePages[2] = openFromRegion1(openFarqGame);
  if (typeof openKlaster === "function") region1StagePages[3] = openFromRegion1(openKlaster);
  if (typeof openTezkor === "function") region1StagePages[4] = openFromRegion1(openTezkor);
  if (typeof openKeys === "function") region1StagePages[5] = openFromRegion1(openKeys);
  if (typeof openBingo === "function") region1StagePages[6] = openFromRegion1(openBingo);
  if (typeof openTadqiqot === "function") region1StagePages[7] = openFromRegion1(openTadqiqot);
  if (typeof openEstafeta === "function") region1StagePages[8] = openFromRegion1(openEstafeta);
  if (typeof openVenn === "function") region1StagePages[9] = openFromRegion1(openVenn);
  if (typeof openKrossvord === "function") region1StagePages[10] = openFromRegion1(openKrossvord);
}

/* Boshqa joydan (bosh sahifa, Amaliy qism xaritasi) ochilsa — oddiy qaytish */
if (typeof openRegion1 === "function") {
  const originalOpenRegion1 = openRegion1;
  // xaritaga qaytilganda belgini tozalaymiz
  window.openRegion1 = function () {
    window.stageReturn = null;
    originalOpenRegion1();
  };
}
