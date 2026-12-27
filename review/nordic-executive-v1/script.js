/* Boulevard Cosmos — Nordic Executive v1:
 * - Sticky header hairline & accessible mobile menu
 * - Self-contained zero-byte video player (defers MP4/WebM source attachment
 *   until explicit Play/Seek, lazy WebP poster overlays, toggleable external
 *   WebVTT captions outside the phone UI, single-video coordination across all
 *   5 players, IntersectionObserver pause-on-exit with no auto-resume)
 * - Centered, infinitely looping floating Star carousel (1 centered active card,
 *   symmetrical prev/next peeks, direction-aware phone touch swiping compatible
 *   with vertical scroll and pinch-zoom, trackpad wheel, mouse drag, pills,
 *   keyboard navigation, reduced-motion aware, resize/orientation stable)
 */
(function () {
  "use strict";

  var reducedMotionQuery =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  /* ---------- header scroll hairline ---------- */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScrollHeader, { passive: true });
    onScrollHeader();
  }

  /* ---------- mobile menu ---------- */
  (function () {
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
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) {
        setOpen(false, false);
      }
    });
    var wide = window.matchMedia("(min-width: 1024px)");
    if (wide.addEventListener) {
      wide.addEventListener("change", function () {
        if (wide.matches && !panel.hidden) setOpen(false, false);
      });
    }
  })();

  /* ---------- self-contained zero-byte video player ---------- */
  var ICONS = {
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z"/>',
    sound:
      '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none"/>',
    muted:
      '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none"/>',
    expand:
      '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" fill="none"/>',
    collapse:
      '<path d="M9 4.5V9H4.5M19.5 9H15V4.5M15 19.5V15h4.5M4.5 15H9v4.5" fill="none"/>',
  };

  function icon(name) {
    return (
      '<svg class="vplayer__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      ICONS[name] +
      "</svg>"
    );
  }

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60);
    var s = Math.floor(t % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function fmtTotal(t) {
    return fmt(Math.round(t));
  }

  function parseVttTime(str) {
    var parts = str.trim().split(":");
    if (parts.length === 3) {
      return parseFloat(parts[0]) * 3600 + parseFloat(parts[1]) * 60 + parseFloat(parts[2]);
    }
    return parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
  }

  function parseVtt(text) {
    var cues = [];
    var blocks = text.replace(/\r/g, "").split(/\n\n+/);
    blocks.forEach(function (block) {
      var lines = block.trim().split("\n");
      var arrowIdx = -1;
      for (var i = 0; i < lines.length; i++) {
        if (lines[i].indexOf("-->") !== -1) {
          arrowIdx = i;
          break;
        }
      }
      if (arrowIdx === -1) return;
      var times = lines[arrowIdx].split("-->");
      var start = parseVttTime(times[0].trim());
      var end = parseVttTime(times[1].trim().split(/\s+/)[0]);
      var cueText = lines
        .slice(arrowIdx + 1)
        .join(" ")
        .trim();
      if (cueText) cues.push({ start: start, end: end, text: cueText });
    });
    return cues;
  }

  var allPlayers = [];

  function VPlayer(root) {
    this.root = root;
    this.video = root.querySelector("video");
    this.startBtn = root.querySelector(".vplayer__start");
    this.statusEl = root.querySelector(".vplayer__status");
    this.card = root.closest(".card");
    this.captionBox = this.card ? this.card.querySelector("[data-caption-box]") : null;
    this.captionText = this.card ? this.card.querySelector("[data-caption-text]") : null;
    this.knownDuration = parseFloat(root.dataset.duration) || 0;
    this.mp4 = root.dataset.mp4 || "";
    this.webm = root.dataset.webm || "";
    this.vttUrl = root.dataset.vtt || "";
    this.sourcesAttached = false;
    this.captionsOn = false;
    this.captionLoadState = "idle";
    this.captionReqId = 0;
    this.cues = null;
    this.scrubbing = false;

    this.video.setAttribute("tabindex", "-1");
    root.dataset.state = "idle";
    this.buildBar();
    this.bind();
    allPlayers.push(this);
  }

  VPlayer.prototype.say = function (msg) {
    if (this.statusEl) this.statusEl.textContent = msg;
  };

  VPlayer.prototype.attachSources = function () {
    if (this.sourcesAttached) return;
    this.sourcesAttached = true;
    var self = this;
    if (this.mp4) {
      var s1 = document.createElement("source");
      s1.src = this.mp4;
      s1.type = "video/mp4";
      this.video.appendChild(s1);
    }
    if (this.webm) {
      var s2 = document.createElement("source");
      s2.src = this.webm;
      s2.type = "video/webm";
      this.video.appendChild(s2);
    }
    var sources = this.video.querySelectorAll("source");
    if (sources.length) {
      sources[sources.length - 1].addEventListener("error", function () {
        self.onError();
      });
    }
    this.video.load();
  };

  VPlayer.prototype.loadCaptions = function () {
    var self = this;
    if (!this.vttUrl || this.captionLoadState === "loading" || this.captionLoadState === "ready") return;
    this.captionLoadState = "loading";
    var reqId = ++this.captionReqId;
    fetch(this.vttUrl)
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then(function (txt) {
        if (reqId !== self.captionReqId) return;
        self.cues = parseVtt(txt);
        self.captionLoadState = "ready";
        self.renderCaption();
      })
      .catch(function () {
        if (reqId !== self.captionReqId) return;
        self.cues = null;
        self.captionLoadState = "error";
        self.renderCaption();
      });
  };

  VPlayer.prototype.renderCaption = function () {
    if (!this.captionBox || !this.captionText) return;
    if (!this.captionsOn) {
      this.captionBox.hidden = true;
      return;
    }
    this.captionBox.hidden = false;
    if (this.captionLoadState === "loading") {
      this.captionText.textContent = "Loading captions...";
      return;
    }
    if (this.captionLoadState === "error") {
      this.captionText.textContent = "Captions could not be loaded. Toggle CC to try again.";
      return;
    }
    if (this.captionLoadState !== "ready") {
      this.captionText.textContent = "";
      return;
    }
    if (this.root.dataset.started !== "true" && !(this.video.currentTime > 0)) {
      this.captionText.textContent = "Captions ready — press play to follow narration.";
      return;
    }
    var t = this.video.currentTime || 0;
    var active = "";
    if (this.cues) {
      for (var i = 0; i < this.cues.length; i++) {
        if (t >= this.cues[i].start && t < this.cues[i].end) {
          active = this.cues[i].text;
          break;
        }
      }
    }
    this.captionText.textContent = active;
  };

  VPlayer.prototype.buildBar = function () {
    var label = this.root.dataset.title || "video";
    var hasVtt = Boolean(this.vttUrl && this.captionBox);
    var bar = document.createElement("div");
    bar.className = "vplayer__bar";
    bar.innerHTML =
      '<button type="button" class="vplayer__btn vplayer__toggle" aria-label="Play ' + label + '">' +
      icon("play") +
      "</button>" +
      '<span class="vplayer__time"><span class="vplayer__now">0:00</span> / <span class="vplayer__total">' +
      fmtTotal(this.knownDuration) +
      "</span></span>" +
      '<input class="vplayer__seek" type="range" min="0" max="' +
      (this.knownDuration || 0) +
      '" step="0.1" value="0" aria-label="Seek ' +
      label +
      '">' +
      '<button type="button" class="vplayer__btn vplayer__mute" aria-label="Mute">' +
      icon("sound") +
      "</button>" +
      (hasVtt
        ? '<button type="button" class="vplayer__btn vplayer__cc" aria-pressed="false" aria-label="Toggle captions" title="Toggle narration captions"><span class="vplayer__cc-badge">CC</span></button>'
        : "") +
      '<button type="button" class="vplayer__btn vplayer__fs" aria-label="Full screen">' +
      icon("expand") +
      "</button>";

    this.root.appendChild(bar);
    this.toggleBtn = bar.querySelector(".vplayer__toggle");
    this.seek = bar.querySelector(".vplayer__seek");
    this.now = bar.querySelector(".vplayer__now");
    this.total = bar.querySelector(".vplayer__total");
    this.muteBtn = bar.querySelector(".vplayer__mute");
    this.ccBtn = bar.querySelector(".vplayer__cc");
    this.fsBtn = bar.querySelector(".vplayer__fs");
    this.updateFill();
  };

  VPlayer.prototype.onError = function () {
    this.root.dataset.state = "error";
    this.root.dataset.started = "false";
    this.setToggle(false);
    this.say("This video could not be loaded. Check your connection and press play to try again.");
  };

  VPlayer.prototype.pause = function () {
    if (!this.video.paused) this.video.pause();
  };

  VPlayer.prototype.play = function () {
    var self = this;
    allPlayers.forEach(function (p) {
      if (p !== self) p.pause();
    });
    this.say("");
    if (!this.sourcesAttached) {
      this.attachSources();
    } else if (this.root.dataset.state === "error") {
      this.video.load();
    }
    this.video.muted = false;
    this.root.dataset.state = "loading";
    var pr = this.video.play();
    if (pr && pr.catch) {
      pr.catch(function () {
        if (self.root.dataset.state === "error") return;
        self.root.dataset.state = self.video.currentTime > 0 ? "paused" : "idle";
      });
    }
  };

  VPlayer.prototype.toggle = function () {
    if (this.video.paused || this.video.ended || this.root.dataset.state === "error") {
      this.play();
    } else {
      this.video.pause();
    }
  };

  VPlayer.prototype.setToggle = function (playing) {
    var label = this.root.dataset.title || "video";
    this.toggleBtn.innerHTML = icon(playing ? "pause" : "play");
    this.toggleBtn.setAttribute("aria-label", (playing ? "Pause " : "Play ") + label);
  };

  VPlayer.prototype.updateFill = function () {
    var max = parseFloat(this.seek.max) || this.knownDuration || 1;
    var pct = Math.min(100, (parseFloat(this.seek.value) / max) * 100);
    this.root.style.setProperty("--v-progress", pct + "%");
  };

  VPlayer.prototype.fullscreen = function () {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }
    if (!this.sourcesAttached) this.attachSources();
    if (this.root.requestFullscreen) {
      this.root.requestFullscreen().catch(function () {});
    } else if (this.video.webkitEnterFullscreen) {
      this.video.webkitEnterFullscreen();
    }
  };

  VPlayer.prototype.bind = function () {
    var self = this;
    var v = this.video;

    if (this.startBtn) this.startBtn.addEventListener("click", function () { self.play(); });
    this.toggleBtn.addEventListener("click", function () { self.toggle(); });
    v.addEventListener("click", function () { self.toggle(); });

    v.addEventListener("waiting", function () {
      self.root.dataset.state = "loading";
    });
    v.addEventListener("playing", function () {
      self.root.dataset.state = "playing";
      self.root.dataset.started = "true";
      self.setToggle(true);
      self.renderCaption();
    });
    v.addEventListener("pause", function () {
      self.root.dataset.state = "paused";
      self.setToggle(false);
    });
    v.addEventListener("ended", function () {
      self.root.dataset.state = "ended";
      self.now.textContent = self.total.textContent;
      self.setToggle(false);
      if (self.captionsOn) self.renderCaption();
    });
    v.addEventListener("seeked", function () {
      if (self.captionsOn) self.renderCaption();
    });
    v.addEventListener("loadedmetadata", function () {
      if (isFinite(v.duration) && v.duration > 0) {
        self.seek.max = v.duration;
        self.total.textContent = fmtTotal(v.duration);
      }
    });
    v.addEventListener("timeupdate", function () {
      if (!self.scrubbing) self.seek.value = v.currentTime;
      self.now.textContent = fmt(v.currentTime);
      self.updateFill();
      if (self.captionsOn) self.renderCaption();
    });
    v.addEventListener("error", function () {
      self.onError();
    });

    this.seek.addEventListener("input", function () {
      self.scrubbing = true;
      self.now.textContent = fmt(parseFloat(self.seek.value));
      self.updateFill();
    });
    this.seek.addEventListener("change", function () {
      self.scrubbing = false;
      var target = parseFloat(self.seek.value);
      if (!self.sourcesAttached) {
        self.attachSources();
        v.addEventListener(
          "loadedmetadata",
          function onMeta() {
            v.removeEventListener("loadedmetadata", onMeta);
            v.currentTime = Math.min(target, v.duration || target);
          }
        );
      } else {
        v.currentTime = target;
      }
      self.root.dataset.started = "true";
      if (self.captionsOn) self.renderCaption();
    });

    this.muteBtn.addEventListener("click", function () {
      v.muted = !v.muted;
    });
    v.addEventListener("volumechange", function () {
      var silent = v.muted || v.volume === 0;
      self.muteBtn.innerHTML = icon(silent ? "muted" : "sound");
      self.muteBtn.setAttribute("aria-label", silent ? "Unmute" : "Mute");
    });

    if (this.ccBtn) {
      this.ccBtn.addEventListener("click", function () {
        self.captionsOn = !self.captionsOn;
        self.ccBtn.setAttribute("aria-pressed", self.captionsOn ? "true" : "false");
        if (self.captionsOn) {
          if (self.captionLoadState === "error") self.captionLoadState = "idle";
          self.loadCaptions();
        }
        self.renderCaption();
      });
    }

    this.fsBtn.addEventListener("click", function () {
      self.fullscreen();
    });
    document.addEventListener("fullscreenchange", function () {
      var on = document.fullscreenElement === self.root;
      self.fsBtn.innerHTML = icon(on ? "collapse" : "expand");
      self.fsBtn.setAttribute("aria-label", on ? "Exit full screen" : "Full screen");
    });

    this.root.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.tagName === "INPUT" && (e.key === " " || e.key.indexOf("Arrow") === 0)) return;
      var k = e.key.toLowerCase();
      var surface = e.target === self.root || e.target === v;
      if (k === "k" || (k === " " && surface)) {
        e.preventDefault();
        self.toggle();
      } else if (k === "m") {
        v.muted = !v.muted;
      } else if (k === "f") {
        self.fullscreen();
      } else if (k === "c" && self.ccBtn) {
        self.ccBtn.click();
      }
    });
  };

  Array.prototype.forEach.call(document.querySelectorAll("[data-vplayer]"), function (el) {
    new VPlayer(el);
  });

  /* Pause any playing video when it leaves the viewport (never auto-resume) */
  if ("IntersectionObserver" in window) {
    var visObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.intersectionRatio < 0.35) {
            for (var i = 0; i < allPlayers.length; i++) {
              if (allPlayers[i].root === entry.target) {
                allPlayers[i].pause();
                break;
              }
            }
          }
        });
      },
      { threshold: [0, 0.35] }
    );
    allPlayers.forEach(function (p) {
      visObserver.observe(p.root);
    });
  }

  /* ---------- centered, infinitely looping Star floating carousel ---------- */
  (function () {
    var root = document.querySelector("[data-carousel]");
    if (!root) return;
    var track = root.querySelector("[data-carousel-track]");
    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-slide]"));
    var pills = Array.prototype.slice.call(root.querySelectorAll("[data-carousel-jump]"));
    var prevBtn = root.querySelector("[data-carousel-prev]");
    var nextBtn = root.querySelector("[data-carousel-next]");
    var status = root.querySelector("[data-carousel-status]");
    var total = slides.length;
    if (!track || total < 2) return;

    var activeIdx = 0;

    function mod(n, m) {
      return ((n % m) + m) % m;
    }

    function pauseInactive(centerIndex) {
      slides.forEach(function (slide, i) {
        if (i === centerIndex) return;
        var pEl = slide.querySelector("[data-vplayer]");
        if (!pEl) return;
        for (var j = 0; j < allPlayers.length; j++) {
          if (allPlayers[j].root === pEl) allPlayers[j].pause();
        }
      });
    }

    function assignPositions(index, direction, animate) {
      var prevIdx = mod(index - 1, total);
      var nextIdx = mod(index + 1, total);

      // Stage newly-entering neighbor offscreen before animating it smoothly into its peek slot
      if (animate && !prefersReducedMotion() && direction !== 0) {
        var enteringIdx = direction > 0 ? nextIdx : prevIdx;
        var enteringSlide = slides[enteringIdx];
        if (enteringSlide && enteringSlide.dataset.pos !== "prev" && enteringSlide.dataset.pos !== "next") {
          enteringSlide.classList.add("is-instant");
          enteringSlide.dataset.pos = direction > 0 ? "far-right" : "far-left";
          void enteringSlide.offsetWidth;
          enteringSlide.classList.remove("is-instant");
        }
      }

      slides.forEach(function (slide, i) {
        var pos;
        if (i === index) pos = "center";
        else if (i === prevIdx) pos = "prev";
        else if (i === nextIdx) pos = "next";
        else pos = direction < 0 ? "far-right" : "far-left";

        slide.dataset.pos = pos;
        slide.setAttribute("aria-hidden", i === index ? "false" : "true");

        var controls = slide.querySelectorAll("button, input, a");
        Array.prototype.forEach.call(controls, function (el) {
          if (i === index) {
            if (el.dataset.prevTabindex !== undefined) {
              if (el.dataset.prevTabindex === "") el.removeAttribute("tabindex");
              else el.setAttribute("tabindex", el.dataset.prevTabindex);
            }
          } else {
            if (el.dataset.prevTabindex === undefined) {
              el.dataset.prevTabindex = el.getAttribute("tabindex") || "";
            }
            el.setAttribute("tabindex", "-1");
          }
        });
      });

      pills.forEach(function (p, i) {
        var on = i === index;
        p.classList.toggle("is-active", on);
        p.setAttribute("aria-pressed", on ? "true" : "false");
      });

      if (status) status.textContent = (index + 1) + " of " + total;
      if (prevBtn) prevBtn.disabled = false;
      if (nextBtn) nextBtn.disabled = false;
    }

    function goTo(targetIndex, explicitDir) {
      var next = mod(targetIndex, total);
      if (next === activeIdx) return;
      var dir = explicitDir;
      if (!dir) {
        var forward = mod(next - activeIdx, total);
        var backward = mod(activeIdx - next, total);
        dir = forward <= backward ? 1 : -1;
      }
      activeIdx = next;
      pauseInactive(activeIdx);
      assignPositions(activeIdx, dir, true);
    }

    // Clicking a peeking neighbor card centers it
    slides.forEach(function (slide, i) {
      slide.addEventListener("click", function () {
        if (slide.dataset.pos === "prev") goTo(i, -1);
        else if (slide.dataset.pos === "next") goTo(i, 1);
      });
    });

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var idx = parseInt(pill.getAttribute("data-carousel-jump"), 10);
        if (!isNaN(idx)) goTo(idx, 0);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goTo(activeIdx - 1, -1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goTo(activeIdx + 1, 1);
      });
    }

    // Scoped keyboard navigation when carousel container itself has focus
    track.addEventListener("keydown", function (e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "BUTTON") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(activeIdx + 1, 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(activeIdx - 1, -1);
      }
    });

    // Horizontal trackpad / mouse-wheel scrolling (vertical page scroll untouched)
    var wheelAccum = 0;
    var wheelIdleTimer = 0;
    var wheelLockUntil = 0;
    track.addEventListener(
      "wheel",
      function (e) {
        var absX = Math.abs(e.deltaX);
        var absY = Math.abs(e.deltaY);
        if (absX <= absY * 1.15 || absX < 3) return;
        e.preventDefault();
        var now = Date.now();
        if (now < wheelLockUntil) return;
        wheelAccum += e.deltaX;
        clearTimeout(wheelIdleTimer);
        wheelIdleTimer = setTimeout(function () {
          wheelAccum = 0;
        }, 140);
        if (Math.abs(wheelAccum) >= 36) {
          var dir = wheelAccum > 0 ? 1 : -1;
          wheelAccum = 0;
          wheelLockUntil = now + 320;
          goTo(activeIdx + dir, dir);
        }
      },
      { passive: false }
    );

    // Direction-aware Pointer Events for mouse drag & touch swipe (preserves vertical scroll,
    // pinch-to-zoom, taps, and video seek scrubbing)
    var dragActive = false;
    var dragPointerId = null;
    var dragStartX = 0;
    var dragStartY = 0;
    var dragStartTime = 0;
    var suppressClick = false;
    var activeTouchCount = 0;

    track.addEventListener(
      "touchstart",
      function (e) {
        activeTouchCount = e.touches.length;
        if (activeTouchCount > 1) dragActive = false; // never fight pinch-to-zoom
      },
      { passive: true }
    );
    track.addEventListener(
      "touchend",
      function (e) {
        activeTouchCount = e.touches.length;
      },
      { passive: true }
    );

    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (activeTouchCount > 1) return;
      // Never hijack video seek scrubber or explicit controls on mouse
      if (e.target.closest("input, .vplayer__bar")) return;
      if (e.pointerType === "mouse" && e.target.closest("button, a, video")) return;
      dragActive = true;
      dragPointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartTime = Date.now();
      suppressClick = false;
    });

    function finishDrag(e) {
      if (!dragActive || e.pointerId !== dragPointerId) return;
      dragActive = false;
      dragPointerId = null;
      if (activeTouchCount > 1) return;

      var dx = e.clientX - dragStartX;
      var dy = e.clientY - dragStartY;
      var absX = Math.abs(dx);
      var absY = Math.abs(dy);
      var dt = Math.max(1, Date.now() - dragStartTime);
      var velocity = absX / dt;

      // Require deliberate horizontal intent (ignores taps and vertical/diagonal page scrolls)
      var threshold = velocity > 0.35 ? 32 : 46;
      if (absX >= threshold && absX > absY * 1.35) {
        suppressClick = true;
        if (dx < 0) goTo(activeIdx + 1, 1);
        else goTo(activeIdx - 1, -1);
      }
    }

    function cancelDrag(e) {
      if (dragActive && e.pointerId === dragPointerId) {
        dragActive = false;
        dragPointerId = null;
      }
    }

    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", cancelDrag);

    track.addEventListener(
      "click",
      function (e) {
        if (suppressClick) {
          suppressClick = false;
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    // Keep logical active card stably centered across resize & orientation changes
    var resizeTimer = 0;
    function preserveActiveOnResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        assignPositions(activeIdx, 0, false);
      }, 100);
    }
    window.addEventListener("resize", preserveActiveOnResize, { passive: true });
    window.addEventListener("orientationchange", preserveActiveOnResize);

    assignPositions(0, 1, false);
  })();
})();
