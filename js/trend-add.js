/* Tambah tren sendiri: form yang menyimpan tren baru berstatus Usulan. */
(function (root) {
  "use strict";
  var KMS = root.KMS, h = KMS.h, T = KMS.trends, hooks = KMS.trendHooks;

  /* Isian dan keadaan buka/tutup bertahan saat panel digambar ulang. */
  var draft = { judul: "", arah: "good", dampak: "3", sinyal: "", implikasi: "" };
  var open = false, error = "";

  function bind(el, key) {
    el.value = draft[key];
    el.addEventListener("input", function () { draft[key] = el.value; });
    el.addEventListener("change", function () { draft[key] = el.value; });
    return el;
  }
  function options(list, cur) {
    return list.map(function (o) {
      var op = h("option", { value: o[0], text: o[1] });
      if (o[0] === cur) op.selected = true;
      return op;
    });
  }

  function form() {
    var judul = bind(h("input", { id: "n-judul", type: "text", maxlength: "90", required: "", "aria-describedby": error ? "n-err" : null }), "judul");
    var arah = bind(h("select", { id: "n-arah" }, options([["good", "Peluang"], ["bad", "Ancaman"], ["mid", "Netral"]], draft.arah)), "arah");
    var dampak = bind(h("select", { id: "n-dampak" }, options([1, 2, 3, 4, 5].map(function (n) { return [String(n), String(n)]; }), draft.dampak)), "dampak");
    var sinyal = bind(h("textarea", { id: "n-sinyal", rows: "2", maxlength: "240" }), "sinyal");
    var impl = bind(h("textarea", { id: "n-impl", rows: "2", maxlength: "240" }), "implikasi");

    var save = h("button", { class: "btn small", type: "submit", text: "Simpan sebagai usulan" });
    var f = h("form", { class: "form", novalidate: "" }, [
      h("label", { for: "n-judul" }, ["Judul tren", judul]),
      h("label", { for: "n-arah" }, ["Arah bagi kita", arah]),
      h("label", { for: "n-dampak" }, ["Dampak (1 sampai 5)", dampak]),
      h("label", { class: "full", for: "n-sinyal" }, ["Sinyal yang terlihat", sinyal]),
      h("label", { class: "full", for: "n-impl" }, ["Artinya bagi kita", impl]),
      error ? h("p", { id: "n-err", class: "err full", role: "alert", text: error }) : null,
      h("div", { class: "full" }, [save])
    ]);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = T.fromForm(draft, T.newId());
      if (!t) {
        error = "Judul tren wajib diisi.";
        KMS.render();
        setTimeout(function () { var j = document.getElementById("n-judul"); if (j) j.focus(); }, 0);
        return;
      }
      error = "";
      draft = { judul: "", arah: draft.arah, dampak: draft.dampak, sinyal: "", implikasi: "" };
      KMS.note("Tren “" + t.judul + "” tersimpan sebagai usulan.", 6000);
      KMS.saveTrend(t);
    });
    return f;
  }

  /* Form tampil sebelum filter, sesuai urutan di brief. */
  hooks.beforeList.unshift(function () {
    var d = h("details", { class: "add" }, [h("summary", { text: "Tambah tren sendiri" }), form()]);
    if (open) d.open = true;
    d.addEventListener("toggle", function () { open = d.open; });
    return d;
  });

  /* Tandai asal tren di kartu agar tim tahu mana usulan Claude dan mana masukan tim. */
  hooks.cardActions.unshift(function (t) {
    return h("p", { class: "byline", text: t.oleh === "tim" ? "Ditambahkan tim." : "Usulan Claude dari pengetahuan umum. Verifikasi sebelum disetujui." });
  });
})(window);
