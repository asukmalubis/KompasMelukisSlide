const test = require("node:test");
const assert = require("node:assert");
const T = require("../js/trends.js");

test("tujuh tren awal, semuanya Usulan", () => {
  const m = T.merge({});
  assert.strictEqual(Object.keys(m).length, 7);
  assert.ok(Object.values(m).every((t) => t.status === "usulan"));
});

test("urutan kartu mengikuti brief: dampak tertinggi dulu, seri stabil", () => {
  const judul = T.sorted(T.merge({})).map((t) => t.judul);
  assert.deepStrictEqual(judul, [
    "Slide jadi dengan satu prompt",
    "Hasil AI seragam dan tanpa argumen",
    "Klien bertanya: kenapa tidak pakai AI saja?",
    "Data harus berubah jadi keputusan",
    "Literasi AI praktis di tempat kerja",
    "Pengadaan pelatihan menuntut rekam jejak",
    "Konten edukasi sebagai pintu masuk klien",
  ]);
});

test("tren tersimpan menimpa tren awal dengan id sama", () => {
  const m = T.merge({ t1: { judul: "Slide jadi dengan satu prompt", arah: "bad", dampak: 5, status: "disetujui" } });
  assert.strictEqual(m.t1.status, "disetujui");
  assert.strictEqual(Object.keys(m).length, 7);
});

test("nilai rusak dinormalkan", () => {
  const t = T.normalize({ id: 1, judul: "  X ", arah: "aneh", dampak: 99, status: "??" });
  assert.deepStrictEqual([t.id, t.judul, t.arah, t.dampak, t.status], ["1", "X", "mid", 5, "usulan"]);
  assert.strictEqual(T.clampDampak("abc"), 3);
});

test("hitungan awal sesuai brief: 0 disetujui, 7 menunggu, 0 ditolak", () => {
  assert.deepStrictEqual(T.counts(T.merge({})), { usulan: 7, disetujui: 0, ditolak: 0 });
});

test("withStatus mengganti status tanpa mengubah objek asal", () => {
  const m = T.merge({});
  const t2 = T.withStatus(m.t1, "disetujui");
  assert.strictEqual(t2.status, "disetujui");
  assert.strictEqual(m.t1.status, "usulan");
  assert.strictEqual(T.withStatus(m.t1, "x").status, "usulan");
});

test("fromForm: judul wajib, tren baru berstatus Usulan dari tim", () => {
  assert.strictEqual(T.fromForm({ judul: "   " }, "n1"), null);
  const t = T.fromForm({ judul: " Tender e-katalog ", arah: "bad", dampak: "4", sinyal: "s", implikasi: "i" }, "n1");
  assert.deepStrictEqual(t, { id: "n1", judul: "Tender e-katalog", arah: "bad", dampak: 4, sinyal: "s", implikasi: "i", status: "usulan", oleh: "tim" });
  assert.strictEqual(T.fromForm({ judul: "x".repeat(200) }, "n2").judul.length, 90);
});

test("tren tambahan ikut dihitung dan diurutkan", () => {
  const m = T.merge({ n1: T.fromForm({ judul: "Baru", arah: "good", dampak: 5 }, "n1") });
  assert.strictEqual(T.counts(m).usulan, 8);
  assert.strictEqual(T.sorted(m)[2].judul, "Baru");
});
