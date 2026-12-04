// Export the design as a PNG (kraft paper card) and share it to LINE.
//
// Why canvas for the text: an SVG drawn into a canvas as an <img> can't use
// web fonts on iOS Safari, so the Thai text would fall back to a system font.
// Instead we draw the fish SVG as an image, and draw all text with canvas
// (which CAN use the page's loaded Itim font).
(function () {
  "use strict";

  var W = 1080, H = 1350; // 4:5 portrait — fills a phone screen nicely in LINE chat
  var INK = "#1d1a17";
  var FONT = "Itim, Mali, sans-serif";

  // Small seeded random, so the paper texture looks the same every time.
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function paper(ctx) {
    ctx.fillStyle = "#b89b72";
    ctx.fillRect(0, 0, W, H);
    var g = ctx.createRadialGradient(W / 2, 0, 50, W / 2, H * 0.3, H);
    g.addColorStop(0, "rgba(220,195,155,.55)");
    g.addColorStop(1, "rgba(120,90,50,.15)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    var r = rng(7);
    for (var i = 0; i < 9000; i++) { // specks
      ctx.fillStyle = r() < 0.5 ? "rgba(70,45,20," + (r() * 0.25) + ")" : "rgba(255,245,225," + (r() * 0.3) + ")";
      ctx.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
    }
    ctx.lineWidth = 1;
    for (i = 0; i < 500; i++) { // little fibers
      var x = r() * W, y = r() * H, a = r() * Math.PI, l = 4 + r() * 10;
      ctx.strokeStyle = "rgba(80,55,25," + (0.08 + r() * 0.12) + ")";
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
  }

  // Hand-drawn looking rectangle (marker box).
  function wobblyRect(ctx, x, y, w, h, seed) {
    var r = rng(seed), j = function () { return (r() - 0.5) * 8; };
    ctx.beginPath();
    ctx.moveTo(x + j(), y + j());
    ctx.quadraticCurveTo(x + w / 2 + j(), y + j() * 1.5, x + w + j(), y + j());
    ctx.quadraticCurveTo(x + w + j() * 1.5, y + h / 2 + j(), x + w + j(), y + h + j());
    ctx.quadraticCurveTo(x + w / 2 + j(), y + h + j() * 1.5, x + j(), y + h + j());
    ctx.quadraticCurveTo(x + j() * 1.5, y + h / 2 + j(), x + j() * 0.5, y + j() * 0.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.stroke();
  }

  // Word-wrap for Thai: Thai has no spaces between words, so we break on
  // our own separators ("  ") and fall back to per-character breaking.
  function wrap(ctx, text, maxW) {
    var parts = text.split(/(\s+)/), lines = [], cur = ""; // keeps the spaces as their own pieces
    parts.forEach(function (p) {
      if (ctx.measureText(cur + p).width <= maxW) { cur += p; return; }
      if (cur) lines.push(cur.trim());
      cur = p;
      while (ctx.measureText(cur).width > maxW) { // very long piece: cut it
        var n = cur.length;
        while (n > 1 && ctx.measureText(cur.slice(0, n)).width > maxW) n--;
        lines.push(cur.slice(0, n)); cur = cur.slice(n);
      }
    });
    if (cur.trim()) lines.push(cur.trim());
    return lines;
  }

  // Human-readable order summary (so the shop can read the order from the picture).
  function summary(st) {
    var def = FISH_TYPES[st.fish];
    var colors = def.parts.map(function (p) {
      var c = colorOf(st.colors[p.id]);
      return p.name + " " + c.code;
    }).join("  ");
    function strand(list) {
      if (!list.length) return "-";
      return list.map(function (it) { return ORNAMENTS[it.type].name + " " + it.color; }).join(", ");
    }
    var clasp = CLASPS.find(function (c) { return c.code === st.ornaments.clasp; });
    var lines = [
      "แบบ: " + def.label,
      "สี: " + colors,
      "สายกลาง: " + strand(st.ornaments.main),
      "สายข้าง: " + strand(st.ornaments.side),
      "ตะขอ: " + (clasp ? clasp.name : "-") + (st.tag && st.tag.trim() ? "   ป้ายชื่อ: “" + st.tag.trim() + "”" : ""),
    ];
    return lines;
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error("image load failed")); };
      img.src = src;
    });
  }

  async function ensureFonts() {
    try {
      await Promise.all([
        document.fonts.load("64px Itim", "ประมงพื้นบ้านยายม่อม"),
        document.fonts.load("30px Itim", "ABC 159"),
      ]);
      await document.fonts.ready;
    } catch (e) { /* offline: system font fallback is OK */ }
  }

  // Build the PNG. Returns a Promise<Blob>.
  window.makeDesignPNG = async function () {
    await ensureFonts();
    var st = APP.drawState();
    var out = drawKeychain(st, { forExport: true });

    var canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d");

    paper(ctx);
    wobblyRect(ctx, 30, 30, W - 60, H - 60, 3);

    // --- title ---
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = "64px " + FONT;
    ctx.fillText(SHOP.name + " " + SHOP.province, W / 2, 125);
    ctx.font = "30px " + FONT;
    ctx.fillStyle = "#3b342d";
    ctx.fillText("พวงกุญแจปลาถักมือ · ออกแบบโดยคุณ", W / 2, 172);

    // --- keychain drawing ---
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + out.width + '" height="' + out.height +
      '" viewBox="' + out.viewBox + '">' + out.svg + '</svg>';
    var img = await loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
    var boxX = 80, boxY = 200, boxW = W - 160, boxH = 790;
    var scale = Math.min(boxW / out.width, boxH / out.height);
    var dw = out.width * scale, dh = out.height * scale;
    var ox = boxX + (boxW - dw) / 2, oy = boxY + (boxH - dh) / 2;
    ctx.drawImage(img, ox, oy, dw, dh);

    // name tag text, drawn by canvas so it uses the Thai web font
    if (out.tagText) {
      var t = out.tagText;
      ctx.save();
      ctx.translate(ox + t.x * scale, oy + t.y * scale);
      ctx.rotate(t.rotate * Math.PI / 180);
      ctx.font = Math.round(t.size * scale) + "px " + FONT;
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(t.value, 0, 0);
      ctx.restore();
    }

    // --- order summary box ---
    var bx = 70, by = 1010, bw = W - 140, bh = 290;
    ctx.fillStyle = "rgba(255,248,235,.22)";
    ctx.fillRect(bx, by, bw, bh);
    wobblyRect(ctx, bx, by, bw, bh, 11);
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.font = "28px " + FONT;
    var y = by + 46, maxW = bw - 50;
    summary(st).forEach(function (line) {
      wrap(ctx, line, maxW).forEach(function (l) {
        if (y < by + bh - 50) { ctx.fillText(l, bx + 25, y); y += 38; }
      });
    });
    ctx.font = "26px " + FONT;
    ctx.fillStyle = "#3b342d";
    ctx.fillText("ราคา " + SHOP.price + " บาท · ส่งรูปนี้ทาง LINE เพื่อสั่งได้เลย", bx + 25, by + bh - 22);
    ctx.textAlign = "right";
    ctx.fillText(new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" }), bx + bw - 25, by + bh - 22);

    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error("toBlob failed")); }, "image/png");
    });
  };

  // ---------- UI: save + share ----------
  var $ = function (s) { return document.querySelector(s); };
  var current = null; // { blob, url, file }

  function fileName() {
    var d = new Date();
    return "fish-design-" + d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") +
      "-" + String(d.getHours()).padStart(2, "0") + String(d.getMinutes()).padStart(2, "0") + ".png";
  }

  async function build() {
    if (current) URL.revokeObjectURL(current.url);
    var blob = await makeDesignPNG();
    var name = fileName();
    var file = null;
    try { file = new File([blob], name, { type: "image/png" }); } catch (e) { /* very old browsers */ }
    current = { blob: blob, url: URL.createObjectURL(blob), file: file, name: name };
    return current;
  }

  function canShareFile() {
    return !!(current && current.file && navigator.canShare && navigator.canShare({ files: [current.file] }));
  }

  function lineUrl() {
    return "https://line.me/R/ti/p/" + encodeURIComponent(SHOP.lineOaId);
  }

  function download() {
    var a = document.createElement("a");
    a.href = current.url;
    a.download = current.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function busy(btn, on) {
    btn.disabled = on;
    btn.classList.toggle("loading", on);
  }

  function openDialog() {
    $("#export-img").src = current.url;
    $("#btn-share").hidden = !canShareFile() || inAppBrowser();
    $("#btn-download").hidden = inAppBrowser(); // won't work there; long-press instead
    $("#inapp-tip").hidden = !inAppBrowser();
    $("#export-dialog").hidden = false;
    document.body.classList.add("no-scroll");
  }
  function closeDialog() {
    $("#export-dialog").hidden = true;
    document.body.classList.remove("no-scroll");
  }

  async function share() {
    try {
      await navigator.share({ files: [current.file], title: "แบบปลาของฉัน", text: "สั่งพวงกุญแจปลาแบบนี้ค่ะ/ครับ 🐟" });
      return true;
    } catch (e) {
      return e && e.name === "AbortError"; // user closed the share sheet: that's fine
    }
  }

  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.hidden = true; }, 3500);
  }

  // "บันทึกรูป": make the PNG and show it, with a download button.
  // (Inside LINE/Facebook in-app browsers downloads often don't work,
  //  so we also tell people they can long-press the picture to save it.)
  $("#btn-save").addEventListener("click", async function () {
    var btn = this;
    busy(btn, true);
    try { await build(); openDialog(); }
    catch (e) { toast("ขอโทษนะ ทำรูปไม่สำเร็จ ลองใหม่อีกครั้งนะ"); console.error(e); }
    finally { busy(btn, false); }
  });

  // In-app browsers (LINE, Facebook, Instagram) block downloads and file sharing.
  function inAppBrowser() { return /\bLine\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent); }

  // "ส่งให้เราทาง LINE": share the PNG straight into LINE (phone share sheet).
  // If this browser can't share files (computer, or inside LINE/Facebook), show the
  // picture with save + "open our LINE chat" buttons instead — every tap there is a
  // fresh user tap, so downloads and new tabs aren't blocked.
  $("#btn-line").addEventListener("click", async function () {
    var btn = this;
    busy(btn, true);
    try {
      await build();
      if (canShareFile() && !inAppBrowser()) {
        var ok = await share();
        if (!ok) openDialog(); // share blocked (e.g. took too long): let them tap again
      } else {
        openDialog();
      }
    } catch (e) { toast("ขอโทษนะ ทำรูปไม่สำเร็จ ลองใหม่อีกครั้งนะ"); console.error(e); }
    finally { busy(btn, false); }
  });

  $("#btn-share").addEventListener("click", share);
  $("#btn-download").addEventListener("click", download);
  $("#btn-open-line").addEventListener("click", function () { window.open(lineUrl(), "_blank"); });
  $("#btn-close").addEventListener("click", closeDialog);
  $("#export-dialog").addEventListener("click", function (e) { if (e.target === this) closeDialog(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDialog(); });
})();
