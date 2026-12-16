const test = require("node:test");
const assert = require("node:assert");
const S = require("../js/services.js");

test("enam layanan dengan penilaian awal 4 kuat, 1 reposisi, 1 rentan", () => {
  assert.strictEqual(S.SERVICES.length, 6);
  assert.deepStrictEqual(S.counts({}), { good: 4, mid: 1, bad: 1 });
});

test("penilaian tim menimpa penilaian awal; nilai tak sah diabaikan", () => {
  assert.strictEqual(S.statusOf(S.byId("s2"), { s2: "mid" }), "mid");
  assert.strictEqual(S.statusOf(S.byId("s2"), { s2: "aneh" }), "bad");
  assert.deepStrictEqual(S.counts({ s2: "good", s5: "bad" }), { good: 5, mid: 0, bad: 1 });
  assert.strictEqual(S.byId("zz"), null);
});
