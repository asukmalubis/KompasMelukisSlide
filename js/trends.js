/* Data dan logika tren (tanpa DOM, bisa diuji di Node). */
(function (root) {
  "use strict";

  var SEED_TRENDS = [
    { id: "t1", judul: "Slide jadi dengan satu prompt", arah: "bad", dampak: 5,
      sinyal: "Copilot, Gamma, dan Canva membuat draf slide dalam hitungan detik.",
      implikasi: "Workshop yang menjual 'cara membuat slide' kehilangan alasan untuk dibeli." },
    { id: "t2", judul: "Klien bertanya: kenapa tidak pakai AI saja?", arah: "bad", dampak: 4,
      sinyal: "Pembeli pelatihan makin kritis soal nilai uang yang keluar.",
      implikasi: "Penawaran perlu bukti hasil yang terukur, bukan daftar materi." },
    { id: "t3", judul: "Hasil AI seragam dan tanpa argumen", arah: "good", dampak: 5,
      sinyal: "Draf AI rapi tetapi tidak tahu audiens, keputusan, dan konteks politik internal.",
      implikasi: "Keahlian memilih pesan, menyusun alur, dan menyampaikannya jadi pembeda." },
    { id: "t4", judul: "Data harus berubah jadi keputusan", arah: "good", dampak: 4,
      sinyal: "Tim analis dan sekretariat dituntut meyakinkan pimpinan dengan angka.",
      implikasi: "Data storytelling punya masalah nyata yang bisa dibayar." },
    { id: "t5", judul: "Literasi AI praktis di tempat kerja", arah: "good", dampak: 4,
      sinyal: "Instansi ingin pegawai memakai AI dengan benar, bukan sekadar mencoba.",
      implikasi: "Paket PowerPoint plus AI prompting punya pintu masuk yang segar." },
    { id: "t6", judul: "Pengadaan pelatihan menuntut rekam jejak", arah: "mid", dampak: 3,
      sinyal: "Vendor bersaing lewat portofolio, referensi, dan kesesuaian harga.",
      implikasi: "Setiap project selesai harus diubah jadi bukti yang bisa dipajang." },
    { id: "t7", judul: "Konten edukasi sebagai pintu masuk klien", arah: "good", dampak: 3,
      sinyal: "Carousel Instagram dan Threads membangun kepercayaan sebelum ada kontak.",
      implikasi: "Konten bisa jadi saluran lead, bukan hanya eksistensi." }
  ];

  var ARAH = { good: "Peluang", bad: "Ancaman", mid: "Netral" };
  var STATUS = { usulan: "Usulan", disetujui: "Disetujui", ditolak: "Ditolak" };

  function clampDampak(v) {
    var n = Math.round(Number(v));
    return isFinite(n) ? Math.min(5, Math.max(1, n)) : 3;
  }

  /* Rapikan satu tren dari penyimpanan: nilai tak dikenal diganti bawaan yang aman. */
  function normalize(t) {
    return {
      id: String(t.id),
      judul: String(t.judul || "").trim(),
      arah: ARAH[t.arah] ? t.arah : "mid",
      dampak: clampDampak(t.dampak),
      sinyal: String(t.sinyal || ""),
      implikasi: String(t.implikasi || ""),
      status: STATUS[t.status] ? t.status : "usulan",
      oleh: t.oleh === "tim" ? "tim" : "claude"
    };
  }

  /* Tren awal selalu ada; tren tersimpan dengan id yang sama menimpanya. */
  function merge(saved) {
    var out = {};
    SEED_TRENDS.forEach(function (t) {
      out[t.id] = normalize(Object.assign({ status: "usulan", oleh: "claude" }, t));
    });
    if (saved && typeof saved === "object") {
      Object.keys(saved).forEach(function (k) {
        var t = saved[k];
        if (t && typeof t === "object") out[k] = normalize(Object.assign({}, t, { id: k }));
      });
    }
    return out;
  }

  /* Urut dampak tertinggi dulu; seri tetap mengikuti urutan masuk. */
  function sorted(map) {
    return Object.keys(map).map(function (k) { return map[k]; })
      .map(function (t, i) { return { t: t, i: i }; })
      .sort(function (a, b) { return (b.t.dampak - a.t.dampak) || (a.i - b.i); })
      .map(function (x) { return x.t; });
  }

  /* Hitung tren per status. */
  function counts(map) {
    var c = { usulan: 0, disetujui: 0, ditolak: 0 };
    Object.keys(map).forEach(function (k) { c[map[k].status]++; });
    return c;
  }

  /* Ganti status satu tren tanpa mengubah objek asal. */
  function withStatus(t, status) {
    return normalize(Object.assign({}, t, { status: STATUS[status] ? status : "usulan" }));
  }

  /* Bentuk tren baru dari isian form tim. Mengembalikan null bila judul kosong. */
  function fromForm(f, id) {
    var judul = String(f.judul || "").trim().slice(0, 90);
    if (!judul) return null;
    return normalize({
      id: id, judul: judul, arah: f.arah, dampak: f.dampak,
      sinyal: String(f.sinyal || "").trim().slice(0, 240),
      implikasi: String(f.implikasi || "").trim().slice(0, 240),
      status: "usulan", oleh: "tim"
    });
  }

  function newId() {
    return "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  var api = { fromForm: fromForm, newId: newId, counts: counts, withStatus: withStatus, SEED_TRENDS: SEED_TRENDS, ARAH: ARAH, STATUS: STATUS, normalize: normalize, merge: merge, sorted: sorted, clampDampak: clampDampak };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.KMS = root.KMS || {}; root.KMS.trends = api; }
})(typeof window !== "undefined" ? window : globalThis);
