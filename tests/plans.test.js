const test = require("node:test");
const assert = require("node:assert");
const P = require("../js/plans.js");
const T = require("../js/trends.js");
const S = require("../js/services.js");

function maxWeek(plan) {
  return Math.max(...plan.langkah.flatMap((l) => l.minggu.replace("Minggu ", "").split("-").map(Number)));
}

test("tren dasar: yang disetujui bila ada", () => {
  const m = T.merge({ t6: { ...T.SEED_TRENDS[5], status: "disetujui" } });
  const b = P.basisTrends(m);
  assert.strictEqual(b.fromApproved, true);
  assert.deepStrictEqual(b.trends.map((t) => t.id), ["t6"]);
});

test("tren dasar: tanpa persetujuan, tiga dampak tertinggi yang belum ditolak", () => {
  const m = T.merge({ t1: { ...T.SEED_TRENDS[0], status: "ditolak" } });
  const b = P.basisTrends(m);
  assert.strictEqual(b.fromApproved, false);
  assert.deepStrictEqual(b.trends.map((t) => t.id), ["t3", "t2", "t4"]);
});

for (const hz of P.HORIZON) {
  test(`rencana ${hz} hari: 6 langkah, tidak melewati ${P.weeks(hz)} minggu, minggu tidak mundur`, () => {
    const plan = P.buildPlan({ svc: S.byId("s1"), status: "good", segmen: "BUMN", hz, trends: P.basisTrends(T.merge({})).trends });
    assert.strictEqual(plan.langkah.length, 6);
    assert.ok(maxWeek(plan) <= P.weeks(hz), plan.langkah.map((l) => l.minggu).join(", "));
    const starts = plan.langkah.map((l) => Number(l.minggu.replace("Minggu ", "").split("-")[0]));
    assert.deepStrictEqual(starts, [...starts].sort((a, b) => a - b));
    for (const l of plan.langkah) assert.ok(l.aksi && l.pic && l.ukuran);
  });
}

test("pesan mengikuti status layanan dan tren dipakai dalam langkah", () => {
  const trends = P.basisTrends(T.merge({})).trends;
  const bad = P.buildPlan({ svc: S.byId("s2"), status: "bad", segmen: "BUMN", hz: 60, trends });
  assert.match(bad.pesan, /^Jual hasil, bukan teknik/);
  assert.match(bad.langkah[0].aksi, /Hasil AI seragam/);
  assert.match(bad.langkah[3].aksi, /Slide jadi dengan satu prompt/);
  const mid = P.buildPlan({ svc: S.byId("s5"), status: "mid", segmen: "BUMN", hz: 60, trends: [] });
  assert.match(mid.pesan, /diposisikan ulang/);
  assert.match(mid.langkah[3].aksi, /hasil nyata layanan ini/);
});

test("teks salinan memuat langkah, risiko, dan konteks", () => {
  const plan = P.buildPlan({ svc: S.byId("s1"), status: "good", segmen: "BUMN", hz: 30, trends: [], konteks: "Ada tender bulan depan." });
  const txt = P.planText(plan);
  assert.match(txt, /^Data Storytelling ke BUMN\n/);
  assert.match(txt, /6\. \[Minggu 4\]/);
  assert.match(txt, /Konteks tim: Ada tender bulan depan\./);
});

test("hasil: angka tak sah jadi 0, konversi lead ke project", () => {
  assert.deepStrictEqual(P.results({}), { lead: 0, proposal: 0, project: 0, klien: 0 });
  assert.deepStrictEqual(P.results({ hasil: { lead: "7", proposal: -2, project: 2.9, klien: "x" } }), { lead: 7, proposal: 0, project: 2, klien: 0 });
  assert.strictEqual(P.conversion({ hasil: { lead: 0, project: 3 } }), null);
  assert.strictEqual(P.conversion({ hasil: { lead: 8, project: 3 } }), 38);
});

test("withResult mengganti satu angka tanpa mengubah plan asal", () => {
  const pl = { id: "p1", judul: "X", hasil: { lead: 2, proposal: 1, project: 0, klien: 0 } };
  const n = P.withResult(pl, "project", "1");
  assert.deepStrictEqual(n.hasil, { lead: 2, proposal: 1, project: 1, klien: 0 });
  assert.strictEqual(pl.hasil.project, 0);
  assert.strictEqual(n.judul, "X");
});
