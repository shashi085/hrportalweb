/* Boulevard Cosmos, review version C (Contemporary Editorial): page behaviour.
 * Isolated to /review/editorial-v1/. Video playback lives in ../shared/player-v1.js.
 *
 * Sticky scroll, adapted from Velora's StickyScroll (MIT): the scroll range of
 * the list is split into equal bands, and the band in view decides which word
 * the sticky column shows. No animation library; CSS handles the cross-fade. */
(function () {
  "use strict";
  var root = document.querySelector("[data-sticky]");
  if (!root) return;
  var words = root.querySelectorAll("[data-word]");
  var items = root.querySelectorAll("[data-item]");
  var list = root.querySelector(".disciplines__list");
  var current = -1;

  var update = function () {
    var r = list.getBoundingClientRect();
    var mid = window.innerHeight * 0.5;
    var progress = (mid - r.top) / Math.max(1, r.height);
    var i = Math.max(0, Math.min(items.length - 1, Math.floor(progress * items.length)));
    if (i === current) return;
    current = i;
    Array.prototype.forEach.call(words, function (w, n) {
      w.classList.toggle("is-active", n === i);
    });
    Array.prototype.forEach.call(items, function (it, n) {
      it.classList.toggle("is-active", n === i);
    });
  };

  var ticking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        update();
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", update);
  update();
})();
