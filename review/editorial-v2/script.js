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

/* Contents panel (small screens): a magazine-style table of contents with the
 * contact details, opened from the masthead bar. Escape, a link, or a click
 * outside closes it; focus returns to the button. */
(function () {
  "use strict";
  var btn = document.querySelector("[data-menu]");
  var panel = document.querySelector("[data-menu-panel]");
  if (!btn || !panel) return;
  var open = function (on, returnFocus) {
    btn.setAttribute("aria-expanded", on ? "true" : "false");
    panel.hidden = !on;
    document.documentElement.classList.toggle("has-contents-open", on);
    if (on) {
      var first = panel.querySelector("a");
      if (first) first.focus();
    } else if (returnFocus) {
      btn.focus();
    }
  };
  btn.addEventListener("click", function () {
    open(btn.getAttribute("aria-expanded") !== "true", true);
  });
  panel.addEventListener("click", function (e) {
    if (e.target.closest("a")) open(false, false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) open(false, true);
  });
  document.addEventListener("click", function (e) {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) open(false, false);
  });
  // The panel only exists for narrow screens; close it if the window widens.
  var mq = window.matchMedia("(min-width: 1081px)");
  var onChange = function () {
    if (mq.matches && !panel.hidden) open(false, false);
  };
  if (mq.addEventListener) mq.addEventListener("change", onChange);
})();

/* Scrollbar width for the full-bleed film (see --inline-vw in styles.css). */
(function () {
  "use strict";
  var root = document.documentElement;
  var set = function () {
    root.style.setProperty("--scrollbar", Math.max(0, window.innerWidth - root.clientWidth) + "px");
  };
  set();
  window.addEventListener("resize", set);
  window.addEventListener("load", set);
  // a scrollbar that appears later (content growing) narrows <html> without a resize event
  if ("ResizeObserver" in window) new ResizeObserver(set).observe(root);
})();
