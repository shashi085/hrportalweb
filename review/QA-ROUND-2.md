# Boulevard Cosmos review sites: QA round 2

Date: 1 December 2026 · Branch: `revamp_with_video` · Tested commit: `15cc8ec` (the version currently live) plus working-tree fixes

> **Publication note.** This file sits in `review/`, so it would be publicly readable at `/review/QA-ROUND-2.md` if committed and merged.
>
> It contains no secrets, but you may prefer to keep it out of the published site.

## Verdict

| Version | Technically ready for CEO review | Publication-ready |
|---|---|---|
| **executive-v2** | **Yes** | Yes, in Chrome, once the fixes below are committed. Firefox, Safari and real phones are NOT TESTED. Star captions are outstanding. |
| executive-v1 | Yes | Same conditions |
| ai-studio-v1 | Yes | Same conditions |
| editorial-v1 | Yes | Same conditions |
| editorial-v2 | Yes | Same conditions |

**Important: the live site has these bugs today.**

- The review pages are live at `www.boulevardcosmos.com/review/…` (HTTP 200), served from commit `15cc8ec`.
- All fixes in this report exist only in the working tree.
- The live baseline failed 8–14 checks per version; the working tree fails none.
- Committing the fixes changes pages that are already public, including the three v1 pages. If a v1 link has been shared and must stay frozen, the alternative is a new version folder; that decision is yours (section 9).

## 1. Method

- **Versions found:** `executive-v1`, `executive-v2`, `ai-studio-v1`, `editorial-v1`, `editorial-v2`. A scan of `review/` found no others.
- **Baseline and fixed runs:**
  - **"Live baseline":** commit `15cc8ec`, extracted with `git archive` and served locally. It is byte-identical to the live files: SHA-256 of `player-v1.js`, `player-v1.css` and others was checked against `www.boulevardcosmos.com`.
  - **"After fixes":** the working tree.
  - Both served by a local HTTP server with byte-range support (video seeking needs it).
- **Browser:** Google Chrome 158, headless, driven over the DevTools protocol. There were no added dependencies; the harness is plain Node 22.
- **Evidence:** every assertion is an automated, repeatable check against the rendered page; none comes from reading the source.
  - Where something is inferred from code rather than observed, it is marked **(inference)**.
  - Harness, raw JSON results and screenshots are kept outside the repo: `~/Desktop/Boulevard-Cosmos-CEO-Review/qa-round-2/`.
- **Suites per version:**

| Suite | Content | Checks per version |
|---|---|---|
| Layout and loading | The 11 required viewports, plus classic-scrollbar, direct-URL, semantics, safety and reduced-motion checks | 185 |
| Video | Both videos; desktop 1440×900, phones 390×844 and 320×568, landscape 667×375, rotation 390×844 ↔ 844×390, throttled network | 53 |
| Accessibility | Full Tab walk, focus visibility and obscuring, menus and tabs by keyboard, WCAG contrast at 1440 and 390 | 16–20 |

Scroll-based checks scroll the full page first, so lazy images and reveal animations have run.

## 2. Results summary

| Version | Live baseline (PASS / FAIL / NOT TESTED) | After fixes (PASS / FAIL / NOT TESTED) |
|---|---|---|
| executive-v1 | 238 / 14 / 2 | **252 / 0 / 2** |
| executive-v2 | 244 / 8 / 2 | **252 / 0 / 2** |
| ai-studio-v1 | 246 / 10 / 2 | **256 / 0 / 2** |
| editorial-v1 | 243 / 9 / 2 | **252 / 0 / 2** |
| editorial-v2 | 244 / 8 / 2 | **251 / 1 / 2** † |

- † The one editorial-v2 failure was `video.intro.plays-from-seek-point`. Playback had started but had only reached 30.02 s after 2 s. Two full reruns of the video suite passed (32.1 s), so it's recorded as a one-off timing flake, not a defect.
- The two NOT TESTED per version are by design:
  - the desktop menu test, since the menu doesn't exist at desktop width;
  - the claims scan, which is informational. It found no percentages, "customers", "clients" or "trusted by" wording on any page.

### Layout matrix after fixes (Chrome; every layout check at each size)

| Version | 320×568 | 375×667 | 390×844 | 430×932 | 667×375 | 768×1024 | 780×900 | 820×1180 | 1024×768 | 1440×900 | 1920×1080 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| executive-v1 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| executive-v2 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| ai-studio-v1 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| editorial-v1 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| editorial-v2 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |

Layout checks at each size:

- **Loading:** no console errors or failed requests; only the 804-byte transparency probe video requested on load; no duplicate requests; layout shift (CLS) under 0.1.
- **Header:** header items on one row with no overlap; section links or a menu available.
- **Layout:** no horizontal overflow; no element escaping the screen; no clipped text (measured per rendered text line against every clipping container); all images load.
- **Content:** nothing left invisible after animations.
- **Navigation:** every in-page link lands with its heading clear of the sticky bar, and every link target exists.
- **Touch:** targets of at least 24 px, or the WCAG 2.5.8 spacing exception.

## 3. Gemini's reported issues

Status key:
- **CONFIRMED:** reproduced in the browser.
- **NOT REPRODUCED:** tested and not seen.
- **INTENTIONAL:** working as designed.
- **UNTESTED:** couldn't be tested here.

"Fixed (round)": R1 is the Gemini-verification round, R2 is this round. Both are uncommitted.

### Shared video player

| Reported issue | Status | Evidence (live baseline → after) | Fixed |
|---|---|---|---|
| Landscape Phone view shrinks instead of zooming | **CONFIRMED** | At 667×375 the frame dropped to 293 px tall (normal 16:9 is 322) and the video narrowed. After: no Phone view in landscape, and the frame stays 16:9. Verified on all 5 versions. | R1 |
| Wrong zoom when toggling Phone view while paused | **CONFIRMED** | Paused, then turning Phone view on: the zoom stayed off. Seeking while paused also didn't re-frame. After: off→frame, on→zoom, seek→correct framing, on all 5. | R1 |
| Zoom and `aria-pressed` inconsistent after playback ends | **NOT REPRODUCED** | After the natural end, `aria-pressed` always matches the Phone-view mode, the frame resets to 16:9, toggling works, and replay re-frames. The executive-v1 baseline failure at 320 px was caused by the overflow bug below, not by the ended state. | — |
| Seeking before load with `preload="none"` | **NOT REPRODUCED** | Seeking to 0:30 before any download loads that frame, shows 0:30, and plays from there (32.1 s two seconds later), on all 5. | — |
| Keyboard shortcuts whose target can't be focused | **CONFIRMED** | Space and the arrow keys only worked when the (unfocusable) container had focus. After clicking the picture, Space scrolled the page and → did nothing. Cmd/Ctrl+F also triggered full screen. After: Space plays/pauses, → seeks 5 s with no scrolling, and modifier keys are ignored. | R1 |
| Media-loading errors | **CONFIRMED (new detail)** | With the Star file blocked, the error message appears correctly. But the first press of the bar's play button did nothing, because the browser still reports `paused === false` after a failed load; a second press was needed. After: one press retries and plays. | **R2** |
| Transparency detection | **NOT REPRODUCED** (works) | `data-video-alpha="yes"` on all 5. Rendered pixels in the Star margins are identical with the video shown or hidden, so the margins really show the page background. | — |
| State synchronisation (labels vs playback) | **NOT REPRODUCED** | Play/Pause and Mute/Unmute labels and `data-state` match playback after every action, including 11 rapid programmatic presses and 8 rapid real clicks. | — |
| Playback while resizing or rotating | **CONFIRMED** (rotation in landscape) | Baseline: rotating to 844×390 kept the phone zoom in ai-studio-v1 (same root cause as the landscape bug). After: desktop→phone→desktop and portrait→landscape→portrait all keep playing with correct framing, on all 5. | R1 |

### Executive versions

| Reported issue | Status | Evidence | Fixed |
|---|---|---|---|
| Orbit clipping at 761–800 px (executive-v2) | **CONFIRMED** (cosmetic) | The gold star ran 1–2 px past the screen edge between 761 and about 900 px. After: 2–6 px inside, from 761 to 1300 px. | R1 |
| Navigation or logo overflow at 320 px | **CONFIRMED** (executive-v1, from the Star control bar) | Baseline executive-v1 at 320 px: the page was 347 px wide (the Star control bar was wider than the player), and the start label was cut off. Logo and navigation fit. After: 320 px exactly, all controls visible. | Previous round (uncommitted) |
| executive-v1 Garry shadow | **CONFIRMED** (new) | The soft contact shadow under Garry (`.garry::after`, `z-index:-1`) was painted behind the section's white background and never showed. After: visible. Screenshot 1. | **R2** |
| executive-v1 navigation | **NOT REPRODUCED** in current code | The small-screen menu (added earlier) passes open, Escape, outside click, link, mid-page and widen checks at all sizes. | — |

### Editorial versions

| Reported issue | Status | Evidence | Fixed |
|---|---|---|---|
| Masthead overflow at 320 px | **CONFIRMED** (minor) | At 320 px the "Boulevard Cosmos" wordmark ran 13 px past the right-hand rules into the margin. It was not off-screen, but the margins were uneven: 20 px left, 7 px right. Cause: the font-size minimum (`4.2rem`) is wider than the column below about 333 px. After: ends exactly at the rule at 320 and 333 px; unchanged from 334 px up. Screenshot 2. | **R2** |
| Text clipping and overly tight line spacing | **NOT REPRODUCED / INTENTIONAL** | No rendered text line is clipped at any size. The tight leading (0.78–0.86) is limited to large display headings, whose glyphs don't collide (visual check). Body text line-height is normal. | — |
| Cover width and scrollbar overflow | **CONFIRMED** (new detail) | No horizontal overflow, even with a forced 15 px classic scrollbar. But the full-bleed film overshot the left window edge by 7 px, so 7 px of the video was hidden. Cause: `--inline-vw` is based on `100vw`, which includes the scrollbar. Affects classic scrollbars (Windows default; macOS "always show") on windows wider than about 1385 px. After: exact edge, and the bar aligns with the content. Screenshot 3. | **R2** |
| Low-contrast inactive content (editorial-v1) | **CONFIRMED** | Inactive desktop "disciplines" items at 38% opacity measured 1.76:1 (text) and 2.35:1 (headings). After: dimmed by colour, 4.8:1 and 6.0:1. 0 contrast failures. | R1 |
| Tablet navigation wrapping and overlapping | **NOT REPRODUCED** | At 768, 780, 820 and 1024 px the header is one row with no overlap, and links or a menu are available. | — |
| Unused JavaScript classes or broken interactions | **CONFIRMED (no user impact)** | `editorial-v2/script.js` toggles `has-contents-open` on `<html>`, but no CSS uses it. The interactions themselves (sticky word swap, Contents panel) work. Left in place (advisory 6.4). | Not fixed |

### AI Studio

| Reported issue | Status | Evidence | Fixed |
|---|---|---|---|
| Tabs hidden sideways with no visible scroll cue | **INTENTIONAL** (layout); **CONFIRMED** (keyboard) | The sideways-scrolling tab row with the next tab peeking in is the design. However, arrow-key selection left the selected tab off-screen (baseline `HIDDEN,v,HIDDEN…`). After: the selected tab always scrolls into view. | R1 |
| Initial tilted video | **INTENTIONAL** | At load the film sits partly below the fold at a 5–10° tilt (scroll-driven), and is flat by the time it's in view at every size tested. Playing works while it's tilted. Reduced motion: no tilt. | — |
| Floating navigation obstructing content | **NOT REPRODUCED** | No section heading is covered by the pill at any size. No keyboard-focused element is hidden behind it (Tab walk, 1440 and 390). | — |
| Hover, focus or accessibility defects | **NOT REPRODUCED** | Every Tab stop shows a visible focus indicator. Controls have names. Tabs follow the WAI-ARIA pattern (one selected, roving `tabindex`, panels hidden/shown, arrows/Home/End). Hover styling was not separately tested (section 7). | — |
| Blue hover shadows | **INTENTIONAL** | Kept as styling; no rendering or accessibility problem found. | — |

## 4. Newly discovered defects (this round)

| # | Severity | Version(s) | Defect | Root cause |
|---|---|---|---|---|
| N1 | Medium | all (shared player) | After a failed video load, the bar's play button needs two presses to retry. | `toggle()` trusted `video.paused`, which stays `false` after a failed load. |
| N2 | Low–Medium | editorial-v1, editorial-v2 | With classic scrollbars, the full-bleed film is cut by 7 px at the left edge (wide windows). | `100vw` includes the scrollbar width. |
| N3 | Low | executive-v1 | Garry's contact shadow never renders. | A negative z-index pseudo-element without a local stacking context. |
| N4 | Low | editorial-v1, editorial-v2 | The masthead wordmark overhangs its column by 13 px below about 333 px. | The font-size floor is too large for the narrowest phones. |

Also found and reported, not fixed: **P1**, `review/DESIGN-SYSTEMS.md` is publicly readable on the live site. It contains no secrets, but it states "there are no customers or metrics to show" and describes the CEO-review process. Consider removing it from the published branch.

## 5. Fixes and files changed (all uncommitted)

**This round (R2):**

| File | Change | Defect |
|---|---|---|
| `review/shared/player-v1.js` | `toggle()` also calls `play()` when `data-state="error"` | N1 |
| `review/executive-v1/styles.css` | `.garry { isolation: isolate; }` | N3 |
| `review/editorial-v1/styles.css`, `review/editorial-v2/styles.css` | `--inline-vw` subtracts `var(--scrollbar, 0px)`; new `@media (max-width: 333px)` sizes the wordmark to the column | N2, N4 |
| `review/editorial-v1/script.js`, `review/editorial-v2/script.js` | Sets `--scrollbar` from `innerWidth − clientWidth`, on load, on resize and on `<html>` width changes (ResizeObserver) | N2 |

**Earlier rounds, also uncommitted and included in the "after" results:**

| File | Change |
|---|---|
| `review/shared/player-v1.js` | Phone view only where it enlarges; resize and rotation re-check; `sampleNow()` for paused toggles and seeks; video element treated as the player surface for Space and arrows; modifier keys ignored |
| `review/shared/player-v1.css` | Zoomed frame never shorter than 16:9; phone control bar wraps the seek bar onto its own row under 400 px; start button can't exceed the player; round play icon |
| `review/executive-v2/styles.css` | Up to 6 px more film side margin between 761 and 900 px (orbit star) |
| `review/editorial-v1/styles.css` | Inactive disciplines dimmed by colour, not opacity (contrast) |
| `review/ai-studio-v1/script.js` | Selected tab scrolled into view |
| `review/DESIGN-SYSTEMS.md` | Player behaviour notes |

Not changed: the production homepage, the videos, Garry artwork, the Vision and Mission wording, and each version's visual design.

**Before-and-after screenshots** (`~/Desktop/Boulevard-Cosmos-CEO-Review/`):
- **This round (`qa-round-2/`):**
  - `1-executive-v1-garry-shadow-…`
  - `2-editorial-masthead-320px-…`
  - `3-editorial-film-left-edge-classic-scrollbar-…`
- **Earlier rounds (`qa-before-after/`):** 6–12, covering the 320 px player, landscape Phone view, paused toggle, keyboard tab, contrast and orbit star.
- **Evidence:** `qa-round-2/executive-v2-star-phone-desktop.png` shows the transparent margins revealing the page background and notes.

## 6. Non-blocking design advisories (not defects; unchanged)

1. ai-studio-v1: coloured shadows (the design checker's "dark glow"). Intentional styling.
2. ai-studio-v1, editorial-v1, editorial-v2: small heading levels (h2/h3) are close in size to body text and separated by weight ("flat hierarchy").
3. executive-v1, ai-studio-v1: decorative repeating stripes (colonnade and texture).
4. editorial-v2: the unused `has-contents-open` class (dead code, harmless).
5. ai-studio-v1: the tab row has no scroll cue beyond the peeking tab.
6. editorial-v1: the inactive-item dimming is subtler since the contrast fix.

executive-v2 has no design-checker findings.

## 7. Detailed test status

### Functional (Chrome, all 5 versions, after fixes)

| Area | Status |
|---|---|
| Navigation and anchor links (8 per page, 11 sizes) | PASS |
| Mobile navigation: open, close, Escape, outside click, link, mid-page, widen, Space/Enter | PASS |
| Contact and external links: Tally link opens a new tab with `noopener`; `mailto:admin@boulevardcosmos.com` | PASS |
| Tabbed interface (ai-studio-v1): click, arrows, Home/End, ARIA states, visibility | PASS |
| Scroll interactions: sticky words, film tilt, beam, header states | PASS |
| Sticky headers: present mid-page, never cover a heading or a focused element | PASS |
| Animation: content visible afterwards; none running under reduced motion | PASS |
| Image loading after a full scroll; no broken images | PASS |
| Refresh and direct URL: `index.html`, `#demo`, `#vision`, reload at `#demo` | PASS |
| Missing assets or failed requests | PASS (none) |
| JavaScript console errors | PASS (none) |
| Keyboard-only use: skip link first, full Tab walk, visible focus, nothing obscured | PASS |
| URL without the trailing slash (`/review/executive-v2`) | NOT TESTED locally. GitHub Pages redirects folder URLs to the slash form **(inference)**; the live URL with the slash returns 200. |

### Video (both videos, every version, after fixes)

| Area | Status |
|---|---|
| Play and pause; labels and state in sync | PASS |
| Seeking before the first playback | PASS |
| Seeking forwards and backwards | PASS |
| Mute, unmute, volume, unmute from zero volume | PASS. The main suite checks player state in a muted browser. The audible signal was verified separately in an unmuted browser (addendum, A4). |
| Full screen: enter and exit with the player's button | **PASS** (Chrome headless; the button's own click handler runs with a DevTools-flagged user gesture). A physical click in a visible window: NOT TESTED. |
| Replay after the end; ended state | PASS |
| Rapid repeated presses (11 programmatic, 8 real clicks) | PASS |
| Switching between the introduction and the Star demo (one plays at a time) | PASS |
| Resizing while playing (1440 → 390 → 1440) | PASS |
| Narrow phone (390, 320) and landscape phone (667×375, rotation) | PASS |
| Load failure message; one-press retry | PASS (after N1 fix) |
| Throttled network (about 1.6 Mbps, 300 ms latency): loading state, then plays | PASS |
| Star VP9 transparency detected; margins reveal the page background (pixel comparison) | PASS |
| Star phone recording centred (offset 0 px desktop, ≤1 px phones) | PASS |
| Automatic Phone view (zooms on phone recordings, slides shown in full) | PASS |
| Manual Phone view while playing and while paused; after the end | PASS |
| Accessibility states match the visible player (`aria-pressed`, labels, accessibility-tree names, seek slider) | PASS |
| Only the 804-byte probe loads with the page; each video downloads only when played | PASS |

### Browser compatibility

| Browser | Status |
|---|---|
| Chrome 158 (macOS, headless) | **PASS** (all suites above) |
| Firefox 128 ESR | **NOT TESTED**. Installed, but macOS blocks its content process under automation (`sandbox_extension_issue_file_to_process … Operation not permitted`). Retried this round. |
| Safari 27.2 | **NOT TESTED**. `safaridriver` returns no session until "Allow Remote Automation" is enabled (admin password). |
| Real iPhone / Android devices | **NOT TESTED**. Emulation only. |

### Accessibility

| Area | Status |
|---|---|
| WCAG AA text contrast, sampled down the whole page at 1440 and 390 | PASS (editorial-v1 after the R1 fix). Text over the video frame and ai-studio-v1's gradient panel can't be measured automatically. |
| Keyboard access and visible focus | PASS |
| Heading structure: one h1, no skipped levels | PASS |
| Names and ARIA states: buttons, sliders, `aria-expanded`, `aria-pressed`, `aria-selected`, `aria-controls` targets | PASS |
| Touch targets ≥24 px or the spacing exception | PASS. The editorial-v1 footer link is 23.8 px tall but isolated (nearest target 249 px). |
| Reduced motion; content visible after animations | PASS |
| Screen-reader semantics: Chrome accessibility tree (names, roles, decorative words `aria-hidden`) | PASS. A real screen reader (VoiceOver/NVDA): NOT TESTED. |
| Hover states | NOT TESTED as a separate check |
| **Star demo captions or transcript** | **FAIL / outstanding requirement**. The 4:10 narrated demo has no captions or transcript (WCAG 1.2.2). Not created: it needs a human-checked transcript. The intro has burned-in captions. |

### Performance and loading

| Area | Status |
|---|---|
| First load: 9–13 requests, only the 804-byte alpha probe among video files | PASS |
| Videos lazy-loaded (`preload="none"`); no duplicate requests | PASS |
| Layout shift: CLS 0 at all sizes | PASS |
| Slower network | PASS (throttled test above) |
| Event-listener cleanup | No leak expected: listeners are attached once per player at page load, and the pages aren't single-page apps **(inference; not measured)** |

## 8. Publication safety

| Check | Status |
|---|---|
| Production homepage unchanged: `index.html`, `architecture.html`, `CNAME` and `README.md` are identical in the working tree, HEAD and `origin/main` | PASS |
| No links to `review/` from the homepage (local files and the live homepage) | PASS |
| Review pages independently accessible; every page `noindex, nofollow`; no sitemap | PASS |
| Vision and Mission exact on all 5 pages | PASS. Each statement's element contains exactly the CEO-approved text, with nothing added, missing or changed. The approved text ends without a full stop. Originally this was a substring check; replaced (addendum, A2). |
| No invented customer claims or metrics (scan: none) | PASS |
| Garry Design Library and `.impeccable/` ignored by git, not tracked, 404 live | PASS |
| No screenshots, development files or secrets tracked; harness and results kept outside the repo | PASS |
| Videos unmodified: SHA-256 `b885717e…` (intro) and `59d50abd…` (Star) match the committed files; `assets/` unchanged | PASS |
| `review/DESIGN-SYSTEMS.md` publicly readable | Advisory P1 (section 4) |

Git before QA: 6 files modified (earlier rounds). After QA: 10 files modified under `review/` (+159 / −14), plus this report. Nothing was committed, pushed or deployed.

## 9. Outstanding items

1. **Commit decision.** The fixes change live pages. Either commit them in place, or, if any v1 link has been shared and must stay frozen, keep those v1s as they are and put the fixes in new version folders. The shared player fixes affect every version, so a frozen v1 would need its own copy of the old player.
2. **Manual checks:** Firefox, Safari (Mac and iPhone), a physical full-screen click, and a real screen reader.
3. **Safari transparency:** Safari's support for transparent VP9 WebM is uncertain **(inference)**. The page falls back to a dark Star stage when transparency isn't drawn. Confirm on a real iPhone. If playback or transparency fails, an MP4 (H.264) or HEVC-with-alpha fallback is a separate recommendation that needs your approval for new video files.
4. **Star demo captions or transcript:** outstanding accessibility requirement.
5. **Advisory P1:** consider not publishing `DESIGN-SYSTEMS.md` (and this report).

## Summary: executive-v2

executive-v2 is **technically ready for CEO review**:
- **After fixes:** 252 automated checks PASS and 0 FAIL in Chrome. That covers 11 viewports, both videos, transparency, Phone view, keyboard and screen-reader semantics, contrast, performance and publication safety.
- **Its live copy** currently carries the shared-player bugs fixed here: landscape Phone view, paused toggling, keyboard shortcuts and one-press retry. Committing the fixes resolves them.
- **Remaining before publication:** manual Firefox/Safari/iPhone checks, and captions or a transcript for the Star demo.

---

## Addendum: final verification (responses to the independent review)

### A1. The harness now fails loudly

- `layout.mjs`, `video.mjs` and `a11y.mjs` exit 1 on any FAIL. An uncaught error also exits non-zero.
- `run-all.sh` uses `pipefail`, records each suite's exit code, prints `RESULT: PASS` or `RESULT: FAIL - <suites>`, and exits 0 only if all 15 suites pass.
- **Negative controls:**
  - a layout run with a full stop injected onto the Vision → FAIL, exit 1;
  - stubbed suites: all-pass → exit 0; one failing → exit 1; one crashing → exit 1.
- **Final run of the full harness on the working tree:** `RESULT: PASS - all 15 suites exited 0`, exit 0. **1,269 PASS, 0 FAIL, 10 NOT TESTED** (the by-design items in section 2).

### A2. Exact Vision and Mission check

- **What it checks:** the smallest element containing each statement must hold exactly the approved text, compared after collapsing whitespace. That covers the first and last characters, punctuation, hyphens (plain ASCII) and nothing appended. It replaces the earlier substring check, which would have missed an added full stop or extra text.
- **Final punctuation:** the CEO-approved source (the instruction message) ends both statements without a full stop. The check therefore requires no trailing full stop; adding one would change approved messaging.
- **Result:** PASS on all five versions, each statement a single paragraph.
- **If the CEO wants full stops:** that's a wording change for the CEO to approve.

### A3. The editorial-v2 seek and playback failure: a timing assertion, not a stall

- **The original assertion:** a single snapshot at a fixed 2.2 s after pressing play, requiring t > 30.5. The failing sample (t = 30.02, state `playing`) can't distinguish a slow start from a stall.
- **Investigation:** 40 repetitions of the exact scenario, recording a timeline at 100 ms intervals.
  - Runs: 20 on editorial-v2, 10 on executive-v2, and 10 on editorial-v2 with 4× CPU throttling.
  - Start latency 0.10–0.21 s; no stall; 0 `waiting` events; playback rate 1.00×.
  - 0 of 40 would have failed the old assertion.
  - The test server is multi-threaded, so it doesn't serialise range requests.
- **Conclusion:** NOT REPRODUCED. The single failure (1 in 3 full runs) is most likely a transient start delay on the test machine late in a 40-minute run. A genuine stall can't be fully excluded from one snapshot.
- **The assertion is now two checks:**
  1. `starts-within-8s`;
  2. `no-stall-after-start`: no stretch over 1 s without progress, no `waiting` event, and a rate above 0.8×.
- **Final run:** both pass on all five versions (start 0.10–0.21 s, rate 1.0, no stalls).

### A4. Audio

- **The main harness runs with `--mute-audio`.** It verifies player state and labels, not sound.
- **Files:** both have audio tracks. The intro is Opus mono, mean −27.8 dB and peak −7.8 dB; the Star demo is Opus stereo, mean −31.0 dB and peak −6.8 dB (`ffprobe`/`volumedetect`, read-only).
- **Unmuted browser check (`audio.mjs`):**
  - Chrome launched without `--mute-audio` and with the default autoplay policy;
  - playback started by a real mouse click on each start button;
  - the decoded audio is measured by a Web Audio analyser, which is not routed to the speakers.
- **Result: all 10 players PASS.**
  - Playing signal: −27.7 dBFS (intro) and −29.3 dBFS (Star).
  - Mute: true silence. Unmute: the same level again.
  - Volume 0.3: −10.4 to −10.6 dB (expected −10.5 dB).
- **Not done:** a human listening check in a visible browser. I can't listen to the output. It is still required (about one minute: press play on each video, confirm narration is audible and in sync, then mute and unmute).

### A5. Live versus local

| What | Live (`www.boulevardcosmos.com`) | Local working tree |
|---|---|---|
| Deployed commit | `15cc8ec` (via merge `a072aee` on `main`) | `15cc8ec` + uncommitted fixes |
| All 5 review versions | Live, HTTP 200, byte-identical to `15cc8ec` | — |
| Files that differ (10) | — | `review/shared/player-v1.js`, `review/shared/player-v1.css`, `review/executive-v1/styles.css`, `review/executive-v2/styles.css`, `review/ai-studio-v1/script.js`, `review/editorial-v1/script.js`, `review/editorial-v1/styles.css`, `review/editorial-v2/script.js`, `review/editorial-v2/styles.css`, `review/DESIGN-SYSTEMS.md` |
| Identical everywhere | all 5 `index.html`, `executive-v1/script.js`, `executive-v2/script.js`, `ai-studio-v1/styles.css`, all 8 media files, both videos, `index.html`, `architecture.html`, `README.md` | — |
| Not live | — | `review/QA-ROUND-2.md` (untracked, 404 live) |

So the live versions still have the defects fixed here: landscape and paused Phone view, keyboard shortcuts, one-press retry, the 320 px player overflow (executive-v1), editorial-v1 contrast, the AI Studio tab visibility, the orbit star, the Garry shadow, the editorial scrollbar bleed and the 320 px masthead.

### A6. Keeping internal documents and artefacts out of publication

Facts checked:
- **The GitHub repository is public** (`visibility: public`). Anything committed is readable on github.com, and stays in history even after deletion.
- **Pages builds with Jekyll:** there's no `.nojekyll` and no workflow. Live, `/review/DESIGN-SYSTEMS.md` is served raw and also rendered as `/review/DESIGN-SYSTEMS.html`.

Recommendations, in order of safety:
1. **Don't commit `QA-ROUND-2.md`.** Keep it, with the screenshots and harness, outside the repository (the Desktop folder or a private repository or drive). This is the only option that keeps it off both the site and the public repo.
2. **Remove `review/DESIGN-SYSTEMS.md` from the published branch** (`git rm --cached`, then keep the file locally and add it to `.gitignore`).
   - It disappears from the live site after the next Pages build.
   - Older commits keep it in the public history unless history is rewritten. That's optional and disruptive, and not recommended just for this file.
   - Removing it doesn't affect the review pages: none of them link to it.
3. **If you want internal docs in this repo anyway,** put them in a folder that starts with an underscore (for example `review/_internal/`), which Jekyll doesn't publish. That keeps them off the site but **still public on github.com**, and they'd become published if a `.nojekyll` file were ever added **(inference from Jekyll's documented defaults; not tested on this site)**. Avoid adding a root `_config.yml` `exclude:` list: it changes the build of the production site too.
4. **Add guards to `.gitignore`:** `.DS_Store` (a new one appeared, untracked, at the repo root), `review/QA-*.md`, `qa-*/`, `*.diff`. Test artefacts are already outside the repo.

### A7. Modified source files and diffs

`git diff --stat` against `15cc8ec` (the live version): 10 files, +159 / −14.

| File | ± | Purpose |
|---|---|---|
| `review/shared/player-v1.js` | +44/−5 | Phone view only where it enlarges; resize, rotation and paused re-checks; keyboard surface and modifier guard; one-press retry after an error |
| `review/shared/player-v1.css` | +25 | Zoom never shorter than 16:9; phone bar wrap; start-button width; round icon |
| `review/editorial-v1/styles.css` | +28/−7 | Disciplines contrast; scrollbar-aware bleed; 320 px masthead |
| `review/editorial-v2/styles.css` | +12/−1 | Scrollbar-aware bleed; 320 px masthead |
| `review/editorial-v1/script.js`, `review/editorial-v2/script.js` | +14 each | `--scrollbar` measurement |
| `review/executive-v2/styles.css` | +8 | Orbit-star margin, 761–900 px |
| `review/executive-v1/styles.css` | +3 | Garry shadow stacking |
| `review/ai-studio-v1/script.js` | +3 | Selected tab scrolled into view |
| `review/DESIGN-SYSTEMS.md` | +8/−1 | Notes only |

Full diff: `~/Desktop/Boulevard-Cosmos-CEO-Review/qa-round-2/fixes-vs-live-15cc8ec.diff`, with one `diff-*.diff` per file alongside.

### A8. Limitations (not passed; not claimed)

| Area | Status |
|---|---|
| Firefox | **NOT TESTED**: Firefox 128 ESR can't run under automation on this Mac |
| Safari (macOS, iPhone) | **NOT TESTED**: WebDriver needs "Allow Remote Automation" |
| Real phones (iPhone, Android) | **NOT TESTED**: Chrome emulation only |
| Human listening check | **NOT TESTED**: signal measured automatically, not heard |
| Physical full-screen click in a visible window | **NOT TESTED**: the button's handler was exercised with a DevTools-flagged gesture |
| Screen reader (VoiceOver, NVDA) | **NOT TESTED**: Chrome accessibility tree only |
| Star demo captions or transcript | **FAIL: outstanding** (WCAG 1.2.2). None exist, and none were created. |

### What genuinely blocks executive-v2 from CEO review

**Nothing technical.** In Chrome, executive-v2 passes all 255 checks in the final run (185 layout, 54 video, 16 accessibility), with 0 FAIL.

Conditions to be aware of:
1. If the CEO views the **live** URL, it still has the shared-player defects above until the fixes are committed. Reviewing from a local copy, or committing first, avoids that.
2. Before any **public** launch (not CEO review):
   - Star captions or a transcript;
   - manual Safari, iPhone and Firefox checks (including transparency on iPhone);
   - a human listening check;
   - a decision on `DESIGN-SYSTEMS.md`.
