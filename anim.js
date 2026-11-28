/* Animações avançadas (GSAP + ScrollTrigger + Lenis).
   Se as bibliotecas não carregarem, o site continua funcionando com as animações em CSS. */
(function () {
  "use strict";

  // faixa: duplica o conteúdo para o loop ficar contínuo (vale com ou sem GSAP)
  var row = document.querySelector(".marquee-row");
  if (row) row.innerHTML += row.innerHTML;

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var root = document.documentElement;
  root.classList.add("has-gsap");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- rolagem suave ---------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    root.style.scrollBehavior = "auto";
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        var el = id.length > 1 && document.querySelector(id);
        if (!el && id !== "#topo") return;
        e.preventDefault();
        lenis.scrollTo(el || 0, { offset: -76, duration: 1.4 });
      });
    });
    var lb = document.getElementById("lightbox");
    new MutationObserver(function () { lb.open ? lenis.stop() : lenis.start(); }).observe(lb, { attributes: true, attributeFilter: ["open"] });
  }

  /* ---------- split de letras ---------- */
  function split(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement("span");
        w.className = "w";
        part.split("").forEach(function (c) {
          var ch = document.createElement("span");
          ch.className = "ch";
          ch.textContent = c;
          w.appendChild(ch);
        });
        frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    return el.querySelectorAll(".ch");
  }

  // título do hero
  var heroLines = document.querySelectorAll(".hero-title .line");
  heroLines.forEach(function (l) { l.classList.remove("reveal"); });
  var heroChars = split(document.querySelector(".hero-title"));
  gsap.from(heroChars, {
    yPercent: 115, rotate: 6, opacity: 0,
    duration: 1, ease: "expo.out", stagger: 0.022, delay: 0.15
  });

  // títulos das seções
  document.querySelectorAll("main h2").forEach(function (h) {
    h.classList.remove("reveal");
    var chars = split(h);
    gsap.from(chars, {
      yPercent: 110, opacity: 0,
      duration: 0.9, ease: "expo.out", stagger: 0.018,
      scrollTrigger: { trigger: h, start: "top 88%" }
    });
  });

  /* ---------- parallax ---------- */
  gsap.to(".terminal", {
    yPercent: -14, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.utils.toArray(".sq-img img, .sq-video video").forEach(function (m) {
    gsap.fromTo(m, { scale: 1.12 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: m, start: "top bottom", end: "bottom 60%", scrub: true }
    });
  });

  /* ---------- galeria "em campo": fixa e rola para o lado ---------- */
  var mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", function () {
    var field = document.querySelector(".field");
    var track = field.querySelector(".field-track");
    field.classList.add("pinned");
    var dist = function () {
      var left = track.getBoundingClientRect().left;
      return Math.max(0, track.scrollWidth - (innerWidth - left) + 48);
    };
    var tween = gsap.to(track, {
      x: function () { return -dist(); },
      ease: "none",
      scrollTrigger: {
        trigger: field, pin: true, start: "top top",
        end: function () { return "+=" + dist(); },
        scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1
      }
    });
    // cada clipe entra levemente inclinado
    gsap.utils.toArray(".clip").forEach(function (c) {
      gsap.from(c, {
        rotate: 3, yPercent: 8, opacity: 0.4, ease: "none",
        scrollTrigger: { trigger: c, containerAnimation: tween, start: "left 100%", end: "left 55%", scrub: true }
      });
    });
    gsap.to(".field-head > *", {
      opacity: 0.25, ease: "none",
      scrollTrigger: { trigger: field, start: "top top", end: function () { return "+=" + dist() * 0.5; }, scrub: true }
    });
    return function () { field.classList.remove("pinned"); gsap.set(track, { clearProps: "transform" }); };
  });

  /* ---------- faixa que acelera com a rolagem ---------- */
  if (row) {
    var loop = gsap.to(row, { xPercent: -50, repeat: -1, duration: 30, ease: "none" });
    var skewTo = gsap.quickTo(row, "skewX", { duration: 0.5, ease: "power3" });
    ScrollTrigger.create({
      onUpdate: function (self) {
        var v = self.getVelocity();
        loop.timeScale(1 + Math.min(Math.abs(v) / 350, 5) * (v < 0 ? -1 : 1));
        skewTo(gsap.utils.clamp(-10, 10, v / -260));
        clearTimeout(row._t);
        row._t = setTimeout(function () { gsap.to(loop, { timeScale: 1, duration: 0.8 }); skewTo(0); }, 120);
      }
    });
  }

  /* ---------- números do hero (pequeno pulo ao terminar) ---------- */
  gsap.from(".hero-stats > div", {
    y: 24, opacity: 0, stagger: 0.08, duration: 0.8, ease: "power3.out", delay: 0.9
  });

  /* ---------- itens que só existem depois do render ---------- */
  gsap.from(".pipe-node", {
    y: 18, opacity: 0, stagger: 0.07, duration: 0.6, ease: "back.out(2)",
    scrollTrigger: { trigger: "#pipeline", start: "top 80%" }
  });

  /* ---------- interações com mouse ---------- */
  if (finePointer) {
    // botões magnéticos
    document.querySelectorAll(".btn, .theme-toggle, .brand-mark").forEach(function (el) {
      var xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
      var yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener("mouseleave", function () { xTo(0); yTo(0); });
    });

    // badges com inclinação 3D e brilho seguindo o mouse
    document.querySelectorAll(".badge").forEach(function (b) {
      var rx = gsap.quickTo(b, "rotationX", { duration: 0.6, ease: "power3" });
      var ry = gsap.quickTo(b, "rotationY", { duration: 0.6, ease: "power3" });
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * 14); rx((0.5 - py) * 12);
        b.style.setProperty("--mx", px * 100 + "%");
        b.style.setProperty("--my", py * 100 + "%");
      });
      b.addEventListener("mouseleave", function () { rx(0); ry(0); });
    });

    // cursor
    var dot = document.createElement("div");
    dot.className = "cursor-dot";
    document.body.appendChild(dot);
    var cx = gsap.quickTo(dot, "left", { duration: 0.35, ease: "power3" });
    var cy = gsap.quickTo(dot, "top", { duration: 0.35, ease: "power3" });
    addEventListener("mousemove", function (e) { dot.classList.add("on"); cx(e.clientX); cy(e.clientY); });
    document.addEventListener("mouseleave", function () { dot.classList.remove("on"); });
    document.addEventListener("mouseover", function (e) {
      dot.classList.toggle("big", !!e.target.closest("[data-media], [data-img]"));
    });
  }

  // recalcula posições depois que as fontes carregam
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
