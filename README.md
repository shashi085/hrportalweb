# Star — public marketing site

The public website for Star, served at **https://www.boulevardcosmos.com**.

It is a static site: two hand-written HTML pages, a stylesheet and two small scripts. There
is no build step, no framework and no bundler — open `index.html` in a browser and you are
looking at production.

## What it contains

| File | Purpose |
|---|---|
| `index.html` | The landing page: features, how-it-works, an interactive chat demo, and a contact/demo-request section |
| `architecture.html` | A public-facing architecture overview of the platform |
| `assets/styles.css` | Site styles, layered on top of Tailwind (loaded from the CDN, not compiled) |
| `assets/chat-simulator.js` | The scripted chat demo on the landing page |
| `assets/architecture.js` | Interactive behaviour for the architecture diagram |
| `assets/brand/` | Logos and brand imagery |
| `assets/Screenshot_*.jpg` | Product screenshots from the mobile app |
| `CNAME` | The custom domain for GitHub Pages: `www.boulevardcosmos.com` |

## Important: this site does not talk to the backend

**The chat demo is a simulation.** `assets/chat-simulator.js` replays scripted responses; it
makes no network call to the Star API, holds no credentials, and cannot reach tenant data.
The only external endpoints the page uses are the Tailwind CDN and a Tally form for demo
requests.

That is deliberate. The marketing site is public and unauthenticated, so it is kept strictly
separate from the application: no API base URL, no tokens, nothing to leak. If the demo ever
needs to call the real backend, that becomes a security decision, not a front-end change.

## Running it locally

```bash
# from hrportalwebsite/
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static file server works. There is nothing to install.

## Deployment

GitHub Pages, from the repository's default branch — pushing to `main` publishes the site.
There is no CI workflow; the `CNAME` file is what binds the custom domain. DNS for
`www.boulevardcosmos.com` must point at GitHub Pages for it to resolve.

Repository: `https://github.com/shashi085/hrportalweb.git` — **separate from the application
repositories**, so a website change can never affect the running product.

## Relationship to the rest of the platform

| Component | Repository | Audience |
|---|---|---|
| **This site** | `hrportalweb` | The public |
| Star backend | `hrportalbackend` | Internal — the API, AI and data layer |
| Web admin SPA | `hrportalbrowser` | Authenticated admins |
| Mobile app | `hrportalfrontend` | Authenticated employees |

Screenshots here come from the mobile app. When the product's UI changes materially, the
screenshots in `assets/` are the thing most likely to go stale.
