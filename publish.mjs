// ---------------------------------------------------------------------------
// Assembles what GitHub Pages serves into _site/, according to live-site.json.
//   node publish.mjs
//
// live-site.json → "homepage" picks which design is served at the site root:
//
//   "original"   the original site at /            (as before)
//                the editorial design at /versions/editorial/
//
//   "editorial"          the editorial design at /
//   "editorial-visual"   Editorial — Visual (hand-lettered name) at /
//   "editorial-visual-6tm"  the same with the 6TM italic "LUCIA" at /
//                With any of these, the original site moves to /original/,
//                and every design version stays at its usual address
//                (/versions/<name>/, gallery at /versions.html), so links
//                to any version keep working whichever one is the homepage.
//
// Nothing in the repo is moved or rewritten either way — both designs keep
// living in their own folders, and swapping is a one-word change.
// ---------------------------------------------------------------------------
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "_site");

// Never published (upload-pages-artifact also skips .git/.github by default).
const SKIP = new Set([".git", ".github", "_site", "node_modules"]);

// Designs that can be the homepage → their folder (null = the repo root site).
const DESIGNS = {
  original: null,
  editorial: "versions/editorial",
  "editorial-visual": "versions/editorial-visual",
  "editorial-visual-6tm": "versions/editorial-visual-6tm",
};

async function copyRepoSite(dest) {
  await mkdir(dest, { recursive: true });
  for (const name of await readdir(ROOT)) {
    if (SKIP.has(name)) continue;
    await cp(join(ROOT, name), join(dest, name), { recursive: true });
  }
}

async function main() {
  const { homepage = "original" } = JSON.parse(await readFile(join(ROOT, "live-site.json"), "utf8"));
  if (!Object.hasOwn(DESIGNS, homepage)) {
    throw new Error(
      `live-site.json: "homepage" must be one of ${Object.keys(DESIGNS).map((d) => `"${d}"`).join(", ")} — got "${homepage}".`
    );
  }

  await rm(OUT, { recursive: true, force: true });

  if (homepage === "original") {
    await copyRepoSite(OUT);
    console.log("Published: original at /, editorial at /versions/editorial/.");
  } else {
    await copyRepoSite(join(OUT, "original"));
    // keep every version (and the gallery) where it always is
    await cp(join(ROOT, "versions"), join(OUT, "versions"), { recursive: true });
    const gallery = (await readFile(join(ROOT, "versions.html"), "utf8"))
      // the gallery's "Default" card means the original site, now at /original/,
      // and the gallery's own styles, scripts and images are the original's too
      .replace(/(<a class="variant-card" href=")index\.html(")/, "$1original/index.html$2")
      .replace(/((?:href|src)=")((?:css|js|assets|fonts)\/)/g, "$1original/$2");
    await writeFile(join(OUT, "versions.html"), gallery, "utf8");
    await cp(join(ROOT, DESIGNS[homepage]), OUT, { recursive: true });
    // downloads linked from the site (the CV), served at its root
await cp(join(ROOT, "files"), OUT, { recursive: true });
console.log(`Published: ${homepage} at /, original at /original/, versions at /versions/.`);
  }
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
