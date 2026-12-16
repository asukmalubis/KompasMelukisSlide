/* Kerangka aplikasi: tema, status penyimpanan, dan titik masuk render. */
(function (root) {
  "use strict";
  var KMS = root.KMS;
  var store = KMS.storeLib.createStore();
  KMS.store = store;

  /* ===== Tema terang/gelap: ikut sistem, bisa dipaksa lewat tombol. ===== */
  var THEMES = ["auto", "light", "dark"];
  var THEME_LABEL = { auto: "Tema: ikut sistem", light: "Tema: terang", dark: "Tema: gelap" };
  function applyTheme(t) {
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
    var btn = document.getElementById("theme");
    if (btn) btn.textContent = THEME_LABEL[t] || THEME_LABEL.auto;
  }
  function initTheme() {
    var cur = store.read("theme", "auto");
    if (THEMES.indexOf(cur) < 0) cur = "auto";
    applyTheme(cur);
    document.getElementById("theme").addEventListener("click", function () {
      cur = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
      store.write("theme", cur);
      applyTheme(cur);
    });
  }

  /* ===== Baris status penyimpanan ===== */
  var msg = "";
  function sync() {
    var e = document.getElementById("sync");
    e.textContent = msg || (store.persistent
      ? "Data tersimpan di peramban ini. Tim lain belum melihat perubahan Anda."
      : "Penyimpanan peramban tidak tersedia. Perubahan hanya berlaku sampai halaman ditutup.");
  }
  /* Pesan di baris status; ms opsional untuk menghapusnya otomatis. */
  var noteTimer = null;
  KMS.note = function (m, ms) {
    msg = m; sync();
    clearTimeout(noteTimer);
    if (ms) noteTimer = setTimeout(function () { msg = ""; sync(); }, ms);
  };

  /* ===== Render: tiap fitur mendaftarkan panelnya sendiri ===== */
  KMS.panels = KMS.panels || [];
  /* Gambar ulang seluruh panel. Elemen ber-data-focus yang sedang fokus dipulihkan sesudahnya,
   * agar pengguna papan ketik tidak kehilangan posisi. */
  KMS.render = function () {
    var main = document.getElementById("main");
    var a = document.activeElement, key = a && main.contains(a) ? a.getAttribute("data-focus") : null;
    main.textContent = "";
    if (key) setTimeout(function () {
      var els = main.querySelectorAll("[data-focus]");
      for (var i = 0; i < els.length; i++) if (els[i].getAttribute("data-focus") === key) { els[i].focus(); break; }
    }, 0);
    if (!KMS.panels.length) {
      main.appendChild(KMS.h("div", { class: "empty", text: "Belum ada panel." }));
      return;
    }
    KMS.panels.forEach(function (draw) { draw(main); });
  };

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    sync();
    KMS.render();
  });
})(window);
