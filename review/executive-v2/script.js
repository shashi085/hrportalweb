/* Boulevard Cosmos, review version A v2 (Executive Premium, refined): page behaviour.
 * Isolated to /review/executive-v2/. Video playback lives in ../shared/player-v1.js. */
(function () {
  "use strict";

  /* Header: a hairline and soft shadow appear once the page has scrolled. */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Menu (under 1024px): Escape, a link or a click outside closes it, and
     focus returns to the button. */
  var btn = document.querySelector("[data-menu]");
  var panel = document.querySelector("[data-menu-panel]");
  if (!btn || !panel) return;
  var setOpen = function (on, returnFocus) {
    btn.setAttribute("aria-expanded", on ? "true" : "false");
    panel.hidden = !on;
    if (on) {
      var first = panel.querySelector("a");
      if (first) first.focus();
    } else if (returnFocus) {
      btn.focus();
    }
  };
  btn.addEventListener("click", function () {
    setOpen(btn.getAttribute("aria-expanded") !== "true", true);
  });
  panel.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false, false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) setOpen(false, true);
  });
  document.addEventListener("click", function (e) {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false, false);
  });
  var wide = window.matchMedia("(min-width: 1024px)");
  if (wide.addEventListener) {
    wide.addEventListener("change", function () {
      if (wide.matches && !panel.hidden) setOpen(false, false);
    });
  }
})();
