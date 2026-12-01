/* Boulevard Cosmos, review version A (Executive Premium): page behaviour.
 * Isolated to /review/executive-v1/. Video playback lives in ../shared/player-v1.js. */
(function () {
  "use strict";

  /* Section menu (under 1024px): Escape, a link or a click outside closes it,
     and focus returns to the button. */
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
