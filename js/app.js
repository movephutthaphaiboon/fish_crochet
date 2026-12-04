// Main app script. The fish editor will be added in milestone 2.
(function () {
  "use strict";
  var priceEl = document.querySelector(".price strong");
  if (priceEl && window.SHOP) priceEl.textContent = window.SHOP.price;
})();
