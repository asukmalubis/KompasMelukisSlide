/* Panel Review Trend: menampilkan kartu tren dari data awal dan penyimpanan. */
(function (root) {
  "use strict";
  var KMS = root.KMS, h = KMS.h, T = KMS.trends;

  /* Status bersama panel ini; fitur lain menambah kontrol lewat KMS.trendHooks. */
  var state = { trends: T.merge(KMS.store.read("trends", {})) };
  KMS.trendState = state;
  KMS.trendHooks = KMS.trendHooks || { top: [], afterNote: [], beforeList: [], cardActions: [], filter: null };

  /* Simpan satu tren lalu gambar ulang. */
  KMS.saveTrend = function (t) {
    state.trends[t.id] = T.normalize(t);
    var saved = KMS.store.read("trends", {});
    saved[t.id] = state.trends[t.id];
    if (!KMS.store.write("trends", saved)) KMS.note("Gagal menyimpan. Penyimpanan peramban mungkin penuh atau diblokir.");
    KMS.render();
  };

  function meter(n, arah) {
    var m = h("span", { class: "meter " + arah, role: "img", "aria-label": "Dampak " + n + " dari 5" });
    for (var i = 1; i <= 5; i++) m.appendChild(h("i", { class: i <= n ? "on" : "" }));
    return m;
  }

  function card(t) {
    var kids = [
      h("div", { class: "row sp" }, [
        h("span", { class: "row" }, [
          h("span", { class: "pill " + t.arah, text: T.ARAH[t.arah] }),
          h("span", { class: "pill plain", text: T.STATUS[t.status] })
        ]),
        meter(t.dampak, t.arah)
      ]),
      h("h3", { text: t.judul }),
      t.sinyal ? h("div", null, [h("span", { class: "lbl", text: "Sinyal" }), h("p", { text: t.sinyal })]) : null,
      t.implikasi ? h("div", null, [h("span", { class: "lbl", text: "Artinya bagi kita" }), h("p", { text: t.implikasi })]) : null
    ];
    KMS.trendHooks.cardActions.forEach(function (fn) { kids.push(fn(t)); });
    return h("article", { class: "card" + (t.status === "ditolak" ? " off" : "") }, kids);
  }

  function draw(main) {
    var p = h("section", { "aria-labelledby": "trend-title" });
    p.appendChild(h("h2", { id: "trend-title", class: "sr-only", text: "Review Trend" }));
    function slot(name) { KMS.trendHooks[name].forEach(function (fn) { var n = fn(); if (n) p.appendChild(n); }); }
    slot("top");
    p.appendChild(h("p", { class: "note", text: "Tren berstatus Usulan adalah hipotesis, belum diverifikasi dengan data pasar. Cek dulu sebelum menyetujui atau memakainya di proposal." }));
    slot("afterNote");
    p.appendChild(h("p", { class: "src", text: "Usulan berasal dari pengetahuan umum Claude, bukan pencarian web terbaru." }));
    slot("beforeList");

    var list = T.sorted(state.trends);
    if (KMS.trendHooks.filter) list = list.filter(KMS.trendHooks.filter);
    if (!list.length) p.appendChild(h("div", { class: "empty", text: "Tidak ada tren pada filter ini." }));
    var g = h("div", { class: "grid" });
    list.forEach(function (t) { g.appendChild(card(t)); });
    p.appendChild(g);
    main.appendChild(p);
  }

  KMS.panels = KMS.panels || [];
  KMS.panels.push(draw);
})(window);
