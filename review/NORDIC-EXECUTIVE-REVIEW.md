# Independent Design, UX, Architecture, Performance & Accessibility Review
**Project:** Boulevard Cosmos Corporate Marketing Website (`www.boulevardcosmos.com`)  
**Authoritative Baseline:** `hrportalwebsite/review/executive-v5/`  
**Proposed Direction:** Nordic Executive Technology (`hrportalwebsite/review/nordic-executive-v1/`, provisional)  
**Review Mode:** Read-only evaluation & planning (no website files modified, no packages installed, no implementation performed)

---

## 1. Executive summary

**Verdict:** The proposed **Nordic Executive Technology** direction is a strong, well-motivated visual evolution of `executive-v5` that directly addresses v5’s two biggest aesthetic weaknesses: abrupt full-bleed dark-navy contrast slabs (`#0F2A5F` on Vision & Contact) and an understated, slightly conservative warm-white/porcelain corporate rhythm.

However, **do not implement the proposal verbatim.** Independent code inspection, rendered visual review across seven viewport widths (`320–1440 px`), and WCAG 2.2 contrast mathematics surfaced **six critical issues** that must be resolved before writing code:

1. **Contrast & visual-hierarchy failures in the provisional Muted Technology palette:** Three provisional accent colours—Steel Blue (`#7893AC`), Dusty Blue (`#8DA9BF`), and Sage Green (`#8FA998`)—**fail WCAG 2.2 AA** for both body text (`4.5:1`) and non-text UI components (`3.0:1`) on almost every proposed light surface. Even Deep Slate (`#30485C`, luminance `0.060`) is too light to serve as the darkest ink on the page without creating a washed-out hierarchy.
2. **Direct conflict between the proposal and user-approved v5 carousel behaviour:** Proposal Section 12.6 prefers *native CSS scroll snap* and *avoids forced looping*, whereas `executive-v5/script.js` was explicitly refactored to a **centered, infinitely looping transform stage** because earlier left-aligned scroll-snap looked off-center and did not loop.
3. **Desktop 2-card split geometry breaks on `1024–1280 px` viewports:** Two legible horizontal split cards (`≥ 540–580 px` each) plus gap, outer floating container padding, and page margins require `~1,304–1,380 px`—meaning "2 cards + partial 3rd peek" is physically impossible on standard laptops without shrinking the Star phone video below readable size.
4. **Eager `<video poster>` downloads threaten the `≤ 500 KB` initial transfer budget:** Although `executive-v5` downloads **zero video or VTT bytes** before Play, browsers cannot lazy-load `<video poster="...">`. All five poster JPEGs (`434.6 KB` combined) load immediately on page open, pushing v5’s estimated gzipped initial load to **`~492 KB`**—leaving only `~8 KB` of headroom before adding a Balanced Hybrid hero visual.
5. **Verified silent clipping bug in Executive v5 at `320 px`:** In `executive-v5/styles.css` (lines 1012–1018), `.film__split` sets `column-gap: clamp(2rem, 3.6vw, 3.5rem)` across 12 columns (`11 × 32 px = 352 px`), pushing `.film__frame` (`352 px` wide) past the `320 px` viewport while `.film { overflow-x: clip; }` hides it from scroll-overflow checks.
6. **Saturated existing brand and product media clash risk:** The Boulevard Cosmos badge logo (white disc backing + royal navy, meadow green, vivid gold), Star’s purple/teal mobile UI recordings, and the bright-azure founder video poster carry high chroma. Surrounding them with overly desaturated grey-blue/grey-sage surfaces without a disciplined dark-ink anchor risks making the page feel faded around vibrant embedded media.

**Bottom line:** Retain Executive v5’s proven engineering core (zero-framework HTML/CSS/vanilla JS, zero-byte deferred video player, dual-format cropped clips, external VTT captions, and verbatim corporate copy), fix the `320 px` grid-gap bug and mobile card height, calibrate the Nordic/Natural palette with a deeper slate-ink anchor (`#1A2D3E`) and deeper accessible accents, and resolve the open carousel and hero decisions before building `nordic-executive-v1`.

---

## 2. Repository and Executive v5 inspection findings

### Verified directory & versioning structure
- **Repository:** `hrportalwebsite/`
- **Production files (untouched):** `index.html` (`38.9 KB`), `architecture.html` (`45.6 KB`), `README.md`, `CNAME` (`www.boulevardcosmos.com`).
- **Review folder (`review/`):** Contains `ai-studio-v1/`, `editorial-v1/`, `editorial-v2/`, `executive-v1/` through `executive-v5/`, `shared/`, `review/DESIGN-SYSTEMS.md`, and `review/QA-ROUND-2.md`.
- **Garry governance:** `Garry_Design_Library/GARRY_DESIGN_LOCK.md` establishes strict visual lock rules for Garry renders (`Garry_Design_Library/web_optimized/`).
- **Impeccable detector config:** `.impeccable/config.json` records earlier review exemptions for verbatim CEO mission wording (`"enterprise-grade"`, `"empower"`) and display leading.

### Authoritative Executive v5 implementation (`hrportalwebsite/review/executive-v5/`)
| File | Raw size | Gzipped (level 9) | Notes |
|---|---:|---:|---|
| `review/executive-v5/index.html` | `28.7 KB` (`29,348 B`) | `6.4 KB` | 561 lines, semantic landmarks, `noindex, nofollow`, `<noscript>` video fallbacks |
| `review/executive-v5/styles.css` | `33.5 KB` (`34,311 B`) | `7.6 KB` | 1,680 lines, 12-col CSS Grid (`1176 px` max), custom properties, `@container` query on intro play button |
| `review/executive-v5/script.js` | `23.1 KB` (`23,674 B`) | `6.2 KB` | 703 lines, IIFE vanilla JS, zero external dependencies |

### Key verified implementation details & discrepancies vs. proposal assumptions
1. **Self-contained player (no shared `player-v1` or `alpha-probe.webm`):** Executive v5 does **not** load `review/shared/player-v1.*` or `alpha-probe.webm`. Its custom `VPlayer` inside `script.js` (lines 130–469) attaches `<source>` tags only on explicit Play/Seek, enforces single-video playback, pauses via `IntersectionObserver` (`threshold: [0, 0.35]`), and renders toggleable WebVTT captions inside `.card__caption` below the card copy (never covering the phone UI).
2. **Current section sequence (7 sections, not 8):**
   1. Sticky Header + Corporate Hero (`#top`, warm white `#FAF9F6`) — text-only, no hero visual.
   2. Introducing Star + See Star in action (`#star`, porcelain `#F1F3F6`) — 2-col Star intro with `"Request a Star demo"` Tally CTA + pre-production status dot + centered looping 4-card carousel.
   3. Meet Boulevard Cosmos (`#company`, warm white `#FAF9F6`) — 5/7 asymmetric split with founder film (`intro-poster-founder.jpg`, SVG orbit + navy/green/gold nodes) and `"Talk to our HR consultants"` link.
   4. Vision and Mission (`#vision`, deep navy `#0F2A5F` with 1 px vertical colonnade) — verbatim CEO Vision & Mission + `"Where we are today"` pre-production honesty row.
   5. Approach + Meet Garry (`#approach`, warm white `#FAF9F6`) — SME HR problem + founder bio (repeating `#company`) + 3 disciplines (`AI automation`, `Enterprise governance`, `Human HR expertise`) + compact Garry band (`garry-042-tablet.webp`) separated by a hairline. *(Proposal splits this into separate Section 5 Consultancy and Section 6 Meet Garry.)*
   6. Trust and Governance (`#trust`, porcelain `#F1F3F6`) — `"Garry prepares. People decide."`, 4-step workflow (`Ask → Prepare → Confirm → Record`), data responsibility + `architecture.html` link.
   7. Contact (`#contact`, deep navy `#0F2A5F`) + Warm-white Footer.
3. **Typography is CDN-loaded, not self-hosted:** `index.html` (lines 24–26) loads `Manrope:wght@300..800` from Google Fonts (`fonts.googleapis.com` + `fonts.gstatic.com`, `24.5 KB` WOFF2 + `1.1 KB` CSS).
4. **Feature clip label difference:** Clip 4 is titled **"Security safeguards"** in `executive-v5/index.html` (line 130), whereas Proposal Section 12.1 calls it *"Built-in safeguards"*.
5. **Mobile card ordering difference:** `executive-v5/styles.css` (lines 1579–1580) puts `.card__body { order: -1; }` (description **above** portrait phone on `<761 px`), whereas Proposal Section 12.5 specifies *portrait video above feature description*.
6. **Minor file-header drift:** `executive-v5/styles.css` (lines 2–3) and `executive-v5/script.js` (lines 1–7) still retain stale `v4` comments describing a non-looping scroll-snap carousel.
7. **Silent `320 px` founder-film clipping bug:** Verified via DOM bounding-box audit at `320 px`—`.film__frame` measures `352 px` wide (`left: 20, right: 372`) because `.film__split`’s 12-column `column-gap` (`clamp(2rem, 3.6vw, 3.5rem)`) never collapses on mobile (`11 × 32 px = 352 px`), clipping the right `52 px` (including the Fullscreen button) under `.film { overflow-x: clip }`.

---

## 3. Design skills and reference resources inspected

| Resource / Skill | Availability | Inspected? | Applied to this review? | Notes / Compatibility |
|---|---|---|---|---|
| **Anthropic `frontend-design`** (v1.1.1) | Installed locally (`~/.gemini/config/plugins/claude-design-skills/skills/frontend-design/SKILL.md`) | **Yes** (read in full) | **Yes** | Applied anti-template calibration (avoiding ALL-CAPS eyebrows, nested SaaS card kits, scattered fade-ups, decorative numbering) and copywriting restraint principles. Fully compatible as read-only guidance in Gemini/Antigravity. |
| **`impeccable`** (v4.12.0) | Installed locally (`SKILL.md`, `reference/craft-floor.md`, `reference/critique-rubric.md`) | **Yes** (read `SKILL.md`, `craft-floor.md`, `critique-rubric.md`) | **Yes** | Applied `craft-floor.md` (contrast rules, hue-tinted secondary text on coloured surfaces, browser surfaces theming, anti-eyebrow & anti-nested-card checks) and `critique-rubric.md` (cognitive load & Miller's Law `≤ 4` items, Nielsen heuristics). Note: Claude slash commands (`/impeccable …`) and `${CLAUDE_SKILL_DIR}` hooks are Claude-specific syntax; the underlying markdown references work cleanly in Antigravity, while the binary CLI was **not** executed here to keep the review strictly non-mutating. |
| **Velora UI & Page UI** | **Not installed locally**; documented as MIT reference inspirations in `review/DESIGN-SYSTEMS.md` | **Partially** (documented summary only) | **Reference only** | Confirmed no runtime/npm dependency exists; earlier patterns (e.g., horizontal-to-vertical step connector, clean video player bar) were rebuilt in plain CSS/JS. |
| **Stratus Ventures** (`lapa.ninja/post/stratus-ventures/`) | External URL — **blocked by Cloudflare anti-bot challenge** in headless Chrome | **Metadata only** (public web search; live page could not be rendered) | **Yes (with explicit limitation)** | No anti-bot bypass was attempted. Evaluated using public curation descriptions (minimalist VC editorial layout, generous whitespace, calm geometric/grotesque typography) and the user’s Section 8.1 criteria. |
| **Sunrise Robotics** (`lapa.ninja/post/sunriserobotics/`) | External URL — **blocked by Cloudflare anti-bot challenge** in headless Chrome | **Metadata only** (public web search; live page could not be rendered) | **Yes (with explicit limitation)** | Verified from public design indexes (`Lapa Ninja`, `MaxiBestOf`) that Sunrise Robotics uses **Universal Sans** (commercial, Family Type—must **not** be recommended) on a structured, high-contrast black/white/orange grid with crisp product visuals. |
| **Project docs** (`README.md`, `GARRY_DESIGN_LOCK.md`, `DESIGN-SYSTEMS.md`, `.impeccable/config.json`) | Present in repository | **Yes** | **Yes** | Verified brand guardrails, Garry CGI lock, GitHub Pages hosting constraints, and static-site separation from Star backend/apps. |

No skills, packages, or AI configurations were installed or modified.

---

## 4. Current Executive v5 strengths

1. **Rock-solid static engineering & zero-byte video discipline:** Verified `0` video/VTT bytes loaded before Play, `6.2 KB` gzipped JS, `CLS = 0.0004`, full `<noscript>` fallbacks, single-video coordination, and `IntersectionObserver` pause-on-exit without auto-resume.
2. **Product-led narrative with honest pre-production framing:** Visitors immediately understand Boulevard Cosmos’s dual identity (HR consultancy + Star platform), see Star introduced clearly before the recordings, and get consistent, non-exaggerated pre-production disclosures.
3. **Strong founder film presentation on desktop (`#company`):** Visual inspection of the `1440 px` full-page capture confirms the 5/7 asymmetric split with CEO Venenza Subramaniam’s portrait, white top-left play button (clear of her face), and delicate SVG orbit reads as authentic and executive.
4. **Non-obstructive external captions:** Rendering toggleable WebVTT captions inside `.card__caption` keeps the `484×1080` Star mobile chat screen 100% legible during playback.
5. **High-craft Garry asset (`garry-042-tablet.webp`):** Strictly compliant with `GARRY_DESIGN_LOCK.md`, cleanly masked with alpha transparency and subtle drop shadow.
6. **Good baseline contrast and semantic structure:** All current v5 text pairings comfortably exceed WCAG AA (`#0F2A5F` on `#FAF9F6` = `13.15:1`; `#556179` on `#F1F3F6` = `5.60:1`; `#A9B6CF` on `#0F2A5F` = `6.78:1`). Browser surfaces (`::selection`, `caret-color`, `scrollbar-color`, `:focus-visible`, `tabular-nums`) are already thoughtfully styled.

---

## 5. Current Executive v5 weaknesses

Observed directly from rendered captures (`1440 px`, `768 px`, `390 px`, `320 px`) and code/network audits:

1. **Abrupt dark-to-light visual shocks:** Full-bleed deep navy `#0F2A5F` bands on `#vision` (`741 px` tall on desktop) and `#contact` create jarring luminance cliffs (`13.15:1` jump) against `#FAF9F6` and `#F1F3F6`, making the page feel segmented into rigid corporate stripes.
2. **Flat, text-only hero lacks visual authority:** At `1440 px`, `#top` is only `309 px` tall with pure typography on warm off-white—it feels like a header banner rather than a confident flagship opening, and offers no immediate visual anchor for Star.
3. **Repeated layout cadence and colour monotony:** Five of the seven sections use the exact same 12-column warm-white or porcelain left-heading/right-copy split. The palette feels conservative rather than distinctive.
4. **Silent `320 px` founder-film clipping bug:** `.film__split`’s `32 px` column gaps across 12 tracks force `.film__frame` to `352 px` wide on `320 px` screens, clipping the right edge (`52 px`) and fullscreen control under `overflow-x: clip`.
5. **Oversized mobile Star cards (`962–1,045 px` tall):** At `390 px`, placing `.card__body` above the phone (`order: -1`) makes each card taller than the entire `844 px` viewport and stretches `#star` to `1,812 px`. Peeking neighbor cards collapse into narrow `35 px` dimmed slivers that barely signal swipeability.
6. **Copy redundancy & minor visual collisions:**
   - The founder credential (*"Venenza Subramaniam, who brings over 25 years of global HR leadership"*) appears almost verbatim in both `#company` (`index.html#L366`) and `#approach` (`index.html#L458`).
   - On desktop `#company`, the green orbit dot (`top: 103.5%`) sits right beside `"Includes burned-in on-screen captions."`, visually crowding the caption line.
7. **Consultancy feels secondary to Star:** Because `#approach` mixes SME HR pain, 3 disciplines (2 of which are AI/governance), and Garry into one warm-white section, human HR advisory gets less visual ownership than the Star platform.
8. **Eager poster loading & oversized Garry asset:** All 5 `<video poster>` JPEGs (`434.6 KB`) download before scroll; `garry-042-tablet.webp` (`1312×1199`, `226.9 KB`) ships ~5× more pixels than its `260 px` display slot; `Manrope` depends on external Google Fonts CDN (2 third-party origins).
9. **Touch targets below `44×44 px`:** While passing WCAG 2.5.8 AA (`24×24 px`), interactive controls like `.vplayer__btn` (`36×36 px`), `.vplayer__seek` (`26 px` tall on mobile), `.pill` (`40 px` tall), and `.arrow-btn` (`42×42 px`) sit below comfortable `44×44 px` mobile ergonomics.
10. **Over-broad governance workflow framing:** `#trust`’s `Ask → Prepare → Confirm → Record` reads as if every Star interaction goes through all four steps, even though Q&A / policy lookups and boundary refusals do not have a Prepare/Confirm step.

---

## 6. Proposed Nordic Executive Technology assessment

**What works well:**
- **Soft Nordic + Soft Natural tonal alternation** is a genuinely smart solution to v5’s cream-monotony and dark-navy shock problems. Pairing cool pale Nordic blues (for Star/technology) with warm chalk and botanical sage/eucalyptus (for human HR expertise, Vision/Mission, and Garry) creates *semantic colour coding*—visitors intuitively feel the difference between "software precision" and "human HR counsel."
- **Varied section compositions** (Balanced Hybrid hero, Technology Showcase floating gallery, Asymmetric Editorial founder film & Garry, Stratus-inspired Architectural Vision & Mission, Open Minimalist Consultancy & Trust) eliminate v5’s repetitive 12-column boilerplate while avoiding card-grid SaaS tropes.
- **Quiet Motion + zero-framework discipline** aligns tightly with `frontend-design` and `impeccable` craft principles.

**Where the proposal is weak or risky (must be challenged):**
1. **Risk of "washed-out pastel brochure" flatness:** Removing both `#0F2A5F` deep navy bands *and* capping the darkest ink at Deep Slate `#30485C` collapses the site’s tonal dynamic range. Without a deep slate-charcoal ink anchor (`#1A2D3E`, `~13:1` contrast) and one disciplined dark-slate architectural band (e.g., Contact in Deep Slate `#263B4D` rather than harsh `#0F2A5F`), the page can read as low-energy and faint—especially on uncalibrated office monitors and bright mobile screens outdoors.
2. **Unverified contrast in Muted Technology accents:** As proven in Section 8, `#7893AC`, `#8DA9BF`, and `#8FA998` fail WCAG AA on light backgrounds.
3. **Brand/Media chromatic mismatch:** The existing Boulevard Cosmos logo (vibrant navy/meadow-green/gold inside a white circle), Star’s royal-purple app header, and the bright-azure founder video poster are noticeably higher chroma than Soft Nordic/Soft Natural. They require clean framing (e.g., Snow/Chalk header so the logo’s white disc disappears; crisp neutral device bezel/matting around videos) so they look intentionally showcased rather than visually foreign.
4. **Carousel contradiction & desktop card math:** Section 12.4 ("2 cards + partial next card") and Section 12.6 ("native scroll-snap, avoid forced looping") clash with both `1024–1280 px` pixel math and the user’s explicit v5 feedback requesting centered looping cards.
5. **Hero visual budget & positioning risk:** Adding a large Star phone mockup to the hero without optimizing posters breaks the `≤ 500 KB` initial transfer budget AND risks making Boulevard Cosmos look like a pure HR-app startup unless consultancy credibility is visually co-anchored.

---

## 7. Executive v5 gap analysis

| Design area | Executive v5 current state | Proposed Nordic Executive direction | Recommended action | Change type | Risk |
|---|---|---|---|---|---|
| **Brand identity** | Strong corporate navy + warm white; slightly conservative | Nordic Executive Technology: calm Scandinavian precision + human warmth | **Retain with visual refinement** | CSS + Visual | Medium — avoid losing corporate gravitas to pastel softness |
| **Colour palette** | `#FAF9F6`, `#F1F3F6`, `#0F2A5F`, `#101B30`, `#556179`, gold/green dots | Soft Nordic + Soft Natural backgrounds; Muted Technology accents | **Structural redesign justified** (with tuned WCAG-safe dark ink & accents) | CSS tokens | High — provisional `#7893AC`/`#8DA9BF`/`#8FA998` fail WCAG AA |
| **Typography** | Manrope variable via Google Fonts CDN (`300..800`) | Stratus-style understated display + Sunrise-style structured UI; self-hosted WOFF2 | **Retain with visual refinement** (self-host font; refine display weight 400–500 vs 650) | CSS + Asset (WOFF2) | Low — verify font subset size (`≤ 45 KB`) |
| **Navigation** | Sticky blurred warm-white bar, 5 links + `Talk to us` CTA; mobile `Menu` `<1024 px` | Preserved sticky nav, Nordic Snow surface, refined hover/focus & touch targets | **Retain with visual refinement** | CSS (+ minor HTML if section nav changes) | Low — ensure logo’s white disc blends on `#F8FAFC` |
| **Hero** | Text-only 12-col split (`309 px` tall at 1440), dual CTAs | Balanced Hybrid: statement left, authentic Star visual right on Soft Nordic | **Requires explicit user approval** (trade-off: visual authority vs `500 KB` budget & fold depth) | Markup/layout + CSS + Asset | Medium — could overshadow consultancy or add LCP weight |
| **Section ordering** | 7 sections (`#approach` combines Consultancy + Garry) | 8 sections (splits Consultancy #5 and Meet Garry #6) | **Structural redesign justified** | Markup/layout | Low — gives consultancy & Garry clearer breathing room |
| **Discover Star gallery** | Centered, infinitely looping transform stage (1 active + symmetric peeks) directly on `#F1F3F6` | Floating elevated cards inside Soft Nordic outer container; ~2 cards desktop; native scroll-snap, no looping | **Requires explicit user approval** (reconcile looping vs scroll-snap & 1-vs-2 card width) | Markup/layout + CSS + JS | High — contradicts user's earlier v5 request for centered looping cards |
| **Video playback** | Self-contained `VPlayer`: zero bytes pre-Play, MP4+WebM, external VTT in card body, single-play, IO pause | Preserve v5 playback architecture; keep explicit Play & captions | **Retain unchanged** (with visual token restyling + 44 px touch targets) | CSS only | Low — proven reliable |
| **Founder introduction** | 5/7 asymmetric split on warm white, SVG orbit + nodes, white top-left Play button | Asymmetric editorial on Natural Chalk / Pearl accents, no distracting clutter | **Retain with visual refinement** (fix `320 px` gap clipping bug & orbit-node/caption spacing) | CSS (bugfix + theme) | Low — high reward fixing silent `320 px` bug |
| **Vision & Mission** | Full-bleed deep navy `#0F2A5F` colonnade, verbatim copy + `Where we are today` | Stratus-inspired architectural layout on Soft Natural (Eucalyptus / Soft Sage), verbatim copy | **Retain functionality, redesign presentation** | CSS + minor markup | Medium — must preserve verbatim copy (no trailing period) & high contrast |
| **HR consultancy** | Merged inside `#approach` with duplicate CEO bio + 3 disciplines | Dedicated Open Minimalist / Architectural section with clear advisory prominence | **Structural redesign justified** | Markup/layout + CSS + minor copy dedup (needs approval) | Medium — removing repeated CEO sentence requires copy sign-off |
| **Garry** | Compact band inside `#approach` (`garry-042-tablet.webp` max `260 px`, text left) | Dedicated asymmetric Soft Natural section with prominent Garry + conversational context | **Retain functionality, redesign presentation** | Markup/layout + CSS + responsive image variant | Medium — conversational context must only use verified Star prompts |
| **Trust & Governance** | Porcelain band, `Ask → Prepare → Confirm → Record`, 3 data points, `architecture.html` link | Open minimalist layout; avoid claiming 4-step flow applies to *every* interaction | **Retain with visual refinement** (qualify workflow scope copy with approval) | CSS + minor copy refinement | Low — do not add unverified security claims |
| **Contact** | Deep navy `#0F2A5F` band with `Request a Star demo` + email | Architectural composition in refined Deep Slate (`#263B4D`) or Soft Nordic Ice | **Retain with visual refinement** | CSS | Low — keep both consultancy email and Star demo CTA clear |
| **Footer** | Compact single-row warm-white footer with logo, 5 links, copyright | Clean Nordic Snow/Natural Chalk footer matching updated nav anchors | **Retain with visual refinement** | CSS (+ anchor sync) | Low |
| **Responsive layouts** | 3 breakpoints (`1023`, `760`, `520 px`); `0 px` scroll overflow, hidden `320 px` film clip | Mobile-first independent composition across `320–1440 px` | **Retain with visual refinement** (fix `320 px` film grid & mobile card height) | CSS | Medium — test `320 px` & `375 px` explicitly |
| **Mobile navigation** | `<1024 px` Menu toggle + fixed slide panel, Escape/outside-click/focus return | Preserve mechanics; refine colours & target spacing | **Retain unchanged** (visual token update only) | CSS | Low |
| **Accessibility** | Strong contrast, skip link, keyboard shortcuts, `aria-live`, focus rings | WCAG 2.2 AA on mild palette + `44 px` comfortable touch targets | **Retain with visual refinement** (strict contrast audit + target sizing) | CSS + ARIA audit | High — mild colours easily slip below `4.5:1` |
| **Animation** | Subtle transitions (`0.2–0.5 s`), `prefers-reduced-motion` disables transitions | Quiet Motion (`150–300 ms`), optional one-time reveals, no hidden-if-JS-fails | **Retain with visual refinement** | CSS | Low |
| **Asset handling** | 4 JPEG posters (`360 KB`) + founder poster (`75 KB`) eager; `garry-042` (`227 KB`) lazy | Optimize posters to WebP/AVIF, resize Garry (`560w` / `840w`), self-host WOFF2 | **Requires additional investigation** (future asset build step; do not re-encode videos) | Asset | Medium — required to stay `≤ 500 KB` initial load |
| **Performance** | `~492 KB` est. gzipped initial (`~719 KB` total), `6.2 KB` JS, `0 B` video pre-Play, CLS `0.0004` | `≤ 500 KB` initial, `≤ 1.5 MB` total, `≤ 30 KB` JS, `0 B` video, `95+` Lighthouse | **Retain with visual refinement** (defer off-screen posters + self-host font) | Asset + JS/HTML | High — eager `<video poster>` leaves only `8 KB` headroom |
| **Shared components** | Uses `review/shared/media/*` only; isolated from `player-v1.*` | Reuse `review/shared/media/clips/*` and posters; freeze `shared/player-v1.*` | **Retain unchanged** | None | Low |
| **Frontend architecture** | Static HTML + CSS + vanilla JS, zero build/framework | Preserve zero-framework static architecture | **Retain unchanged** | Architectural (none) | Low |

---

## 8. Colour system critique

### Exact WCAG 2.2 contrast audit (computed from sRGB relative luminance)

| Foreground token | Nordic Snow `#F8FAFC` | Nordic Mist `#EDF3F7` | Ice Blue `#DCE8F0` | Natural Chalk `#FAFAF7` | Soft Sage `#E7EEE4` | Eucalyptus `#D6E4D8` | Pearl `#F4F1EB` | Deep Slate `#30485C` |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Deep Slate** `#30485C` | `9.09` AAA | `8.50` AAA | `7.63` AAA | `9.10` AAA | `8.04` AAA | `7.23` AAA | `8.44` AAA | — |
| **Slate Blue** `#49647C` | `5.91` AA | `5.52` AA | `4.96` AA | `5.91` AA | `5.22` AA | `4.69` AA | `5.48` AA | `1.54` Fail |
| **Steel Blue** `#7893AC` | `3.06` Lg only | `2.86` **FAIL** | `2.56` **FAIL** | `3.06` Lg only | `2.70` **FAIL** | `2.43` **FAIL** | `2.84` **FAIL** | `2.98` **FAIL** |
| **Dusty Blue** `#8DA9BF` | `2.34` **FAIL** | `2.19` **FAIL** | `1.97` **FAIL** | `2.35` **FAIL** | `2.07` **FAIL** | `1.86` **FAIL** | `2.18` **FAIL** | `3.88` Lg/UI |
| **Sage Green** `#8FA998` | `2.42` **FAIL** | `2.26` **FAIL** | `2.03` **FAIL** | `2.42` **FAIL** | `2.14` **FAIL** | `1.92` **FAIL** | `2.25` **FAIL** | `3.76` Lg/UI |
| **White** `#FFFFFF` | — | — | — | — | — | — | — | `9.51` AAA |
| **Nordic Snow** `#F8FAFC` | — | — | — | — | — | — | — | `9.09` AAA |

Additional failing pairs checked:
- **Slate Blue `#49647C` on Powder Blue `#C4D8E8`:** `4.22:1` (**FAIL** normal text `4.5:1`).
- **Slate Blue `#49647C` on Muted Moss `#BECFC0`:** `3.79:1` (**FAIL** normal text `4.5:1`).
- **White `#FFFFFF` on Steel Blue `#7893AC`:** `3.20:1` (**FAIL** normal text `4.5:1`).

### Critical findings & recommended palette tuning
1. **Add a deep Nordic ink anchor (`#1A2D3E`) for headings & body copy:** Using `#30485C` as the darkest tone across the site makes long paragraphs feel greyed-out compared to executive benchmarks. Adding **Nordic Ink `#1A2D3E`** (`13.48:1` on Snow, `10.71:1` on Eucalyptus) restores razor-sharp typographic authority while staying cool, slate-tinted, and noticeably softer than harsh `#000000` or saturated `#0F2A5F`. Keep **Deep Slate `#30485C`** for primary buttons, active pills, and UI accents (`9.51:1` with white text).
2. **Deepen secondary text slightly to `#3F586E`:** Replaces `#49647C` for supporting copy, bumping contrast on Eucalyptus from borderline `4.69:1` to a comfortable **`5.63:1`** and on Ice Blue from `4.96:1` to **`5.95:1`**.
3. **Restrict `#7893AC`, `#8DA9BF`, `#8FA998` strictly to non-essential decorative dividers/strokes/tints:** Never put text, active icons, focus rings, or button fills in these three shades. Where a green/botanical accent needs to carry meaning (e.g., pre-production status indicator or natural-section accent), introduce **Deep Pine `#3D6152`** (`6.63:1` on Chalk, `5.86:1` on Soft Sage, `5.26:1` on Eucalyptus).
4. **Honour the CEO’s blue–cream affinity without cream domination:** Use **Pearl `#F4F1EB`** deliberately—not as a page-wide canvas, but as a warm editorial accent surface (e.g., subtle warm highlight panel inside the Founder introduction or quoted prompt strips inside Soft Natural sections) and **Natural Chalk `#FAFAF7`** as the clean human-storytelling canvas. The page remains predominantly Nordic Snow/Mist + Soft Sage/Eucalyptus, with warm pearl acting like bespoke stationery trim.
5. **Reconcile existing high-chroma brand assets:**
   - **Logo (`assets/brand/logo-transparent-round-144w.png`):** Visual inspection reveals a white circular backing behind deep royal navy, meadow green, and gold. Keeping the sticky header and footer on **Nordic Snow `#F8FAFC`** (almost white, `1.05:1` delta) keeps the white disc invisible; placing this logo directly on `#EDF3F7` or `#E7EEE4` would expose an awkward circular sticker edge.
   - **Star videos (purple top bar + dark teal chat bubbles) & Founder film (bright azure left panel):** Frame both inside clean `#FFFFFF` mats with subtle hairline borders (`#D4DFE8`) and diffuse slate-tinted shadows so the saturated app/video footage reads as intentional *artifacts on gallery plinths*, rather than clashing directly against muted sage or ice blue.
6. **Prevent monotony in section rhythm:** Alternate temperature cleanly—never stack two cool Nordic bands or two warm Natural bands back-to-back without clear structural contrast:
   - Header + Hero: **Nordic Snow `#F8FAFC`** (clean, crisp entry)
   - Discover Star: **Nordic Mist `#EDF3F7`** section with **Ice Blue `#DCE8F0`** floating outer gallery container & `#FFFFFF` floating cards
   - Founder & Company: **Natural Chalk `#FAFAF7`** with subtle **Pearl `#F4F1EB`** editorial detail
   - Vision & Mission: **Eucalyptus `#D6E4D8`** (architectural, calm, zero harsh black-out cliff)
   - HR Consultancy: **Nordic Snow `#F8FAFC`** (clean architectural openness)
   - Meet Garry: **Soft Sage `#E7EEE4`** (warm botanical contrast makes powder-blue Garry pop)
   - Trust & Governance: **Nordic Mist `#EDF3F7`**
   - Contact: **Deep Slate `#263B4D`** (refined muted slate dark anchor—softer than v5’s `#0F2A5F`, yet strong enough to bookend the page decisively)
   - Footer: **Natural Chalk `#FAFAF7`**

---

## 9. Typography critique

### Reference compatibility & limitation note
- **Inspection transparency:** Both `lapa.ninja/post/stratus-ventures/` and `lapa.ninja/post/sunriserobotics/` blocked headless Chrome via Cloudflare. Evaluation is grounded in verified public typography metadata (Sunrise Robotics uses commercial **Universal Sans** on a disciplined grid) and the specific visual traits stated in Proposal Section 8.
- **Are Stratus Ventures + Sunrise Robotics compatible?** **Yes—if handled through weight, scale, and tracking discipline rather than clashing font personalities.** Stratus’s authority comes from *large, regular-to-medium weight (`400–500`), tight-tracked (`-0.03em`) display statements with generous breathing room*; Sunrise’s tech clarity comes from *medium/semibold (`500–600`) structured secondary headings, tabular numerals, crisp small-size legibility, and tight architectural alignment*.

### Font family recommendation (freely licensed, self-hosted WOFF2)
Executive v5 currently loads **Manrope** (`300..800`) from Google Fonts CDN (`24.5 KB` WOFF2).

| Candidate | License | Display character (Stratus) | UI / small-text precision (Sunrise) | Single-family verdict |
|---|---|---|---|---|
| **Inter Variable** (v4.x, `opsz` + `wght`) | OFL (free) | Very clean at `400–500` with `opsz 32`, `-0.03em` tracking; slightly familiar in SaaS | Benchmark UI legibility, crisp tabular numerals, optical sizing | Safe, ultra-legible, but risks feeling "generic SaaS" unless composition carries uniqueness |
| **Plus Jakarta Sans** (variable `200..800`) | OFL (free) | Warm geometric-humanist display at `400–500`; distinct from Inter | Good UI clarity, slightly rounder than Sunrise | Friendly, slightly soft for institutional HR |
| **Manrope** (current v5, variable `300..800`) | OFL (free) | Distinctive semi-geometric proportions; **v5 sets headings at `600–650` bold, losing Stratus’s calm lightness** | Clean, modern, already validated with copy & `24.5 KB` Latin WOFF2 | Surprisingly strong *if* display weights drop from `650` → `450–500` |
| **Geist** (variable `100..900`) | OFL (free) | Crisp Swiss-grotesk precision—closest free match to Universal Sans | Exceptional tech/UI hierarchy, clean numerals | Very Sunrise, slightly cool/developer-skewed for HR consultancy |

**Professional recommendation:** Start `nordic-executive-v1` with **one self-hosted variable font: either Manrope Variable (re-tuned to Stratus weights `400/450/500` for H1/Vision/H2 instead of v5’s heavy `650`) OR Geist Variable (`~32 KB` Latin WOFF2)**, paired with `font-display: swap` and a tuned `@font-face` metric-override fallback (`size-adjust`, `ascent-override`) to keep `CLS ≈ 0`. Switching v5’s Hero H1 from `font-weight: 650` (`62 px`) to `font-weight: 450` (`56–62 px`, `line-height: 1.06`, `letter-spacing: -0.032em`) immediately transforms the page from "corporate bold" into "Stratus quiet confidence" without adding a single byte.

### Provisional responsive typography scale (mobile-first)
- **Hero H1 (Stratus voice):** `clamp(2.125rem, 1.45rem + 2.75vw, 3.875rem)` (`34 px → 62 px`), weight `450–500`, `line-height: 1.06`, `letter-spacing: -0.032em`, `max-width: 15ch`, `text-wrap: balance`.
- **Vision statement (Stratus architectural voice):** `clamp(1.375rem, 1.05rem + 1.4vw, 2.375rem)` (`22 px → 38 px`), weight `450`, `line-height: 1.3`, `letter-spacing: -0.022em`, `max-width: 34ch`.
- **Section H2:** `clamp(1.625rem, 1.25rem + 1.4vw, 2.5rem)` (`26 px → 40 px`), weight `500`, `line-height: 1.14`, `letter-spacing: -0.024em`.
- **Product / Feature H3 (Sunrise voice):** `clamp(1.1875rem, 1.05rem + 0.4vw, 1.375rem)` (`19 px → 22 px`), weight `600`, `letter-spacing: -0.015em`.
- **Body copy:** `16 px` (`1rem`) on mobile `<768 px`, `17 px` (`1.0625rem`) desktop, weight `400`, `line-height: 1.65`, max line length `60–68 ch` (`~38–42 rem`).
- **Nav & Buttons (Sunrise voice):** `14.5–15 px` (`0.9375rem`), weight `500` (nav) / `600` (buttons), `letter-spacing: 0.005em`, sentence case (no ALL-CAPS eyebrows).

---

## 10. Hero critique

### Executive v5 hero vs. Balanced Hybrid proposal
- **Executive v5 (`#top`):** Compact (`309 px` tall at `1440 px`, `427 px` at `390 px`, `563 px` at `320 px`), text-only 7/5 split. Because it is short on desktop, `"Introducing Star"` and the top of the Leave Management phone card peek above the fold at `1440×900`.
- **Proposed Balanced Hybrid:** Left column carries `"Deep HR expertise, made intuitive."`, the dual-offering lede, and `"Explore Star"` + `"Meet Boulevard Cosmos"`; right column introduces an **authentic Star product visual** on a Soft Nordic Snow background (`#F8FAFC`).

### Critical assessment
1. **What to retain:** Keep the exact corporate headline (`"Deep HR expertise, made intuitive."`), dual consultancy + Star positioning lede, and the two approved CTAs (`Explore Star` → `#star`, `Meet Boulevard Cosmos` → `#company`). Do **not** place Garry in the hero (preserves Boulevard Cosmos’s executive authority) and do **not** invent mock UI.
2. **The real trade-offs with a Hero visual:**
   - **Consultancy overshadowing:** If the right half is a massive phone screenshot, first-time visitors may assume Boulevard Cosmos is *only* a mobile HR app. **Mitigation:** Frame the authentic Star interface cleanly inside a composed, understated Nordic slate/ice plinth (`~260–280 px` phone visual, not a giant 420 px hero billboard) alongside a quiet, factual framing noting both HR Advisory and the Star Platform.
   - **Duplication with Section 2:** If the hero uses `star-leave-poster.jpg` and Section 2 immediately shows `star-leave-poster.jpg` in Card 1, the exact same phone screen appears twice in 600 px. **Mitigation:** Use a *different* authentic Star screen in the hero—e.g., an optimized WebP crop of one of the existing verified mobile screenshots in `assets/Screenshot_2026-06-07-*.jpg` resized to `~560 px` wide (`~35–45 KB` WebP)—never raw `446–649 KB` JPEGs.
   - **Mobile height risk:** On `390 px` / `320 px`, v5’s text-only hero is already `427–563 px` tall. Adding a full-height portrait phone below the CTAs on mobile would inflate the hero to **`850–1,000 px`**, burying `#star` far below the fold. **Mitigation:** On mobile (`<768 px`), show either a compact cropped top-half peek (`max-height: 260 px`, anchored to the top of the authentic Star UI with a soft bottom fade) OR omit the redundant hero preview on `<640 px` since the actual playable Star phone card sits immediately below.
3. **Budget impact:** A `~40 KB` hero WebP requires optimizing/deferring the 5 `<video poster>` assets first so initial transfer stays `≤ 500 KB`.

---

## 11. Detailed section-by-section critique

### Section ordering comparison
- **Executive v5 (7 sections):** `1. Hero` → `2. Introducing Star & Gallery` → `3. Meet Boulevard Cosmos (Founder film)` → `4. Vision & Mission` → `5. Approach + Meet Garry` → `6. Trust & Governance` → `7. Contact & Footer`.
- **Proposed (8 sections):** Splits v5’s Section 5 into **`5. HR expertise and consultancy`** and **`6. Meet Garry`**.
- **Assessment:** **Splitting Section 5 into two distinct sections is a genuine improvement.** In v5, `#approach` is `992 px` tall on desktop (`1,621 px` on `390 px` mobile) and bundles corporate consultancy positioning, CEO bio repetition, 3 disciplines, and a mascot reveal on one flat white surface. Separating **Consultancy** (open minimalist on Nordic Snow `#F8FAFC`) from **Meet Garry** (asymmetric editorial on Soft Sage `#E7EEE4`) gives Boulevard Cosmos’s revenue-generating consultancy its own dedicated stage and gives Garry a tailored, high-contrast botanical backdrop.

### Section-by-section critique
1. **Navigation (`<header>`):** Clean and disciplined (5 links + `Talk to us`). Keep on `#F8FAFC` (Nordic Snow) with subtle `backdrop-filter: blur(12px)` so the white circular backing of `logo-transparent-round-144w.png` stays seamless. Keep top nav to **5 items** (`Star`, `Company`, `Vision`, `Consultancy`, `Trust`) to honour Miller’s Law (`≤ 5` top-level links) rather than bloating the header.
2. **Discover Star (`#star`):** Keep v5’s clear `"Introducing Star"` + `"AI-native HR, made simple."` + `"Request a Star demo"` CTA + pre-production status line above the gallery. (Deep gallery critique in Section 12.)
3. **Boulevard Cosmos & Founder Film (`#company`):** Keep v5’s strong 5/7 asymmetric split on **Natural Chalk `#FAFAF7`**. **Fix two concrete v5 flaws:** (a) fix the `320 px` `.film__split` 12-column gap clipping bug by collapsing to `grid-template-columns: 1fr; column-gap: 0` below `1024 px`; (b) either remove the decorative orbit nodes entirely for purer Nordic restraint or adjust the green node position so it never collides with `"Includes burned-in on-screen captions."` Retint the orbit hairline to muted Steel Blue (`#7893AC` at `35%` opacity) if retained.
4. **Vision & Mission (`#vision`):** Moving from harsh `#0F2A5F` deep navy to **Eucalyptus `#D6E4D8`** with **Nordic Ink `#1A2D3E`** (`10.71:1` AAA) and **Deep Pine `#3D6152`** subtle hairline/star accent (`5.26:1` AA) is a dramatic upgrade in calm sophistication.
   - **Mandatory guardrail:** Reproduce CEO-approved Vision and Mission **verbatim, character-for-character, with no trailing full stop**, and keep the `"Where we are today"` honesty row cleanly separated by a `1 px` rule (`rgba(26, 45, 62, 0.14)`).
   - **Mobile readability:** Keep Vision at `clamp(1.375rem, 1.05rem + 1.4vw, 2.375rem)` with `line-height: 1.3` and generous row padding (`2rem` mobile / `2.75rem` desktop).
5. **HR Expertise & Consultancy (`#consultancy` / `#approach`):** Use an **open minimalist architectural layout** on **Nordic Snow `#F8FAFC`**—a crisp 2-column intro explaining the SME HR resource gap, followed by 3 open rule-topped columns (no enclosed boxes, no decorative coloured dots—use clean hairline top rules in `#C4D8E8` / `#30485C`).
   - **Consultancy balance check:** In v5, 2 of the 3 disciplines (`AI automation`, `Enterprise governance`) are product-oriented while only 1 (`Human HR expertise`) describes consultancy. Give the consultancy intro a direct link (`Talk to our HR consultants → #contact`), lead with human advisory prominence, and avoid repeating the exact `"Venenza Subramaniam, who brings over 25 years..."` bio already stated in `#company` (copy edit requires user approval).
6. **Meet Garry (`#garry`):** Standalone asymmetric section on **Soft Sage `#E7EEE4`**. (Full critique in Section 13.)
7. **Trust & Governance (`#trust`):** Open minimalist layout on **Nordic Mist `#EDF3F7`**.
   - **CRITICAL ACCURACY CHECK (Proposal Section 17):** Executive v5 presents `1. Ask → 2. Prepare → 3. Confirm → 4. Record` directly under `"Garry prepares. People decide."` Not every Star interaction follows all four steps (policy lookups and boundary refusals return cited answers or direct employees to HR without a Prepare/Confirm transaction). Keep the 4-step visual flow, but add a clear, accurate framing phrase (subject to user approval), e.g., *"For governed workplace actions like leave requests:"* above the 4 steps.
   - Preserve the 3 verified data responsibility principles (`Role-scoped data`, `Isolated per company`, `Not used for training`) and the prominent link to `architecture.html`. Do not add padlocks, shields, or unverified certifications.
8. **Contact & Footer (`#contact`, `<footer>`):**
   - **Contact:** Shift from v5’s saturated `#0F2A5F` navy to **Deep Slate `#263B4D`** (muted Nordic charcoal-blue; `#F8FAFC` text = `11.5:1` AAA; `#DCE8F0` secondary text = `9.6:1` AAA). Gives the page a grounded, decisive conversion finale with both `"Request a Star demo"` (Tally) and `admin@boulevardcosmos.com`.
   - **Footer:** Natural Chalk `#FAFAF7`, single clean horizontal row on desktop, wrapping cleanly on mobile, keeping links synced with updated section IDs.

---

## 12. Detailed floating gallery critique

### 1. Outer floating container design
- **Verdict:** **Strong visual upgrade over Executive v5.** In v5, white cards float directly on the flat `#F1F3F6` section background with no spatial framing separating the gallery from the `"Introducing Star"` intro.
- **Recommended execution:** Place the gallery inside a softly bounded outer container on the `#EDF3F7` (Nordic Mist) section:
  - Background: **Ice Blue `#DCE8F0`** (cool architectural tray)
  - Border radius: `20 px` desktop / `16 px` mobile (`border: 1px solid rgba(48, 72, 92, 0.08)`)
  - Padding: `28–32 px` vertical, `28–32 px` horizontal on desktop (`16 px` vertical, `0` horizontal bleed on mobile so edge-to-edge swipe cards keep maximum width)
  - **Anti-nested-card guardrail:** Keep the outer tray flat (zero outer shadow, minimal hairline border) and reserve elevation solely for the individual white floating cards (`#FFFFFF`, `border-radius: 14 px`, soft diffuse shadow `0 18px 40px -24px rgba(26, 45, 62, 0.22), 0 2px 6px rgba(26, 45, 62, 0.04)`).

### 2. Desktop card proportions & exact pixel math (challenging Section 12.4)
- Each Star clip is **`484×1080` (`9:20` tall portrait)**. To keep chat bubbles and policy citations readable, the phone video needs **`220–248 px`** width.
- Right-hand card body needs **`≥ 240–270 px`** so titles, 3-line descriptions, prompts, and captions do not wrap into cramped 3-word columns.
- Adding `20 px` internal column gap + `40 px` horizontal card padding yields a **minimum legible split card width of `530–560 px`**.
- **Consequence by viewport width:**
  - **`1440 px` (wide desktop):** Outer container width `~1,320–1,360 px` minus `64 px` padding = `1,256–1,296 px` inner width → fits **2 cards (`560 px` × 2 = `1,120 px`) + `24 px` gap + `112–152 px` peek of Card 3**. *(Only works if the outer gallery container widens beyond the `1,176 px` text measure to `min(1360px, 100% - 48px)`.)*
  - **`1280 px` (standard 13"/14" laptop):** Inner width `~1,168 px` → fits **2 compact cards (`530 px` × 2 + `20 px` gap = `1,080 px`) + `88 px` peek**—right at the legibility floor.
  - **`1024 px` (small desktop / iPad landscape):** Inner width `~920 px` → **cannot fit 2 split cards** (`2 × 530 = 1,060 px`). Must cleanly show **1 prominent split card (`620–660 px`) + generous `~220 px` peek of the next card**.
  - **`768 px` (tablet portrait):** Show **1 split card (`580–620 px`, phone `220 px`) + `~110 px` peek**.

### 3. Critical decision: Native CSS scroll-snap (Proposal 12.6) vs. Centered infinite loop (Executive v5)
There is a **direct contradiction** requiring explicit user sign-off:
- **Executive v5 (`script.js`):** Centered single active card with symmetric left & right peeking cards (`scale(0.94); opacity: 0.52`), infinite wrap-around looping, custom wheel/drag/touch listeners. *Built specifically because the user disliked left-aligned cards and asked for centered looping cards in an earlier session.*
- **Proposal Section 12.6:** Native horizontal CSS `scroll-snap-type: x mandatory`, **no forced looping**, ~2 cards visible on wide desktop + partial next-card peek, native momentum trackpad/finger swiping.
- **Independent UX verdict:** **Native CSS scroll-snap (`no infinite loop`) is objectively superior for usability, mobile Safari physics, and 2-card desktop layouts.** On iOS Safari and Mac trackpads, native scroll-snap delivers 120 Hz rubber-band momentum physics that custom JS listeners cannot match, eliminates the `520 ms` wheel-lock latency in v5, and naturally supports **2 crisp full-opacity cards + a 3rd peek** on `≥ 1360 px`. Wrapping the track inside a **centered, symmetric Ice Blue outer tray** solves the "off-center left margin" feeling the user disliked in v4 because the container itself is architecturally centered.

### 4. Mobile gallery layout & Safari iOS ergonomics (`320–430 px`)
- **Fix v5’s `962–1,045 px` card height:**
  1. **Follow Proposal Section 12.5 — place portrait video ABOVE the feature description** (remove v5’s `.card__body { order: -1; }`). Visitors immediately see the actual Star app interface and Play pill.
  2. Cap mobile phone frame height cleanly (`width: min(100%, 228 px); max-height: 54 svh; aspect-ratio: 484 / 1080`) so the phone + compact title/lead + Play control fit inside one mobile viewport (`~740–780 px` total card height instead of `962–1,045 px`).
  3. Set mobile card width to `min(84vw, 320px)` inside a `scroll-snap-type: x mandatory` track with `padding-inline: 16px` and `gap: 14px`, giving a clear `~45–55 px` peek of the next floating white card on the Ice Blue tray.
  4. **Mobile Safari specifics:** Use `svh` (not `vh`) to prevent URL-bar jump shifts, avoid `overflow: hidden` ancestors that break sticky headers, use `overscroll-behavior-x: contain`, and keep `playsinline` + `webkitEnterFullscreen()` fallback.

### 5. Keyboard, screen reader & playback behaviour
- Keep v5’s capability jump pills (`Leave management`, `Personalised HR`, `Company policy`, `Security safeguards`) + `1 of 4` `aria-live="polite"` counter + Previous/Next `44×44 px` circular buttons.
- With native scroll-snap, do **not** hide off-screen cards with `aria-hidden="true"` so every card stays semantically reachable in reading/Tab order; disable Prev/Next cleanly at ends and scroll smoothly (`behavior: prefers-reduced-motion ? 'auto' : 'smooth'`) without auto-playing.
- Retain v5’s exact video playback discipline: zero initial bytes, explicit Play, single active video across the whole page, `IntersectionObserver` pause when `< 35%` visible (both vertical page scroll and horizontal carousel scroll), no auto-resume, and captions inside `.card__caption`.

---

## 13. Garry presentation critique

- **Design-lock audit (`GARRY_DESIGN_LOCK.md`):** `review/shared/media/garry-042-tablet.webp` (`1312×1199` RGBA, `226.9 KB`) was visually inspected and fully satisfies the lock: Cinema4D/Octane tactile matte-satin CGI, compact powder-blue octopus with cobalt mantle spots, crisp dark wire-rim round spectacles, modeled white suckers, holding a dark tablet with a subtle 4-point star emblem and stylus. Do **not** regenerate or replace him.
- **Why Soft Sage `#E7EEE4` is the ideal background for Garry:** Visual comparison shows Garry’s cool powder-blue skin (`~#8EBCE8`) gains subtle warm-vs-cool figure-ground separation against **Soft Sage `#E7EEE4`**, making him look dimensional and gallery-lit—whereas on cool Nordic Mist (`#EDF3F7`) he would blend monochromatically into the background.
- **Elevating Garry beyond v5’s compact band:**
  - Dedicate a standalone asymmetric editorial section (`5 cols` Garry artwork, `7 cols` structured copy + **authentic conversational context**).
  - **Conversational context without fabricating capabilities:** Include a clean, quiet static conversational exchange card in **Nordic Snow `#F8FAFC`** using only verified prompts/responses from the Star recordings (e.g., *"When does this company hand out salaries?"* or *"Apply annual leave for me for September 30"*). Do **not** create an animated fake chatbot or invent unsupported features.
  - Keep Garry static (no floating bobbing animation, no WebGL, no secondary decorative octopus icons).
- **Future asset optimization:** Generate responsive WebP/AVIF variants (`560w` `~35 KB`, `840w` `~60 KB`) from `garry-042-tablet.webp` with `srcset`/`sizes` so mobile devices stop downloading a `1312 px` (`226.9 KB`) file for a `220 px` CSS image.

---

## 14. Mobile UX review

**Testing disclosure:** All measurements below were collected via **headless Chrome desktop mobile emulation** across the 7 requested viewports (`deviceScaleFactor: 2, mobile: true` for `<768 px`). **No physical iPhone Safari or Android Chrome device testing was performed** during this read-only review; real-device touch scrolling, iOS Safari bottom bar `svh` dynamics, and hardware video decoding must be verified on physical devices in Phase 5.

### Verified Executive v5 viewport matrix

| Width | Horiz. overflow | Page height | Header | Hero height | H1 / Body | Active Star card (`W×H`) | Phone video (`W×H`) | Founder frame (`W×H`) | Garry (`W×H`) | `<44 px` interactive targets |
|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|
| **320 px** | `0 px`* | `8,163 px` | `65 px` | `563 px` | `36 / 16 px` | `262×1,045` | `228×510` | **`352×278` (CLIPPED!)** | `220×201` | 23 |
| **375 px** | `0 px` | `7,557 px` | `65 px` | `468 px` | `36 / 16 px` | `308×962` | `242×540` | `352×278` (tight) | `220×201` | 27 |
| **390 px** | `0 px` | `7,342 px` | `65 px` | `427 px` | `36 / 16 px` | `320×962` | `242×540` | `352×278` | `220×201` | 27 |
| **430 px** | `0 px` | `7,094 px` | `65 px` | `400 px` | `36.1 / 16 px` | `326×941` | `242×540` | `387×297` | `220×201` | 27 |
| **768 px** | `0 px` | `5,928 px` | `73 px` | `374 px` | `46.2 / 17 px` | `600×658` | `224×500` | `680×434` | `260×238` | 27 |
| **1024 px** | `0 px` | `5,016 px` | `73 px` | `319 px` | `53.9 / 17 px` | `580×671` | `248×553` | `522×347` | `260×238` | 33 |
| **1440 px** | `0 px` | `5,095 px` | `73 px` | `309 px` | `62 / 17 px` | `680×671` | `248×553` | `664×429` | `260×238` | 32 |

*\*`scrollWidth - innerWidth = 0 px`, yet `.film__frame` overflows right by `52 px` under `overflow-x: clip`.*

### Mobile UX takeaways for `nordic-executive-v1`
1. **Fix `.film__split` below `1024 px` immediately:** Switch `.film__split` to `grid-template-columns: 1fr; column-gap: 0;` at `@media (max-width: 1023px)` so the founder player fits `280 px` cleanly at `320 px` with full `20 px` side margins.
2. **Shorten mobile Star cards by `~200 px`:** Flip order to **phone video on top, description below**, constrain phone height to `max-height: 54 svh`, and tighten vertical padding inside mobile cards so the phone + Play pill + card heading are visible together on a single `390×844` screen.
3. **Keep mobile hero crisp (`≤ 520 px` before `#star`):** On `320–430 px`, avoid stacking a tall full-length phone below the hero copy; use a compact visual treatment or rely on Section 2 directly below.
4. **Upgrade mobile touch targets to `≥ 44×44 px`:** Raise `.arrow-btn` (`42→44 px`), `.pill` (`40→44 px`), `.vplayer__btn` (`36→44 px` on coarse pointers via `@media (pointer: coarse)`), and `.vplayer__seek` (`26→40 px` hit area).

---

## 15. Accessibility review

**Target:** WCAG 2.2 AA. *(Automated metrics and contrast math cannot certify full compliance; manual keyboard, screen-reader [VoiceOver/NVDA], and 200%/400% zoom testing remain mandatory in Phase 5.)*

### Accessibility issues (distinct from subjective aesthetics)
1. **[Critical — WCAG 1.4.3 & 1.4.11] Provisional mild palette fails contrast:**
   - Steel Blue `#7893AC` (`2.43–3.06:1`), Dusty Blue `#8DA9BF` (`1.86–2.35:1`), and Sage Green `#8FA998` (`1.92–2.42:1`) fail AA text (`4.5:1`) and UI component contrast (`3.0:1`) on all light Nordic/Natural backgrounds.
   - Slate Blue `#49647C` fails AA normal text on Powder Blue (`4.22:1`) and Muted Moss (`3.79:1`).
   - **Fix:** Enforce Nordic Ink `#1A2D3E` for primary text/headings, Tuned Slate `#3F586E` (`≥ 5.06:1` everywhere) for secondary copy, Deep Slate `#30485C` for buttons/controls/focus rings, and Deep Pine `#3D6152` (`≥ 5.26:1`) for any meaningful green text/icons.
2. **[Important — WCAG 2.4.7 & 2.4.13] Focus visibility across alternating light/dark surfaces:**
   - Ensure `:focus-visible` uses a `2 px solid #1A2D3E` outline with `3 px` offset on all light Nordic/Natural surfaces (`≥ 10.7:1` contrast) and `2 px solid #DCE8F0` on the Deep Slate `#263B4D` Contact band (`≥ 9.6:1`).
3. **[Important — WCAG 2.5.8 & mobile ergonomics] Target sizes:**
   - All v5 targets exceed the strict WCAG 2.5.8 AA `24×24 px` floor, but `.vplayer__seek` (`26 px` tall) and `.vplayer__btn` (`36×36 px`) are cramped on touchscreens. Expand to `44×44 px` on touch viewports.
4. **[Important — Carousel & `aria-hidden` hygiene]:**
   - If transitioning to native CSS scroll-snap, remove `aria-hidden` from inactive slides so all 4 cards remain discoverable by screen readers and Tab order, while preserving `aria-live="polite"` status updates on button/pill navigation.
5. **[Important — Reflow at `320 px` (WCAG 1.4.10)]:**
   - Fixing the verified `.film__split` `320 px` clipping bug is a **WCAG 1.4.10 Reflow** compliance fix, not just visual polish.
6. **[Preserve] Existing strengths:** Skip-to-content link, semantic heading hierarchy (`h1 → h2 → h3 → h4`), external toggleable `.vtt` narration captions for Star clips, burned-in caption disclosure on the founder film, `prefers-reduced-motion` handling, and keyboard shortcuts (`K`, `M`, `F`, `C`) ignoring modifier keys.

---

## 16. Performance and technical architecture review

### Verified Executive v5 network baseline (`1440 px` headless Chrome, local HTTP server, zero videos played)
| Metric | Executive v5 (verified local raw) | Executive v5 (est. gzipped GitHub Pages) | Proposed budget | Status vs. budget |
|---|---:|---:|---:|---|
| **Initial requests (pre-scroll)** | `12` requests | `12` requests (2 external font origins) | — | Clean, but 5 eager posters + Google Fonts |
| **Initial page transfer** | `558.2 KB` (`571,601 B`) | **`~492 KB`** | `≤ 500 KB` | **Borderline (`~8 KB` headroom)** |
| **Total transfer (no video played)** | `785.3 KB` (`804,122 B`) | **`~719 KB`** | `≤ 1.5 MB` | **Passes comfortably** |
| **JavaScript weight** | `23.1 KB` raw | **`6.2 KB` gzipped** | `≤ 30 KB` | **Passes (5× under budget)** |
| **Video/VTT bytes pre-Play** | **`0 B`** (`0` requests) | **`0 B`** | `Zero` | **Passes 100%** |
| **CLS (full-page scroll)** | **`0.0004`** | `0.0004` | `≤ 0.1` | **Passes** |
| **Additional paid resources** | `0` | `0` | `Zero` | **Passes** |

*(Lighthouse mobile score, LCP, and INP were not run via Lighthouse CLI in this environment and are not claimed as measured; lab Lighthouse scores also differ from real-user field metrics.)*

### Critical performance diagnosis & budget definitions
1. **The hidden `<video poster>` trap:** Breakdown of v5’s `~492 KB` initial transfer:
   - HTML + CSS + JS (gzipped): `20.2 KB`
   - Google Fonts CSS + Manrope WOFF2: `25.6 KB`
   - Logo + favicon: `11.7 KB`
   - **5 eager `<video poster>` JPEGs:** **`434.6 KB` (`88%` of the entire initial page load)** (`star-leave` 83 KB, `star-contract` 99 KB, `star-policy` 81 KB, `star-safeguards` 97 KB, `intro-poster-founder` 75 KB).
   - **Why:** HTML `<video poster="...">` does **not** support native lazy loading. Even `intro-poster-founder.jpg` (far below the fold) and Cards 2–4 download immediately at `t=0`.
2. **Defining the budgets precisely:**
   - **Initial page transfer:** *all bytes transferred on first viewport load before scrolling or pressing Play (HTML + CSS + JS + critical fonts + above-fold & eager media).*
   - **Total page transfer (no video):** *all bytes transferred after scrolling the full document to the footer, including lazy-loaded images, with zero videos played.*
   - **Budget verdict:** `≤ 500 KB` initial transfer is achievable **even with a Balanced Hybrid hero image (`~40 KB` WebP)** *if and only if* future implementation:
     1. Converts the 5 video posters from JPEG (`435 KB`) to optimized WebP (`~160–200 KB` total) **and** renders `<img loading="lazy">` poster overlays inside `.vplayer__frame` (replacing eager `<video poster="...">` on off-screen cards & the below-fold founder film, keeping `<noscript>` fallbacks). That drops initial image transfer from `435 KB` down to **`~90–120 KB`**.
     2. Self-hosts the variable WOFF2 font (`~25–38 KB`) on GitHub Pages—eliminating 2 third-party DNS/TLS handshakes (`fonts.googleapis.com` and `fonts.gstatic.com`), improving mobile LCP by `~150–400 ms` on 4G.
     3. Adds a responsive `560w` WebP variant for Garry (`~35–45 KB` vs `226.9 KB` today).
3. **Architecture recommendation:** Preserve Executive v5’s **zero-framework static HTML + CSS + vanilla JS** architecture (`index.html`, `styles.css`, `script.js`). Do not introduce React, bundlers, Tailwind CDN, or carousel libraries.

---

## 17. Existing assets and components to reuse

| Asset / Component | Path | Format & Dimensions | Size | Current v5 usage | Reuse & Future optimization recommendation |
|---|---|---|---:|---|---|
| **Company logo** | `assets/brand/logo-transparent-round-144w.png` | PNG RGBA `144×96` | `11.1 KB` | Header & Footer (`36 px` / `32 px` height) | **Reuse as-is** on Nordic Snow/Chalk surfaces; also `Logo-round-32w.png` (`0.6 KB`) & `Logo-round-180w.png` (`5.9 KB`). |
| **Star clip 1–4 videos** | `review/shared/media/clips/star-{leave,contract,policy,safeguards}.{mp4,webm}` | `484×1080` H.264 MP4 + VP9 WebM (no alpha) | `1.1–3.6 MB` each | Deferred on Play (`0 B` initial) | **Reuse unchanged.** Do NOT re-encode or recut. |
| **Star clip 1–4 captions** | `review/shared/media/clips/star-{leave,contract,policy,safeguards}.vtt` | WebVTT | `0.4–1.2 KB` each | Fetched on CC toggle | **Reuse unchanged.** |
| **Star clip 1–4 posters** | `review/shared/media/clips/star-*-poster.jpg` | JPEG `484×1080` | `81–99 KB` (`360 KB` total) | Eager `<video poster>` | **Reuse visually**, but create WebP variants (`~35–45 KB` each) + lazy `<img>` overlay in `nordic-executive-v1` (keep original JPEGs untouched for v4/v5). |
| **Founder film** | `review/shared/media/clips/boulevard-cosmos-intro.mp4` + `assets/videos/boulevard-cosmos-intro.webm` | 16:9 H.264 MP4 (`13.2 MB`) + VP9 WebM (`8.5 MB`) | `13.2 MB` / `8.5 MB` | Deferred on Play (`0 B` initial) | **Reuse unchanged.** |
| **Founder poster** | `review/shared/media/intro-poster-founder.jpg` | JPEG `1600×900` | `74.6 KB` | Eager `<video poster>` | **Reuse visually**; create `960w` WebP (`~35 KB`) + lazy `<img>` overlay in v1. |
| **Garry artwork** | `review/shared/media/garry-042-tablet.webp` | WebP RGBA `1312×1199` | `226.9 KB` | Lazy `<img>` in `#approach` | **Reuse exact artwork** (lock-compliant); add `560w`/`840w` responsive variants in future build. |
| **App screenshots** | `assets/Screenshot_2026-06-07-*.jpg` (4 files) | JPEG `1220×2712` | `447–649 KB` each | Unused in v5 | **Candidate source** for a single optimized (`~40 KB`, `560w` WebP) Balanced Hybrid hero visual—never load raw `500+ KB` JPEGs. |
| **v5 `VPlayer` JS/CSS** | `review/executive-v5/script.js` (lines 62–469) | Vanilla JS + CSS | `~6 KB` gzip | Zero-byte deferred player | **Copy & evolve** into `nordic-executive-v1/`; keep `shared/player-v1.*` frozen. |

---

## 18. Risks, potential regressions & concrete design alternatives

### Key risks & regressions to guard against
1. **Pastel washout / weak executive authority:** Mild Nordic & Natural surfaces without a dark ink anchor (`#1A2D3E`) and a Deep Slate bookend (`#263B4D`) can look faded on standard office screens.
2. **Carousel UX regression:** Reverting to left-aligned scroll-snap without centering the outer Ice Blue tray could trigger the exact "off-center" rejection from v4; conversely, forcing 2 split cards below `1280 px` degrades Star video legibility.
3. **Hero bloat:** Adding an unoptimized hero image while keeping 5 eager JPEG posters breaks the `500 KB` initial budget and pushes Star below the fold on mobile.
4. **Over-emphasizing Star at the expense of Consultancy:** Putting a phone in the hero + Star immediately in Section 2 risks framing Boulevard Cosmos as a single-product startup unless Hero copy, Founder film, and the dedicated Consultancy section counterbalance it clearly.
5. **Accidental mutation of earlier prototypes or production:** Shared files (`review/shared/player-v1.*`, existing posters, v1–v5 folders, root `index.html`) must remain strictly untouched.

### Concrete design alternatives
| Weakness addressed | Concrete alternative | Visual & Usability benefit | Perf / A11y / Complexity impact | Existing functionality affected? |
|---|---|---|---|---|
| **1. Calm palette risks feeling too muted/flat** | Introduce **Nordic Ink `#1A2D3E`** for headings/body, **Deep Pine `#3D6152`** for botanical accents, and **Deep Slate `#263B4D`** for the Contact bookend; add crisp `#FFFFFF` gallery card elevation on `#DCE8F0` Ice Blue. | Creates architectural depth and 10:1–13:1 reading clarity without harsh black or saturated navy. | Zero perf cost; fixes all WCAG AA/AAA text contrast; CSS-only. | None. |
| **2. Two full desktop split cards crush legibility on `1024–1280 px`** | Widen the Ice Blue outer gallery container to `min(1360px, 100% - 48px)` so `≥ 1360 px` shows **2 cards (`560 px`) + `100 px` 3rd peek**, while `768–1359 px` cleanly switches to **1 wide split card (`620–660 px`) + generous next-card peek**. | Guarantees Star’s mobile chat UI never shrinks below `220 px` on any laptop or tablet. | Zero perf cost; improves visual readability; CSS-only. | None. |
| **3. Eager `<video poster>` JPEGs (`435 KB`) break `500 KB` budget with a Hero image** | Render poster frames as `<img loading="lazy" decoding="async">` WebP overlays inside `.vplayer__frame` (hiding on Play), keeping `<video preload="none">` with `0 B` pre-Play. | Enables a crisp Balanced Hybrid hero image (`~40 KB`) while dropping initial load from `~492 KB` to **`~220–260 KB`**. | Huge LCP & transfer win; zero a11y loss (`alt=""` decorative behind labelled `<video>`); small JS/HTML tweak. | Preserves `<noscript>` fallback; zero change to playback UX. |
| **4. Mobile Balanced Hybrid hero becomes too tall (`>850 px`)** | On `<768 px`, frame the hero’s Star visual in a compact `260 px` top-cropped horizontal window showing Star’s header + first greeting bubble (or suppress hero visual `<640 px` where Section 2’s real playable phone sits immediately below). | Keeps mobile visitors reaching playable Star clips within 1 swipe instead of 2 full screens. | Reduces mobile scroll fatigue; saves mobile decode work; CSS-only. | None. |

---

## 19. Design maturity comparison

*Note: All scores below are **qualitative professional assessments** (1–10 scale) based on source inspection, rendered captures, and WCAG/transfer audits—not measured user-test or Lighthouse scores.*

| Area | Executive v5 | Proposed Nordic Executive (with our refinements) | Explanation |
|---|---:|---:|---|
| **Brand identity** | 7.5 | **9.0** | v5 is credible but conservative; Nordic + Natural colour coding distinctively unites AI precision and human HR warmth. |
| **Visual sophistication** | 7.0 | **9.0** | Removing harsh navy slabs, softening display weights (`450–500`), and varying section architectures elevate perceived craft significantly. |
| **Colour harmony** | 6.5 | **8.5** | v5 jumps harshly between warm off-white and `#0F2A5F`. Tuned Nordic/Natural + `#1A2D3E` ink achieves cohesive calm (*raw provisional palette would score 6.0 due to contrast gaps*). |
| **Typography** | 7.5 | **8.5** | v5’s Manrope is clean but over-weighted (`650`) and CDN-dependent; self-hosted Stratus/Sunrise weight calibration raises editorial polish. |
| **Hero composition** | 6.5 | **8.5** | v5’s text-only `309 px` hero feels abrupt; Balanced Hybrid adds visual anchor if kept compact on mobile and balanced with consultancy. |
| **Information architecture** | 8.0 | **9.0** | Splitting Consultancy and Meet Garry resolves v5’s overcrowded `#approach` section and removes the duplicate CEO bio. |
| **Product presentation** | 8.5 | **9.0** | v5 already nails single-function Star clips; adding the Ice Blue floating tray and authentic Garry conversational context completes the product story. |
| **Gallery usability** | 7.5 | **8.5** | v5’s transform loop works well on desktop but stretches to `962 px` on mobile with text-over-phone; native scroll-snap + phone-first mobile cards improve ergonomics. |
| **Mobile usability** | 7.0 | **8.5** | v5 suffers from the silent `320 px` `.film__split` clip, tall cards, and `36 px` player buttons; planned fixes resolve all three. |
| **Accessibility** | 8.5 | **9.0** | v5 has strong a11y foundations; applying tuned WCAG-safe Nordic tokens + `44 px` touch targets + `320 px` reflow fix pushes it near AA excellence. |
| **Performance potential** | 8.0 | **9.5** | v5 is fast (`6.2 KB` JS, `0 B` video), held back only by eager `435 KB` JPEG posters and Google Fonts CDN; WebP lazy posters + self-hosted WOFF2 unlock sub-300 KB initial load. |
| **Technical simplicity** | 9.5 | **9.5** | Zero frameworks, zero build step, single HTML/CSS/JS trio preserved. |
| **Maintainability** | 9.0 | **9.0** | Clean semantic CSS custom properties and isolated review folder keep maintenance trivial. |
| **Overall design maturity** | **7.7** | **8.9** | Strong, low-risk evolution that upgrades aesthetic distinction without sacrificing v5’s engineering discipline. |

---

## 20. Prioritized recommendations

### Critical before implementation
1. **Calibrate provisional colour tokens for WCAG 2.2 AA compliance** *(requires user approval)* — Add Nordic Ink `#1A2D3E`, deepen secondary slate to `#3F586E`, add Deep Pine `#3D6152`, use Deep Slate `#263B4D` for Contact, and ban `#7893AC`/`#8DA9BF`/`#8FA998` from text, buttons, and UI icons.
2. **Resolve the gallery interaction model conflict** *(requires user approval)* — Confirm whether `nordic-executive-v1` should adopt **native CSS scroll-snap (non-looping, 2 cards visible on `≥ 1360 px` inside a centered Ice Blue tray)** OR keep **v5’s centered infinitely looping transform carousel (1 active card + symmetric peeks)**.
3. **Fix Executive v5’s silent `320 px` `.film__split` clipping bug** in the new `nordic-executive-v1` CSS (`grid-template-columns: 1fr; column-gap: 0;` below `1024 px`).
4. **Decide poster optimization & hero visual budget strategy** *(requires user approval)* — Approve creating WebP poster variants + lazy `<img>` poster overlays in `nordic-executive-v1` (without touching v4/v5 JPEGs) so adding a Balanced Hybrid hero visual stays safely below `≤ 500 KB`.
5. **Confirm Trust workflow scope wording** *(requires user approval)* — Qualify `Ask → Prepare → Confirm → Record` as applying to *governed workplace actions* (not all Q&A lookups) per Proposal Section 17.

### Important refinements
6. **Self-host the chosen variable font (WOFF2)** inside `review/nordic-executive-v1/fonts/` to remove Google Fonts CDN round trips and keep Stratus display weights light (`450–500`).
7. **Flip mobile Star cards to video-above-text** and cap phone frame height at `54 svh` so mobile cards shrink from `962 px` to `~750 px`.
8. **Split `#approach` into dedicated `#consultancy` (Nordic Snow) and `#garry` (Soft Sage)** sections, removing the duplicate CEO bio sentence in Consultancy *(copy edit requires user approval)*.
9. **Upgrade touch targets to `44×44 px`** on coarse pointers (carousel arrows, capability pills, video player controls, seek hit target).
10. **Add a clean conversational context panel beside Garry** using only verified prompts from the Star recordings.
11. **Create responsive `560w`/`840w` WebP variants of `garry-042-tablet.webp`** for `nordic-executive-v1` to save `~180 KB` on mobile.

### Optional enhancements
12. **Subtle one-time scroll reveals (`opacity` + `12 px` translate, `240 ms`)** using `IntersectionObserver` with a safe CSS default of `opacity: 1` (never hidden if JS fails) and disabled under `prefers-reduced-motion`.
13. **Subtle horizontal scroll fade mask** on the right edge of the desktop floating gallery tray when more cards remain off-screen.
14. **Remove or reposition the founder film’s decorative SVG orbit** so no dot sits near `"Includes burned-in on-screen captions."`

### Preserve unchanged
- CEO-approved **Vision & Mission wording verbatim** (exact characters, no trailing full stop) and `"Where we are today"` pre-production disclosure.
- **Zero-byte deferred `VPlayer` architecture**, single-video coordination, `IntersectionObserver` pause-on-exit, external WebVTT captions inside `.card__caption`, and `<noscript>` video links.
- All **encoded MP4/WebM clips** (`star-leave`, `star-contract`, `star-policy`, `star-safeguards`, `boulevard-cosmos-intro`) and `.vtt` files—do not re-encode or recut.
- **Garry’s locked CGI identity** (`garry-042-tablet.webp`), **Boulevard Cosmos logos**, **Tally demo link** (`https://tally.so/r/MeVgPX`), **`mailto:admin@boulevardcosmos.com`**, and **`architecture.html` link**.
- **Zero-framework static architecture**, frozen `executive-v1` through `executive-v5`, frozen `shared/player-v1.*`, and untouched production `index.html`.

---

## 21. Revised design proposal (`nordic-executive-v1` — provisional specification)

*All values below are **provisional design specifications**, not implemented code.*

### 1. Provisional colour tokens
```css
:root {
  /* Soft Nordic (Technology & Precision) */
  --nordic-snow:   #F8FAFC;  /* Header, Hero, Consultancy */
  --nordic-mist:   #EDF3F7;  /* Discover Star section, Trust section */
  --nordic-ice:    #DCE8F0;  /* Floating Gallery outer tray */
  --nordic-powder: #C4D8E8;  /* Hairlines, subtle active borders */
  --nordic-dusty:  #8DA9BF;  /* Decorative strokes only (non-text) */

  /* Soft Natural (Human Expertise & Warmth) */
  --natural-chalk: #FAFAF7;  /* Founder & Company, Footer */
  --natural-sage:  #E7EEE4;  /* Meet Garry section */
  --natural-euc:   #D6E4D8;  /* Vision & Mission architectural band */
  --natural-moss:  #BECFC0;  /* Subtle rules on Natural surfaces */
  --natural-pine:  #3D6152;  /* Accessible botanical accent (≥5.26:1) */

  /* Muted Technology & Anchors (WCAG AA/AAA calibrated) */
  --pearl:         #F4F1EB;  /* Restrained warm CEO-affinity accent surface */
  --silver-blue:   #D4DFE8;  /* Structural hairlines */
  --steel-blue:    #7893AC;  /* Decorative/disabled only (NEVER text/active UI) */
  --slate-text:    #3F586E;  /* Secondary body copy (≥5.06:1 on all light bgs) */
  --deep-slate:    #30485C;  /* Primary buttons, active pills, controls (9.51:1 w/ white) */
  --deep-slate-dk: #263B4D;  /* Contact bookend surface & button hover */
  --ink:           #1A2D3E;  /* Primary headings & body ink (10.7–13.5:1 AAA) */
  --surface-card:  #FFFFFF;  /* Floating gallery cards & clean media mats */
}
```

### 2. Provisional typography, spacing & elevation tokens
- **Font:** Self-hosted **Manrope Variable** (re-weighted `400/450/500/600`) **or** **Geist / Inter Variable** (`~25–38 KB` Latin WOFF2), `font-display: swap`.
- **Type scale:** H1 `clamp(2.125rem, 1.45rem + 2.75vw, 3.875rem)` (`wght 450`, `lh 1.06`, `ls -0.032em`); H2 `clamp(1.625rem, 1.25rem + 1.4vw, 2.5rem)` (`wght 500`, `lh 1.14`, `ls -0.024em`); Vision `clamp(1.375rem, 1.05rem + 1.4vw, 2.375rem)` (`wght 450`, `lh 1.3`); H3 `clamp(1.1875rem, 1.05rem + 0.4vw, 1.375rem)` (`wght 600`); Body `1rem` mobile / `1.0625rem` desktop (`lh 1.65`, max `66 ch`).
- **Grid & Containers:**
  - Standard content measure: `1176 px` (`12` columns, `24 px` desktop / `16 px` mobile gutter).
  - Floating gallery outer tray: `min(1360px, 100% - 48px)` desktop (`100%` bleed with `16 px` inline padding on mobile), `border-radius: 20px` desktop / `16px` mobile.
  - Section vertical rhythm: `clamp(3.75rem, 2.2rem + 4.5vw, 6.25rem)`.
- **Floating gallery cards (provisional):**
  - Surface `#FFFFFF`, `border-radius: 14px`, `border: 1px solid rgba(48, 72, 92, 0.08)`, shadow `0 18px 40px -24px rgba(26, 45, 62, 0.22), 0 2px 6px rgba(26, 45, 62, 0.04)`.
  - Hover (`@media (hover: hover)`): `translateY(-2px)` + softened shadow over `220 ms cubic-bezier(0.16, 1, 0.3, 1)`.
  - Dimensions:
    - `≥ 1360 px`: `560 px` wide (`228 px` phone + `20 px` gap + right body), `24 px` card gap → **2 full cards + `~100 px` 3rd peek**.
    - `1024–1359 px`: `620 px` wide (`236 px` phone + `24 px` gap + right body) → **1 full card + generous `~240–480 px` next-card peek**.
    - `768–1023 px`: `580 px` wide (`220 px` phone + `20 px` gap + right body) → **1 full card + next-card peek**.
    - `< 768 px`: `min(84vw, 320px)` vertical stack (**phone above copy**, phone `max-height: 54svh`), `14 px` gap → **1 focused card + `~48 px` next-card peek**.

### 3. Revised 8-section blueprint & colour rhythm
1. **Header (`#F8FAFC`) + Balanced Hybrid Hero (`#F8FAFC`):** 7/5 desktop split—Stratus-weight headline + dual consultancy/Star lede + `Explore Star` / `Meet Boulevard Cosmos` on left; restrained, authentic Star visual (`~270 px` phone plinth + quiet advisory/platform context) on right. Compact on mobile (`≤ 520 px` before `#star`).
2. **Discover Star (`#EDF3F7` section → `#DCE8F0` floating tray → `#FFFFFF` cards):** `"Introducing Star"` + `"AI-native HR, made simple."` + `"Request a Star demo"` + Pine `#3D6152` status dot → floating horizontal gallery of all 4 single-function clips.
3. **Meet Boulevard Cosmos (`#FAFAF7` Natural Chalk + `#F4F1EB` Pearl detail):** 5/7 asymmetric editorial split (fixed mobile grid), Venenza Subramaniam’s founder film inside a crisp `#FFFFFF` frame, `"Talk to our HR consultants"`.
4. **Vision & Mission (`#D6E4D8` Eucalyptus):** Stratus architectural 3-row composition with `1 px` moss/slate hairlines, verbatim CEO Vision & Mission (no trailing full stop), and `"Where we are today"`.
5. **HR Expertise & Consultancy (`#F8FAFC` Nordic Snow):** Open minimalist composition—SME HR gap statement + 3 hairline-topped columns (`Human HR expertise` clearly foregrounded alongside `AI automation` and `Enterprise governance`) + `"Talk to our HR consultants"` link; duplicate CEO bio removed.
6. **Meet Garry (`#E7EEE4` Soft Sage):** Asymmetric editorial split—`garry-042-tablet` artwork paired with concise explanation of Garry’s role and a static `#F8FAFC` authentic Star Q&A/action preview snippet.
7. **Trust & Governance (`#EDF3F7` Nordic Mist):** Open minimalist layout—`"Garry prepares. People decide."`, clearly scoped `Ask → Prepare → Confirm → Record` workflow for governed actions, 3 verified data responsibility points, and `architecture.html` link.
8. **Contact (`#263B4D` Deep Slate) + Footer (`#FAFAF7` Natural Chalk):** Architectural conversion band with `Request a Star demo` (white/snow button) + `admin@boulevardcosmos.com`, followed by clean footer.

---

## 22. Proposed implementation roadmap

*(Do not execute until user approves open decisions in Section 23. Asset/font prep is paired with Phase 2 so performance budgets are verified from Day 1.)*

- **Phase 1 — Baseline Preservation & Isolation:**
  - Verify `review/executive-v5/`, `review/executive-v1..v4/`, `review/shared/player-v1.*`, and root `index.html` remain read-only/frozen.
  - Scaffold isolated folder `hrportalwebsite/review/nordic-executive-v1/` starting from v5’s verified `index.html` and `VPlayer` core.
- **Phase 2 — Visual Foundation & Lightweight Assets:**
  - Implement WCAG-verified CSS custom properties (Soft Nordic, Soft Natural, tuned Muted Technology + `#1A2D3E` ink).
  - Self-host chosen variable WOFF2 font with fallback metric overrides.
  - Create optimized WebP poster variants, responsive Garry variants (`560w`/`840w`), and (if approved) one optimized `~40 KB` Hero Star visual inside `nordic-executive-v1/media/` (leaving `review/shared/` untouched).
- **Phase 3 — Section-by-Section Redesign:**
  - Build Balanced Hybrid Hero, Ice Blue Floating Discover Star Gallery, fixed-grid Founder Editorial, Eucalyptus Architectural Vision & Mission (verbatim check), dedicated Open Minimalist Consultancy, Soft Sage Meet Garry + authentic prompt preview, scoped Trust & Governance, and Deep Slate Contact + Footer.
- **Phase 4 — Responsive, Interaction & Accessibility Refinement:**
  - Implement chosen carousel mechanics (native scroll-snap or centered loop), lazy `<img>` poster swap on Play, `44×44 px` coarse-pointer targets, `prefers-reduced-motion`, keyboard focus rings across light/dark bands, and `320–1440 px` layout hardening.
- **Phase 5 — Multi-Layer Validation:**
  - Side-by-side visual screenshots vs. `executive-v5` at all 7 widths (`320, 375, 390, 430, 768, 1024, 1440 px`).
  - Functional regression checks (Play/Pause/Seek/Mute/CC/Fullscreen on all 5 videos, single-play rule, IO pause-on-exit, mobile menu focus return, zero video bytes pre-Play).
  - Automated + manual WCAG 2.2 AA audit (contrast, keyboard-only traversal, screen reader check, 200%/400% zoom reflow).
  - Real Lighthouse + Chrome DevTools throttled-4G network audit verifying `≤ 500 KB` initial transfer, `≤ 1.5 MB` total, `≤ 30 KB` gzipped JS, `CLS ≤ 0.1`, plus **real physical iPhone Safari & Android Chrome testing**.

---

## 23. Open questions and decisions requiring user approval

Before authorizing implementation of `hrportalwebsite/review/nordic-executive-v1/`, please confirm your decision on these **7 items**:

1. **Floating Gallery mechanics (v5 vs. Proposal conflict):**
   - **Option A (Recommended):** Native CSS horizontal scroll-snap inside a centered Ice Blue tray—shows **2 crisp cards + 3rd peek** on `≥ 1360 px`, 1 card + wide peek on `768–1359 px`, silky native iOS/trackpad momentum, **no infinite looping** (Prev/Next disable at ends).
   - **Option B:** Retain Executive v5’s **centered infinitely looping transform carousel** (1 active card centered + dimmed symmetric left/right peeks) restyled inside the Ice Blue tray.
2. **Colour calibration for WCAG AA & visual depth:**
   - Approve adding **Nordic Ink `#1A2D3E`**, tuning secondary text to **`#3F586E`**, adding **Deep Pine `#3D6152`**, and using **Deep Slate `#263B4D`** for the Contact band (while keeping Soft Nordic, Soft Natural, and restrained Pearl `#F4F1EB` accents)?
3. **Balanced Hybrid Hero visual & mobile handling:**
   - Which existing authentic Star screen from `assets/Screenshot_2026-06-07-*.jpg` (or a Star clip frame not used in Card 1) should anchor the right side of the Hero—and on mobile (`<768 px`), prefer a **compact cropped preview (`~260 px` tall)** or **text-only Hero on small phones** so playable Star cards appear immediately below?
4. **Font family choice (self-hosted WOFF2, free OFL):**
   - **Option A (Recommended for distinction + zero surprise):** **Manrope Variable** (self-hosted, re-tuned to lighter Stratus display weights `450–500` instead of v5’s heavy `650`).
   - **Option B (Closer to Sunrise Robotics):** **Geist Variable** or **Inter Variable** (self-hosted, crisp Swiss-tech precision).
5. **Minor copy refinements (preserving verbatim Vision & Mission):**
   - Approve **removing the duplicate CEO bio sentence** from the dedicated Consultancy section (already prominent in `Meet Boulevard Cosmos`)?
   - Approve **qualifying the Trust 4-step flow** (`Ask → Prepare → Confirm → Record`) so it explicitly refers to *governed workplace actions* (rather than every Q&A lookup)?
   - Confirm whether Clip 4 stays titled **"Security safeguards"** (as in v5) or changes to **"Built-in safeguards"** (as in Proposal 12.1).
6. **Poster & Garry image optimization inside `nordic-executive-v1/`:**
   - Approve generating lightweight WebP poster variants and `560w`/`840w` Garry WebP variants inside `nordic-executive-v1/media/` (leaving all original assets in `assets/` and `review/shared/` untouched) so initial transfer stays well under `500 KB`?
7. **Folder naming:**
   - Confirm `hrportalwebsite/review/nordic-executive-v1/` as the target review folder name when implementation is authorized.
