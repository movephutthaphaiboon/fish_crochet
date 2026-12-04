// Service worker: makes the site work offline AND always shows the newest version.
//
// Strategy:
// - Our own files: "network first". Always ask GitHub for the newest copy
//   (cache: "no-cache" skips the browser's 10-minute cache, using a cheap
//   "has it changed?" check). If offline, use the saved copy.
// - Google Fonts: "cache first" (font files never change), so Thai text
//   still looks right offline.
//
// Bump VERSION when the list of PRECACHE files changes.
var VERSION = "v1";
var CACHE = "fish-" + VERSION;
var FONT_CACHE = "fish-fonts";

var PRECACHE = [
  "./",
  "index.html",
  "css/style.css",
  "js/config.js",
  "js/data.js",
  "js/draw.js",
  "js/ornaments.js",
  "js/app.js",
  "js/export.js",
  "assets/fish-doodle.svg",
  "assets/shell-doodle.svg",
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(PRECACHE.map(function (u) { return new Request(u, { cache: "no-cache" }); })); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== FONT_CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  // Google Fonts: cache first
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(
      caches.open(FONT_CACHE).then(function (c) {
        return c.match(req).then(function (hit) {
          var fresh = fetch(req).then(function (res) {
            if (res.ok || res.type === "opaque") c.put(req, res.clone());
            return res;
          });
          return hit || fresh;
        });
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Our files: network first, fall back to cache when offline
  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      })
      .catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || (req.mode === "navigate" ? caches.match("index.html") : undefined);
        });
      })
  );
});
