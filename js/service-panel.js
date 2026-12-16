/* Panel Your Service: menilai tiap layanan terhadap AI. */
(function (root) {
  "use strict";
  var KMS = root.KMS, h = KMS.h, S = KMS.services;

  /* Penilaian tim disimpan sebagai { idLayanan: "good" | "mid" | "bad" }. */
  var state = { overrides: KMS.store.read("services", {}) || {} };
  KMS.serviceState = state;
  KMS.serviceStatus = function (svc) { return S.statusOf(svc, state.overrides); };

  function setStatus(id, status) {
    state.overrides[id] = status;
    if (!KMS.store.write("services", state.overrides)) KMS.note("Gagal menyimpan. Penyimpanan peramban mungkin penuh atau diblokir.");
    KMS.render();
  }

  function field(label, text) {
    return h("div", null, [h("span", { class: "lbl", text: label }), h("p", { text: text })]);
  }

  function draw(main) {
    var p = h("section");
    var c = S.counts(state.overrides);
    function stat(n, label) { return h("div", { class: "stat" }, [h("b", { text: String(n) }), h("span", { text: label })]); }
    p.appendChild(h("p", { class: "intro", text: "Nilai tiap layanan terhadap AI. Ubah statusnya kalau tim punya penilaian berbeda. Layanan yang rentan perlu reposisi sebelum dijual lebih luas." }));
    p.appendChild(h("div", { class: "summary", "aria-label": "Ringkasan penilaian layanan" }, [
      stat(c.good, "tahan atau diperkuat"), stat(c.mid, "perlu reposisi"), stat(c.bad, "rentan")
    ]));
    var g = h("div", { class: "grid" });
    S.SERVICES.forEach(function (s) {
      var cur = KMS.serviceStatus(s);
      g.appendChild(h("article", { class: "card" }, [
        h("div", { class: "row" }, [h("span", { class: "pill " + cur, text: S.STATUS[cur] })]),
        h("h3", { text: s.nama }),
        field("Yang sudah bisa dilakukan AI", s.ai),
        field("Yang tetap milik kita", s.unik),
        field("Pasar paling cocok", s.pasar),
        field("Kesulitan menjual", s.jual),
        h("div", { class: "tags", "aria-label": "Referensi project" }, s.ref.map(function (r) { return h("span", { text: r }); })),
        KMS.seg("Status " + s.nama, [["good", "Kuat"], ["mid", "Reposisi"], ["bad", "Rentan"]], cur, function (v) { setStatus(s.id, v); })
      ]));
    });
    p.appendChild(g);
    main.appendChild(p);
  }

  KMS.addTab("service", "Your Service", draw);
})(window);
