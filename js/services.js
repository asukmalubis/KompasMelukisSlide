/* Data dan logika layanan (tanpa DOM, bisa diuji di Node). */
(function (root) {
  "use strict";

  var SERVICES = [
    { id: "s1", nama: "Data Storytelling", status: "good",
      ai: "AI bisa merapikan data dan membuat grafik.",
      unik: "Memutuskan apa pesan dari angka, untuk siapa, dan keputusan apa yang diminta.",
      pasar: "Kementerian, BUMN, tim analis dan perencana",
      jual: "Susah dijelaskan manfaatnya sebelum orang melihat before-after.", ref: ["Kemenkeu", "BPK"] },
    { id: "s2", nama: "Creating Content Design", status: "bad",
      ai: "AI sudah membuat tata letak dan visual dengan cepat.",
      unik: "Mengarahkan AI agar hasilnya sesuai pesan, merek, dan audiens.",
      pasar: "Tim komunikasi korporat dan humas",
      jual: "Calon klien menganggap keahlian ini sudah otomatis.", ref: ["PEP"] },
    { id: "s3", nama: "Delivery dan Presentation Skill", status: "good",
      ai: "AI tidak berdiri di depan ruangan.",
      unik: "Latihan nyata, umpan balik langsung, dan membangun rasa percaya diri.",
      pasar: "Semua segmen, terutama pimpinan menengah",
      jual: "Sulit dibuktikan lewat materi tertulis.", ref: ["GGF", "ANTAM"] },
    { id: "s4", nama: "Pitching (SEAL THE DEAL)", status: "good",
      ai: "AI bisa menyusun naskah pitch, tidak bisa membaca ruangan.",
      unik: "Menyusun argumen yang meyakinkan lalu melatih penyampaiannya.",
      pasar: "Tim inovasi, bisnis, dan pengembangan produk",
      jual: "Hasilnya baru terlihat setelah klien menang pitch.", ref: ["PHE"] },
    { id: "s5", nama: "PowerPoint dan AI Prompting", status: "mid",
      ai: "Ini wilayah AI sendiri, banyak pesaing masuk.",
      unik: "Alur kerja yang menggabungkan AI dengan penilaian desain.",
      pasar: "Instansi pemerintah dan BUMN yang baru mulai pakai AI",
      jual: "Mudah ditiru dan cepat usang.", ref: ["BPK"] },
    { id: "s6", nama: "Structuring Ideas", status: "good",
      ai: "AI bisa membuat kerangka generik.",
      unik: "Menajamkan gagasan dari konteks yang hanya diketahui peserta.",
      pasar: "Penulis laporan, tim kebijakan, dan konten",
      jual: "Terdengar abstrak bagi pembeli.", ref: ["PGN Gagas"] }
  ];

  var STATUS = { good: "Tahan atau diperkuat AI", mid: "Perlu reposisi", bad: "Rentan digeser AI" };

  /* Status efektif: penilaian tim (bila sah) menimpa penilaian awal. */
  function statusOf(svc, overrides) {
    var o = overrides && overrides[svc.id];
    return STATUS[o] ? o : svc.status;
  }

  function counts(overrides) {
    var c = { good: 0, mid: 0, bad: 0 };
    SERVICES.forEach(function (s) { c[statusOf(s, overrides)]++; });
    return c;
  }

  function byId(id) {
    for (var i = 0; i < SERVICES.length; i++) if (SERVICES[i].id === id) return SERVICES[i];
    return null;
  }

  var api = { SERVICES: SERVICES, STATUS: STATUS, statusOf: statusOf, counts: counts, byId: byId };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.KMS = root.KMS || {}; root.KMS.services = api; }
})(typeof window !== "undefined" ? window : globalThis);
