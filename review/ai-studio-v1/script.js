/* Boulevard Cosmos, review version B (Modern AI Studio): page behaviour.
 * Isolated to /review/ai-studio-v1/. Video playback lives in ../shared/player-v1.js. */
(function () {
  "use strict";

  /* Navigation: full-width bar at the top, floating pill once the page scrolls
     (pattern from Velora's resizable navbar: compact after 80px of scroll). */
  var bar = document.querySelector("[data-bar]");
  if (bar) {
    var compact = false;
    var onScroll = function () {
      var next = window.scrollY > 80;
      if (next !== compact) {
        compact = next;
        bar.classList.toggle("is-compact", compact);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Tabbed tour: WAI-ARIA tabs with automatic activation. */
  Array.prototype.forEach.call(document.querySelectorAll("[data-tabs]"), function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      // QA fix: on narrow screens the tab row scrolls sideways; focus alone
      // did not always bring a keyboard-selected tab into view.
      if (tab.scrollIntoView) tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        select(tab, false);
      });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          select(next, true);
        }
      });
    });
  });

  /* Beam: one pass along the approach diagram when it scrolls into view. */
  var beam = document.querySelector("[data-beam]");
  if (beam && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            beam.classList.add("is-lit");
            io.disconnect();
          }
        });
      },
      { threshold: 0.45 }
    );
    io.observe(beam);
  } else if (beam) {
    beam.classList.add("is-lit");
  }
})();

/* Section menu (up to 1080px): Escape, a link or a click outside closes it,
   and focus returns to the button. */
(function () {
  "use strict";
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
  var wide = window.matchMedia("(min-width: 1081px)");
  if (wide.addEventListener) {
    wide.addEventListener("change", function () {
      if (wide.matches && !panel.hidden) setOpen(false, false);
    });
  }
})();
