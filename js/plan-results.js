/* Hasil plan: catat lead, proposal, project, klien; bandingkan antarplan; hapus plan. */
(function (root) {
  "use strict";
  var KMS = root.KMS, h = KMS.h, P = KMS.plans, hooks = KMS.planHooks, state = KMS.planState;

  function fmtDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }

  /* Baris tabel diisi ulang di tempat, tanpa menggambar ulang kartu, agar fokus di kolom isian tidak hilang. */
  function fillRows(tb) {
    tb.textContent = "";
    var list = P.sortedPlans(state.plans);
    var maxP = Math.max.apply(null, list.map(function (x) { return P.results(x).project; }).concat([1]));
    list.forEach(function (x) {
      var r = P.results(x), cv = P.conversion(x);
      tb.appendChild(h("tr", null, [
        h("th", { scope: "row" }, [x.judul, h("small", { text: fmtDate(x.dibuat) + " · " + x.hz + " hari" })]),
        h("td", { class: "num", text: String(r.lead) }),
        h("td", { class: "num", text: String(r.proposal) }),
        h("td", { class: "num" }, [h("span", { class: "bar", "aria-hidden": "true", style: "width:" + Math.round(r.project / maxP * 48) + "px" }), String(r.project)]),
        h("td", { class: "num", text: String(r.klien) }),
        h("td", { class: "num", text: cv == null ? "-" : cv + "%" })
      ]));
    });
  }
  function refreshTable() { var tb = document.getElementById("cmp-body"); if (tb) fillRows(tb); }

  hooks.beforeSaved.push(function () {
    var head = h("tr", null, ["Plan", "Lead", "Proposal", "Project", "Klien baru", "Lead ke project"].map(function (t, i) {
      return h("th", { scope: "col", class: i ? "num" : "", text: t });
    }));
    var tb = h("tbody", { id: "cmp-body" });
    fillRows(tb);
    return h("div", null, [
      h("div", { class: "tblwrap", tabindex: "0", role: "region", "aria-label": "Perbandingan hasil plan" }, [
        h("table", null, [h("caption", { class: "sr-only", text: "Perbandingan hasil plan" }), h("thead", null, [head]), tb])
      ]),
      h("p", { class: "src", text: "Angka diisi tim di kartu plan di bawah. Tanda minus berarti belum ada lead yang dicatat." })
    ]);
  });

  hooks.savedCard.push(function (x) {
    var r = P.results(x);
    return h("div", { class: "results" }, P.HASIL.map(function (k) {
      var id = "r-" + x.id + "-" + k[0];
      var inp = h("input", { id: id, type: "number", min: "0", step: "1", inputmode: "numeric", value: String(r[k[0]]), "data-focus": id });
      inp.addEventListener("change", function () {
        var cur = state.plans[x.id];
        if (!cur) return;
        var next = P.withResult(cur, k[0], inp.value);
        inp.value = String(next.hasil[k[0]]);
        KMS.savePlan(next);
        refreshTable();
      });
      return h("label", { class: "fld", for: id }, [k[1], inp]);
    }));
  });

  /* Hapus perlu dua klik dalam 4 detik, agar tidak terhapus tanpa sengaja. */
  hooks.actions.push(function (x) {
    var b = h("button", { class: "btn danger small", type: "button", text: "Hapus plan" });
    var armed = false, timer = null;
    b.addEventListener("click", function () {
      if (!armed) {
        armed = true;
        b.textContent = "Yakin hapus? Klik lagi";
        timer = setTimeout(function () { armed = false; b.textContent = "Hapus plan"; }, 4000);
        return;
      }
      clearTimeout(timer);
      KMS.note("Plan “" + x.judul + "” dihapus.", 6000);
      KMS.deletePlan(x.id);
    });
    return b;
  });
})(window);
