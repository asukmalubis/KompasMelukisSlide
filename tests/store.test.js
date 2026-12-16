const test = require("node:test");
const assert = require("node:assert");
const { createStore, memoryBackend } = require("../js/store.js");

test("menyimpan dan membaca nilai JSON", () => {
  const s = createStore(memoryBackend());
  assert.deepStrictEqual(s.read("x", null), null);
  s.write("x", { a: 1 });
  assert.deepStrictEqual(s.read("x", null), { a: 1 });
});

test("nilai rusak kembali ke fallback", () => {
  const b = memoryBackend();
  b.setItem("kms.x", "{bukan json");
  assert.strictEqual(createStore(b).read("x", "fb"), "fb");
});

test("tanpa localStorage jatuh ke memori dan tidak persisten", () => {
  const s = createStore();
  assert.strictEqual(s.persistent, false);
  s.write("k", 2);
  assert.strictEqual(s.read("k", 0), 2);
});
