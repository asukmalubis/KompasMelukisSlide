/* Logika Action Plan (tanpa DOM, bisa diuji di Node).
 * Rencana disusun dari aturan tim: layanan, segmen, jangka waktu, dan tren yang disetujui. */
(function (root) {
  "use strict";

  var SEGMEN = ["Kementerian dan lembaga", "BUMN", "Korporat swasta", "NGO dan lembaga donor"];
  var HORIZON = [30, 60, 90];
  var ARAH = { good: "Peluang", bad: "Ancaman", mid: "Netral" };

  function list(map) { return Object.keys(map || {}).map(function (k) { return map[k]; }); }

  /* Tren dasar rencana: yang disetujui; bila belum ada, tiga berdampak tertinggi yang belum ditolak. */
  function basisTrends(trendMap) {
    var all = list(trendMap);
    var ok = all.filter(function (t) { return t.status === "disetujui"; });
    var fromApproved = ok.length > 0;
    if (!fromApproved) {
      ok = all.map(function (t, i) { return { t: t, i: i }; })
        .filter(function (x) { return x.t.status !== "ditolak"; })
        .sort(function (a, b) { return (b.t.dampak - a.t.dampak) || (a.i - b.i); })
        .slice(0, 3).map(function (x) { return x.t; });
    }
    return { trends: ok, fromApproved: fromApproved };
  }

  /* Jumlah minggu dalam jangka waktu (30 hari = 4, 60 = 9, 90 = 13). */
  function weeks(hz) { return Math.max(2, Math.round(hz / 7)); }

  function weekLabel(a, b) { return "Minggu " + a + (b > a ? "-" + b : ""); }

  /* buildPlan({svc, status, segmen, hz, trends, konteks}) -> rencana 6 langkah dalam batas jangka waktu. */
  function buildPlan(o) {
    var s = o.svc, W = weeks(o.hz);
    function r(f) { return Math.min(W - 1, Math.max(2, Math.round(W * f))); }
    function span(a, b) { a = Math.min(a, W); b = Math.min(Math.max(a, b), W); return weekLabel(a, b); }
    var ancaman = o.trends.filter(function (t) { return t.arah === "bad"; })[0];
    var peluang = o.trends.filter(function (t) { return t.arah === "good"; })[0];
    var unik = s.unik.charAt(0).toLowerCase() + s.unik.slice(1).replace(/\.$/, "");

    var pesan;
    if (o.status === "bad") pesan = "Jual hasil, bukan teknik: " + s.nama + " untuk " + o.segmen + " yang sudah memakai AI tetapi tetap butuh pesan yang tepat.";
    else if (o.status === "mid") pesan = s.nama + " untuk " + o.segmen + ", diposisikan ulang: " + unik + ".";
    else pesan = s.nama + " untuk " + o.segmen + ": " + unik + ", sesuatu yang tidak bisa dihasilkan prompt.";

    var langkah = [
      { minggu: span(1, 1), pic: "Trainer utama", ukuran: "Satu halaman penawaran dan satu studi kasus siap kirim",
        aksi: "Rumuskan satu kalimat penawaran dan satu contoh before-after untuk " + s.nama + (peluang ? ", berangkat dari tren '" + peluang.judul + "'" : "") + "." },
      { minggu: span(1, 2), pic: "Pengelola project", ukuran: "Minimal 2 bukti yang boleh dipublikasikan",
        aksi: "Kumpulkan bukti dari project lalu (" + s.ref.join(", ") + "): hasil, testimoni, foto kelas. Minta izin untuk dipajang." },
      { minggu: span(2, r(0.35)), pic: "Bisnis dan relasi", ukuran: "15 target dengan nama kontak",
        aksi: "Daftar 15 calon klien di segmen " + o.segmen + " dan cari satu orang di tiap instansi yang pernah merasakan masalahnya." },
      { minggu: span(r(0.35), r(0.7)), pic: "Tim konten", ukuran: "Jumlah balasan atau pesan masuk dari calon klien",
        aksi: "Terbitkan seri konten tentang " + (ancaman ? "jawaban atas keberatan '" + ancaman.judul + "'" : "hasil nyata layanan ini") + " di Instagram dan Threads, dengan ajakan konsultasi singkat." },
      { minggu: span(r(0.5), W - 1), pic: "Trainer utama dan bisnis", ukuran: "Jumlah sesi terlaksana dan proposal terkirim",
        aksi: "Tawarkan sesi diskusi 45 menit tanpa biaya ke 5 target teratas, lalu kirim proposal ke yang tertarik." },
      { minggu: span(W, W), pic: "Seluruh tim", ukuran: "Keputusan tertulis dan dua target berikutnya",
        aksi: "Tinjau hasil: layanan, segmen, dan pesan mana yang menghasilkan percakapan. Putuskan lanjut, ubah, atau hentikan." }
    ];

    return {
      judul: s.nama + " ke " + o.segmen,
      pesan: pesan,
      langkah: langkah,
      risiko: s.jual + " Atasi dengan contoh nyata di awal pembicaraan.",
      konteks: String(o.konteks || "").trim().slice(0, 400),
      sumber: "Disusun dari aturan tim, tanpa AI. Sesuaikan sebelum dipakai.",
      layananId: s.id, layanan: s.nama, segmen: o.segmen, hz: o.hz,
      tren: o.trends.map(function (t) { return t.judul; })
    };
  }

  /* Teks polos untuk disalin ke email atau dokumen. */
  function planText(pl) {
    return pl.judul + "\n" + pl.pesan + "\n\n" +
      pl.langkah.map(function (l, i) { return (i + 1) + ". [" + l.minggu + "] " + l.aksi + " (PIC: " + l.pic + "; selesai jika: " + l.ukuran + ")"; }).join("\n") +
      "\n\nRisiko: " + pl.risiko +
      (pl.konteks ? "\nKonteks tim: " + pl.konteks : "") +
      (pl.tren && pl.tren.length ? "\nTren dasar: " + pl.tren.join("; ") : "");
  }

  function newId() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* Urut plan tersimpan, terbaru dulu. */
  function sortedPlans(map) {
    return list(map).sort(function (a, b) { return String(b.dibuat || "").localeCompare(String(a.dibuat || "")); });
  }

  /* ===== Hasil plan ===== */
  var HASIL = [["lead", "Lead"], ["proposal", "Proposal terkirim"], ["project", "Project terjual"], ["klien", "Klien baru"]];

  /* Bilangan bulat tidak negatif; selain itu 0. */
  function count(v) { var n = Math.floor(Number(v)); return isFinite(n) && n > 0 ? n : 0; }

  function results(pl) {
    var r = (pl && pl.hasil) || {}, o = {};
    HASIL.forEach(function (k) { o[k[0]] = count(r[k[0]]); });
    return o;
  }

  /* Persentase lead yang jadi project, dibulatkan; null bila belum ada lead. */
  function conversion(pl) {
    var r = results(pl);
    return r.lead ? Math.round(r.project / r.lead * 100) : null;
  }

  /* Salinan plan dengan satu angka hasil diganti. */
  function withResult(pl, key, value) {
    var hasil = results(pl);
    hasil[key] = count(value);
    return Object.assign({}, pl, { hasil: hasil });
  }

  var api = { HASIL: HASIL, count: count, results: results, conversion: conversion, withResult: withResult, SEGMEN: SEGMEN, HORIZON: HORIZON, ARAH: ARAH, basisTrends: basisTrends, weeks: weeks, buildPlan: buildPlan, planText: planText, newId: newId, sortedPlans: sortedPlans };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.KMS = root.KMS || {}; root.KMS.plans = api; }
})(typeof window !== "undefined" ? window : globalThis);
