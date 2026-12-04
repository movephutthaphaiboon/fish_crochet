// Fish editor: tap a part of the fish (or a chip), then tap a color.
(function () {
  "use strict";

  var STORE_KEY = "fish-design-v1";
  var $ = function (sel) { return document.querySelector(sel); };

  function defaultState() {
    return {
      fish: "layer",
      colors: {
        layer: Object.assign({}, FISH_TYPES.layer.defaults),
        classic: Object.assign({}, FISH_TYPES.classic.defaults),
      },
      selected: { layer: "head", classic: "body" },
      ornaments: window.defaultOrnaments ? window.defaultOrnaments() : null,
    };
  }

  // Load the last design from this phone, so a refresh doesn't lose work.
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && s.colors && s.colors.layer && s.colors.classic) {
        var d = defaultState();
        if (!s.ornaments) s.ornaments = d.ornaments;
        if (!s.selected) s.selected = d.selected;
        return s;
      }
    } catch (e) { /* ignore broken storage */ }
    return defaultState();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  var state = load();
  var justPainted = null;

  function fishDef() { return FISH_TYPES[state.fish]; }
  function partDef(id) { return fishDef().parts.find(function (p) { return p.id === id; }); }
  function currentColors() { return state.colors[state.fish]; }

  // Exposed so other modules (ornaments, export) can read / trigger updates.
  window.APP = {
    get state() { return state; },
    drawState: function () {
      return { fish: state.fish, colors: currentColors(), ornaments: state.ornaments, tag: state.tag || "" };
    },
    changed: function () { save(); render(); },
  };

  // ---------- rendering ----------
  function renderPreview() {
    var out = drawKeychain(APP.drawState());
    var svg = $("#preview");
    svg.setAttribute("viewBox", out.viewBox);
    svg.innerHTML = out.svg;
    var sel = state.selected[state.fish];
    svg.querySelectorAll('[data-part="' + sel + '"]').forEach(function (el) {
      el.classList.add("selected");
      if (justPainted === sel) el.classList.add("painted");
    });
    justPainted = null;
  }

  function renderTabs() {
    document.querySelectorAll(".fish-tab").forEach(function (b) {
      b.setAttribute("aria-selected", b.dataset.fish === state.fish ? "true" : "false");
    });
  }

  function renderParts() {
    var sel = state.selected[state.fish];
    $("#parts").innerHTML = fishDef().parts.map(function (p) {
      var c = colorOf(currentColors()[p.id]);
      return '<button type="button" class="chip' + (p.id === sel ? " active" : "") + '" data-part="' + p.id + '">' +
        '<span class="dot" style="background:' + c.hex + '"></span>' + p.name + '</button>';
    }).join("");
  }

  function renderPalette() {
    var part = partDef(state.selected[state.fish]);
    var list = part.kind === "button" ? BUTTONS : YARN;
    var cur = currentColors()[part.id];
    var html = list.map(function (c) {
      return '<button type="button" class="swatch' + (c.code === cur ? " active" : "") + '" data-color="' + c.code + '"' +
        ' style="--c:' + c.hex + '" aria-label="' + c.name + '" title="' + c.name + '"></button>';
    }).join("");
    if (part.kind === "yarn") {
      var custom = cur && cur[0] === "#";
      html += '<label class="swatch more' + (custom ? " active" : "") + '" style="--c:' + (custom ? cur : "transparent") + '" title="สีอื่น ๆ">' +
        '<input type="color" id="custom-color" value="' + (custom ? cur : "#c08a5a") + '" aria-label="เลือกสีอื่น ๆ">' +
        (custom ? "" : "+") + '</label>';
    }
    $("#palette").innerHTML = html;

    var c = colorOf(cur);
    $("#color-name").innerHTML = "<strong>" + part.name + "</strong> : " + c.name +
      ' <span class="code">' + c.code + "</span>" +
      (part.kind === "yarn" && cur && cur[0] === "#" ? ' <small>(สีพิเศษ ขอเช็กไหมพรมก่อนนะ)</small>' : "");
    $("#palette-title").textContent = part.kind === "button" ? "เลือกสีกระดุม" : "เลือกสีไหมพรม";
  }

  function render() {
    renderTabs();
    renderPreview();
    renderParts();
    renderPalette();
    if (window.renderOrnamentUI) renderOrnamentUI();
  }

  // ---------- actions ----------
  function selectPart(id) {
    if (!partDef(id)) return;
    state.selected[state.fish] = id;
    save(); render();
  }

  function paint(code) {
    var id = state.selected[state.fish];
    currentColors()[id] = code;
    justPainted = id;
    save(); render();
  }

  function randomize() {
    var colors = currentColors();
    fishDef().parts.forEach(function (p) {
      var list = p.kind === "button" ? BUTTONS : YARN;
      colors[p.id] = list[Math.floor(Math.random() * list.length)].code;
    });
    save(); render();
  }

  function resetColors() {
    state.colors[state.fish] = Object.assign({}, fishDef().defaults);
    save(); render();
  }

  // ---------- events ----------
  $("#preview").addEventListener("click", function (e) {
    var el = e.target.closest("[data-part]");
    if (el) selectPart(el.dataset.part);
  });
  $("#parts").addEventListener("click", function (e) {
    var b = e.target.closest("[data-part]");
    if (b) selectPart(b.dataset.part);
  });
  $("#palette").addEventListener("click", function (e) {
    var b = e.target.closest("[data-color]");
    if (b) paint(b.dataset.color);
  });
  $("#palette").addEventListener("change", function (e) {
    if (e.target.id === "custom-color") paint(e.target.value);
  });
  document.querySelectorAll(".fish-tab").forEach(function (b) {
    b.addEventListener("click", function () { state.fish = b.dataset.fish; save(); render(); });
  });
  var tagInput = $("#tag-text");
  tagInput.value = state.tag || "";
  tagInput.addEventListener("input", function () {
    state.tag = tagInput.value;
    save(); renderPreview();
  });

  $("#btn-random").addEventListener("click", randomize);
  $("#btn-reset").addEventListener("click", resetColors);

  // Fill shop settings from js/config.js
  document.querySelectorAll(".price strong, .js-price").forEach(function (el) { el.textContent = SHOP.price; });
  var footerLine = $("#footer-line");
  if (footerLine) footerLine.href = "https://line.me/R/ti/p/" + encodeURIComponent(SHOP.lineOaId);

  if (window.initOrnamentUI) initOrnamentUI();
  render();

  // Offline support + always-fresh files (see sw.js)
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* not critical */ });
    });
  }
})();
