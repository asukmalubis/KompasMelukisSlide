/* Panel Action Plan: menyusun rencana, menyimpannya ke plan tim, dan menampilkan plan tersimpan. */
(function (root) {
  "use strict";
  var KMS = root.KMS, h = KMS.h, P = KMS.plans, S = KMS.services;

  var form = { svc: "s1", seg: P.SEGMEN[1], hz: "60", konteks: "" };
  var state = { plans: KMS.store.read("plans", {}) || {}, draft: null };
  KMS.planState = state;
  /* Fitur lain menambah isi lewat hook: di atas daftar plan dan di dalam tiap kartu plan. */
  KMS.planHooks = KMS.planHooks || { beforeSaved: [], savedCard: [], actions: [] };

  function persist() {
    if (!KMS.store.write("plans", state.plans)) KMS.note("Gagal menyimpan. Penyimpanan peramban mungkin penuh atau diblokir.");
  }
  KMS.savePlan = function (pl) { state.plans[pl.id] = pl; persist(); };
  KMS.deletePlan = function (id) { delete state.plans[id]; persist(); KMS.render(); };

  function fmtDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }

  function copyText(text, btn) {
    function done(ok) { btn.textContent = ok ? "Tersalin" : "Gagal menyalin"; setTimeout(function () { btn.textContent = "Salin rencana"; }, 2500); }
    function legacy() {
      var ta = h("textarea", { style: "position:fixed;opacity:0" });
      ta.value = text; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove(); done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, legacy);
    else legacy();
  }
  function copyBtn(pl) {
    var b = h("button", { class: "btn ghost small", type: "button", text: "Salin rencana" });
    b.addEventListener("click", function () { copyText(P.planText(pl), b); });
    return b;
  }

  function stepList(langkah) {
    return h("ol", { class: "steps" }, langkah.map(function (l) {
      return h("li", null, [
        h("span", { class: "wk", text: l.minggu }),
        h("div", null, [h("b", { text: l.aksi }), h("small", { text: "PIC: " + l.pic + " | Selesai jika: " + l.ukuran })])
      ]);
    }));
  }

  function select(id, label, opts, val, onChange) {
    var s = h("select", { id: id }, opts.map(function (o) {
      var op = h("option", { value: o[0], text: o[1] });
      if (o[0] === val) op.selected = true;
      return op;
    }));
    s.addEventListener("change", function () { onChange(s.value); });
    return h("label", { for: id }, [label, s]);
  }

  function generate() {
    var svc = S.byId(form.svc);
    var basis = P.basisTrends(KMS.trendState.trends);
    state.draft = P.buildPlan({ svc: svc, status: KMS.serviceStatus(svc), segmen: form.seg, hz: +form.hz, trends: basis.trends, konteks: form.konteks });
    KMS.render();
    setTimeout(function () { var o = document.getElementById("plan-draft"); if (o) o.focus(); }, 0);
  }

  function drawForm(p) {
    var basis = P.basisTrends(KMS.trendState.trends);
    var ta = h("textarea", { id: "konteks", rows: "2", maxlength: "400", placeholder: "Contoh: pimpinan sering minta ringkasan lebih singkat; ada tender bulan depan." });
    ta.value = form.konteks;
    ta.addEventListener("input", function () { form.konteks = ta.value; });
    var SHORT = { good: "kuat", mid: "reposisi", bad: "rentan" };
    var svcOpts = S.SERVICES.map(function (s) { return [s.id, s.nama + " (" + SHORT[KMS.serviceStatus(s)] + ")"]; });
    p.appendChild(h("div", { class: "form" }, [
      select("f-svc", "Layanan yang didorong", svcOpts, form.svc, function (v) { form.svc = v; }),
      select("f-seg", "Segmen sasaran", P.SEGMEN.map(function (s) { return [s, s]; }), form.seg, function (v) { form.seg = v; }),
      select("f-hz", "Jangka waktu", P.HORIZON.map(function (d) { return [String(d), d + " hari"]; }), form.hz, function (v) { form.hz = v; }),
      h("label", { class: "full", for: "konteks" }, ["Konteks tambahan (opsional)", ta]),
      h("div", { class: "full row" }, [
        h("button", { class: "btn", type: "button", "data-focus": "susun", text: "Susun Action Plan", onclick: generate }),
        h("span", { class: "src", text: basis.fromApproved
          ? basis.trends.length + " tren disetujui dipakai: " + basis.trends.map(function (t) { return t.judul; }).join("; ")
          : "Belum ada tren disetujui. Rencana memakai tiga tren berdampak tertinggi yang belum ditolak." })
      ])
    ]));
  }

  function drawDraft(p) {
    var pl = state.draft;
    if (!pl) { p.appendChild(h("div", { class: "empty", text: "Rencana akan muncul di sini setelah Anda menekan Susun Action Plan." })); return; }
    var save = h("button", { class: "btn", type: "button", text: "Simpan ke plan tim", onclick: function () {
      var rec = Object.assign({ id: P.newId(), dibuat: new Date().toISOString(), hasil: { lead: 0, proposal: 0, project: 0, klien: 0 } }, pl);
      KMS.savePlan(rec);
      state.draft = null;
      state.justSaved = rec.id;
      KMS.note("Plan “" + rec.judul + "” tersimpan.", 6000);
      KMS.render();
      /* Konfirmasi harus terlihat di tempat mata pengguna berada: gulir ke kartu plan baru dan fokuskan. */
      var card = document.querySelector('[data-plan="' + rec.id + '"]');
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.focus({ preventScroll: true });
      }
    } });
    p.appendChild(h("div", { class: "plan", id: "plan-draft", tabindex: "-1", "aria-label": "Rencana yang baru disusun" }, [
      h("h2", { text: pl.judul }),
      h("p", { class: "pitch", text: pl.pesan }),
      stepList(pl.langkah),
      h("p", { class: "risk", text: "Risiko utama: " + pl.risiko }),
      pl.konteks ? h("p", { class: "risk", text: "Konteks tim: " + pl.konteks }) : null,
      h("div", { class: "row", style: "margin-top:14px" }, [save, copyBtn(pl)]),
      h("p", { class: "src", text: pl.sumber })
    ]));
  }

  function drawSaved(p) {
    p.appendChild(h("h2", { class: "sect", text: "Plan tersimpan" }));
    var list = P.sortedPlans(state.plans);
    if (!list.length) { p.appendChild(h("div", { class: "empty", text: "Belum ada plan tersimpan. Susun satu rencana lalu tekan Simpan ke plan tim." })); return; }
    KMS.planHooks.beforeSaved.forEach(function (fn) { var n = fn(list); if (n) p.appendChild(n); });
    var g = h("div", { class: "stack" });
    list.forEach(function (x) {
      var kids = [
        h("div", { class: "row sp" }, [
          h("span", { class: "row" }, [
            h("span", { class: "pill plain", text: x.layanan }),
            h("span", { class: "pill plain", text: x.segmen }),
            h("span", { class: "pill plain", text: x.hz + " hari" })
          ]),
          h("span", { class: "src", text: fmtDate(x.dibuat) })
        ]),
        h("h3", { text: x.judul }),
        h("p", { text: x.pesan }),
        x.tren && x.tren.length ? h("p", { class: "src", text: "Tren dasar: " + x.tren.join("; ") }) : null
      ];
      var fresh = state.justSaved === x.id;
      if (fresh) kids.unshift(h("p", { class: "saved-ok", role: "status", text: "✓ Tersimpan ke plan tim. Catat hasilnya di kartu ini setelah rencana dijalankan." }));
      KMS.planHooks.savedCard.forEach(function (fn) { kids.push(fn(x)); });
      kids.push(h("details", null, [
        h("summary", { text: "Lihat langkah" }),
        h("div", { style: "margin-top:10px" }, [
          stepList(x.langkah),
          h("p", { class: "risk", text: "Risiko utama: " + x.risiko }),
          x.konteks ? h("p", { class: "risk", text: "Konteks tim: " + x.konteks }) : null
        ])
      ]));
      kids.push(h("div", { class: "row" }, [copyBtn(x)].concat(KMS.planHooks.actions.map(function (fn) { return fn(x); }))));
      g.appendChild(h("article", { class: "card" + (fresh ? " fresh" : ""), "data-plan": x.id, tabindex: "-1", "aria-label": "Plan " + x.judul }, kids));
    });
    p.appendChild(g);
  }

  function draw(main) {
    var p = h("section");
    p.appendChild(h("p", { class: "intro", text: "Pilih satu layanan dan satu segmen. Rencana dibuat dari tren yang disetujui dan status layanan di tab sebelumnya. Simpan rencana yang dipakai, lalu catat hasilnya agar bisa dibandingkan." }));
    drawForm(p);
    drawDraft(p);
    drawSaved(p);
    main.appendChild(p);
  }

  KMS.addTab("plan", "Action Plan", draw, "Buat Action Plan");
})(window);
