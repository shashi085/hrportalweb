/*
 * Boulevard Cosmos review prototypes: video player, version 1.
 *
 * Shared by the three v1 review pages. Treat this file as frozen once a v1
 * page has been reviewed: a later design version gets its own player-v2.js
 * instead of editing this one, so earlier review links keep behaving the way
 * they did when they were shown.
 *
 * Progressive enhancement: every <video> ships with the native `controls`
 * attribute and preload="none". If this script never runs, the browser's own
 * player still works and nothing downloads until someone presses play.
 *
 * What it adds
 *  - a styled start button and control bar (play/pause, seek, time, mute,
 *    volume, fullscreen) placed BELOW the picture, so it never covers video
 *    content such as the intro's burned-in captions;
 *  - only one video plays at a time;
 *  - a once-per-page check for VP9 alpha support (an 804-byte probe file),
 *    exposed as <html data-video-alpha="yes|no|unknown"> for styling;
 *  - "Phone view" for the Star demo on narrow screens: while the transparent
 *    margins beside the portrait phone recordings are showing, the frame
 *    zooms onto the phone column; landscape slides always show in full.
 */
(function () {
  "use strict";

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
    phone:
      '<rect x="8" y="3.5" width="8" height="17" rx="1.6" fill="none"/><path d="M11 17.5h2" fill="none"/>',
  };

  function icon(name) {
    return (
      '<svg class="player__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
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

  // The total is rounded to the nearest second so the player agrees with the
  // durations written on the pages (1:12 and 4:10); elapsed time counts up
  // from 0:00 the usual way.
  function fmtTotal(t) {
    return fmt(Math.round(t));
  }

  function spoken(t) {
    var m = Math.floor(t / 60);
    var s = Math.floor(t % 60);
    return (m ? m + (m === 1 ? " minute " : " minutes ") : "") + s + (s === 1 ? " second" : " seconds");
  }

  /* ---------- alpha probe (once per page) ---------- */

  function probeAlpha(src) {
    var root = document.documentElement;
    root.dataset.videoAlpha = "unknown";
    if (!src) return;
    var v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.src = src;
    var done = false;
    var finish = function (value) {
      if (done) return;
      done = true;
      root.dataset.videoAlpha = value;
      v.removeAttribute("src");
      v.load();
    };
    v.addEventListener("loadeddata", function () {
      try {
        var c = document.createElement("canvas");
        c.width = 4;
        c.height = 4;
        var ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(v, 0, 0, 4, 4);
        var a = ctx.getImageData(1, 1, 1, 1).data[3];
        finish(a < 128 ? "yes" : "no");
      } catch (e) {
        finish("unknown");
      }
    });
    v.addEventListener("error", function () {
      finish("no");
    });
    setTimeout(function () {
      finish("unknown");
    }, 5000);
  }

  /* ---------- player ---------- */

  var players = [];

  function Player(root) {
    this.root = root;
    this.frame = root.querySelector(".player__frame");
    this.video = root.querySelector("video");
    this.start = root.querySelector(".player__start");
    this.knownDuration = parseFloat(root.dataset.duration) || 0;
    this.phoneRatio = parseFloat(root.dataset.phoneColumn) || 0;
    this.phoneOn = false;
    this.sampleTimer = 0;
    this.sampleBroken = false;

    var webm = this.video.canPlayType('video/webm; codecs="vp9, opus"') ||
      this.video.canPlayType("video/webm");
    if (!webm) {
      root.dataset.state = "unsupported";
      this.say(
        "This browser cannot play WebM video. Open the page in a current version of Chrome, Edge or Firefox, or download the file."
      );
      return;
    }

    this.video.removeAttribute("controls");
    this.video.setAttribute("tabindex", "-1");
    root.dataset.enhanced = "true";
    root.dataset.state = "idle";
    this.buildBar();
    this.bind();
    players.push(this);
  }

  Player.prototype.say = function (msg) {
    var s = this.root.querySelector(".player__status");
    if (s) s.textContent = msg;
  };

  Player.prototype.buildBar = function () {
    var label = this.root.dataset.title || "video";
    var bar = document.createElement("div");
    bar.className = "player__bar";
    bar.innerHTML =
      '<button type="button" class="player__btn player__toggle" aria-label="Play ' + label + '">' + icon("play") + "</button>" +
      '<span class="player__time"><span class="player__now">0:00</span><span class="player__sep" aria-hidden="true">/</span><span class="player__total">' + fmtTotal(this.knownDuration) + "</span></span>" +
      '<input class="player__seek" type="range" min="0" max="' + (this.knownDuration || 0) + '" step="0.1" value="0" aria-label="Seek ' + label + '">' +
      '<button type="button" class="player__btn player__mute" aria-label="Mute">' + icon("sound") + "</button>" +
      '<input class="player__volume" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume">' +
      (this.phoneRatio
        ? '<button type="button" class="player__btn player__phone" aria-pressed="false" aria-label="Phone view: zoom onto the phone recordings" title="Zoom onto the phone recordings">' + icon("phone") + '<span class="player__btn-label">Phone view</span></button>'
        : "") +
      '<button type="button" class="player__btn player__fs" aria-label="Full screen">' + icon("expand") + "</button>";
    this.root.appendChild(bar);
    this.bar = bar;
    this.toggleBtn = bar.querySelector(".player__toggle");
    this.seek = bar.querySelector(".player__seek");
    this.now = bar.querySelector(".player__now");
    this.total = bar.querySelector(".player__total");
    this.muteBtn = bar.querySelector(".player__mute");
    this.volume = bar.querySelector(".player__volume");
    this.fsBtn = bar.querySelector(".player__fs");
    this.phoneBtn = bar.querySelector(".player__phone");
    this.updateSeekFill();
  };

  Player.prototype.bind = function () {
    var self = this;
    var v = this.video;

    var play = function () {
      players.forEach(function (p) {
        if (p !== self && !p.video.paused) p.video.pause();
      });
      v.muted = false;
      if (self.root.dataset.state === "error") {
        // retry: reload the source list after a failed request
        self.say("");
        v.load();
      }
      self.root.dataset.state = "loading";
      var r = v.play();
      if (r && r.catch) {
        r.catch(function () {
          if (self.root.dataset.state === "error") return;
          self.root.dataset.state = v.currentTime > 0 ? "paused" : "idle";
        });
      }
    };
    var toggle = function () {
      // After a failed load the element still reports paused === false, so
      // without the error check the first press only "paused" it and the
      // visitor had to press play twice to retry.
      if (v.paused || v.ended || self.root.dataset.state === "error") play();
      else v.pause();
    };
    this.toggle = toggle;

    if (this.start) this.start.addEventListener("click", play);
    this.toggleBtn.addEventListener("click", toggle);
    v.addEventListener("click", toggle);

    v.addEventListener("waiting", function () {
      self.root.dataset.state = "loading";
    });
    v.addEventListener("playing", function () {
      self.root.dataset.state = "playing";
      self.root.dataset.started = "true";
      self.setToggle(true);
      self.startSampling();
    });
    v.addEventListener("pause", function () {
      self.root.dataset.state = "paused";
      self.setToggle(false);
      self.stopSampling();
    });
    v.addEventListener("ended", function () {
      self.root.dataset.state = "ended";
      self.now.textContent = self.total.textContent;
      self.setToggle(false);
      self.stopSampling();
      self.setZoom(false);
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
      self.seek.setAttribute(
        "aria-valuetext",
        spoken(v.currentTime) + " of " + spoken(parseFloat(self.seek.max) || self.knownDuration)
      );
      self.updateSeekFill();
    });
    // With <source> children a failed download fires "error" on the last
    // <source>, not on the <video>, so listen to both.
    var onError = function () {
      self.root.dataset.state = "error";
      self.root.dataset.started = "false";
      self.stopSampling();
      self.setToggle(false);
      self.say("The video could not be loaded. Check your connection and press play to try again.");
    };
    v.addEventListener("error", onError);
    var sources = v.querySelectorAll("source");
    if (sources.length) sources[sources.length - 1].addEventListener("error", onError);

    this.seek.addEventListener("input", function () {
      self.scrubbing = true;
      self.now.textContent = fmt(parseFloat(self.seek.value));
      self.updateSeekFill();
    });
    this.seek.addEventListener("change", function () {
      self.scrubbing = false;
      if (v.readyState === 0 && v.paused) {
        // Seeking before the first play starts the download from that point.
        v.preload = "metadata";
      }
      v.currentTime = parseFloat(self.seek.value);
      self.root.dataset.started = "true";
    });

    this.muteBtn.addEventListener("click", function () {
      v.muted = !v.muted;
      if (!v.muted && v.volume === 0) v.volume = 0.6;
    });
    this.volume.addEventListener("input", function () {
      v.volume = parseFloat(self.volume.value);
      v.muted = v.volume === 0;
    });
    v.addEventListener("volumechange", function () {
      var silent = v.muted || v.volume === 0;
      self.muteBtn.innerHTML = icon(silent ? "muted" : "sound");
      self.muteBtn.setAttribute("aria-label", silent ? "Unmute" : "Mute");
      self.volume.value = v.muted ? 0 : v.volume;
      self.root.style.setProperty("--player-volume", (v.muted ? 0 : v.volume) * 100 + "%");
    });

    this.fsBtn.addEventListener("click", function () {
      self.fullscreen();
    });
    document.addEventListener("fullscreenchange", function () {
      var on = document.fullscreenElement === self.root;
      self.fsBtn.innerHTML = icon(on ? "collapse" : "expand");
      self.fsBtn.setAttribute("aria-label", on ? "Exit full screen" : "Full screen");
    });

    if (this.phoneBtn) {
      this.phoneBtn.addEventListener("click", function () {
        self.phoneUserSet = true;
        self.phoneUserChoice = !self.phoneOn;
        self.setPhone(self.phoneUserChoice);
      });
      var narrow = function () {
        // Phone view only where zooming actually enlarges the phone column.
        // On a landscape phone the zoom height is capped by the short screen
        // and came out smaller than the normal 16:9 frame, shrinking the video.
        var w = self.root.clientWidth;
        var zoomH = Math.min(w / 0.45, window.innerHeight * 0.78);
        var isNarrow = w < 720 && zoomH > w * 0.5625 * 1.2;
        if (self.root.dataset.narrow === (isNarrow ? "true" : "false")) return;
        self.root.dataset.narrow = isNarrow ? "true" : "false";
        // Wide players never zoom (the button is hidden there); narrow ones
        // follow the visitor's last choice, or default to on.
        self.setPhone(isNarrow ? (self.phoneUserSet ? self.phoneUserChoice : true) : false);
      };
      if ("ResizeObserver" in window) new ResizeObserver(narrow).observe(this.root);
      window.addEventListener("resize", narrow); // height-only changes (rotation)
      narrow();
      // While paused, re-check the framing once when the picture changes.
      var resample = function () {
        if (v.paused) self.sampleNow();
      };
      v.addEventListener("seeked", resample);
      v.addEventListener("loadeddata", resample);
    }

    this.root.addEventListener("keydown", function (e) {
      // Leave browser and system shortcuts (Cmd/Ctrl+F, Cmd+M ...) alone.
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.tagName === "INPUT" && (e.key === " " || e.key.indexOf("Arrow") === 0)) return;
      var k = e.key.toLowerCase();
      // Clicking the picture focuses the video, so it counts as the player
      // surface for Space and the arrow keys (the figure itself isn't focusable).
      var surface = e.target === self.root || e.target === v;
      if (k === "k" || (k === " " && surface)) {
        e.preventDefault();
        toggle();
      } else if (k === "m") {
        v.muted = !v.muted;
      } else if (k === "f") {
        self.fullscreen();
      } else if (k === "arrowright" && surface) {
        e.preventDefault();
        v.currentTime = Math.min((v.duration || self.knownDuration), v.currentTime + 5);
      } else if (k === "arrowleft" && surface) {
        e.preventDefault();
        v.currentTime = Math.max(0, v.currentTime - 5);
      }
    });
  };

  Player.prototype.setToggle = function (playing) {
    var label = this.root.dataset.title || "video";
    this.toggleBtn.innerHTML = icon(playing ? "pause" : "play");
    this.toggleBtn.setAttribute("aria-label", (playing ? "Pause " : "Play ") + label);
  };

  Player.prototype.updateSeekFill = function () {
    var max = parseFloat(this.seek.max) || this.knownDuration || 1;
    var pct = Math.min(100, (parseFloat(this.seek.value) / max) * 100);
    this.root.style.setProperty("--player-progress", pct + "%");
  };

  Player.prototype.fullscreen = function () {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }
    if (this.root.requestFullscreen) {
      this.root.requestFullscreen().catch(function () {});
    } else if (this.video.webkitEnterFullscreen) {
      // iPhone Safari only allows the video element itself to go full screen.
      this.video.webkitEnterFullscreen();
    }
  };

  /* ---------- Star demo: phone view ---------- */

  Player.prototype.setPhone = function (on) {
    this.phoneOn = on;
    if (this.phoneBtn) this.phoneBtn.setAttribute("aria-pressed", on ? "true" : "false");
    this.root.dataset.phoneView = on ? "on" : "off";
    if (!on) this.stopSampling();
    // A poster that is itself a phone frame can be framed before playback.
    var posterIsPhone = this.root.dataset.posterPhone === "true" && this.root.dataset.started !== "true";
    if (!on) this.setZoom(false);
    else if (posterIsPhone) this.setZoom(true);
    else if (this.sampleBroken && this.root.dataset.started === "true") this.setZoom(true);
    if (on && !this.video.paused) this.startSampling();
    else if (on) this.sampleNow(); // toggled on while paused
  };

  // One framing check for a paused video (after a toggle or a seek); the
  // interval sampler only runs during playback.
  Player.prototype.sampleNow = function () {
    if (!this.phoneOn || this.root.dataset.started !== "true" || this.video.readyState < 2) return;
    if (this.sampleBroken) {
      this.setZoom(true);
      return;
    }
    try {
      this.setZoom(this.isPhoneSegment());
    } catch (e) {
      this.sampleBroken = true;
      this.setZoom(true);
    }
  };

  Player.prototype.setZoom = function (z) {
    this.root.dataset.zoom = z ? "phone" : "frame";
  };

  // Reads a 32x18 copy of the current frame. The phone recordings sit in a
  // centred column with transparent (or, without alpha support, black)
  // margins; the landscape slides are light all the way to the edges.
  Player.prototype.isPhoneSegment = function () {
    if (!this.canvas) {
      this.canvas = document.createElement("canvas");
      this.canvas.width = 32;
      this.canvas.height = 18;
      this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });
    }
    var ctx = this.ctx;
    ctx.clearRect(0, 0, 32, 18);
    ctx.drawImage(this.video, 0, 0, 32, 18);
    var pts = [[2, 4], [2, 13], [29, 4], [29, 13]];
    for (var i = 0; i < pts.length; i++) {
      var d = ctx.getImageData(pts[i][0], pts[i][1], 1, 1).data;
      var empty = d[3] < 24 || d[0] + d[1] + d[2] < 36;
      if (!empty) return false;
    }
    return true;
  };

  Player.prototype.startSampling = function () {
    var self = this;
    if (!this.phoneRatio || !this.phoneOn || this.sampleTimer) return;
    if (this.sampleBroken) {
      this.setZoom(true);
      return;
    }
    var tick = function () {
      if (!self.phoneOn) {
        self.stopSampling();
        self.setZoom(false);
        return;
      }
      try {
        self.setZoom(self.isPhoneSegment());
      } catch (e) {
        // A tainted canvas (for example when the page is opened from file://)
        // cannot be read; fall back to a plain zoom the visitor controls.
        self.sampleBroken = true;
        self.stopSampling();
        self.setZoom(self.phoneOn);
      }
    };
    tick();
    this.sampleTimer = setInterval(tick, 350);
  };

  Player.prototype.stopSampling = function () {
    clearInterval(this.sampleTimer);
    this.sampleTimer = 0;
  };

  /* ---------- boot ---------- */

  function boot() {
    var probe = document.querySelector("[data-alpha-probe]");
    probeAlpha(probe ? probe.getAttribute("data-alpha-probe") : "");
    Array.prototype.forEach.call(document.querySelectorAll("[data-player]"), function (el) {
      new Player(el);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
