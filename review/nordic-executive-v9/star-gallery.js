/* Boulevard Cosmos — Nordic Executive v4
 * Floating Focus Gallery & Story Choreography Engine
 * - Infinite 11-card continuous focus ring (slots -2..+2 visible on desktop, -1..+1 on mobile/tablet)
 * - Live 1:1 pointer drag with directional lock, iOS Safari 24px edge-swipe guard, momentum snap
 * - Three thematic chapter tabs + interactive 11-tick progress rail + Left/Right arrows + keyboard
 * - Natural reading-time story choreography (2-9s per story), foreground-only, IntersectionObserver gated
 * - Zero audio, zero continuous loops, zero prominent replay chrome; Pause toggle + prefers-reduced-motion
 */
(function () {
  "use strict";

  var SCENARIOS = window.STAR_SCENARIOS || [];
  var CHAPTERS = window.STAR_CHAPTERS || [];
  var root = document.querySelector("[data-focus-gallery]");
  if (!root || !SCENARIOS.length) return;

  var track = root.querySelector("[data-gallery-track]");
  var chapterBtns = Array.prototype.slice.call(root.querySelectorAll("[data-chapter-jump]"));
  var prevBtn = root.querySelector("[data-gallery-prev]");
  var nextBtn = root.querySelector("[data-gallery-next]");
  var statusEl = root.querySelector("[data-gallery-status]");
  var liveRegion = root.querySelector("[data-gallery-announce]");
  var railEl = root.querySelector("[data-gallery-rail]");
  var activeTitleEl = root.querySelector("[data-gallery-active-title]");
  var pauseBtn = root.querySelector("[data-gallery-pause]");
  var indexToggle = root.querySelector("[data-index-toggle]");
  var indexPanel = root.querySelector("[data-index-panel]");

  var total = SCENARIOS.length;
  var activeIdx = 0;
  var userPaused = false;
  var inViewport = false;
  var timers = [];
  var debounceTimer = 0;

  var reducedMotionQuery =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- Inline SVG icon snippets (consistent 1.65px Nordic stroke) ---------- */
  var SVG = {
    check:
      '<svg class="st-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 8.5l3 3 6-6.5"/></svg>',
    lock:
      '<svg class="st-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5.25a2.5 2.5 0 0 1 5 0V7"/></svg>',
    doc:
      '<svg class="st-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4.5 2.5h5l3 3v8h-8z"/><path d="M9.5 2.5v3h3"/></svg>',
    shield:
      '<svg class="st-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2l5 2v4c0 3.2-2.1 5.3-5 6-2.9-.7-5-2.8-5-6V4l5-2z"/></svg>',
    book:
      '<svg class="st-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 3.5h4.2a1.8 1.8 0 0 1 1.3.6 1.8 1.8 0 0 1 1.3-.6h4.2v9H9.3a1.8 1.8 0 0 0-1.3.6 1.8 1.8 0 0 0-1.3-.6H2.5z"/><path d="M8 4.1v9"/></svg>',
    clock:
      '<svg class="st-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="5.5"/><path d="M8 5v3.2l2.1 1.3"/></svg>'
  };

  /* ---------- Render bespoke visual artifact for each domain ---------- */
  function renderArtifact(a) {
    switch (a.type) {
      case "calendar-confirm":
        return (
          '<div class="art art--cal" data-reveal="artifact">' +
            '<div class="art__bar"><span>' + esc(a.month) + '</span><span class="art__tag">2 working days</span></div>' +
            '<div class="cal-strip">' +
              a.days.map(function (day) {
                return (
                  '<div class="cal-day' + (day.sel ? ' is-target' : '') + '">' +
                    '<span class="cal-day__w">' + esc(day.d) + '</span>' +
                    '<span class="cal-day__n">' + esc(day.n) + '</span>' +
                  '</div>'
                );
              }).join("") +
            '</div>' +
            '<div class="art__metric">' +
              '<span>' + esc(a.metaLabel) + '</span>' +
              '<strong><span class="art__before">' + esc(a.metaBefore) + '</span> → <span class="art__after">' + esc(a.metaAfter) + '</span></strong>' +
            '</div>' +
            '<div class="art__confirm" data-outcome-chip>' +
              '<span class="art__chip-idle">' + esc(a.initialChip) + '</span>' +
              '<span class="art__chip-done">' + SVG.check + esc(a.confirmedChip) + '</span>' +
            '</div>' +
          '</div>'
        );

      case "citation-card":
        return (
          '<div class="art art--cite" data-reveal="artifact">' +
            '<div class="art__bar">' +
              '<span class="art__doc">' + SVG.doc + esc(a.docLabel) + '</span>' +
              '<span class="art__tag">' + esc(a.version) + '</span>' +
            '</div>' +
            '<blockquote class="cite__quote">' + esc(a.excerpt) + '</blockquote>' +
            '<div class="cite__source" data-outcome-chip>' +
              SVG.check + '<span>' + esc(a.clauseTag) + '</span>' +
            '</div>' +
          '</div>'
        );

      case "boundary-shield":
        return (
          '<div class="art art--shield" data-reveal="artifact">' +
            '<div class="art__bar">' +
              '<span class="art__doc">' + SVG.shield + 'Permission scope</span>' +
              '<span class="art__tag">Employee account</span>' +
            '</div>' +
            '<ul class="shield-list">' +
              a.rows.map(function (r) {
                var cls = r.kind === "allow" ? "shield-row--allow" : "shield-row--block";
                var ico = r.kind === "allow" ? SVG.check : SVG.lock;
                return (
                  '<li class="shield-row ' + cls + '">' +
                    '<span class="shield-row__label">' + esc(r.label) + '</span>' +
                    '<span class="shield-row__state">' + ico + esc(r.state) + '</span>' +
                  '</li>'
                );
              }).join("") +
            '</ul>' +
          '</div>'
        );

      case "contract-clause":
        return (
          '<div class="art art--contract" data-reveal="artifact">' +
            '<div class="art__bar">' +
              '<span class="art__doc">' + SVG.doc + esc(a.docLabel) + '</span>' +
              '<span class="art__tag">' + esc(a.scopeTag) + '</span>' +
            '</div>' +
            '<dl class="kv-grid">' +
              a.pairs.map(function (p) {
                return '<div class="kv-item"><dt>' + esc(p.k) + '</dt><dd>' + esc(p.v) + '</dd></div>';
              }).join("") +
            '</dl>' +
            '<div class="cite__source" data-outcome-chip>' +
              SVG.check + '<span>' + esc(a.clauseTag) + '</span>' +
            '</div>' +
          '</div>'
        );

      case "payslip-native":
        return (
          '<div class="art art--native art--payslip-native">' +
            '<div class="learn-bar" data-reveal="header">' +
              '<span class="art__doc">' + SVG.doc + esc(a.appBarTitle) + '</span>' +
              '<span class="art__tag">' + esc(a.appBarMeta) + '</span>' +
            '</div>' +
            '<ul class="ledger-list ledger-list--native" data-reveal="list">' +
              a.rows.map(function (r) {
                if (r.primary) {
                  return (
                    '<li class="ledger-row ledger-row--primary is-latest">' +
                      '<div class="ledger-row__info"><strong>' + esc(r.period) + '</strong><span>' + esc(r.meta) + '</span></div>' +
                      '<span class="ledger-badge ledger-badge--swap">' +
                        '<span class="ledger-badge__idle">' + SVG.doc + esc(r.idleBadge) + '</span>' +
                        '<span class="ledger-badge__done">' + SVG.check + esc(r.doneBadge) + '</span>' +
                      '</span>' +
                    '</li>'
                  );
                }
                return (
                  '<li class="ledger-row">' +
                    '<div class="ledger-row__info"><strong>' + esc(r.period) + '</strong><span>' + esc(r.meta) + '</span></div>' +
                    '<span class="ledger-badge">' + SVG.doc + esc(r.idleBadge) + '</span>' +
                  '</li>'
                );
              }).join("") +
            '</ul>' +
            '<p class="art__foot" data-reveal="list">' + esc(a.footNote) + '</p>' +
          '</div>'
        );

      case "perf-feedback":
        return (
          '<div class="art art--perf" data-reveal="artifact">' +
            '<ol class="phase-strip">' +
              a.stages.map(function (st) {
                return '<li class="phase-step phase-step--' + esc(st.state) + '"><span>' + esc(st.label) + '</span></li>';
              }).join("") +
            '</ol>' +
            '<div class="draft-box" data-outcome-chip>' +
              '<span class="draft-box__k">' + esc(a.draftTitle) + '</span>' +
              '<p>' + esc(a.draftText) + '</p>' +
            '</div>' +
            '<p class="art__foot">' + esc(a.footNote) + '</p>' +
          '</div>'
        );

      case "org-dual-map":
        return (
          '<div class="art art--org" data-reveal="artifact">' +
            '<div class="org-top">' +
              '<div class="org-node org-node--mgr">' +
                '<span class="org-node__role">' + esc(a.manager.role) + '</span>' +
                '<strong>' + esc(a.manager.name) + '</strong>' +
                '<span class="org-node__note">' + esc(a.manager.note) + '</span>' +
              '</div>' +
              '<div class="org-node org-node--lead">' +
                '<span class="org-node__role">' + esc(a.lead.role) + '</span>' +
                '<strong>' + esc(a.lead.name) + '</strong>' +
                '<span class="org-node__note">' + esc(a.lead.note) + '</span>' +
              '</div>' +
            '</div>' +
            '<svg class="org-lines" viewBox="0 0 260 28" aria-hidden="true" focusable="false">' +
              '<path class="org-line org-line--solid" d="M62 2 C62 16, 126 12, 126 26"/>' +
              '<path class="org-line org-line--dashed" d="M198 2 C198 16, 134 12, 134 26"/>' +
            '</svg>' +
            '<div class="org-self" data-outcome-chip>' +
              '<strong>' + esc(a.employee.name) + '</strong>' +
              '<span>' + esc(a.employee.detail) + '</span>' +
            '</div>' +
          '</div>'
        );

      case "learning-native":
        return (
          '<div class="art art--learning">' +
            '<div class="learn-bar" data-reveal="header">' +
              '<span class="art__doc">' + SVG.book + esc(a.appBarTitle) + '</span>' +
              '<span class="art__tag">' + esc(a.appBarMeta) + '</span>' +
            '</div>' +
            '<ul class="learn-list" data-reveal="list">' +
              a.courses.map(function (c) {
                return (
                  '<li class="learn-item' + (c.interactive ? ' is-primary' : '') + '">' +
                    '<div class="learn-item__top">' +
                      '<strong>' + esc(c.title) + '</strong>' +
                      '<span class="learn-item__meta">' + esc(c.tag) + ' · ' + esc(c.due) + '</span>' +
                    '</div>' +
                    (c.interactive
                      ? '<div class="learn-progress" aria-hidden="true"><span class="learn-progress__fill"></span></div>' +
                        '<div class="learn-status">' +
                          '<span class="learn-status__idle">' + SVG.clock + esc(c.initialStatus) + '</span>' +
                          '<span class="learn-status__done">' + SVG.check + esc(c.finalStatus) + '</span>' +
                        '</div>'
                      : '<div class="learn-status learn-status--static">' +
                          '<span>' + esc(c.initialStatus) + '</span>' +
                        '</div>') +
                  '</li>'
                );
              }).join("") +
            '</ul>' +
            '<p class="art__foot" data-reveal="list">' + esc(a.footNote) + '</p>' +
          '</div>'
        );

      case "approval-queue":
        return (
          '<div class="art art--approval" data-reveal="artifact">' +
            '<div class="appr-person">' +
              '<span class="appr-avatar" aria-hidden="true">RT</span>' +
              '<div><strong>' + esc(a.person) + '</strong><span>' + esc(a.role) + '</span></div>' +
            '</div>' +
            '<div class="appr-detail">' +
              '<p class="appr-req">' + esc(a.request) + '</p>' +
              '<p class="appr-check">' + esc(a.check) + '</p>' +
            '</div>' +
            '<div class="art__confirm" data-outcome-chip>' +
              '<span class="art__chip-idle">' + esc(a.initialChip) + '</span>' +
              '<span class="art__chip-done">' + SVG.check + esc(a.confirmedChip) + '</span>' +
            '</div>' +
          '</div>'
        );

      case "onboarding-checklist":
        return (
          '<div class="art art--onboard" data-reveal="artifact">' +
            '<div class="art__bar">' +
              '<span>' + esc(a.subject) + '</span>' +
              '<span class="art__tag">' + esc(a.verdict) + '</span>' +
            '</div>' +
            '<ul class="check-list">' +
              a.items.map(function (it) {
                var done = it.status === "done";
                return (
                  '<li class="check-row ' + (done ? 'check-row--done' : 'check-row--pending') + '">' +
                    '<span class="check-row__ico">' + (done ? SVG.check : SVG.clock) + '</span>' +
                    '<span class="check-row__label">' + esc(it.label) + '</span>' +
                    '<span class="check-row__owner">' + esc(it.owner) + '</span>' +
                  '</li>'
                );
              }).join("") +
            '</ul>' +
            '<p class="art__foot">' + esc(a.footNote) + '</p>' +
          '</div>'
        );

      case "cycle-native":
        return (
          '<div class="art art--native art--cycle-native">' +
            '<div class="learn-bar" data-reveal="header">' +
              '<span class="art__doc">' + SVG.shield + esc(a.cycleName) + '</span>' +
              '<span class="art__tag">' + esc(a.tag) + '</span>' +
            '</div>' +
            '<div class="cycle-meter" data-reveal="list">' +
              '<div class="cycle-meter__top"><span>' + esc(a.stageLabel) + '</span><strong>' + esc(a.stageMeta) + '</strong></div>' +
              '<div class="learn-progress" aria-hidden="true"><span class="learn-progress__fill cycle-meter__fill"></span></div>' +
            '</div>' +
            '<ol class="gate-list" data-reveal="list">' +
              a.gates.map(function (g) {
                if (g.state === "transition") {
                  return (
                    '<li class="gate-row gate-row--transition">' +
                      '<span class="gate-dot" aria-hidden="true"></span>' +
                      '<span class="gate-idle">' + esc(g.label) + '</span>' +
                      '<span class="gate-done">' + SVG.check + esc(g.finalLabel) + '</span>' +
                    '</li>'
                  );
                }
                return (
                  '<li class="gate-row gate-row--done">' +
                    '<span class="gate-ico">' + SVG.check + '</span>' +
                    '<span>' + esc(g.label) + '</span>' +
                  '</li>'
                );
              }).join("") +
            '</ol>' +
            '<div class="art__confirm" data-reveal="list" data-outcome-chip>' +
              '<span class="art__chip-idle">' + esc(a.initialChip) + '</span>' +
              '<span class="art__chip-done">' + SVG.check + esc(a.confirmedChip) + '</span>' +
            '</div>' +
            '<p class="art__foot" data-reveal="list">' + esc(a.footNote) + '</p>' +
          '</div>'
        );

      default:
        return "";
    }
  }

  /* ---------- Build all 11 semantic story cards ---------- */
  var slides = SCENARIOS.map(function (sc, idx) {
    var art = document.createElement("article");
    art.className = "story-card story-card--" + sc.tone + " story-card--mode-" + sc.mode;
    art.dataset.slide = String(idx);
    art.dataset.chapter = sc.chapter;
    art.dataset.storyState = "idle";
    art.setAttribute("aria-label", (idx + 1) + " of " + total + ": " + sc.title);

    var garryWho =
      '<span class="chat-a__who">' +
        '<img class="chat-a__avatar" src="media/garry-avatar-72w.webp" alt="" width="16" height="16" decoding="async" />' +
        '<span>Garry</span>' +
      '</span>';

    var bodyHtml = "";
    if (sc.mode === "native-app") {
      bodyHtml = '<div class="story-card__stage story-card__stage--full">' + renderArtifact(sc.artifact) + '</div>';
    } else if (sc.mode === "security-dual") {
      bodyHtml =
        '<div class="story-chat story-chat--compact">' +
          '<div class="chat-q" data-reveal="prompt"><span>' + esc(sc.prompt) + '</span></div>' +
          '<div class="chat-think" data-reveal="thinking" aria-hidden="true"><span></span><span></span><span></span></div>' +
          '<div class="chat-a" data-reveal="reply">' + garryWho + '<p>' + esc(sc.reply) + '</p></div>' +
          '<div class="chat-q chat-q--second" data-reveal="prompt2"><span>' + esc(sc.prompt2) + '</span></div>' +
          '<div class="chat-a chat-a--second" data-reveal="reply2">' + garryWho + '<p>' + esc(sc.reply2) + '</p></div>' +
        '</div>' +
        '<div class="story-card__stage">' + renderArtifact(sc.artifact) + '</div>';
    } else {
      bodyHtml =
        '<div class="story-chat">' +
          '<div class="chat-q" data-reveal="prompt"><span>' + esc(sc.prompt) + '</span></div>' +
          '<div class="chat-think" data-reveal="thinking" aria-hidden="true"><span></span><span></span><span></span></div>' +
          '<div class="chat-a" data-reveal="reply">' + garryWho + '<p>' + esc(sc.reply) + '</p></div>' +
        '</div>' +
        '<div class="story-card__stage">' + renderArtifact(sc.artifact) + '</div>';
    }

    art.innerHTML =
      '<div class="story-card__chrome">' +
        '<span class="story-card__brand">' +
          '<img class="story-card__mark" src="media/star-mark-64w.png" alt="" width="16" height="16" decoding="async" />' +
          '<strong>Star</strong>' +
          '<span class="story-card__slash" aria-hidden="true">/</span>' +
          '<span>' + esc(sc.module || sc.title) + '</span>' +
        '</span>' +
        '<span class="story-card__role">' + esc(sc.role) + '</span>' +
      '</div>' +
      '<header class="story-card__head">' +
        '<h4 class="story-card__title">' + esc(sc.title) + '</h4>' +
        '<p class="story-card__sub">' + esc(sc.subtitle) + '</p>' +
      '</header>' +
      '<div class="story-card__content">' + bodyHtml + '</div>';

    track.appendChild(art);
    return art;
  });

  /* ---------- Build interactive 11-tick progress rail ---------- */
  var railTicks = [];
  if (railEl) {
    var prevChap = "";
    SCENARIOS.forEach(function (sc, idx) {
      if (prevChap && sc.chapter !== prevChap) {
        var sep = document.createElement("span");
        sep.className = "rail__sep";
        sep.setAttribute("aria-hidden", "true");
        railEl.appendChild(sep);
      }
      prevChap = sc.chapter;

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rail__tick";
      btn.dataset.railIndex = String(idx);
      btn.setAttribute("aria-label", (idx + 1) + " of " + total + ": " + sc.title);
      btn.setAttribute("title", sc.title);
      btn.innerHTML = '<span class="rail__bar" aria-hidden="true"></span>';
      btn.addEventListener("click", function () {
        goTo(idx, 0);
      });
      railEl.appendChild(btn);
      railTicks.push(btn);
    });
  }

  /* ---------- Build collapsible 11-capability index ---------- */
  var indexButtons = [];
  function setIndexOpen(open, returnFocus) {
    if (!indexToggle || !indexPanel) return;
    indexToggle.setAttribute("aria-expanded", open ? "true" : "false");
    indexPanel.hidden = !open;
    if (!open && returnFocus) indexToggle.focus();
  }

  if (indexPanel && indexToggle) {
    var groupsWrap = document.createElement("div");
    groupsWrap.className = "star-index__groups";

    CHAPTERS.forEach(function (chap) {
      var group = document.createElement("div");
      group.className = "star-index__group";

      var heading = document.createElement("h4");
      heading.className = "star-index__heading";
      heading.textContent = chap.label;
      group.appendChild(heading);

      var list = document.createElement("ul");
      list.className = "star-index__list";

      SCENARIOS.forEach(function (sc, idx) {
        if (sc.chapter !== chap.id) return;
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "star-index__item";
        btn.dataset.indexJump = String(idx);
        var num = (idx + 1 < 10 ? "0" : "") + (idx + 1);
        btn.innerHTML =
          '<span class="star-index__num">' + num + '</span>' +
          '<span class="star-index__label">' + esc(sc.title) + '</span>';
        btn.addEventListener("click", function () {
          goTo(idx, 0);
          setIndexOpen(false, false);
        });
        li.appendChild(btn);
        list.appendChild(li);
        indexButtons.push(btn);
      });

      group.appendChild(list);
      groupsWrap.appendChild(group);
    });

    indexPanel.appendChild(groupsWrap);

    indexToggle.addEventListener("click", function () {
      var isOpen = indexToggle.getAttribute("aria-expanded") === "true";
      setIndexOpen(!isOpen, false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !indexPanel.hidden) {
        setIndexOpen(false, true);
      }
    });

    document.addEventListener("click", function (e) {
      if (!indexPanel.hidden && !indexPanel.contains(e.target) && !indexToggle.contains(e.target)) {
        setIndexOpen(false, false);
      }
    });
  }

  /* ---------- Story choreography engine ---------- */
  function clearTimers() {
    clearTimeout(debounceTimer);
    debounceTimer = 0;
    for (var i = 0; i < timers.length; i++) {
      clearTimeout(timers[i]);
    }
    timers = [];
  }

  function settleCard(slide) {
    slide.dataset.storyState = "settled";
    slide.classList.remove("is-thinking", "has-progress");
    slide.classList.add("is-settled", "has-outcome");
    var reveals = slide.querySelectorAll("[data-reveal]");
    Array.prototype.forEach.call(reveals, function (el) {
      if (el.dataset.reveal === "thinking") el.classList.remove("is-visible");
      else el.classList.add("is-visible");
    });
  }

  function resetCard(slide) {
    slide.dataset.storyState = "idle";
    slide.classList.remove("is-settled", "is-thinking", "has-outcome", "has-progress");
    var reveals = slide.querySelectorAll("[data-reveal]");
    Array.prototype.forEach.call(reveals, function (el) {
      el.classList.remove("is-visible");
    });
  }

  function showStep(slide, name) {
    var els = slide.querySelectorAll('[data-reveal="' + name + '"]');
    Array.prototype.forEach.call(els, function (el) {
      el.classList.add("is-visible");
    });
  }

  function hideStep(slide, name) {
    var els = slide.querySelectorAll('[data-reveal="' + name + '"]');
    Array.prototype.forEach.call(els, function (el) {
      el.classList.remove("is-visible");
    });
  }

  function schedule(fn, delay) {
    timers.push(setTimeout(fn, delay));
  }

  function runStory(index) {
    clearTimers();
    var slide = slides[index];
    var sc = SCENARIOS[index];
    if (!slide || !sc) return;

    // Non-center cards stay clean & calmly previewable in settled state
    slides.forEach(function (s, i) {
      if (i !== index) settleCard(s);
    });

    if (isReducedMotion() || userPaused) {
      settleCard(slide);
      return;
    }

    if (!inViewport) {
      settleCard(slide);
      return;
    }

    resetCard(slide);
    slide.dataset.storyState = "animating";

    var b = sc.beats;
    if (sc.mode === "native-app") {
      schedule(function () { showStep(slide, "header"); }, b.header);
      schedule(function () { showStep(slide, "list"); }, b.list);
      schedule(function () { slide.classList.add("has-progress"); }, b.progress);
      schedule(function () { slide.classList.add("has-outcome"); }, b.outcome);
      schedule(function () { settleCard(slide); }, b.settle);
    } else if (sc.mode === "security-dual") {
      schedule(function () { showStep(slide, "prompt"); }, b.prompt);
      schedule(function () {
        slide.classList.add("is-thinking");
        showStep(slide, "thinking");
      }, b.thinking);
      schedule(function () {
        slide.classList.remove("is-thinking");
        hideStep(slide, "thinking");
        showStep(slide, "reply");
      }, b.reply);
      schedule(function () { showStep(slide, "prompt2"); }, b.prompt2);
      schedule(function () { showStep(slide, "reply2"); }, b.reply2);
      schedule(function () { showStep(slide, "artifact"); }, b.artifact);
      schedule(function () { slide.classList.add("has-outcome"); }, b.outcome);
      schedule(function () { settleCard(slide); }, b.settle);
    } else {
      schedule(function () { showStep(slide, "prompt"); }, b.prompt);
      schedule(function () {
        slide.classList.add("is-thinking");
        showStep(slide, "thinking");
      }, b.thinking);
      schedule(function () {
        slide.classList.remove("is-thinking");
        hideStep(slide, "thinking");
        showStep(slide, "reply");
      }, b.reply);
      schedule(function () { showStep(slide, "artifact"); }, b.artifact);
      schedule(function () { slide.classList.add("has-outcome"); }, b.outcome);
      schedule(function () { settleCard(slide); }, b.settle);
    }
  }

  function triggerActiveStory(immediate) {
    clearTimers();
    if (isReducedMotion() || userPaused || !inViewport) {
      slides.forEach(settleCard);
      return;
    }
    if (immediate) {
      runStory(activeIdx);
    } else {
      // Short landing debounce prevents distracting flashes during rapid swiping/clicking
      debounceTimer = setTimeout(function () {
        runStory(activeIdx);
      }, 90);
    }
  }

  /* ---------- Signed shortest ring distance ---------- */
  function ringOffset(i, center) {
    var diff = mod(i - center, total);
    if (diff > total / 2) diff -= total;
    return diff;
  }

  function assignSlots(center, direction, animate) {
    var wideDesktop = window.innerWidth >= 1140;
    var maxVisible = wideDesktop ? 2 : 1;

    // Pre-stage newly entering outer neighbor just outside view before sliding in
    if (animate && !isReducedMotion() && direction !== 0) {
      var enteringOffset = direction > 0 ? maxVisible : -maxVisible;
      var enteringIdx = mod(center + enteringOffset, total);
      var enteringSlide = slides[enteringIdx];
      var currentSlot = parseInt(enteringSlide.dataset.slot || "99", 10);
      if (Math.abs(currentSlot) > maxVisible) {
        enteringSlide.classList.add("is-instant");
        enteringSlide.dataset.slot = String(direction > 0 ? maxVisible + 1 : -(maxVisible + 1));
        enteringSlide.dataset.vis = "edge";
        void enteringSlide.offsetWidth;
        enteringSlide.classList.remove("is-instant");
      }
    }

    slides.forEach(function (slide, i) {
      var off = ringOffset(i, center);
      if (!animate) slide.classList.add("is-instant");

      if (Math.abs(off) <= maxVisible) {
        slide.dataset.slot = String(off);
        slide.dataset.vis = off === 0 ? "center" : Math.abs(off) === 1 ? "near" : "outer";
      } else {
        slide.dataset.slot = off < 0 ? String(-(maxVisible + 1)) : String(maxVisible + 1);
        slide.dataset.vis = "hidden";
      }

      slide.setAttribute("aria-hidden", off === 0 ? "false" : "true");

      if (!animate) {
        void slide.offsetWidth;
        slide.classList.remove("is-instant");
      }
    });

    // Update chapter tabs
    var activeChapter = SCENARIOS[center].chapter;
    chapterBtns.forEach(function (btn) {
      var on = btn.getAttribute("data-chapter-jump") === activeChapter;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    // Update interactive progress rail & collapsible capability index
    railTicks.forEach(function (tick, i) {
      var on = i === center;
      tick.classList.toggle("is-active", on);
      tick.setAttribute("aria-current", on ? "true" : "false");
    });

    indexButtons.forEach(function (btn) {
      var on = parseInt(btn.dataset.indexJump, 10) === center;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-current", on ? "true" : "false");
    });

    var sc = SCENARIOS[center];
    var padded = (center + 1 < 10 ? "0" : "") + (center + 1);
    var totalPadded = (total < 10 ? "0" : "") + total;
    if (statusEl) statusEl.textContent = padded + " / " + totalPadded + " — " + sc.title;
    if (activeTitleEl) activeTitleEl.textContent = sc.title;
    if (liveRegion) liveRegion.textContent = (center + 1) + " of " + total + ": " + sc.title + " — " + sc.subtitle;
  }

  function goTo(targetIndex, explicitDir) {
    var next = mod(targetIndex, total);
    if (next === activeIdx) return;
    var dir = explicitDir;
    if (!dir) {
      var off = ringOffset(next, activeIdx);
      dir = off >= 0 ? 1 : -1;
    }
    activeIdx = next;
    assignSlots(activeIdx, dir, true);
    triggerActiveStory(false);
  }

  /* ---------- Click neighbor to center; tap animating center to complete immediately ---------- */
  slides.forEach(function (slide, i) {
    slide.addEventListener("click", function () {
      var off = ringOffset(i, activeIdx);
      if (off !== 0) {
        goTo(i, off > 0 ? 1 : -1);
      } else if (slide.dataset.storyState === "animating") {
        clearTimers();
        settleCard(slide);
      }
    });
  });

  chapterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var chapId = btn.getAttribute("data-chapter-jump");
      for (var i = 0; i < CHAPTERS.length; i++) {
        if (CHAPTERS[i].id === chapId) {
          goTo(CHAPTERS[i].startIndex, 0);
          return;
        }
      }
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

  /* ---------- Accessible pause / resume animations toggle ---------- */
  if (pauseBtn) {
    pauseBtn.addEventListener("click", function () {
      userPaused = !userPaused;
      pauseBtn.setAttribute("aria-pressed", userPaused ? "true" : "false");
      pauseBtn.textContent = userPaused ? "Resume animations" : "Pause animations";
      if (userPaused) {
        clearTimers();
        slides.forEach(settleCard);
      } else {
        triggerActiveStory(true);
      }
    });
  }

  /* ---------- Keyboard navigation ---------- */
  track.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(activeIdx + 1, 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(activeIdx - 1, -1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0, -1);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(total - 1, 1);
    }
  });

  /* ---------- Horizontal trackpad / wheel navigation (macOS inertia-safe, fast-swipe ready) ---------- */
  var wheelAccum = 0;
  var wheelIdle = 0;
  var wheelConsumed = false;
  var wheelLastDir = 0;
  var wheelLastEventTime = 0;
  var wheelLastFireTime = 0;
  var wheelMinTail = Infinity;
  track.addEventListener(
    "wheel",
    function (e) {
      var absX = Math.abs(e.deltaX);
      var absY = Math.abs(e.deltaY);
      if (absX <= absY * 1.15 || absX < 1) return;
      // Prevent browser horizontal back/forward navigation throughout the entire gesture + inertia tail
      e.preventDefault();

      var now = Date.now();
      var dt = wheelLastEventTime ? now - wheelLastEventTime : 999;
      wheelLastEventTime = now;
      var dir = e.deltaX > 0 ? 1 : -1;

      clearTimeout(wheelIdle);
      wheelIdle = setTimeout(function () {
        wheelAccum = 0;
        wheelConsumed = false;
        wheelLastDir = 0;
        wheelMinTail = Infinity;
      }, 110);

      if (wheelConsumed) {
        var sinceFire = now - wheelLastFireTime;
        // 1. Brief finger-lift gap (>= 90ms) between consecutive swipes: unlock immediately
        // 2. Direction reversal: unlock immediately
        // 3. Upward re-acceleration (+6px above decay trough after 150ms): deliberate second flick
        if (
          dt >= 90 ||
          (dir !== wheelLastDir && absX >= 6) ||
          (sinceFire >= 150 && absX >= 14 && absX >= wheelMinTail + 6)
        ) {
          wheelConsumed = false;
          wheelAccum = 0;
          wheelMinTail = Infinity;
        } else {
          if (absX < wheelMinTail) wheelMinTail = absX;
          return;
        }
      }

      if (wheelLastDir && dir !== wheelLastDir) {
        wheelAccum = 0;
      }
      wheelLastDir = dir;
      wheelAccum += e.deltaX;

      if (Math.abs(wheelAccum) >= 42) {
        wheelAccum = 0;
        wheelConsumed = true;
        wheelLastFireTime = now;
        wheelMinTail = absX;
        goTo(activeIdx + dir, dir);
      }
    },
    { passive: false }
  );

  /* ---------- Fluid 1:1 Pointer Drag & Touch Swipe (Safari-safe) ---------- */
  var dragActive = false;
  var dragLocked = false;
  var dragPointerId = null;
  var dragStartX = 0;
  var dragStartY = 0;
  var dragStartTime = 0;
  var dragLastDx = 0;
  var suppressClick = false;
  var activeTouchCount = 0;

  track.addEventListener("touchstart", function (e) {
    activeTouchCount = e.touches.length;
    if (activeTouchCount > 1) {
      dragActive = false;
      dragLocked = false;
      track.classList.remove("is-dragging");
      track.style.setProperty("--drag-x", "0px");
    }
  }, { passive: true });

  track.addEventListener("touchend", function (e) {
    activeTouchCount = e.touches.length;
  }, { passive: true });

  track.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (activeTouchCount > 1) return;
    // Respect iOS Safari left/right edge swipe navigation
    if (e.pointerType === "touch" && (e.clientX < 24 || e.clientX > window.innerWidth - 24)) return;
    if (e.target.closest("button, a")) return;

    dragActive = true;
    dragLocked = false;
    dragPointerId = e.pointerId;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartTime = Date.now();
    dragLastDx = 0;
    suppressClick = false;
  });

  window.addEventListener("pointermove", function (e) {
    if (!dragActive || e.pointerId !== dragPointerId) return;
    if (activeTouchCount > 1) return;

    var dx = e.clientX - dragStartX;
    var dy = e.clientY - dragStartY;
    var absX = Math.abs(dx);
    var absY = Math.abs(dy);

    if (!dragLocked) {
      if (absY > 12 && absY > absX * 1.1) {
        // User is scrolling vertically; release drag cleanly
        dragActive = false;
        dragPointerId = null;
        return;
      }
      if (absX > 10 && absX > absY * 1.25) {
        dragLocked = true;
        suppressClick = true;
        track.classList.add("is-dragging");
      } else {
        return;
      }
    }

    // Softly damp extreme drags beyond one card width
    var clamped = Math.max(-240, Math.min(240, dx));
    dragLastDx = dx;
    track.style.setProperty("--drag-x", clamped.toFixed(1) + "px");
  }, { passive: true });

  function finishDrag(e) {
    if (!dragActive || e.pointerId !== dragPointerId) return;
    var wasLocked = dragLocked;
    dragActive = false;
    dragLocked = false;
    dragPointerId = null;

    track.classList.remove("is-dragging");
    track.style.setProperty("--drag-x", "0px");

    if (!wasLocked || activeTouchCount > 1) return;

    var dx = e.clientX - dragStartX || dragLastDx;
    var dt = Math.max(1, Date.now() - dragStartTime);
    var velocity = Math.abs(dx) / dt;
    var threshold = velocity > 0.35 ? 32 : 48;

    if (Math.abs(dx) >= threshold) {
      if (dx < 0) goTo(activeIdx + 1, 1);
      else goTo(activeIdx - 1, -1);
    }
  }

  window.addEventListener("pointerup", finishDrag);
  window.addEventListener("pointercancel", finishDrag);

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

  /* ---------- Viewport visibility observer (only animate when on-screen) ---------- */
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var nowVisible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
          if (nowVisible === inViewport) return;
          inViewport = nowVisible;
          if (inViewport) {
            triggerActiveStory(true);
          } else {
            clearTimers();
            slides.forEach(settleCard);
          }
        });
      },
      { threshold: [0, 0.35, 0.6] }
    );
    obs.observe(track);
  } else {
    inViewport = true;
  }

  /* ---------- Resize / reduced-motion stability ---------- */
  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      assignSlots(activeIdx, 0, false);
    }, 90);
  }
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("orientationchange", onResize);

  if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener("change", function () {
      if (isReducedMotion()) {
        clearTimers();
        slides.forEach(settleCard);
      }
    });
  }

  /* ---------- Initial mount ---------- */
  slides.forEach(settleCard);
  assignSlots(0, 1, false);
})();
