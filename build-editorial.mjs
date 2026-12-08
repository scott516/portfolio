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
import { writeFile, mkdir, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { site, caseStudies } from "./data/site.mjs";
import { phoneScreen } from "./build.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "versions", "editorial");

/* ------------------------------------------------------ editorial copy */
// Copy that only the editorial design uses. The two "about" statements are the bio
// from data/site.mjs, split into two sentences and put in the first person.
const copy = {
  location: "London",
  about:
    "Hey, I'm Lucia Scott, a product designer with 5+ years owning complex B2C " +
    "products end-to-end across native mobile and web. Data-driven, AI-forward, " +
    "and collaborative with product & engineering, focused on shipping real, " +
    "measurable impact.",
  contact:
    "Available for senior product design roles. If you're building something " +
    "people use every day, I'd love to hear about it.",
};

// Short labels for the work index. Any case study missing here falls back to
// the part of its title before the colon, and its hero metric.
const short = {
  "onboarding-personalisation": { name: "Onboarding Personalisation", impact: "+117% YoY push opt-ins" },
  "product-deals": { name: "Product Deals", impact: "0→1 deal surface" },
  "merchant-offer-redesign": { name: "Merchant & Offer Redesign", impact: "+14.2% YoY revenue" },
  "profile-completion": { name: "Profile Completion", impact: "+447% completions" },
  stories: { name: "Stories", impact: "+230% clickouts" },
  "push-optins-onboarding": { name: "Push Opt-in Onboarding", impact: "+117% push opt-ins" },
  "loyalty-rewards": { name: "Loyalty Rewards", impact: "Tracker & wallet redesign" },
  "app-strategy-facilitation": { name: "App Strategy Workshops", impact: "21 stakeholders aligned" },
  "design-systems-nebula-gamora": { name: "Nebula & Gamora", impact: "2 design systems" },
  biind: { name: "Biind", impact: "0→1 music platform" },
};

/* ------------------------------------------------------- featured work */
// The large modules on the homepage, two per row.
//   slug     the case study the module opens (leave it out for a project
//            that has no page yet)
//   name     first line of the heading (bold sans)
//   title    second line (serif)
//   media    an image or video in versions/editorial/media/, e.g.
//            "media/onboarding.mp4" or "media/merchant.jpg"; fills the panel
//            (cropped to fit). Leave it out to show the phone mockups.
//   poster   optional still frame for a video
//   mockups  [screen, variant] phones drawn while there is no media
const featured = [
  {
    slug: "onboarding-personalisation",
    name: "Onboarding Personalisation",
    title: "Onboarding that earns every screen",
    mockups: [["onboarding", "a"], ["favourites", "a"]],
  },
  {
    slug: "merchant-offer-redesign",
    name: "Merchant & Offer Redesign",
    title: "Compounding growth by design",
    mockups: [["offer", "a"], ["offer", "b"]],
  },
  {
    slug: "profile-completion",
    name: "Profile Completion",
    title: "Transforming customer data capture",
    mockups: [["profile", "a"], ["profile", "b"]],
  },
  {
    name: "Personalised Home",
    title: "Case study coming soon",
    status: "In progress",
    mockups: [["home", "a"], ["home", "b"]],
  },
];

/* ---------------------------------------------------------- other work */
// The image carousel after the impact figures. Each slide is either
//   { image: "media/<file>", alt: "What it shows", href: "optional link" }
// or, until you add images, { slug } — that case study's phone mockup,
// linking to its page.
const otherWork = [
  { slug: "product-deals" },
  { slug: "stories" },
  { slug: "loyalty-rewards" },
  { slug: "app-strategy-facilitation" },
  { slug: "design-systems-nebula-gamora" },
  { slug: "biind" },
];

/* ------------------------------------------- case studies (editorial) */
// This design folds "Push Opt-in Onboarding" into "Onboarding
// Personalisation" as its first phase, and lists the featured projects
// first. Only the editorial pages change: data/site.mjs, and the original
// site built from it, keep all ten case studies as they are.
const bySlug = Object.fromEntries(caseStudies.map((cs) => [cs.slug, cs]));
const MERGED = { "push-optins-onboarding": "onboarding-personalisation" };

function mergeOnboarding(base, push) {
  const [pProblem, pProcess, pOutcome] = push.sections;
  const phase = (n, sec, title = sec.title) => ({ ...sec, title: `Phase ${n}: ${title}` });
  return {
    ...base,
    title: "Rebuilding app onboarding in two phases: +117% YoY push opt-ins, then a personalised flow",
    subtitle: "First removing a screen, then rebuilding the whole flow around personalisation",
    summary:
      "Two rounds of work on the app's first-run experience. First, a data-driven iteration that lifted " +
      "push notification opt-ins by 15% overall and 117% year-on-year, by questioning assumptions and " +
      "removing a screen that was creating drop-off. Then a" +
      base.summary.slice(1), // "A ground-up redesign…" → "…Then a ground-up redesign…"
    heroMetric: { value: push.heroMetric.value, label: `${push.heroMetric.label} (phase 1)` },
    overview: [
      ["Initiative", "App onboarding — push opt-in optimisation, then a personalised rebuild"],
      ["Partners", "CRM team; Alex Dernie + the Installables squad (engineering, QA, data)"],
      ["Surfaces", "App — iOS & Android, and web"],
      ["Timeline", "Phase 1: Jul–Nov 2025 · Phase 2: launched May 2026, iterated Jul–Sep 2026"],
      ["Role", "Product Design"],
    ],
    sections: [
      phase(1, pProblem),
      { ...phase(1, pProcess, "Process & outcome"), table: pOutcome.table, bullets: pOutcome.bullets },
      ...base.sections.map((sec) => phase(2, sec)),
    ],
    // push.reflections[1] ("…removing a screen…") is left out: the first
    // reflection here already makes that point.
    reflections: [...base.reflections, push.reflections[0], push.reflections[2]],
  };
}

const featuredSlugs = featured.map((f) => f.slug).filter(Boolean);
const cases = [
  ...featuredSlugs.map((slug) => bySlug[slug]),
  ...caseStudies.filter((cs) => !featuredSlugs.includes(cs.slug) && !MERGED[cs.slug]),
].map((cs) =>
  cs.slug === "onboarding-personalisation" ? mergeOnboarding(cs, bySlug["push-optins-onboarding"]) : cs
);
const caseBySlug = Object.fromEntries(cases.map((cs) => [cs.slug, cs]));

const nameOf = (cs) => short[cs.slug]?.name ?? cs.title.split(":")[0];
const impactOf = (cs) => short[cs.slug]?.impact ?? cs.heroMetric.value;
const ov = (cs, keys) => (cs.overview.find(([k]) => keys.includes(k)) || [])[1] || "";
const nn = (i) => String(i + 1).padStart(2, "0");

// The giant name, one span per word so smaller screens can stack them
// ("Lucia" over "Scott") — see .nm in css/editorial.css.
const bigName = () =>
  site.name
    .split(" ")
    .map((w) => `<span class="nm">${esc(w)}</span>`)
    .join(" ");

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

// A placeholder home screen for "Personalised Home" (the original site's
// phoneScreen() has no home screen). Styles: .scr--home in css/mockups.css.
function homeScreen(v = "a") {
  const d =
    v === "a"
      ? {
          brands: [["ASOS", "#111"], ["Nike", "#e4572e"], ["Boots", "#0b4f9c"], ["Argos", "#d0021b"]],
          deal: "20% off sitewide", merch: "Nike · VIP exclusive",
          grad: "linear-gradient(135deg,#ff9a4d,#e4572e)",
          label: "Because you like Beauty", chips: ["Boots", "Superdrug", "Lookfantastic", "Sephora"],
        }
      : {
          brands: [["Currys", "#4c1d95"], ["Argos", "#d0021b"], ["Boots", "#0b4f9c"], ["ASOS", "#111"]],
          deal: "Up to 50% off tech", merch: "Currys · Ends Sunday",
          grad: "linear-gradient(135deg,#1f2937,#4b5563)",
          label: "Trending for you", chips: ["Food", "Travel", "Fashion", "Tech"],
        };
  return `<div class="scr scr--home">
        <div class="scr__status"><span>9:41</span><span class="dots">••• 5G ▮</span></div>
        <div class="hm__head">For you</div>
        <div class="hm__brands">${d.brands.map(([n, c]) => `<span class="hm__brand"><i style="background:${c}">${n[0]}</i>${n}</span>`).join("")}</div>
        <div class="hm__deal"><div class="hm__img" style="background:${d.grad}"><span class="chip chip--rw">FOR YOU</span></div><div class="hm__body"><b>${d.deal}</b><span>${d.merch}</span></div></div>
        <div class="hm__lbl">${d.label}</div>
        <div class="hm__chips">${d.chips.map((c) => `<span>${c}</span>`).join("")}</div>
        <div class="hm__nav"><span class="on">Home</span><span>Search</span><span>Saved</span><span>VIP</span></div>
      </div>`;
}
const screen = (type, v) => (type === "home" ? homeScreen(v) : phoneScreen(type, v));

const phone = (type, v) =>
  `<div class="phone"><span class="phone__notch"></span><div class="phone__screen">${screen(type, v)}</div></div>`;

// A 3:4 tile holding a fixed-size 360×480 stage; js/editorial.js scales the stage to
// the tile's width, so the phone screens stay crisp at any size.
const tile = (slides, { cls = "", cycle = false } = {}) =>
  `<div class="tile ${cls}"><div class="stage"${cycle ? " data-cycle" : ""}>${slides}</div></div>`;

const slideSingle = (cs, i) =>
  `<div class="stage__slide stage__slide--single${i === 0 ? " is-on" : ""}" data-i="${i}">${phone(cs.mockup, "a")}</div>`;

const slidePair = (cs, i, on) =>
  `<div class="stage__slide stage__slide--pair${on ? " is-on" : ""}" data-i="${i}">${phone(cs.mockup, "a")}${phone(cs.mockup, "b")}</div>`;

/* --------------------------------------------------------------- <head> */
function head({ title, description, base = "" }) {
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
  <script>(function(){try{var t=localStorage.getItem("ls-theme");if(t==="dark"||t==="light"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();</script>
  <link rel="stylesheet" href="${base}css/mockups.css">
  <link rel="stylesheet" href="${base}css/editorial.css">
</head>`;
}

/* ------------------------------------------------------------- header */
// page: "home" | "case" — sets which nav links point at in-page anchors.
function header(page) {
  const home = page === "home" ? "" : "../index.html";
  const links = [
    { key: "index", label: "Index", href: `${home}#top` },
    { key: "work", label: "Work", href: `${home}#work` },
    { key: "about", label: "About", href: `${home}#about` },
    { key: "contact", label: "Contact", href: `${home}#contact` },
  ];
  const active = page === "home" ? "index" : "work";
  const navLinks = links
    .map((l) => `<a href="${l.href}" data-spy-link="${l.key}"${l.key === active ? ' class="is-on" aria-current="page"' : ""}>${l.label}</a>`)
    .join("");
  const themeBtns = `<button type="button" data-theme-set="light">Light Mode</button><button type="button" data-theme-set="dark">Dark Mode</button>`;

  const menuRows = links
    .map(
      (l, i) => `<a class="menu__row" href="${l.href}"><span class="menu__n">${nn(i)}</span><span class="menu__t">${l.label}</span>${arrowNE}</a>`
    )
    .join("\n      ");

  return `<a class="skip" href="#main">Skip to content</a>
  <header class="hd">
    <div class="hd__col">
      <span class="kv__k">${esc(site.name)}:</span>
      <a class="kv__v" href="${home || "#top"}">${esc(site.role)}</a>
    </div>
    <div class="hd__col hd__col--wide">
      <span class="kv__k">Location:</span>
      <span class="kv__v">${esc(copy.location)}</span>
    </div>
    <nav class="hd__col hd__col--wide" aria-label="Primary">
      <span class="kv__k">Navigation:</span>
      <span class="kv__v list">${navLinks}</span>
    </nav>
    <div class="hd__col hd__col--wide">
      <span class="kv__k">Theme:</span>
      <span class="kv__v list" role="group" aria-label="Colour theme">${themeBtns}</span>
    </div>
    <button class="hd__menu" type="button" aria-expanded="false" aria-controls="menu"><span class="kv__k">Menu:</span><span class="kv__v" data-menu-label>Open</span></button>
  </header>

  <div class="menu" id="menu" hidden>
    <nav class="menu__list" aria-label="Primary (mobile)">
      ${menuRows}
    </nav>
    <div class="menu__meta">
      ${kv("Location:", esc(copy.location))}
      <div class="kv"><span class="kv__k">Theme:</span><span class="kv__v list" role="group" aria-label="Colour theme">${themeBtns}</span></div>
    </div>
  </div>`;
}

/* ------------------------------------------------------------- footer */
function footer() {
  return `<footer class="ft">
    <p class="ft__name" aria-hidden="true">${bigName()}</p>
    <div class="ft__row">
      ${kv("Copyright:", `All Rights Reserved ©<span data-year>2026</span>`)}
      <div class="kv"><span class="kv__k">Fast Travel:</span><a class="kv__v" href="#top" data-top>Go Back to Top</a></div>
      <div class="kv"><span class="kv__k">Email:</span><a class="kv__v" href="mailto:${site.email}">${esc(site.email)}</a></div>
      <div class="kv"><span class="kv__k">Elsewhere:</span><a class="kv__v" href="${site.linkedinUrl}" target="_blank" rel="noopener">LinkedIn</a></div>
    </div>
  </footer>`;
}

/* ------------------------------------------------- featured work modules */
const isVideo = (f) => /\.(mp4|webm|mov|m4v)$/i.test(f);

// The file a module or slide points at, if it exists — otherwise null and a
// warning, so a typo falls back to the mockups instead of a broken image.
function mediaFile(path, what) {
  if (!path) return null;
  if (existsSync(join(OUT, path))) return path;
  console.warn(`  ! ${what}: ${path} not found in versions/editorial/ — showing the mockups instead.`);
  return null;
}

function moduleMedia(f) {
  const file = mediaFile(f.media, f.name);
  if (file) {
    return isVideo(file)
      ? `<video class="media" src="${file}"${f.poster ? ` poster="${f.poster}"` : ""} autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>`
      : `<img class="media" src="${file}" alt="" loading="lazy" decoding="async">`;
  }
  const phones = f.mockups.map(([type, v]) => phone(type, v)).join("");
  return `<div class="stage stage--wide"><div class="stage__slide stage__slide--duo is-on">${phones}</div></div>`;
}

function renderModule(f) {
  const cs = f.slug && caseBySlug[f.slug];
  const meta = cs
    ? `${kv("Impact:", esc(impactOf(cs)))}${kv("Surface:", esc(ov(cs, ["Surface", "Surfaces", "Platform"])))}`
    : kv("Status:", esc(f.status || "Coming soon"));
  const inner = `
          <div class="card__text">
            <h3 class="card__h"><span class="card__name">${esc(f.name)}</span> <span class="card__title">${esc(f.title)}</span></h3>
            ${cs ? `<span class="card__go">${arrowNE}</span>` : ""}
          </div>
          <div class="card__meta">${meta}</div>
          <div class="card__media" data-fit="cover"><div class="card__zoom">${moduleMedia(f)}</div></div>
        `;
  return cs
    ? `<a class="card" href="work/${cs.slug}.html" data-reveal>${inner}</a>`
    : `<div class="card card--soon" data-reveal>${inner}</div>`;
}

/* ------------------------------------------------------ other-work slides */
function renderSlide(sl) {
  if (sl.image) {
    const file = mediaFile(sl.image, sl.alt || "carousel image");
    if (file) {
      const img = `<img src="${file}" alt="${esc(sl.alt || "")}" loading="lazy" decoding="async">`;
      return `<li class="ow__slide">${sl.href ? `<a class="ow__frame" href="${esc(sl.href)}">${img}</a>` : `<div class="ow__frame">${img}</div>`}</li>`;
    }
    if (!sl.slug) return "";
  }
  const cs = caseBySlug[sl.slug];
  if (!cs) throw new Error(`otherWork: no case study "${sl.slug}"`);
  return `<li class="ow__slide"><a class="ow__frame" href="work/${cs.slug}.html" aria-label="${esc(nameOf(cs))} — case study">${tile(slideSingle(cs, 0))}</a></li>`;
}

/* --------------------------------------------------------------- homepage */
function renderHome() {
  const heroSlides = cases.map(slideSingle).join("");
  const modules = featured.map(renderModule).join("\n        ");
  const slides = otherWork.map(renderSlide).filter(Boolean).join("\n        ");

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

  return `${head({ title: `${site.name} — ${site.role}`, description: site.bio })}
<body class="home">
  ${header("home")}

  <main id="main">
    <section class="hero" id="top" data-spy="index">
      ${tile(heroSlides, { cls: "hero__tile", cycle: true })}
      <h1 class="hero__name">${bigName()}</h1>
    </section>

    <section class="about" id="about" data-spy="about" aria-label="About">
      <p class="statement" data-lines>${esc(copy.about)}</p>
    </section>

    <section class="fw" id="work" data-spy="work" aria-labelledby="work-h">
      <h2 class="fw__head kv" id="work-h"><span class="kv__k">Selected Work:</span><span class="kv__v">${featured.length} Featured Projects</span></h2>
      <div class="fw__grid">
        ${modules}
      </div>
    </section>

    <section class="impact" data-spy="work" aria-labelledby="impact-h">
      <h2 class="impact__head kv" id="impact-h"><span class="kv__k">Impact:</span><span class="kv__v">Selected Results</span></h2>
      <div class="impact__grid">
        ${stats}
      </div>
    </section>

    <section class="ow" data-spy="work" aria-labelledby="ow-h" data-carousel>
      <div class="ow__bar">
        <h2 class="kv" id="ow-h"><span class="kv__k">Other Work:</span><span class="kv__v">More Projects</span></h2>
        <div class="ow__nav kv"><span class="kv__k">Browse:</span><span class="kv__v list"><button type="button" data-dir="-1" aria-label="Previous projects">Previous</button><button type="button" data-dir="1" aria-label="Next projects">Next</button></span></div>
      </div>
      <ul class="ow__track" tabindex="0" aria-label="Other work, scrolls sideways">
        ${slides}
      </ul>
    </section>

    <section class="quote" data-spy="about" aria-label="Testimonial">
      <figure>
        <blockquote><p class="statement statement--s" data-lines>“${esc(site.testimonial.quote)}”</p></blockquote>
        <figcaption>${kv("Kind words from:", esc(site.testimonial.author), "kv--c")}</figcaption>
      </figure>
    </section>

    <section class="contact" id="contact" data-spy="contact" aria-label="Contact">
      <div class="contact__card">
        <p class="contact__p">${esc(copy.contact)}</p>
        <img class="contact__mark" src="assets/mark.png" width="192" height="192" alt="">
        <ul class="contact__links">
          <li>${roll(`mailto:${site.email}`, mailLabel)}</li>
          <li>${roll(site.linkedinUrl, liLabel, true)}</li>
        </ul>
      </div>
    </section>
  </main>

  ${footer()}

  <script src="js/editorial.js" defer></script>
</body>
</html>
`;
}

/* ---------------------------------------------------------- case study page */
const isFigure = (s) => s.length <= 10 && /^[+\-−£0-9]/.test(s);

// A section's parts render in the order they are written in the data
// (e.g. an outcome table before or after its bullets).
function renderSection(sec, i) {
  const parts = {
    paras: () => sec.paras.map((p) => `<p class="cs-lead">${esc(p)}</p>`).join(""),
    subsections: () =>
      `<div class="cs-subs">${sec.subsections
        .map(
          (s, j) => `<div class="cs-sub" data-reveal><h3 class="cs-sub__h"><span class="cs-sub__n">${i + 1}.${j + 1}</span>${esc(s.h)}</h3><p class="cs-sub__p">${esc(s.p)}</p></div>`
        )
        .join("")}</div>`,
    bullets: () => `<ul class="cs-list">${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`,
    table: () => {
      const last = sec.table.head.length - 1;
      return `<div class="cs-table-wrap"><table class="cs-table"><thead><tr>${sec.table.head
        .map((h) => `<th scope="col">${esc(h)}</th>`)
        .join("")}</tr></thead><tbody>${sec.table.rows
        .map(
          (r) =>
            `<tr>${r
              .map((c, k) => `<td${k === last && isFigure(c) ? ' class="is-fig"' : ""}>${esc(c)}</td>`)
              .join("")}</tr>`
        )
        .join("")}</tbody></table></div>`;
    },
    closer: () => `<p class="cs-closer">${esc(sec.closer)}</p>`,
  };
  const body = Object.keys(sec)
    .filter((k) => parts[k] && sec[k])
    .map((k) => parts[k]())
    .join("");

  return `<section class="cs-sec" aria-labelledby="sec-${i}">
      <div class="cs-sec__label kv"><span class="kv__k">${nn(i)}:</span><h2 class="kv__v" id="sec-${i}">${esc(sec.title)}</h2></div>
      <div class="cs-sec__body">${body}</div>
    </section>`;
}

function renderCase(cs, i) {
  const total = cases.length;
  const prev = cases[i - 1];
  const next = cases[(i + 1) % total];
  const sections = cs.sections.map(renderSection).join("\n    ");
  const reflIndex = cs.sections.length;

  const navPrev = prev
    ? `<a href="${prev.slug}.html" aria-label="Previous case study: ${esc(nameOf(prev))}">Previous</a>`
    : `<a href="../index.html#work">All Work</a>`;
  const navNext = `<a href="${next.slug}.html" aria-label="Next case study: ${esc(nameOf(next))}">Next</a>`;

  const overview = cs.overview.map(([k, v]) => kv(`${esc(k)}:`, esc(v))).join("\n      ");

  return `${head({ title: `${cs.title} — ${site.name}`, description: cs.summary, base: "../" })}
<body class="case">
  ${header("case")}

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

  ${footer()}

  <script src="../js/editorial.js" defer></script>
</body>
</html>
`;
}

function redirectPage(to) {
  const cs = caseBySlug[to];
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${esc(nameOf(cs))} — ${esc(site.name)}</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${to}.html">
  <meta http-equiv="refresh" content="0; url=${to}.html">
</head>
<body>
  <p>This case study is now part of <a href="${to}.html">${esc(nameOf(cs))}</a>.</p>
</body>
</html>
`;
}

/* -------------------------------------------------------------------- run */
export async function buildEditorial() {
  await mkdir(join(OUT, "work"), { recursive: true });
  await mkdir(join(OUT, "assets"), { recursive: true });
  await mkdir(join(OUT, "media"), { recursive: true }); // your images / videos (see `featured`)
  await copyFile(join(ROOT, "assets", "mark.png"), join(OUT, "assets", "mark.png"));
  await writeFile(join(OUT, "index.html"), renderHome(), "utf8");
  for (let i = 0; i < cases.length; i++) {
    await writeFile(join(OUT, "work", `${cases[i].slug}.html`), renderCase(cases[i], i), "utf8");
  }
  // Old links to a merged case study land on the page it was merged into.
  for (const [from, to] of Object.entries(MERGED)) {
    await writeFile(join(OUT, "work", `${from}.html`), redirectPage(to), "utf8");
  }
  console.log(
    `Built versions/editorial/: index.html + ${cases.length} case study pages` +
      ` (+ ${Object.keys(MERGED).length} redirect).`
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildEditorial().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
