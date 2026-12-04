// SVG drawing for the keychain preview. Everything is built as strings and
// re-rendered on each change (it's small, so this is fast and simple).
(function () {
  "use strict";

  var INK = "#1d1a17";      // black marker outline
  var CORD = "#4a2f1d";     // waxed cotton cord
  var VIEW_W = 320;
  var CX = VIEW_W / 2;

  // ---------- helpers ----------
  function hexOf(code) { var c = window.colorOf(code); return c ? c.hex : "#ccc"; }

  // Perceived brightness 0..1, used to pick a contrasting thread color.
  function lum(hex) {
    var n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }

  // One colorable yarn part: color fill + stitch texture + marker outline.
  function yarnPart(id, d, hex, attrs) {
    return '<g class="part" data-part="' + id + '"' + (attrs || "") + '>' +
      '<path d="' + d + '" fill="' + hex + '"/>' +
      '<path d="' + d + '" fill="url(#stitch)"/>' +
      '<path class="outline" d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '</g>';
  }

  // A sewn-on button used as the fish eye.
  function buttonEye(x, y, r, hex) {
    var thread = lum(hex) > 0.5 ? "#2b2622" : "#e8e0cc";
    var h = r * 0.28;
    return '<g class="part" data-part="eye" transform="translate(' + x + ' ' + y + ')">' +
      '<circle r="' + r + '" fill="' + hex + '"/>' +
      '<circle r="' + (r * 0.72) + '" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.5"/>' +
      '<path d="M' + -h + ' ' + -h + 'L' + h + ' ' + h + 'M' + h + ' ' + -h + 'L' + -h + ' ' + h + '" stroke="' + thread + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle class="outline" r="' + r + '" fill="none" stroke="' + INK + '" stroke-width="2.5"/>' +
      '</g>';
  }

  // Shared <defs>: crochet stitch texture.
  function defs() {
    return '<defs>' +
      // Rows of little "V" stitches, dark shadow + light highlight, like yarn
      '<pattern id="stitch" width="9" height="7" patternUnits="userSpaceOnUse">' +
        '<path d="M0.5 1.5 L4.5 5.5 L8.5 1.5" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.7" stroke-linecap="round"/>' +
        '<path d="M1.2 0.6 L4.5 3.9" stroke="rgba(255,255,255,.25)" stroke-width="1" stroke-linecap="round"/>' +
      '</pattern>' +
      '</defs>';
  }

  // ---------- signature multi-layer fish ----------
  // Local coords: origin = tip of the head, fish hangs downward.
  var BAND_W = [104, 116, 126, 134, 140];
  var BAND_TILT = [-2, 1.5, -1, 2, -1.5]; // handmade wobble

  // Every band (including the last one) flares out like a little skirt:
  // narrow top, wide bottom edge — the same triangle-ish shape as the head.
  function bandPath(i) {
    var w = BAND_W[i] / 2, tw = w * 0.8, y = 84 + i * 36, h = 48;
    return "M" + -tw + " " + y + " Q0 " + (y - 6) + " " + tw + " " + y +
      " L" + (w + 2) + " " + (y + h - 12) +
      " Q" + (w + 4) + " " + (y + h - 2) + " " + (w - 8) + " " + (y + h - 2) +
      " Q0 " + (y + h + 8) + " " + (-w + 8) + " " + (y + h - 2) +
      " Q" + (-w - 4) + " " + (y + h - 2) + " " + (-w - 2) + " " + (y + h - 12) + " Z";
  }

  function layerFish(colors) {
    var s = "";
    // draw bottom band first so upper bands overlap it, like the real fish
    for (var i = 4; i >= 0; i--) {
      var cy = 84 + i * 36 + 20;
      var rot = ' transform="rotate(' + BAND_TILT[i] + ' 0 ' + cy + ')"';
      // soft shadow this band casts on the one below
      s += '<path d="' + bandPath(i) + '" fill="rgba(40,25,10,.28)" transform="translate(0 5) rotate(' + BAND_TILT[i] + ' 0 ' + cy + ')" pointer-events="none"/>';
      s += yarnPart("band" + (i + 1), bandPath(i), hexOf(colors["band" + (i + 1)]), rot);
    }
    s += '<path d="M-50 76 Q-56 92 -40 94 Q0 102 40 94 Q56 92 50 76" fill="none" stroke="rgba(40,25,10,.28)" stroke-width="8" transform="translate(0 5)" pointer-events="none"/>';
    s += yarnPart("head", "M-6 6 Q0 -3 6 6 L50 76 Q56 92 40 94 Q0 102 -40 94 Q-56 92 -50 76 Z", hexOf(colors.head));
    s += buttonEye(-10, 48, 14, hexOf(colors.eye));
    return { svg: s, height: 284, attachY: 2 };
  }

  // ---------- classic side-view fish ----------
  // Local coords: origin = top of the dorsal fin (where the cord is tied).
  var CLASSIC_BODY = "M-112 90 C-96 42 -30 18 20 24 C62 30 92 60 100 82 L100 114 C88 140 40 160 -12 156 C-62 152 -102 130 -112 90 Z";

  function classicFish(colors) {
    var s = "";
    // tail + dorsal fin sit behind the body
    s += yarnPart("tail", "M90 90 L148 46 C162 60 166 90 160 110 C166 130 160 152 148 166 L90 116 Z", hexOf(colors.tail));
    s += yarnPart("fin", "M-42 38 C-34 2 14 -8 40 32 Q0 22 -42 38 Z", hexOf(colors.fin), ' data-sub="dorsal"');
    s += yarnPart("body", CLASSIC_BODY, hexOf(colors.body));
    // stripe band, clipped to the body outline
    s += '<clipPath id="bodyClip"><path d="' + CLASSIC_BODY + '"/></clipPath>';
    s += '<g clip-path="url(#bodyClip)">' +
      yarnPart("stripe", "M-30 10 L18 10 L26 170 L-22 170 Z", hexOf(colors.stripe)) + '</g>';
    // redraw body outline on top so the stripe edges stay clean
    s += '<path d="' + CLASSIC_BODY + '" fill="none" stroke="' + INK + '" stroke-width="3" pointer-events="none"/>';
    // side (pectoral) fin on top
    s += yarnPart("fin", "M-50 104 C-32 84 -4 92 0 112 C-10 132 -38 132 -50 104 Z", hexOf(colors.fin));
    s += buttonEye(-72, 80, 13, hexOf(colors.eye));
    // scale down a little so the tail fits inside the 320px-wide view
    return { svg: '<g transform="scale(.92)">' + s + '</g>', height: 158, attachY: 6 };
  }

  // ---------- clasp + cord ----------
  function clasp(x, y, code) {
    var c = (window.CLASPS || []).find(function (k) { return k.code === code; }) || { hex: "#9a7b3f", hi: "#c9a967" };
    var BRASS = c.hex, BRASS_HI = c.hi;
    function wire(d, w) {
      return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 4) + '" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="' + BRASS + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="' + BRASS_HI + '" stroke-width="' + (w * 0.3) + '" stroke-linecap="round" stroke-dasharray="6 10"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      wire("M-4 70 C-22 54 -24 18 -6 4 C8 -6 26 4 26 26 C26 42 18 56 8 68", 7) +   // hook
      wire("M8 50 L24 46", 5) +                                                    // gate lever
      '<rect x="-11" y="66" width="22" height="22" rx="5" fill="' + BRASS + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="0" cy="77" r="3" fill="' + INK + '"/>' +
      wire("M-9 92 L-9 104 Q0 118 9 104 L9 92", 5) +                               // swivel ring
      '</g>';
  }

  function cord(x1, y1, x2, y2) {
    var d = "M" + x1 + " " + y1 + " L" + x2 + " " + y2;
    return '<path d="' + d + '" stroke="' + CORD + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="rgba(255,235,200,.35)" stroke-width="1.4" stroke-dasharray="2 4"/>';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Optional kraft-paper name tag hanging on the left of the clasp.
  // In the PNG export the text is drawn by canvas instead (SVG images can't use web fonts),
  // so we also return where the text goes.
  function nameTag(text, claspBottom, withText) {
    var size = 18;
    var w = Math.max(64, Math.min(150, Array.from(text).length * 12 + 30)), h = 34;
    var x = CX - 20 - w, y = claspBottom + 34; // tag top-left corner; right edge stays left of the main strand
    var tx = x + w / 2, ty = y + h / 2 + 2;
    var s = '<path d="M' + CX + ' ' + (claspBottom - 6) + ' Q' + (CX - 40) + ' ' + (claspBottom - 2) + ' ' + (tx) + ' ' + (y + 8) +
      '" fill="none" stroke="' + CORD + '" stroke-width="3" stroke-linecap="round"/>' +
      '<g transform="rotate(-4 ' + tx + ' ' + ty + ')">' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#e3cfa8" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="' + tx + '" cy="' + (y + 7) + '" r="3" fill="' + CORD + '"/>' +
      (withText ? '<text x="' + tx + '" y="' + (ty + 4) + '" font-family="Itim, sans-serif" font-size="' + size + '" text-anchor="middle" dominant-baseline="middle" fill="' + INK + '">' + esc(text) + '</text>' : "") +
      '</g>';
    return { svg: s, bottom: y + h, text: { x: tx, y: ty + 4, size: size, rotate: -4, value: text } };
  }

  // ---------- full keychain ----------
  // state = { fish, colors, ornaments, tag } ; opts.forExport = leave tag text out of the SVG
  window.drawKeychain = function (state, opts) {
    opts = opts || {};
    var fish = state.fish === "classic" ? classicFish(state.colors) : layerFish(state.colors);
    var claspBottom = 6 + 112;
    var orn = window.drawOrnaments ? window.drawOrnaments(state, CX, claspBottom, CORD) : null;
    var tagText = (state.tag || "").trim();
    var tag = tagText ? nameTag(tagText, claspBottom, !opts.forExport) : null;
    var fishTop = orn ? orn.mainBottom + 10 : claspBottom + 34;
    // the classic fish is wide: hang it below the side strand / tag so they don't hide it
    if (state.fish === "classic") {
      if (orn) fishTop = Math.max(fishTop, orn.sideBottom - 30);
      if (tag) fishTop = Math.max(fishTop, tag.bottom + 4);
    }
    var height = Math.max(fishTop + fish.height + 24, orn ? orn.sideBottom + 24 : 0);

    var body =
      defs() +
      (tag ? tag.svg : "") +
      (orn ? orn.behind : "") +
      cord(CX, claspBottom - 6, CX, fishTop + fish.attachY) +
      (orn ? orn.main : "") +
      '<g id="fish" transform="translate(' + CX + ' ' + fishTop + ')">' + fish.svg + '</g>' +
      (orn ? orn.front : "") +
      clasp(CX, 6, state.ornaments && state.ornaments.clasp);

    return { viewBox: "0 0 " + VIEW_W + " " + Math.ceil(height), width: VIEW_W, height: Math.ceil(height),
      svg: body, tagText: tag ? tag.text : null };
  };

  window.DRAW = { INK: INK, CORD: CORD, hexOf: hexOf, lum: lum, yarnPart: yarnPart };
})();
