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

  /* ===== Tab: tiap fitur mendaftarkan tabnya sendiri lewat KMS.addTab ===== */
  KMS.tabs = [];
  var active = null;
  /* addTab(id, label, draw, nextLabel?): nextLabel = teks tombol menuju tab ini dari tab sebelumnya. */
  KMS.addTab = function (id, label, draw, nextLabel) {
    KMS.tabs.push({ id: id, label: label, draw: draw, nextLabel: nextLabel || ("Lanjut ke " + label) });
  };
  function tabIndex(id) {
    for (var i = 0; i < KMS.tabs.length; i++) if (KMS.tabs[i].id === id) return i;
    return -1;
  }
  function fromHash() { var id = location.hash.slice(1); return tabIndex(id) >= 0 ? id : null; }

  /* Pindah tab. focusTab: fokus ke tombol tab (navigasi panah); top: gulir ke atas (tombol lanjut). */
  KMS.show = function (id, opts) {
    if (tabIndex(id) < 0) return;
    active = id;
    if (location.hash.slice(1) !== id) history.replaceState(null, "", "#" + id);
    KMS.render();
    if (opts && opts.focusTab) document.getElementById("tab-" + id).focus();
    if (opts && opts.top) { window.scrollTo(0, 0); document.getElementById("tab-" + id).focus(); }
  };

  function drawTabs() {
    var nav = document.getElementById("tabs");
    nav.textContent = "";
    nav.hidden = false;
    KMS.tabs.forEach(function (t, i) {
      var on = t.id === active;
      var b = KMS.h("button", {
        class: "tab", role: "tab", id: "tab-" + t.id, "aria-controls": "main",
        "aria-selected": String(on), tabindex: on ? "0" : "-1", type: "button",
        onclick: function () { KMS.show(t.id); },
        onkeydown: function (e) {
          var n = KMS.tabs.length, j = null;
          if (e.key === "ArrowRight") j = (i + 1) % n;
          else if (e.key === "ArrowLeft") j = (i - 1 + n) % n;
          else if (e.key === "Home") j = 0;
          else if (e.key === "End") j = n - 1;
          if (j == null) return;
          e.preventDefault();
          KMS.show(KMS.tabs[j].id, { focusTab: true });
        }
      }, [KMS.h("span", { class: "n", text: String(i + 1) }), t.label]);
      nav.appendChild(b);
    });
  }

  /* Gambar ulang tab aktif. Elemen ber-data-focus yang sedang fokus dipulihkan sesudahnya,
   * agar pengguna papan ketik tidak kehilangan posisi. */
  KMS.render = function () {
    var main = document.getElementById("main");
    var a = document.activeElement, key = a && main.contains(a) ? a.getAttribute("data-focus") : null;
    if (!KMS.tabs.length) {
      main.textContent = "";
      main.appendChild(KMS.h("div", { class: "empty", text: "Belum ada panel." }));
      return;
    }
    if (tabIndex(active) < 0) active = fromHash() || KMS.tabs[0].id;
    drawTabs();
    main.textContent = "";
    var i = tabIndex(active), tab = KMS.tabs[i];
    main.setAttribute("aria-labelledby", "tab-" + tab.id);
    tab.draw(main);
    var next = KMS.tabs[i + 1];
    if (next) main.appendChild(KMS.h("div", { class: "row next" }, [
      KMS.h("button", { class: "btn", type: "button", text: next.nextLabel, onclick: function () { KMS.show(next.id, { top: true }); } })
    ]));
    if (key) setTimeout(function () {
      var els = main.querySelectorAll("[data-focus]");
      for (var k = 0; k < els.length; k++) if (els[k].getAttribute("data-focus") === key) { els[k].focus(); break; }
    }, 0);
  };
  window.addEventListener("hashchange", function () { var id = fromHash(); if (id && id !== active) KMS.show(id); });

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    sync();
    KMS.render();
  });
})(window);
