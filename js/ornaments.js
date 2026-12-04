// Ornaments on the keychain cord: catalog, drawing, and the editor UI.
(function () {
  "use strict";

  var INK = "#1d1a17";
  var MAX = { main: 4, side: 5 };

  // Keep the color list short: only what the shop stocks (3–5 options).
  window.ORNAMENTS = {
    bead:   { name: "ลูกปัดไม้",     h: 26, colors: [
      { code: "W1", name: "ไม้เข้ม", hex: "#5a3a22" },
      { code: "W2", name: "ไม้อ่อน", hex: "#a8743f" },
      { code: "W3", name: "แดง",    hex: "#b23a30" },
      { code: "W4", name: "ส้ม",     hex: "#e08a1e" } ] },
    dice:   { name: "ลูกเต๋า",       h: 24, colors: [
      { code: "D1", name: "กรมท่า", hex: "#3d5170" },
      { code: "D2", name: "ขาว",    hex: "#efe8da" },
      { code: "D3", name: "แดง",    hex: "#b23a30" } ] },
    tube:   { name: "ไม้ทรงกระบอก", h: 36, colors: [
      { code: "T1", name: "ไม้ธรรมชาติ", hex: "#b59a78" },
      { code: "T2", name: "ไม้เข้ม",     hex: "#6e4c30" } ] },
    bell:   { name: "กระดิ่ง",        h: 32, colors: [
      { code: "L1", name: "ม่วงอ่อน", hex: "#b9a2d8" },
      { code: "L2", name: "ทอง",     hex: "#d4a73a" },
      { code: "L3", name: "ชมพู",    hex: "#e79ab0" },
      { code: "L4", name: "ฟ้า",      hex: "#8fc3df" } ] },
    shell:  { name: "เปลือกหอย",     h: 42, colors: [
      { code: "S1", name: "หอยธรรมชาติ", hex: "#9b8c78" } ] },
    leaves: { name: "ใบไม้ถัก",       h: 86, colors: [
      { code: "Y09", name: "เขียวขี้ม้า",  hex: "#6f7d2b" },
      { code: "Y07", name: "เขียวมะนาว", hex: "#a6cc3a" },
      { code: "Y10", name: "เขียวเข้ม",  hex: "#2e5226" },
      { code: "Y13", name: "ชมพูพาสเทล", hex: "#efb8c4" } ] },
  };

  window.CLASPS = [
    { code: "brass",  name: "ทองเหลือง", hex: "#9a7b3f", hi: "#c9a967" },
    { code: "silver", name: "เงิน",      hex: "#9ea3a6", hi: "#dfe3e5" },
  ];

  var uid = 0;
  function item(type, color) { return { id: "o" + Date.now().toString(36) + (uid++), type: type, color: color }; }

  // Defaults copy the signature photo: dice + wood bead above the fish,
  // and a side strand with wood bead, wooden tube and crochet leaves.
  window.defaultOrnaments = function () {
    return {
      clasp: "brass",
      main: [item("dice", "D1"), item("bead", "W2")],
      side: [item("bead", "W1"), item("tube", "T1"), item("leaves", "Y09")],
    };
  };

  function colorEntry(type, code) {
    var list = ORNAMENTS[type].colors;
    return list.find(function (c) { return c.code === code; }) || list[0];
  }

  // ---------- drawing (each centered at 0,0) ----------
  function lum(hex) { return window.DRAW.lum(hex); }

  var shapes = {
    bead: function (hex) {
      return '<circle r="12.5" fill="' + hex + '" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<path d="M-7 -8 Q-2 0 -7 8 M3 -10 Q8 0 3 10" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>' +
        '<ellipse cx="-4.5" cy="-5" rx="4" ry="2.6" fill="rgba(255,255,255,.35)" transform="rotate(-30 -4.5 -5)"/>';
    },
    dice: function (hex) {
      var dot = lum(hex) > 0.5 ? "#2b2622" : "#f3efe6";
      var dots = [[-5, -5], [5, -5], [0, 0], [-5, 5], [5, 5]].map(function (p) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.9" fill="' + dot + '"/>';
      }).join("");
      return '<g transform="rotate(8)"><rect x="-11" y="-11" width="22" height="22" rx="4" fill="' + hex + '" stroke="' + INK + '" stroke-width="2.5"/>' +
        dots + '<circle r="1.9" fill="#e8c23a"/></g>';
    },
    tube: function (hex) {
      return '<rect x="-8" y="-17" width="16" height="34" rx="4" fill="' + hex + '" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<path d="M-3 -14 Q-1 0 -3 14 M3 -13 Q5 -2 2 13" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.3"/>';
    },
    bell: function (hex) {
      return '<circle cy="-12" r="3.5" fill="none" stroke="' + INK + '" stroke-width="2"/>' +
        '<circle cy="3" r="12" fill="' + hex + '" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<path d="M-7 7 L7 7" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="0" cy="7" r="2.2" fill="' + INK + '"/>' +
        '<ellipse cx="-4" cy="-2" rx="3.5" ry="2.2" fill="rgba(255,255,255,.45)" transform="rotate(-30 -4 -2)"/>';
    },
    shell: function (hex) {
      var ridges = "";
      for (var a = -60; a <= 60; a += 20) {
        var r = a * Math.PI / 180;
        ridges += "M0 16 L" + (Math.sin(r) * 18).toFixed(1) + " " + (16 - Math.cos(r) * 32).toFixed(1) + " ";
      }
      return '<path d="M0 17 L-19 -4 Q-15 -19 0 -19 Q15 -19 19 -4 Z" fill="' + hex + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="' + ridges + '" stroke="rgba(0,0,0,.3)" stroke-width="1.4"/>' +
        '<path d="M-7 15 L-9 21 L9 21 L7 15" fill="' + hex + '" stroke="' + INK + '" stroke-width="2"/>';
    },
    leaves: function (hex) {
      var leaf = "M0 0 C14 10 15 34 0 50 C-15 34 -14 10 0 0 Z";
      function one(rot) {
        return '<g transform="rotate(' + rot + ')">' +
          '<path d="' + leaf + '" fill="' + hex + '"/>' +
          '<path d="' + leaf + '" fill="url(#stitch)"/>' +
          '<path d="M0 4 L0 44" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>' +
          '<path d="' + leaf + '" fill="none" stroke="' + INK + '" stroke-width="2.5"/></g>';
      }
      // real crochet leaves are big — about half the fish length
      return '<g transform="translate(0 -42) scale(1.6)">' + one(28) + one(-18) + '</g>';
    },
  };

  function drawItem(it, x, y) {
    var hex = colorEntry(it.type, it.color).hex;
    return '<g class="orn" data-orn="' + it.id + '" transform="translate(' + x + ' ' + y + ')">' + shapes[it.type](hex) + '</g>';
  }

  // Called by drawKeychain(). Returns SVG strings + where the strands end.
  window.drawOrnaments = function (state, cx, claspBottom, cordColor) {
    var o = state.ornaments, main = "", front = "", behind = "";
    function cordD(d) {
      return '<path d="' + d + '" fill="none" stroke="' + cordColor + '" stroke-width="3.2" stroke-linecap="round"/>';
    }

    // Main strand: straight down between clasp and fish
    var y = claspBottom + 9; // leave room below the swivel ring
    o.main.forEach(function (it) {
      var h = ORNAMENTS[it.type].h;
      main += drawItem(it, cx, y + h / 2);
      y += h + 3;
    });
    var mainBottom = y;

    // Side strand: branches off the clasp ring to the right and hangs down
    var sx = cx + 84, sy = claspBottom + 30;
    if (o.side.length) {
      var lastY = sy;
      o.side.forEach(function (it) { lastY += ORNAMENTS[it.type].h + 3; });
      behind += cordD("M" + cx + " " + (claspBottom - 6) + " Q" + (cx + 60) + " " + (claspBottom - 4) + " " + sx + " " + sy +
        " L" + sx + " " + (lastY - ORNAMENTS[o.side[o.side.length - 1].type].h / 2));
      o.side.forEach(function (it) {
        var h = ORNAMENTS[it.type].h;
        front += drawItem(it, sx, sy + h / 2);
        sy += h + 3;
      });
    }

    return { behind: behind, main: main, front: front, mainBottom: mainBottom, sideBottom: sy };
  };

  // ---------- editor UI ----------
  var target = "main"; // which strand "add" puts items on
  var $ = function (s) { return document.querySelector(s); };

  function icon(type) {
    return iconWith({ id: "", type: type, color: ORNAMENTS[type].colors[0].code });
  }

  function strandList(key, label) {
    var list = APP.state.ornaments[key];
    var html = '<div class="strand"><h4>' + label + ' <small>(' + list.length + '/' + MAX[key] + ')</small></h4>';
    if (!list.length) html += '<p class="muted small">ยังไม่มีของห้อย</p>';
    list.forEach(function (it, i) {
      var def = ORNAMENTS[it.type];
      html += '<div class="orn-row" data-strand="' + key + '" data-i="' + i + '">' +
        '<span class="orn-icon">' + iconWith(it) + '</span>' +
        '<span class="orn-name">' + def.name + '</span>' +
        '<span class="orn-colors">' + (def.colors.length > 1 ? def.colors.map(function (c) {
          return '<button type="button" class="mini-swatch' + (c.code === it.color ? " active" : "") + '" data-act="color" data-color="' + c.code + '" style="--c:' + c.hex + '" aria-label="' + c.name + '" title="' + c.name + '"></button>';
        }).join("") : "") + '</span>' +
        '<span class="orn-move">' +
          '<button type="button" class="icon-btn" data-act="up" aria-label="เลื่อนขึ้น"' + (i === 0 ? " disabled" : "") + '>↑</button>' +
          '<button type="button" class="icon-btn" data-act="down" aria-label="เลื่อนลง"' + (i === list.length - 1 ? " disabled" : "") + '>↓</button>' +
          '<button type="button" class="icon-btn" data-act="remove" aria-label="เอาออก">✕</button>' +
        '</span></div>';
    });
    return html + '</div>';
  }

  function iconWith(it) {
    var vb = it.type === "leaves" ? "-38 -46 76 96" : "-24 -32 48 64";
    return '<svg viewBox="' + vb + '" aria-hidden="true">' + drawItem(it, 0, 0) + '</svg>';
  }

  window.renderOrnamentUI = function () {
    var o = APP.state.ornaments;
    document.querySelectorAll(".strand-tab").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.strand === target ? "true" : "false");
    });
    var full = o[target].length >= MAX[target];
    $("#orn-add").innerHTML = Object.keys(ORNAMENTS).map(function (type) {
      return '<button type="button" class="orn-add" data-type="' + type + '"' + (full ? " disabled" : "") + '>' +
        icon(type) + '<span>' + ORNAMENTS[type].name + '</span></button>';
    }).join("");
    $("#orn-full").hidden = !full;
    $("#orn-lists").innerHTML = strandList("main", "สายกลาง (เหนือตัวปลา)") + strandList("side", "สายข้าง");
    $("#clasp-colors").innerHTML = CLASPS.map(function (c) {
      return '<button type="button" class="chip' + (o.clasp === c.code ? " active" : "") + '" data-clasp="' + c.code + '">' +
        '<span class="dot" style="background:' + c.hex + '"></span>' + c.name + '</button>';
    }).join("");
  };

  window.initOrnamentUI = function () {
    document.querySelectorAll(".strand-tab").forEach(function (b) {
      b.addEventListener("click", function () { target = b.dataset.strand; renderOrnamentUI(); });
    });
    $("#orn-add").addEventListener("click", function (e) {
      var b = e.target.closest("[data-type]");
      if (!b || b.disabled) return;
      var list = APP.state.ornaments[target];
      if (list.length >= MAX[target]) return;
      list.push(item(b.dataset.type, ORNAMENTS[b.dataset.type].colors[0].code));
      APP.changed();
    });
    $("#orn-lists").addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (!b) return;
      var row = b.closest(".orn-row");
      var list = APP.state.ornaments[row.dataset.strand];
      var i = +row.dataset.i;
      var act = b.dataset.act;
      if (act === "color") list[i].color = b.dataset.color;
      else if (act === "remove") list.splice(i, 1);
      else if (act === "up" && i > 0) list.splice(i - 1, 0, list.splice(i, 1)[0]);
      else if (act === "down" && i < list.length - 1) list.splice(i + 1, 0, list.splice(i, 1)[0]);
      APP.changed();
    });
    $("#clasp-colors").addEventListener("click", function (e) {
      var b = e.target.closest("[data-clasp]");
      if (b) { APP.state.ornaments.clasp = b.dataset.clasp; APP.changed(); }
    });
  };
})();
