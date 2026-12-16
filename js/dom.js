/* Pembantu DOM. Nilai teks selalu lewat textContent, tidak pernah innerHTML. */
(function (root) {
  "use strict";
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        var v = attrs[k];
        if (v == null) continue;
        if (k === "class") e.className = v;
        else if (k === "text") e.textContent = v;
        else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v);
      }
    }
    (kids || []).forEach(function (c) {
      if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return e;
  }
  /* Grup tombol pilihan tunggal (aria-pressed). options: [[nilai, label], ...]. */
  function seg(label, options, current, onPick, cls) {
    var g = h("div", { class: "seg" + (cls ? " " + cls : ""), role: "group", "aria-label": label });
    options.forEach(function (o) {
      g.appendChild(h("button", {
        type: "button", "data-focus": label + "|" + o[0], "aria-pressed": String(current === o[0]), text: o[1],
        onclick: function () { onPick(o[0]); }
      }));
    });
    return g;
  }

  root.KMS = root.KMS || {};
  root.KMS.h = h;
  root.KMS.seg = seg;
})(window);
