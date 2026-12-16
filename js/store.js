/* Penyimpanan data papan kerja.
 * Memakai localStorage bila tersedia; bila tidak (mode privat, berkas diblokir), jatuh ke memori halaman.
 * Bisa dimuat di peramban (window.KMS.store) maupun di Node untuk pengujian (require). */
(function (root) {
  "use strict";

  function memoryBackend() {
    var m = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
      setItem: function (k, v) { m[k] = String(v); },
      removeItem: function (k) { delete m[k]; }
    };
  }

  function pickBackend() {
    try {
      var ls = root.localStorage;
      var probe = "__kms_probe__";
      ls.setItem(probe, "1");
      ls.removeItem(probe);
      return { backend: ls, persistent: true };
    } catch (e) {
      return { backend: memoryBackend(), persistent: false };
    }
  }

  /* createStore(backend?) -> objek dengan read/write per kunci, nilai disimpan sebagai JSON. */
  function createStore(backend) {
    var picked = backend ? { backend: backend, persistent: true } : pickBackend();
    var b = picked.backend;
    var PREFIX = "kms.";
    return {
      persistent: picked.persistent,
      read: function (key, fallback) {
        try {
          var raw = b.getItem(PREFIX + key);
          return raw == null ? fallback : JSON.parse(raw);
        } catch (e) {
          return fallback;
        }
      },
      write: function (key, value) {
        try {
          b.setItem(PREFIX + key, JSON.stringify(value));
          return true;
        } catch (e) {
          return false;
        }
      },
      remove: function (key) {
        try { b.removeItem(PREFIX + key); } catch (e) { /* abaikan */ }
      }
    };
  }

  var api = { createStore: createStore, memoryBackend: memoryBackend };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.KMS = root.KMS || {}; root.KMS.storeLib = api; }
})(typeof window !== "undefined" ? window : globalThis);
