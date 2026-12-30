// ---------------------------------------------------------------------------
// Static site generator for the "editorial" design variant of the portfolio.
//   node build-editorial.mjs   ->   writes versions/editorial/index.html
//                                   + versions/editorial/work/<slug>.html
//
// A second, standalone design of the same portfolio: a 15-column vw
// grid, a light display serif (Newsreader, standing in for Merchant) paired
// with a tight grotesk (Inter Tight, standing in for PP Neue Montreal), and a
// warm off-white / near-black palette with a light/dark mode switch.
//
// The original site (index.html, work/, css/, js/ — built by build.mjs) is
// left untouched. Both designs read the same case-study content from
// data/site.mjs, so edits there flow into both after a rebuild.
//
// The folder is self-contained (only relative links, its own copy of the
// mark image), so publish.mjs can serve it either at /versions/editorial/
// or as the homepage — see live-site.json.
// Pure Node, no dependencies.
// ---------------------------------------------------------------------------
import { readFileSync } from "node:fs";
import { writeFile, mkdir, copyFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { site, caseStudies, redirects, featured } from "./data/site.mjs";
import { phoneScreen, redirectPage } from "./build.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const EDITORIAL = join(ROOT, "versions", "editorial");

// Designs this script writes. Both share every template below; "cards" swaps the
// home page's numbered work index for large visual case-study cards.
//   editorial         → versions/editorial/        (numbered work index)
//   editorial-visual  → versions/editorial-visual/ (visual cards + a hand-lettered
//                       name, inlined from its assets/name-*.svg: "lucia" edge to edge
//                       at the bottom of the first screen, "scott" stacked under it
//                       just below the fold; its css/js/fonts
//                       are copied from versions/editorial/ on every build, except
//                       css/visual.css and its two extra fonts, which live only there)
// Name versions of Editorial — Visual: same page, different lettering for the
// giant name ("lucia" only). Each folder holds its own assets/name-lucia.svg;
// everything else (css/visual.css, fonts) is copied from versions/editorial-visual/.
// The font versions use free stand-ins until the real fonts are licensed.
export const NAME_VERSIONS = [
  { dir: "editorial-visual", label: "Script", note: "Hand lettering, traced from a specimen, linked letters." },
  { dir: "editorial-visual-abra", label: "1 · Abra", note: "Abra (stand-in: Anton), lowercase." },
  { dir: "editorial-visual-djore", label: "2 · Djore", note: "Djore (stand-in: Marcellus), capitals." },
  { dir: "editorial-visual-ashcroft", label: "3 · Ashcroft", note: "Ashcroft Black (stand-in: Alegreya Sans Black), lowercase." },
  { dir: "editorial-visual-maru", label: "4 · GT Maru", note: "GT Maru Mega (stand-in: Bagel Fat One), capitals." },
  { dir: "editorial-visual-meat", label: "5 · Meat", note: "Meat by HVNTER, capitals traced from a specimen." },
  { dir: "editorial-visual-odd", label: "6 · Odd", note: "Odd Font by Odd Hyphen Studio, capitals traced from a specimen." },
  { dir: "editorial-visual-maru-2", label: "7 · GT Maru 2", note: "GT Maru, \"Lucia\" as set in Figma (capital L), exported as outlines." },
  { dir: "editorial-visual-poster-lucia", label: "8 · City poster — Lucia", note: "City-poster font, \"Lucia\" traced from your image, leaning L from the character sheet." },
  { dir: "editorial-visual-poster-lucia-scott", label: "9 · City poster — Lucia Scott", note: "City-poster font, \"Lucia Scott\" on one line, leaning L and the larger S from the character sheet." },
  { dir: "editorial-visual-6tm", label: "10 · 6TM italic", note: "Black serif-italic capitals traced from the 6TM magazine specimen." },
];
const VISUAL = join(ROOT, "versions", "editorial-visual");

const VARIANTS = [
  { dir: "editorial", cards: false },
  ...NAME_VERSIONS.map((n) => ({ dir: n.dir, cards: true, poster: true })),
];

/* ------------------------------------------------------ editorial copy */
// Copy that only the editorial design uses. The two "about" statements are the bio
// from data/site.mjs, split into two sentences and put in the first person.
const copy = {
  status: "Open to senior roles",
  about:
    "Hey, I'm Lucia Scott, a product designer with 5+ years owning complex B2C " +
    "products end-to-end across native mobile and web. Data-driven, AI-forward, " +
    "and collaborative with product & engineering, focused on shipping real, " +
    "measurable impact.",
  // the short third-person bio at the top of the Editorial — Visual home page
  intro:
    "London-based product designer with 5+ years’ experience owning complex B2C " +
    "products end-to-end across native mobile and web. AI-forward and data-driven, " +
    "working closely with product and engineering to ship measurable impact. " +
    "Currently leading the app design at VoucherCodes, part of Ziff Davis.",
  contact:
    "Available for senior product design roles. If you're building something " +
    "people use every day, I'd love to hear about it.",
};

// Short labels for the work index. Any case study missing here falls back to
// the part of its title before the colon, and its hero metric.
const short = {
  "app-onboarding": { name: "App Onboarding", impact: "+117% push opt-ins" },
  "product-deals": { name: "Product Deals", impact: "0→1 deal surface" },
  "merchant-offer-redesign": { name: "Merchant & Offer Redesign", impact: "+14.2% YoY revenue" },
  "profile-completion": { name: "Profile Completion", impact: "+447% completions" },
  stories: { name: "Stories", impact: "+230% clickouts" },
  "loyalty-rewards": { name: "Loyalty Rewards", impact: "Tracker & wallet redesign" },
  "app-strategy-facilitation": { name: "App Strategy Workshops", impact: "21 stakeholders aligned" },
  "design-systems-nebula-gamora": { name: "Nebula & Gamora", impact: "2 design systems" },
  biind: { name: "Biind", impact: "0→1 music platform" },
};

const nameOf = (cs) => short[cs.slug]?.name ?? cs.title.split(":")[0];
const impactOf = (cs) => short[cs.slug]?.impact ?? cs.heroMetric.value;
const ov = (cs, keys) => (cs.overview.find(([k]) => keys.includes(k)) || [])[1] || "";
// What the Editorial — Visual pages list; the numbered Editorial design lists all.
const picked = featured.map((slug) => {
  const cs = caseStudies.find((c) => c.slug === slug);
  if (!cs) throw new Error(`featured: no case study "${slug}"`);
  return cs;
});
const nn = (i) => String(i + 1).padStart(2, "0");

/* ------------------------------------------------------------------ utils */
const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const arrowNE = `<svg class="ico" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 8 8 2M3 2h5v5" fill="none" stroke="currentColor" stroke-width="1"/></svg>`;

const kv = (k, v, cls = "") =>
  `<div class="kv ${cls}"><span class="kv__k">${k}</span><span class="kv__v">${v}</span></div>`;

const phone = (type, v) =>
  `<div class="phone"><span class="phone__notch"></span><div class="phone__screen">${phoneScreen(type, v)}</div></div>`;

// A 3:4 tile holding a fixed-size 360×480 stage; js/editorial.js scales the stage to
// the tile's width, so the phone screens stay crisp at any size.
const tile = (slides, { cls = "", cycle = false } = {}) =>
  `<div class="tile ${cls}"><div class="stage"${cycle ? " data-cycle" : ""}>${slides}</div></div>`;

const slideSingle = (cs, i) =>
  `<div class="stage__slide stage__slide--single${i === 0 ? " is-on" : ""}" data-i="${i}">${phone(cs.mockup, "a")}</div>`;

const slidePair = (cs, i, on) =>
  `<div class="stage__slide stage__slide--pair${on ? " is-on" : ""}" data-i="${i}">${phone(cs.mockup, "a")}${phone(cs.mockup, "b")}</div>`;

/* ------------------------------------------------------- cache busting */
// GitHub Pages lets browsers cache CSS/JS for 10 minutes, so after a deploy a
// visitor could get new HTML with old styles. Each link carries a hash of the
// file's contents instead, so a changed file is always fetched fresh.
let VER = {};
const bust = (f) => (VER[f] ? `?v=${VER[f]}` : "");
async function hashStatic(out) {
  VER = {};
  for (const f of ["css/mockups.css", "css/editorial.css", "css/visual.css", "js/editorial.js"]) {
    try { VER[f] = createHash("sha1").update(await readFile(join(out, f))).digest("hex").slice(0, 8); } catch {}
  }
}

/* --------------------------------------------------------------- <head> */
function head({ title, description, base = "", cards = false, poster = false }) {
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="${esc(site.name)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta name="theme-color" content="#ecebeb">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23161310'/%3E%3C/svg%3E">
  <link rel="preload" href="${base}fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${base}fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${base}css/mockups.css${bust("css/mockups.css")}">
  <link rel="stylesheet" href="${base}css/editorial.css${bust("css/editorial.css")}">${cards ? `
  <link rel="stylesheet" href="${base}css/visual.css${bust("css/visual.css")}">` : ""}
</head>`;
}

// Font Awesome Free's LinkedIn icon (CC BY 4.0; its notice stays in the file).
const linkedinIcon = readFileSync(join(ROOT, "assets", "linkedin-in.svg"), "utf8").trim()
  .replace("<svg ", '<svg aria-hidden="true" focusable="false" fill="currentColor" ');

/* ------------------------------------------------------------- header */
// page: "home" | "case" — sets which nav links point at in-page anchors.
function header(page, cards = false) {
  const home = page === "home" ? "" : "../index.html";
  const links = [
    { key: "index", label: "Index", href: `${home}#top` },
    { key: "work", label: "Work", href: `${home}#work` },
    { key: "about", label: "About", href: `${home}#about` },
    { key: "contact", label: "Contact", href: `${home}#contact` },
  ];
  const active = page === "home" ? "index" : "work";
  // Editorial — Visual: About (the top of the page), Work, and a button that
  // copies the email address. Without JavaScript it opens a new email.
  if (cards) links.splice(0, links.length,
    { key: "index", label: "About", href: `${home}#top` },
    { key: "work", label: "Work", href: `${home}#work` },
    { key: "copy", label: "Copy email", href: `mailto:${site.email}`, copy: site.email });
  // One link per header column, spread across the full width of the page.
  const navLinks = links
    .map((l) => {
      const on = l.key === active;
      if (l.copy) return `<a class="hd__link hd__link--copy" href="${l.href}" data-copy="${l.copy}" aria-live="polite">${l.label}</a>`;
      return `<a class="hd__link${on ? " is-on" : ""}" href="${l.href}" data-spy-link="${l.key}"${on ? ' aria-current="page"' : ""}>${l.label}</a>`;
    })
    .join("\n      ");

  return `<a class="skip" href="#main">Skip to content</a>
  <header class="hd">
    <nav class="hd__nav" aria-label="Primary">
      ${navLinks}
    </nav>
  </header>${cards ? `
  <a class="li-tab" href="${site.linkedinUrl}" target="_blank" rel="noopener" aria-label="LinkedIn profile">${linkedinIcon}</a>` : ""}`;
}

/* ------------------------------------------------------------- footer */
// art: the lettered "lucia" of an Editorial — Visual version. With it the footer
// shows the lettering and three columns that line up under the three nav links.
function footer(art = null) {
  if (art) {
    const li = site.linkedinUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/?$/, "/");
    const [, , w, h] = art.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    return `<footer class="ft ft--art" style="--r: ${+(w / h).toFixed(4)}">
    <div class="ft__art" aria-hidden="true">${art}</div>
    <div class="ft__row">
      <div class="kv ft__legal">
        <a class="ft__top" href="#top" data-top aria-label="Go back to top"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 21V4M4.5 11.5 12 4l7.5 7.5"/></svg></a>
        <span class="kv__v">All Rights Reserved</span>
        <span class="kv__v">${esc(site.name)} ©<span data-year>2026</span></span>
      </div>
      <div class="kv ft__contact">
        <p><span class="kv__k">Email:</span> <a class="kv__v" href="mailto:${site.email}">${esc(site.email)}</a></p>
        <p><span class="kv__k">LinkedIn:</span> <a class="kv__v" href="${site.linkedinUrl}" target="_blank" rel="noopener">${esc(li)}</a></p>
      </div>
    </div>
  </footer>`;
  }
  return `<footer class="ft">
    <p class="ft__name" aria-hidden="true">${esc(site.name)}</p>
    <div class="ft__row">
      ${kv("Copyright:", `All Rights Reserved ©<span data-year>2026</span>`)}
      <div class="kv"><span class="kv__k">Fast Travel:</span><a class="kv__v" href="#top" data-top>Go Back to Top</a></div>
      <div class="kv"><span class="kv__k">Email:</span><a class="kv__v" href="mailto:${site.email}">${esc(site.email)}</a></div>
      <div class="kv"><span class="kv__k">Elsewhere:</span><a class="kv__v" href="${site.linkedinUrl}" target="_blank" rel="noopener">LinkedIn</a></div>
    </div>
  </footer>`;
}

/* --------------------------------------------------------------- homepage */
/* ------------------------------------------------- visual case-study cards */
// Each card: a two-line title (sans name, serif result) over a wide panel of
// phone screens. Two compositions alternate so neighbouring cards never match:
//   trio — three phones, the outer two cropped by the panel edges
//   pair — two phones side by side, stepped
const STAGE_W = 720; // the card stage is 720×540, scaled to the panel by js/editorial.js
const compOf = (i) => ((Math.floor(i / 2) + i) % 2 === 0 ? "trio" : "pair");

function workCards(list) {
  const cards = list
    .map((cs, i) => {
      const comp = compOf(i);
      const phones = comp === "trio"
        ? `${phone(cs.mockup, "b")}${phone(cs.mockup, "a")}${phone(cs.mockup, "b")}`
        : `${phone(cs.mockup, "a")}${phone(cs.mockup, "b")}`;
      // the first row peeks above the fold, so it's shown from the start
      return `<li class="vc"${i < 2 ? "" : " data-reveal"}>
          <a class="vc__a" href="work/${cs.slug}.html">
            <h3 class="vc__t"><span class="vc__t1">${esc(nameOf(cs))}</span><span class="vc__t2">${esc(impactOf(cs))}</span></h3>
            <span class="vc__go" aria-hidden="true">${arrowNE}</span>
            <div class="vc__media" data-stage-w="${STAGE_W}" aria-hidden="true">
              <div class="vstage vstage--${comp}">${phones}</div>
            </div>
          </a>
        </li>`;
    })
    .join("\n        ");

  return `<section class="work work--cards" id="work" data-spy="work" aria-labelledby="work-h">
      <h2 class="work__head kv vh" id="work-h"><span class="kv__k">Selected Work:</span><span class="kv__v">${list.length} Case Studies</span></h2>
      <ul class="vc-grid">
        ${cards}
      </ul>
    </section>`;
}

function renderHome({ cards = false, poster = false, nameArt = null, ratio = 4.7 } = {}) {
  const list = cards ? picked : caseStudies;
  const heroSlides = list.map(slideSingle).join("");

  const rows = list
    .map(
      (cs, i) => `<li class="wl__row${i === 0 ? " is-on" : ""}" data-i="${i}" data-reveal>
          <a class="wl__a" href="work/${cs.slug}.html">
            <span class="wl__n">${nn(i)}</span>
            <span class="wl__t">${esc(nameOf(cs))}</span>
            <span class="wl__m">${esc(impactOf(cs))}</span>
            <span class="wl__i">${arrowNE}</span>
          </a>
        </li>`
    )
    .join("\n        ");

  const previewSlides = list.map((cs, i) => slidePair(cs, i, i === 0)).join("");
  const captions = list
    .map(
      (cs, i) => `<div class="work__cap${i === 0 ? " is-on" : ""}" data-i="${i}">
            ${kv("Surface:", esc(ov(cs, ["Surface", "Surfaces", "Platform", "Formats", "Systems"])))}
            ${kv("Role:", esc(ov(cs, ["Role"])))}
          </div>`
    )
    .join("\n          ");

  const stats = site.stats
    .map(
      (s, i) => `<div class="impact__item" data-reveal>
          <p class="impact__num">${esc(s.value)}</p>
          ${kv(`${nn(i)}:`, esc(s.label))}
        </div>`
    )
    .join("\n        ");

  const mailLabel = `Email: ${site.email}`;
  const liLabel = `LinkedIn: /in/${site.linkedinUrl.split("/in/")[1] || ""}`;
  const roll = (href, label, ext) =>
    `<a class="roll" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ""}><span class="roll__in"><span>${esc(label)}</span><span aria-hidden="true">${esc(label)}</span></span></a>`;

  return `${head({ title: `${site.name} — ${site.role}`, description: site.bio, cards, poster })}
<body class="home">
  ${header("home", cards)}

  <main id="main">
    <section class="hero${poster ? " hero--poster" : ""}" id="top" data-spy="index">
      ${poster
        ? `<h1 class="vh">${esc(site.name)}</h1>
      <div class="hero__screen" style="--r1: ${ratio}">
        <div class="hero__intro" id="about">
          <p class="hero__intro-name">${esc(site.name)}</p>
          <p>${esc(copy.intro).replace("end-to-end", '<span style="white-space:nowrap">end-to-end</span>')}</p>
          <p class="hero__social">
            <a href="mailto:${site.email}" aria-label="Email ${esc(site.name)}" title="Email"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><mask id="env-flap"><rect width="24" height="24" fill="#fff"/><path d="M6 8.8l4.5 3.4a2.5 2.5 0 0 0 3 0L18 8.8" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></mask><rect x="2" y="4" width="20" height="16" rx="5" mask="url(#env-flap)"/></svg></a>
            <a href="${site.linkedinUrl}" target="_blank" rel="noopener" aria-label="LinkedIn profile" title="LinkedIn">${linkedinIcon}</a>
          </p>
        </div>
        <div class="hero__work">
          <a class="li-tab li-tab--inline" href="${site.linkedinUrl}" target="_blank" rel="noopener" aria-label="LinkedIn profile">${linkedinIcon}</a>
          <h2 class="hero__h">Experience</h2>
          <ul>
            ${site.experience.map((e) => `<li>${esc(e.company)}: ${esc(e.role)} (${esc(e.dates)})</li>`).join("\n            ")}
          </ul>
        </div>
        <div class="hero__data">
          <h2 class="hero__h">Highlights</h2>
          <ul>
          ${site.stats.map((s) => `<li><a href="work/${s.slug}.html"><span class="hero__num">${esc(s.value)}</span><span>${esc(s.label)}</span>${arrowNE}</a></li>`).join("\n          ")}
          </ul>
        </div>
        <div class="hero__art hero__art--first" aria-hidden="true">${nameArt.first}</div>
        <a class="hero__more" href="#work">Case Studies <span aria-hidden="true">▼</span></a>
      </div>`
        : `${tile(heroSlides, { cls: "hero__tile", cycle: true })}
      <h1 class="hero__name">${esc(site.name)}</h1>`}
    </section>

    ${poster ? "" : `<section class="about" id="about" data-spy="about" aria-label="About">
      <p class="statement" data-lines>${esc(copy.about)}</p>
    </section>`}

    ${cards ? workCards(list) : `<section class="work" id="work" data-spy="work" aria-labelledby="work-h">
      <h2 class="work__head kv" id="work-h"><span class="kv__k">Selected Work:</span><span class="kv__v">${list.length} Case Studies</span></h2>
      <ol class="wl">
        ${rows}
      </ol>
      <div class="work__preview" aria-hidden="true">
        ${tile(previewSlides, { cls: "work__tile" })}
        <div class="work__caps">
          ${captions}
        </div>
      </div>
    </section>`}

    ${poster ? "" : `<section class="impact" data-spy="work" aria-labelledby="impact-h">
      <h2 class="impact__head kv" id="impact-h"><span class="kv__k">Impact:</span><span class="kv__v">Selected Results</span></h2>
      <div class="impact__grid">
        ${stats}
      </div>
    </section>`}

    ${poster ? `<section class="quote quote--grid" data-spy="about" aria-label="Testimonials">
      <figure>
        <blockquote><p class="statement statement--s" data-lines>“${esc(site.testimonial.quote)}”</p></blockquote>
        <figcaption>${kv("Kind words from:", esc(site.testimonial.author))}</figcaption>
      </figure>
      <figure>
        <blockquote>${site.testimonialTwo.paras.map((t, k, all) => `<p class="statement statement--s" data-lines>${k === 0 ? "“" : ""}${esc(t)}${k === all.length - 1 ? "”" : ""}</p>`).join("")}</blockquote>
        <figcaption>${kv("Kind words from:", esc(site.testimonialTwo.author))}</figcaption>
      </figure>
    </section>` : `<section class="quote" data-spy="about" aria-label="Testimonial">
      <figure>
        <blockquote><p class="statement statement--s" data-lines>“${esc(site.testimonial.quote)}”</p></blockquote>
        <figcaption>${kv("Kind words from:", esc(site.testimonial.author), "kv--c")}</figcaption>
      </figure>
    </section>`}

    ${poster ? "" : `<section class="contact" id="contact" data-spy="contact" aria-label="Contact">
      <div class="contact__card">
        <p class="contact__p">${esc(copy.contact)}</p>
        <img class="contact__mark" src="assets/mark.png" width="192" height="192" alt="">
        <ul class="contact__links">
          <li>${roll(`mailto:${site.email}`, mailLabel)}</li>
          <li>${roll(site.linkedinUrl, liLabel, true)}</li>
        </ul>
      </div>
    </section>`}
  </main>

  ${footer(nameArt?.first)}

  <script src="js/editorial.js${bust("js/editorial.js")}" defer></script>
</body>
</html>
`;
}

/* ---------------------------------------------------------- case study page */
const isFigure = (s) => s.length <= 10 && /^[+\-−£0-9]/.test(s);

function renderSection(sec, i) {
  let body = "";
  if (sec.paras) body += sec.paras.map((p) => `<p class="cs-lead">${esc(p)}</p>`).join("");
  if (sec.subsections)
    body += `<div class="cs-subs">${sec.subsections
      .map(
        (s, j) => `<div class="cs-sub" data-reveal><h3 class="cs-sub__h"><span class="cs-sub__n">${i + 1}.${j + 1}</span>${esc(s.h)}</h3><p class="cs-sub__p">${esc(s.p)}</p></div>`
      )
      .join("")}</div>`;
  if (sec.bullets) body += `<ul class="cs-list">${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;
  if (sec.table) {
    const last = sec.table.head.length - 1;
    body += `<div class="cs-table-wrap"><table class="cs-table"><thead><tr>${sec.table.head
      .map((h) => `<th scope="col">${esc(h)}</th>`)
      .join("")}</tr></thead><tbody>${sec.table.rows
      .map(
        (r) =>
          `<tr>${r
            .map((c, k) => `<td${k === last && isFigure(c) ? ' class="is-fig"' : ""}>${esc(c)}</td>`)
            .join("")}</tr>`
      )
      .join("")}</tbody></table></div>`;
  }
  if (sec.closer) body += `<p class="cs-closer">${esc(sec.closer)}</p>`;

  return `<section class="cs-sec" aria-labelledby="sec-${i}">
      <div class="cs-sec__label kv"><span class="kv__k">${nn(i)}:</span><h2 class="kv__v" id="sec-${i}">${esc(sec.title)}</h2></div>
      <div class="cs-sec__body">${body}</div>
    </section>`;
}

function renderCase(cs, list, { cards = false, nameArt = null } = {}) {
  const i = list.indexOf(cs);
  const total = list.length;
  const prev = list[i - 1];
  const next = list[(i + 1) % total];
  const sections = cs.sections.map(renderSection).join("\n    ");
  const reflIndex = cs.sections.length;

  const navPrev = prev
    ? `<a href="${prev.slug}.html" aria-label="Previous case study: ${esc(nameOf(prev))}">Previous</a>`
    : `<a href="../index.html#work">All Work</a>`;
  const navNext = `<a href="${next.slug}.html" aria-label="Next case study: ${esc(nameOf(next))}">Next</a>`;

  const overview = cs.overview.map(([k, v]) => kv(`${esc(k)}:`, esc(v))).join("\n      ");

  return `${head({ title: `${cs.title} — ${site.name}`, description: cs.summary, base: "../", cards })}
<body class="case">
  ${header("case", cards)}

  <main id="main">
    <section class="cs-top" id="top">
      <div class="cs-top__text">
        ${kv(`Case Study ${nn(i)}:`, esc(nameOf(cs)))}
        <h1 class="cs-top__title">${esc(cs.title)}</h1>
        <nav class="cs-top__nav" aria-label="Case studies">
          ${navPrev}
          <span class="cs-top__count">${nn(i)} / ${String(total).padStart(2, "0")}</span>
          ${navNext}
        </nav>
      </div>
      <div class="cs-top__media" aria-hidden="true">
        ${tile(slidePair(cs, 0, true), { cls: "cs-top__tile" })}
      </div>
    </section>

    <section class="cs-intro" aria-label="Summary">
      ${kv("In Short:", esc(cs.subtitle), "kv--c")}
      <p class="statement statement--m" data-lines>${esc(cs.summary)}</p>
    </section>

    <section class="cs-metric" aria-label="Headline result">
      <p class="cs-metric__num">${esc(cs.heroMetric.value)}</p>
      ${kv("Headline Result:", esc(cs.heroMetric.label), "kv--c")}
    </section>

    <section class="cs-ov" aria-label="Overview">
      ${overview}
    </section>

    ${sections}

    <section class="cs-sec cs-sec--refl" aria-labelledby="sec-refl">
      <div class="cs-sec__label kv"><span class="kv__k">${nn(reflIndex)}:</span><h2 class="kv__v" id="sec-refl">Reflections</h2></div>
      <div class="cs-sec__body">
        <ol class="cs-refl">${cs.reflections.map((r) => `<li data-reveal>${esc(r)}</li>`).join("")}</ol>
      </div>
    </section>

    <section class="cs-next" aria-label="Next case study">
      ${kv(`Next Case Study ${nn((i + 1) % total)}:`, esc(nameOf(next)), "kv--c")}
      <a class="cs-next__title" href="${next.slug}.html">${esc(next.title)}</a>
      <a class="cs-next__all" href="../index.html#work">All Work ${arrowNE}</a>
    </section>
  </main>

  ${footer(nameArt?.first)}

  <script src="../js/editorial.js${bust("js/editorial.js")}" defer></script>
</body>
</html>
`;
}

/* -------------------------------------------------------------------- run */
export async function buildEditorial() {
  for (const v of VARIANTS) {
    const out = join(ROOT, "versions", v.dir);
    await mkdir(join(out, "work"), { recursive: true });
    await mkdir(join(out, "assets"), { recursive: true });
    await copyFile(join(ROOT, "assets", "mark.png"), join(out, "assets", "mark.png"));
    if (out !== EDITORIAL) {
      // shared static files come from the editorial design, so there's one source
      for (const f of ["css/editorial.css", "css/mockups.css", "js/editorial.js",
        "fonts/inter-tight.woff2", "fonts/newsreader.woff2", "fonts/InterTight-OFL.txt", "fonts/Newsreader-OFL.txt"]) {
        await mkdir(dirname(join(out, f)), { recursive: true });
        await copyFile(join(EDITORIAL, f), join(out, f));
      }
    }
    if (v.poster && out !== VISUAL) {
      // the visual design's own styles and card fonts
      for (const f of ["css/visual.css", "fonts/cabin.woff2", "fonts/Cabin-OFL.txt"]) {
        await mkdir(dirname(join(out, f)), { recursive: true });
        await copyFile(join(VISUAL, f), join(out, f));
      }
    }
    await hashStatic(out);
    // the lettered name, one word per line
    const nameArt = v.poster
      ? Object.fromEntries(await Promise.all([["first", "lucia"]].map(
          async ([k, f]) => [k, (await readFile(join(out, "assets", `name-${f}.svg`), "utf8")).trim()
            .replace("<svg ", '<svg focusable="false" ')])))
      : null;
    // "lucia"'s width ÷ height, so the CSS knows how tall it will be at full width
    const ratio = nameArt
      ? (([, , w, h]) => +(w / h).toFixed(4))(nameArt.first.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number))
      : 4.7;
    await writeFile(join(out, "index.html"), renderHome({ cards: v.cards, poster: v.poster, nameArt, ratio }), "utf8");
    for (const cs of caseStudies) {
      // a case study that isn't featured still has a page, paged after the featured ones
      const list = !v.cards ? caseStudies : picked.includes(cs) ? picked : [...picked, cs];
      await writeFile(join(out, "work", `${cs.slug}.html`), renderCase(cs, list, { cards: v.cards, nameArt }), "utf8");
    }
    for (const [from, to] of Object.entries(redirects)) {
      const target = caseStudies.find((c) => c.slug === to);
      await writeFile(join(out, "work", `${from}.html`), redirectPage(to, target.title), "utf8");
    }
    console.log(`Built versions/${v.dir}/: index.html + ${caseStudies.length} case study pages.`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildEditorial().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
