// Editorial variant interactions. Everything here is progressive enhancement:
// with JS off the pages are fully readable, just without motion or the
// hover previews.
(function () {
  "use strict";

  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  if (hasIO && !reduce) doc.classList.add("js");

  /* -------------------------------------------- scale tile stages to fit */
  var STAGE_W = 360;
  // a container can set its own stage width with data-stage-w (the visual cards use 720)
  function fit(tile) { tile.style.setProperty("--k", (tile.clientWidth / (+tile.getAttribute("data-stage-w") || STAGE_W)).toFixed(4)); }
  var tiles = $$(".tile, [data-stage-w]");
  tiles.forEach(fit);
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function (entries) { entries.forEach(function (e) { fit(e.target); }); });
    tiles.forEach(function (t) { ro.observe(t); });
  } else {
    window.addEventListener("resize", function () { tiles.forEach(fit); });
  }

  function show(slides, i) {
    slides.forEach(function (s) { s.classList.toggle("is-on", +s.getAttribute("data-i") === i); });
  }

  /* ------------------------------------- hero: cycle through the screens */
  $$("[data-cycle]").forEach(function (stage) {
    var slides = $$(".stage__slide", stage);
    if (reduce || slides.length < 2) return;
    var i = 0, timer = null;
    function start() { if (!timer) timer = setInterval(function () { i = (i + 1) % slides.length; show(slides, i); }, 1400); }
    function stop() { clearInterval(timer); timer = null; }
    if (hasIO) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }).observe(stage);
    } else { start(); }
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
  });

  /* ------------------------------------ work index: hover → preview tile */
  var rows = $$(".wl__row");
  var previewSlides = $$(".work__tile .stage__slide");
  var caps = $$(".work__cap");
  function activate(i) {
    rows.forEach(function (r) { r.classList.toggle("is-on", +r.getAttribute("data-i") === i); });
    show(previewSlides, i);
    show(caps, i);
  }
  rows.forEach(function (r) {
    var i = +r.getAttribute("data-i");
    r.addEventListener("mouseenter", function () { activate(i); });
    r.addEventListener("focusin", function () { activate(i); });
  });

  /* ---------------- fade the giant name as it runs up under the intro text */
  // --fade on .hero__art--first stays 0 (full blue) while "lucia" is clear of
  // the intro, and rises to 1 once its top is well past the intro's last line
  // (by 35% of its height). Only the window's size changes this; scrolling moves everything together.
  var nameArt = document.querySelector(".hero__art--first");
  var nameSvg = nameArt && nameArt.querySelector("svg");
  if (nameSvg) {
    var heroIntro = document.querySelector(".hero__intro");
    var fadeName = function () {
      var a = nameSvg.getBoundingClientRect(), lowest = -Infinity;
      [heroIntro].concat($$(".hero__work, .hero__data")).forEach(function (el) {
        if (!el) return;
        var r = el.getBoundingClientRect();
        if (r.height) lowest = Math.max(lowest, r.bottom);
      });
      // a light touch (up to 24px, e.g. a tall first letter grazing the last
      // line) still counts as clear, so the name stays full blue
      var t = Math.min(1, Math.max(0, (lowest - 24 - a.top) / Math.max(60, a.height * 0.35)));
      nameArt.style.setProperty("--fade", t.toFixed(3));
    };
    fadeName();
    window.addEventListener("resize", fadeName);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fadeName);
    window.addEventListener("load", fadeName);
  }

  /* --------------------------------------- split statements into lines */
  function split(el) {
    var text = el.getAttribute("data-text");
    if (text === null) { text = el.textContent.trim(); el.setAttribute("data-text", text); }
    el.classList.remove("is-split");
    el.textContent = "";
    var words = text.split(/\s+/).map(function (w) {
      var s = document.createElement("span");
      s.textContent = w;
      s.style.whiteSpace = "nowrap"; // keep "end-to-end" etc. on one measured line
      el.appendChild(s);
      el.appendChild(document.createTextNode(" "));
      return s;
    });
    var lines = [], top = null;
    words.forEach(function (s) {
      if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; }
      lines[lines.length - 1].push(s.textContent);
    });
    el.textContent = "";
    lines.forEach(function (ws, n) {
      var ln = document.createElement("span"); ln.className = "ln";
      var inner = document.createElement("span"); inner.className = "ln__i";
      inner.style.transitionDelay = (n * 60) + "ms";
      inner.textContent = ws.join(" ");
      ln.appendChild(inner);
      el.appendChild(ln);
    });
    el.classList.add("is-split");
  }
  var splitEls = $$("[data-lines]");
  if (doc.classList.contains("js") && splitEls.length) {
    var run = function () { splitEls.forEach(split); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(run);
    var lastW = window.innerWidth, rt;
    window.addEventListener("resize", function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(rt); rt = setTimeout(run, 150);
    });
  }

  /* --------------------------------------------------- reveal on scroll */
  if (doc.classList.contains("js")) {
    var targets = $$("[data-reveal], [data-lines]");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        // stagger siblings that enter together (index rows, stats)
        var sibs = el.parentNode ? $$(":scope > [data-reveal]", el.parentNode) : [];
        var idx = Math.max(0, sibs.indexOf(el));
        setTimeout(function () { el.classList.add("is-in"); }, Math.min(idx, 10) * 55);
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
    targets.forEach(function (t) { io.observe(t); });
    // safety net: never leave anything hidden that's already on screen
    window.addEventListener("load", function () {
      setTimeout(function () {
        targets.forEach(function (t) { if (t.getBoundingClientRect().top < window.innerHeight) t.classList.add("is-in"); });
      }, 1200);
    });
  }

  /* ----------------------------------------- header nav: scroll-spy */
  var spyLinks = $$("[data-spy-link]");
  var spied = $$("[data-spy]");
  if (hasIO && spied.length && spyLinks.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var key = e.target.getAttribute("data-spy");
        spyLinks.forEach(function (a) {
          var on = a.getAttribute("data-spy-link") === key;
          a.classList.toggle("is-on", on);
          if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    spied.forEach(function (s) { spy.observe(s); });
  }

  /* ------------------------------------------------------- copy email */
  $$("[data-copy]").forEach(function (a) {
    var label = a.textContent, timer;
    a.addEventListener("click", function (e) {
      // no clipboard access: let the mailto link open a new email instead
      if (!navigator.clipboard) return;
      e.preventDefault();
      navigator.clipboard.writeText(a.getAttribute("data-copy")).then(function () {
        // the old label stays, hidden, to hold the width so nothing else moves
        a.innerHTML = '<span class="copy__hold">' + label + '</span><span class="copy__msg">Email copied</span>';
        a.classList.add("is-copied");
        clearTimeout(timer);
        timer = setTimeout(function () { a.textContent = label; a.classList.remove("is-copied"); }, 2000);
      }, function () { window.location.href = a.href; });
    });
  });

  /* ------------------------------------------------- back to top, year */
  $$("[data-top]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  });
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());

  /* -------- the floating LinkedIn tab goes once it passes the end of the quotes */
  var liTab = document.querySelector("body > .li-tab");
  var lastQuote = $$(".quote--grid figure").pop();
  if (liTab && lastQuote) {
    var checkTab = function () {
      liTab.classList.toggle("is-gone", lastQuote.getBoundingClientRect().bottom < liTab.getBoundingClientRect().top);
    };
    window.addEventListener("scroll", checkTab, { passive: true });
    window.addEventListener("resize", checkTab);
    checkTab();
  }
})();
