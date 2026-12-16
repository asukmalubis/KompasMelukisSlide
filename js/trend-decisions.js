/* Keputusan tren: Setujui, Tolak, Tunda; ringkasan jumlah; filter status. */
(function (root) {
  "use strict";
  var KMS = root.KMS, h = KMS.h, T = KMS.trends, hooks = KMS.trendHooks, state = KMS.trendState;
  var filter = "semua";

  var segGroup = KMS.seg;

  hooks.top.push(function () {
    return h("p", { class: "intro", text: "Setujui tren yang menurut tim paling menentukan jualan kita. Hanya tren yang disetujui dipakai di Action Plan." });
  });

  hooks.afterNote.push(function () {
    var c = T.counts(state.trends);
    function stat(n, label) { return h("div", { class: "stat" }, [h("b", { text: String(n) }), h("span", { text: label })]); }
    return h("div", { class: "summary", "aria-label": "Ringkasan keputusan" }, [
      stat(c.disetujui, "disetujui"), stat(c.usulan, "menunggu keputusan"), stat(c.ditolak, "ditolak")
    ]);
  });

  hooks.beforeList.push(function () {
    return segGroup("Filter status",
      [["semua", "Semua"], ["usulan", "Usulan"], ["disetujui", "Disetujui"], ["ditolak", "Ditolak"]],
      filter, function (v) { filter = v; KMS.render(); }, "filter");
  });

  hooks.filter = function (t) { return filter === "semua" || t.status === filter; };

  hooks.cardActions.push(function (t) {
    return segGroup("Keputusan untuk " + t.judul,
      [["disetujui", "Setujui"], ["ditolak", "Tolak"], ["usulan", "Tunda"]],
      t.status, function (v) { KMS.saveTrend(T.withStatus(t, v)); });
  });
})(window);
