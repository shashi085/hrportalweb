# Boulevard Cosmos review versions: design systems (v1)

Three independent homepage prototypes for CEO review. Each lives in its own folder with its own
`index.html`, `styles.css` and (where needed) `script.js`. None is linked from the live site.

| Version | Folder | Intended URL (after approval) |
|---|---|---|
| A. Executive Premium, "The Boulevard" | `review/executive-v1/` | `https://www.boulevardcosmos.com/review/executive-v1/` |
| B. Modern AI Studio | `review/ai-studio-v1/` | `https://www.boulevardcosmos.com/review/ai-studio-v1/` |
| C. Contemporary Editorial | `review/editorial-v1/` | `https://www.boulevardcosmos.com/review/editorial-v1/` |
| C v2. Contemporary Editorial, refined (preferred foundation) | `review/editorial-v2/` | `https://www.boulevardcosmos.com/review/editorial-v2/` |
| A v2. Executive Premium, refined (current preferred foundation) | `review/executive-v2/` | `https://www.boulevardcosmos.com/review/executive-v2/` |

## Versioning rules

- A reviewed version is never edited. A revision is a new folder: `executive-v2/`, and so on.
- `review/shared/player-v1.js` and `player-v1.css` belong to the v1 pages. A later version that needs
  player changes gets `player-v2.*` rather than editing v1.
- Every review page carries `<meta name="robots" content="noindex, nofollow">`. The site has no
  sitemap or robots.txt today, so there is nothing to exclude them from.
- Exception, approved before publication: the QA bug fixes (shared player, A v1 header, C v1 and
  C v2 sticky bar) and the small-screen section menus in A v1, B v1 and C v1 were made in place,
  because none of these versions had been published yet.
- Unlisted is not private. These pages hold only public company information and demonstration data.

## Shared, verified media

| File | Facts |
|---|---|
| `assets/videos/boulevard-cosmos-intro.webm` | 1:11.6, 1920×1080 (16:9), 30 fps, VP9 + Opus mono, 8.7 MB. On-screen captions are burned into the picture. No caption or transcript file. |
| `assets/videos/star-demo.webm` | 4:09.6, 1920×1080 (16:9), 24 fps, VP9 **with alpha** + Opus stereo, 14.0 MB. During the phone recordings everything outside a centred column (x 717–1202, 25.3% of the width) is fully transparent; the slides are opaque. Narrated. No caption, transcript or chapter file. |
| `review/shared/media/*-poster-*.jpg/png` | Poster frames taken from the two videos themselves (intro at 0.6 s, 2.5 s and 12.5 s; Star demo at 2 s, and at 40 s with its alpha intact). |
| `review/shared/media/alpha-probe.webm` | 804-byte transparent VP9 clip. The player draws it to a canvas to learn whether this browser renders VP9 alpha. |
| `review/shared/media/garry-042-tablet.webp`, `garry-014-thinking.webp` | Copied unchanged from `Garry_Design_Library/web_optimized/` (#042 and #014). Both have clean alpha. |

GitHub Pages limits: 100 MB per file (50 MB warning), 1 GB per site, about 100 GB a month of bandwidth.
Both videos together are 22.7 MB, so direct hosting fits. Nothing beyond the 804-byte probe downloads
until someone presses play (`preload="none"`), and only one video plays at a time.

## Shared player behaviour (all versions)

- Native `controls` stay in the markup as a fallback; the script replaces them with a styled bar
  **below** the picture (play/pause, time, seek, mute, volume, full screen), so no control covers the
  intro's burned-in captions. Keyboard: K toggles, M mutes, F full screen, arrows seek on the slider.
  After clicking the picture, Space plays/pauses and the arrow keys jump 5 s. Shortcuts are ignored
  while Cmd, Ctrl or Alt is held, so browser shortcuts such as Cmd/Ctrl+F still work.
- On players under 400 px wide (phones) the seek bar takes its own full-width row above the
  buttons, so every control fits down to a 320 px screen. The start button never grows wider than
  the player; its label wraps instead.
- No autoplay, and audio only on a click. Reduced motion is respected.
- Aspect ratios are preserved; nothing is stretched or cropped.
- Star demo "Phone view" (on players narrower than 720 px): while the transparent margins are
  showing, the frame zooms onto the phone column; the slides always show in full. The player reads a
  32×18 copy of the frame to decide, so it only ever crops empty margin. It is offered only where
  zooming actually enlarges the phone column, so not on landscape phones, and it re-checks the
  framing when the video is paused and then toggled or seeked.
- If the browser draws VP9 alpha as black, `html[data-video-alpha="no"]` switches each Star stage to
  a deliberate dark frame.

## Vision and Mission (CEO-approved, all versions)

Both statements are reproduced verbatim, character for character, including the absence of a final
full stop. They sit directly after the company film and before the Star showcase in all three
versions, and each page's navigation gains a "Vision" link to them. They are presented as Boulevard
Cosmos' own statements, never attached to Star or Garry, and no product claim or metric is derived
from them. The earlier mission lines paraphrased from the intro film were removed so that the
official Mission is the only one on each page; in C, the official Vision also replaces the earlier
"Turn human intelligence into competitive advantage" pull quote.

| Version | Presentation |
|---|---|
| A | An inscription on white paper: a 3-column label ("Our vision", marked with the logo's gold star point) beside a 9-column statement. The Vision is set in Archivo at display scale (`clamp(1.875rem → 3.375rem)`, wdth 110, navy, max 24ch). The Mission follows under a hairline rule at reading size (`clamp(1.1875rem → 1.5rem)`, ink). |
| B | Split composition: the Vision in the condensed display cut across seven columns (`clamp(2rem → 3.6rem)`, opsz 96, wdth 88), and the Mission in a sky-blue 28 px panel across five, using the same shape language as the tour panels. Stacks on tablet and mobile. |
| C | Its own paper spread: the Vision set as the issue's cover line in Gloock (`clamp(2.2rem → 5.25rem)`) with hanging gold quotation marks, and the Mission as a Source Serif standfirst beneath an ink rule, each with a meadow-green margin label. |

## Reference patterns adapted (all MIT)

Velora UI (MIT, © 2026 Aigars Silkalns, no attribution required) and Page UI (MIT, © 2024 Shipixen)
were read from source. Nothing was installed or copied verbatim; the ideas were rebuilt in plain CSS and JS.

| Pattern | Source | Used in |
|---|---|---|
| Navbar that compacts into a floating pill after 80 px of scroll | Velora `resizable-navbar` | B |
| Container scroll tilt (rotateX to flat as it enters) | Velora `container-scroll` | B, the company film |
| Animated beam along a curve between nodes | Velora `animated-beam` | B, approach diagram |
| Pill-style tabbed tour; tab list beside a media panel | Velora `features-tabs`, Page UI `LandingProductTour` | B |
| Floating cards beside a phone, hidden on small screens | Velora `hero-split-phone` | B, notes behind the transparent demo |
| Step connector, horizontal on desktop and vertical on mobile | Velora `features-steps` | A, B |
| Sticky scroll split into equal bands, inactive items dimmed | Velora `sticky-scroll` | C |
| Giant stroked wordmark footer | Velora `footer-wordmark` | A |
| Text and video split on a 12-column grid; centred video beneath text | Page UI `LandingPrimaryVideoCtaSection`, `LandingProductVideoFeature` | A, B, C |
| Poster with play overlay and `playsInline` | Page UI `VideoPlayer` (rebuilt without its controls bug and its empty captions track) | all |

Deliberately not used: aurora, meteors, glow blobs, shimmer and rainbow buttons, logo clouds,
testimonial blocks, stat counters (there are no customers or metrics to show).

---

## A. Executive Premium: "The Boulevard"

**Idea:** a measured, architectural company. The company film is screened in a navy room; the Star
demo plays on a lit porcelain stage whose colonnade shows through the video's transparent margins.

- **Colour (committed navy):** porcelain `#F3F5F8`, paper `#FFFFFF`, navy `#0F2A5F`, navy-deep
  `#0A1D44`, ink `#0D1A33`, slate `#4F5B73`, rule `#D5DBE5`, gold `#D9A82E` (only the orbit's star
  point, the film's progress line and the contact button), green `#3C8F3A` (status dots only).
  Text on navy: `#EEF2F9` and `#AFBCD6`.
- **Type:** Archivo variable (Google Fonts, OFL). The width axis carries the voice: display at wdth
  112–125, wght 600–650; text at wdth 100, wght 400. Hero `clamp(2.75rem → 5.75rem)`, line-height
  0.98, tracking −0.028em. H2 `clamp(2rem → 3.5rem)`. Body 17px / 1.65.
- **Grid:** 12 columns on a 1176 px measure, 24 px gutters (16 px on mobile). Asymmetric spans
  (8 + 4, 6 + 5, 7 + 5). Sections use `clamp(5rem → 9.5rem)` of vertical space.
- **Navigation:** sticky porcelain bar with a hairline rule, logo and expanded wordmark at left,
  quiet links, square navy "Request a demo". Under 1024 px the links give way to a "Menu" button
  that opens a porcelain panel of sections plus the demo button and email; under 560 px the bar
  shows only the logo, wordmark and Menu.
- **Hero:** typographic only. The headline is left-aligned, with a ruled index (Star, Garry, HR
  consultancy) at the right. The logo's orbit is drawn across the bottom once on load, ending at the
  gold star point.
- **Company film:** full-bleed navy "screening room" with a faint colonnade, the film inside a matted
  frame, the play button set clear of the logo in the poster, and a gold progress line.
- **Star demo:** white theatre with a porcelain stage. During the phone recordings the colonnade and
  a soft floor light show beside the phone. Below the demo is a ruled four-column list of what the
  demonstration covers.
- **Textures:** colonnade verticals only (navy room and Star stage); no gradients as decoration.
- **Buttons and links:** 2 px radius, solid navy or gold; text links underlined with an offset rule.
- **Motion:** one moment (the orbit draws, 2.2 s ease-out). Everything else is still.
- **Star and Garry:** one Garry render (#042), large, beside the Star introduction with a soft contact
  shadow. Garry appears nowhere in the corporate sections.

## B. Modern AI Studio

**Idea:** a bright studio where the product works on screen. Boulevard Cosmos leads, the film sits in
a committed cobalt panel, and Star is shown doing real tasks taken from the demo.

- **Colour (white plus one committed blue):** white `#FFFFFF`, mist `#F5F8FD`, sky `#E7EEFC`,
  powder `#CCDBF6`, blue `#2350E6`, blue-600 `#1B41C4`, blue-deep `#0F2580`, ink `#0E1B3D`, slate
  `#4A5878`, line `#DCE4F2`, gold `#F2C230` (one note marker). Text on blue: `#FFFFFF` and `#E8EEFF`.
- **Type:** Bricolage Grotesque variable (Google Fonts, OFL), using the opsz, wdth and wght axes.
  Display is condensed (wdth 86–90) at opsz 96, wght 640–660, tracking −0.034 to −0.04em; hero
  `clamp(3rem → 6.25rem)`. Text at automatic optical size, 17px / 1.6.
- **Grid:** 12 columns on a 1200 px measure, 24 px gutters; single column under 760 px.
- **Shape:** 32 px panels, 18–28 px media and cards, pill buttons and tabs.
- **Navigation:** full-width bar that becomes a floating, blurred white pill after 80 px of scroll.
  Links get a sky-blue hover pill. Up to 1080 px a pill-shaped "Menu" button opens a rounded white
  card under the bar with the sections, demo button and email; under 560 px the demo button moves
  into that card.
- **Hero:** a condensed headline at left with its supporting paragraph and two pill actions at right,
  leading straight into the cobalt film panel.
- **Company film:** a cobalt panel with diagonal stripes that echo the film's own graphics. It tilts
  flat as it scrolls into view (Chrome and Edge; static elsewhere). The play button is a white pill.
- **Star:** an introduction with Garry (#042), then a tabbed tour (leave, personalised assistance,
  policy questions, safeguards) whose panels reproduce real exchanges from the demo, labelled as
  demonstration data.
- **Star demo:** a lit cyclorama. The poster is the transparent phone frame, so the stage and two
  annotation cards show beside it. The cards sit behind the video: they appear through the transparent
  margins during the phone recordings and hide behind the slides.
- **Textures:** diagonal stripes on blue panels only.
- **Buttons:** pill, solid blue / white / outlined; a small lift on hover and a press scale.
- **Motion:** nav morph, film tilt, one beam pass along the approach diagram, tab cross-fade. All
  off under reduced motion.
- **Star and Garry:** one Garry render (#042) at the head of the Star section. The approach diagram
  shows Garry as a node; there is no mascot in the corporate sections.

## C. Contemporary Editorial

**Idea:** the company as a publication. A masthead wordmark, a cover story for the film, an essay with
margin notes, a sticky "three disciplines" spread, and the demo presented as a captioned figure.

- **Colour (full palette in whole spreads):** paper `#F2F4F6`, white `#FFFFFF`, navy `#12285C`,
  meadow `#276B34`, gold `#F0C02F`, ink `#111A2E`, grey `#535D70`, rule `#CBD2DC`. Colours own entire
  sections (navy cover, meadow Star spread, gold contact); they are never scattered as accents.
- **Type:** Gloock (display, upright only, OFL) and Source Serif 4 (text with optical sizes, OFL).
  The masthead (`clamp(4.2rem → 16.5rem)`) and the word "Star" (`clamp(7rem → 21rem)`) are set as
  images of type because the brief asks for large-scale typography; every other heading stays at or
  under 6rem. Body 18px / 1.7, measure under 65ch.
- **Grid:** 12 columns on a 1240 px measure, 28 px gutters (18 px on mobile). Asymmetric spans: 3 + 9
  opening, 8 + 4 cover, 4 + 8 essay, 7 + 5 sticky spread and Star.
- **Navigation:** a slim sticky bar (logo, section names, "Contact") above a non-sticky masthead and a
  double rule carrying the logo's own tagline. On phones (760 px and under) a gold-underlined
  "Contents" button opens the same table-of-contents panel as C v2.
- **Hero:** masthead wordmark ("Boulevard" left, "Cosmos" right), then the statement set across nine
  columns with a short aside in the margin.
- **Company film:** a navy cover. The film bleeds to the left edge of the window and is never
  cropped. The poster is the founder frame; the play button waits in its plain blue area, clear of
  the portrait and the burned-in captions. The caption reads "Figure 1".
- **Star demo:** a white plate with the logo's orbit (two ellipses, navy and green nodes, gold star)
  drawn behind the film; it shows through the transparent margins. The caption reads "Figure 3".
  Below it, a four-part contents list quotes the employee questions from the demo.
- **Textures and graphics:** the orbit drawing, drop cap, double rules and figure captions. No photos
  beyond the company's own video frames.
- **Buttons:** square navy button; text links underlined in gold.
- **Motion:** one load moment (the masthead rises) and the sticky-scroll cross-fade.
- **Star and Garry:** Garry (#014) as a captioned portrait in the meadow spread ("Figure 2"), and a
  three-question interview about what Garry does and will not do.


## C v2. Contemporary Editorial, refined (`review/editorial-v2/`)

Built from a copy of `editorial-v1`, which stays unchanged. It uses the same shared media and the
frozen `player-v1.js` / `player-v1.css`, and has its own `index.html`, `styles.css` and `script.js`.

| Area | v2 change |
|---|---|
| Hero | The headline is kept. A standfirst now states the combination (enterprise HR advisory plus practical AI), and an advisory / technology pair beneath it explains each side in one sentence. Two text links: the film and the demonstration. |
| Positioning | The Vision and Mission are unchanged and verbatim. A third row, "Where we are today", separates ambition from the present: HR consultancy is offered now, Star is in pre-production, and the demonstration shows its current capabilities. The Star standfirst says the capabilities on the page are the ones shown in the recording. |
| Navigation | Desktop: section links, "Contact" and a square navy "Request a demo". Under 1081 px: logo, "Request a demo" and a serif "Contents" button underlined in gold. It opens a table of contents set in Gloock with the email address and the demo link (Escape, a link, or a click outside closes it; focus returns to the button). |
| Star demo | Three margin notes, adapted from B's cards and set as editorial marginalia (a rule, an orbit-coloured node, one sentence). They sit behind the transparent film, so they read beside the phone recordings and hide behind the slides. The poster is now the transparent phone frame, so the notes, orbit and phone read before playback. Each note restates something the recording shows. The notes are hidden under 1081 px and when the browser cannot draw alpha. |
| Transitions | Every neutral spread now shares one paper ground (v1 alternated paper and white), separated by hairlines rather than colour flips. The navy cover lost some empty space above the film. Navy, meadow and gold remain whole spreads, each bordered by paper. |
| Legibility | Inactive approach items are no longer faded with opacity (about 2:1 contrast in v1). They use grey type at 5:1 or better, and the active item gains a gold rule. The masthead animation now ends with no clipping (negative insets). Captions, notes and the colophon go up to 15–16 px, and supporting text is darker. |


## A v2. Executive Premium, refined (`review/executive-v2/`)

New build guided by executive-v1, which stays unchanged. It uses the shared media and the frozen
`player-v1.*`, and has its own `index.html`, `styles.css` and `script.js`.

- **Colour:** warm white `#FAF9F6` (page), porcelain `#F1F3F6`, pale blue `#E7EDF5`, line `#DEE3EA`,
  navy `#0F2A5F` / `#0A1D44`, ink `#101B30`, blue-gray `#556179`. Gold `#D4A72C` and green
  `#3C8F3A` appear only as the logo's star point and orbit nodes. Navy owns two spreads: the vision
  and mission, and the contact close.
- **Type:** Manrope variable (Google Fonts, OFL), one family. Hero `clamp(2.375rem → 4.125rem)`
  (38–66 px), section titles `clamp(1.875rem → 2.75rem)` (30–44 px), body 17 px / 1.7 (16 px on
  mobile), vision `clamp(1.5rem → 2.375rem)` / 1.32, mission 17–20 px / 1.7.
- **Grid:** 12 columns on a 1176 px measure, 24 px gutters (16 px under 760 px). Header 72 px
  (64 px on mobile).
- **Shape:** 8 px buttons, 10 px demo notes, 6 px frames; hairlines rather than boxes.
- **Company film:** opens the page in a white architectural frame on a porcelain band with
  colonnade verticals. The logo's orbit (ellipse, navy and green nodes, gold star point) is drawn
  once around it on load.
- **Star:** a porcelain section with Garry (#042) and his caption, then four capabilities that
  quote the employee questions from the demo, then the theatre. The theatre uses the transparent
  phone poster and three margin notes behind the film (adapted from B, restyled), hidden under
  1024 px.
- **Navigation:** a sticky warm-white bar that gains a hairline on scroll. Under 1024 px, a "Menu"
  button opens a panel with every section plus the demo link and email (Escape, a link, or a click
  outside closes it). Under 520 px the header demo button moves into the menu.
- **Motion:** only the orbit drawing; off under reduced motion.
