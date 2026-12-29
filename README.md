# Lucia Scott — Portfolio

A responsive product-design portfolio built to match the Figma template
[**PORTFOLIO-SITE**](https://www.figma.com/design/eFnDGsopk26njJBB0JTWbl/PORTFOLIO-SITE?node-id=7-1352)
— same 8-column grid, colours, and typography (sizes + weights transcribed
from the source file). Case study content is drawn from the eight
VoucherCodes case studies.

## What's here

- **`index.html`** — the homepage: sticky nav, `Lucia Scott` hero + bio, eight
  case-study cards (full-width cards carry device mockups, half-width cards are
  text tiles — mirroring the template's rhythm), a stats band, a testimonial,
  and the footer.
- **`work/*.html`** — a detail page per case study (overview, problem, process,
  outcome + metrics table, reflections, prev/next paging).
- **`css/styles.css`** — design tokens + homepage styles.
- **`css/case-study.css`** — detail-page styles.
- **`js/main.js`** — scroll-spy nav highlighting + reveal-on-scroll (progressive
  enhancement; the site is fully readable with JS disabled).

Everything is **static HTML/CSS/JS** — no framework, no runtime dependencies.
Open `index.html` in a browser, or deploy the folder to any static host
(GitHub Pages, Netlify, Vercel, S3…).

## Editing content

All copy lives in one place: **`data/site.mjs`**. Edit it, then regenerate the
pages:

```bash
node build.mjs
```

This rewrites `index.html` and every `work/<slug>.html` from the data + the
templates in `build.mjs`. Add a case study by appending an object to the
`caseStudies` array (`layout: "full"` gives it device mockups; `"half"` makes it
a text tile). No build tooling or `npm install` required — plain Node ≥ 18.

## Design variants

`node build-variants.mjs` generates a small gallery of accent-color variants
for side-by-side comparison — layout, grid, and typography are untouched in
every variant; only the site's sole interactive accent (`--red` in
`css/styles.css`: the brand mark, nav/footer/card hover states) changes.
Output goes to `versions/<slug>/` (a full copy of the site per variant) plus
a `versions.html` gallery page at the repo root linking to each one,
including the default. Add or edit variants in the `variants` array at the
top of `build-variants.mjs`.

## Editorial variant (a second design)

A separate redesign lives in **`versions/editorial/`**. The original site
above is untouched; both read the same case studies from `data/site.mjs`.

```bash
node build-editorial.mjs   # writes versions/editorial/index.html + work/<slug>.html
```

- **Look:** warm off-white `#ecebeb`, near-black `#161310`, grey labels
  `#787878`; a fixed header nav (Index, Work, About, Contact) spread one
  link per column across the page; a giant serif name;
  a centred serif statement; a numbered work index with a hover preview.
- **Grid:** 15 columns in vw units (1.39vw margins and gutters).
- **Type:** Newsreader (light, optical sizes) for display and Inter Tight for
  UI — both SIL OFL and self-hosted in `versions/editorial/fonts/`. They are
  free stand-ins for **Merchant Extra Light** and **PP Neue Montreal**: if you
  license those, add `@font-face` rules named `"Merchant"` /
  `"PP Neue Montreal"` and the font stacks in
  `versions/editorial/css/editorial.css` will use them first.
- **Files:** `build-editorial.mjs` (templates + editorial-only copy such as
  the status line, about statement, contact blurb and short work-index
  labels), `versions/editorial/css/editorial.css`,
  `versions/editorial/css/mockups.css` (the phone mockup styles, copied from
  `css/styles.css`), `versions/editorial/js/editorial.js` (line
  reveals, hover previews, scroll-spy).

### Editorial — Visual (a variant of the editorial design)

**Type (since 23 Dec):** all text is Gill Sans, set as `--gill` in
`versions/editorial-visual/css/visual.css`. Gill Sans is licensed (Monotype),
so it isn't hosted: Macs and iPhones have it built in, and Windows has
"Gill Sans MT" with Microsoft Office. Everyone else gets Cabin (SIL OFL,
self-hosted). The phone mock-ups keep Inter Tight, since they show the app.

`versions/editorial-visual/` is the editorial design with the numbered work
index swapped for large visual case-study cards: a two-line title (Oswald 600
name, Instrument Serif result — both SIL OFL, self-hosted in its `fonts/`)
over a wide panel of phone screens. `node build-editorial.mjs` writes both
designs. Its `css/editorial.css`, `css/mockups.css`, `js/editorial.js` and
shared fonts are copied from `versions/editorial/` on every build, so edit
them there; the card styles live only in `versions/editorial-visual/css/visual.css`.

The intro sits at the top of the home page, in a narrow column lined up under
"Index" (at 680px wide and below it runs the full width under the header). It replaces the
large centred About statement, so the "About" link leads to it. The case-study
cards start straight under "lucia" (the "Selected Work" label is visually hidden).

Its giant name is "lucia", saved as an SVG: `assets/name-lucia.svg` fills the
width at the bottom of the first screen. ("scott" used to sit under it, just
below the fold; it was taken out, but some folders still keep their
`name-scott.svg` in case it comes back.) The build inlines the SVG, so it takes
the text colour set in `css/visual.css` (poster blue, #171bdd). If "lucia" is
too tall to leave the phone at least 42% of the screen, the phone floats over
the top of the letters. The first screen is always exactly the window's height, so "lucia"
sits on the bottom edge at any height; when a short window pushes it up under
the intro text, it fades from blue to off-white (#f6f6f4) in step with how far
it runs under it (the phone overlapping it doesn't count) (js/editorial.js sets --fade).

**Name versions** — the same page with different lettering, each in its own
folder (only its `assets/name-lucia.svg` differs; listed in `NAME_VERSIONS` in
`build-editorial.mjs` and in the `versions.html` gallery):

| # | Folder | Lettering |
|---|---|---|
| Script | `versions/editorial-visual/` | Hand lettering traced from a specimen, letters linked |
| 1 | `versions/editorial-visual-abra/` | Abra — stand-in Anton (OFL), lowercase |
| 2 | `versions/editorial-visual-djore/` | Djore — stand-in Marcellus (OFL), capitals |
| 3 | `versions/editorial-visual-ashcroft/` | Ashcroft Black — stand-in Alegreya Sans Black (OFL), lowercase |
| 4 | `versions/editorial-visual-maru/` | GT Maru Mega — stand-in Bagel Fat One (OFL), capitals |
| 5 | `versions/editorial-visual-meat/` | Meat (HVNTER) — capitals traced from a specimen image |
| 6 | `versions/editorial-visual-odd/` | Odd Font (Odd Hyphen Studio) — capitals traced from a specimen image |
| 7 | `versions/editorial-visual-maru-2/` | GT Maru — "Lucia" as set in Figma (capital L), exported from Figma as outlines |
| 8 | `versions/editorial-visual-poster-lucia/` | City-poster font (unnamed, ©2025) — "Lucia" traced from an image, with the leaning L alternate from its character sheet |
| 9 | `versions/editorial-visual-poster-lucia-scott/` | Same font — "Lucia Scott" on one line, with the leaning L and the larger S alternates |
| 10 | `versions/editorial-visual-6tm/` | Serif-italic display capitals (unnamed, from the 6TM magazine specimen) — "LUCIA" traced, as the specimen has capitals only |

Abra, Djore, Ashcroft and GT Maru are commercial fonts (Ashcroft and GT Maru were
only available as trials), so each version uses the closest free font, set as
outlines. To use a real font once it's licensed, set the two words in it as SVG
outlines and replace that folder's `name-lucia.svg` / `name-scott.svg`.

## Choosing the homepage (swap any time)

**`live-site.json`** decides which design visitors see at the site root. Edit
the one word and commit to `main` (the GitHub web editor is fine); the deploy
workflow republishes in about a minute. Nothing else changes, and the other
design stays online:

| `"homepage"` | At `/portfolio/` | Everything else |
| --- | --- | --- |
| `"original"` | the original site | versions at `/portfolio/versions/<name>/` |
| `"editorial"` | the editorial design | original at `/portfolio/original/`; versions at `/portfolio/versions/<name>/` |
| `"editorial-visual-6tm"` (live since 29 Dec) | Editorial — Visual, 6TM italic name | original at `/portfolio/original/`; versions at `/portfolio/versions/<name>/` |
| `"editorial-visual"` | Editorial — Visual, hand-lettered name | original at `/portfolio/original/`; versions at `/portfolio/versions/<name>/` |

Whichever design is the homepage, every version keeps its own address under
`/portfolio/versions/` and the gallery stays at `/portfolio/versions.html`.

`publish.mjs` does the assembling (into `_site/`, which is what gets
deployed); run `node publish.mjs` locally to preview either arrangement.

## Preview locally

```bash
npx http-server -p 8123 -c-1      # then open http://127.0.0.1:8123
```

## Typography note

The template uses **Apple Garamond** (a proprietary Apple typeface, not
available on the web) for the serif and **Instrument Sans** for the sans.

- `Instrument Sans` loads from Google Fonts — an exact match.
- For the serif, the CSS variable `--serif` prefers `"Apple Garamond"` first
  (used automatically if the viewer has it installed or you self-host it) and
  falls back to **EB Garamond** from Google Fonts — the closest freely-available
  Garamond — so the site renders consistently everywhere. To use the licensed
  Apple Garamond, self-host the font files and add an `@font-face` rule; no other
  changes are needed.

Type sizes, weights, letter-spacing and the colour palette
(`#edf1f0`, `#787878`, `#474747`, `#585858`, `#6a6a6a`, black, red mark) are
taken directly from the Figma file.

## Device mockups

The app screens shown inside the phone frames are lightweight, illustrative
recreations built in HTML/CSS (the Figma template's raster screenshots aren't
redistributed here). Swap in real product screenshots by replacing the
`phoneScreen()` markup in `build.mjs`, or drop `<img>` tags into the
`.card__stage` if you'd rather use images.
