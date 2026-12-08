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
  `#787878`; a light/dark mode switch (remembered per visitor); a fixed
  four-column header of grey label / bold value pairs; a giant serif name;
  a centred serif statement; a numbered work index with a hover preview.
- **Responsive:** on phones and portrait tablets the giant name stacks
  ("Lucia" over "Scott") and fills the width; the hero tile always sizes to
  the space left between the header and the name, so the two never overlap
  on wide, short or landscape screens.
- **Selected work:** four large rounded modules, two per row (one column on
  phones), each with a two-line heading and a media panel. Listed in
  `featured` at the top of `build-editorial.mjs`.
- **Other work:** a sideways-scrolling carousel of smaller rounded images
  after the impact figures, listed in `otherWork`.
- **Images and videos:** put files in `versions/editorial/media/`, then point
  a module at one (`media: "media/onboarding.mp4"`, optional `poster`) or
  add a carousel slide (`{ image: "media/shot.jpg", alt: "…" }`) and rebuild.
  Videos play muted on a loop while on screen. Until a file is added (or if
  a name is mistyped — the build warns) the phone mockups are shown.
- **Case studies:** "Push Opt-in Onboarding" is folded into "Onboarding
  Personalisation" as its first phase (old links redirect), so this design
  has nine case-study pages. Only the editorial pages change — `data/site.mjs`
  and the original site keep all ten.
- **Grid:** 15 columns in vw units (1.39vw margins and gutters).
- **Type:** Newsreader (light, optical sizes) for display and Inter Tight for
  UI — both SIL OFL and self-hosted in `versions/editorial/fonts/`. They are
  free stand-ins for **Merchant Extra Light** and **PP Neue Montreal**: if you
  license those, add `@font-face` rules named `"Merchant"` /
  `"PP Neue Montreal"` and the font stacks in
  `versions/editorial/css/editorial.css` will use them first.
- **Files:** `build-editorial.mjs` (templates + editorial-only copy such as
  the header location, about statement, contact blurb and short work-index
  labels), `versions/editorial/css/editorial.css`,
  `versions/editorial/css/mockups.css` (the phone mockup styles, copied from
  `css/styles.css`), `versions/editorial/js/editorial.js` (theme, line
  reveals, hover previews, scroll-spy, mobile menu).

## Choosing the homepage (swap any time)

**`live-site.json`** decides which design visitors see at the site root. Edit
the one word and commit to `main` (the GitHub web editor is fine); the deploy
workflow republishes in about a minute. Nothing else changes, and the other
design stays online:

| `"homepage"` | At `/portfolio/` | The other design |
| --- | --- | --- |
| `"original"` (default) | the original site | editorial at `/portfolio/versions/editorial/` |
| `"editorial"` | the editorial design | original at `/portfolio/original/` |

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
