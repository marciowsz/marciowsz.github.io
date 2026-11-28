(function () {
  "use strict";

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------------- tema ---------------- */
  var root = document.documentElement;
  var toggle = $("#themeToggle");
  var themeToken = 0, wantedTheme = null;
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem("tema", t); } catch (e) {}
    var meta = document.querySelectorAll('meta[name="theme-color"]');
    meta.forEach(function (m) { m.setAttribute("content", t === "dark" ? "#0f100d" : "#f3efe6"); });
  }
  toggle.addEventListener("click", function (ev) {
    var next = (wantedTheme || root.dataset.theme) === "dark" ? "light" : "dark";
    wantedTheme = next;
    if (!document.startViewTransition || document.visibilityState !== "visible") { setTheme(next); return; }
    var r = toggle.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--vt-x", x + "px");
    root.style.setProperty("--vt-y", y + "px");
    root.style.setProperty("--vt-r", radius + "px");
    var token = ++themeToken;
    var vt = document.startViewTransition(function () { setTheme(next); });
    [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (p) { p.catch(function () {}); });
    // se o navegador não desenhar a transição a tempo, troca mesmo assim
    setTimeout(function () { if (token === themeToken && root.dataset.theme !== next) setTheme(next); }, 400);
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
    var saved = null;
    try { saved = localStorage.getItem("tema"); } catch (err) {}
    if (!saved) root.dataset.theme = e.matches ? "dark" : "light";
  });

  /* ---------------- topbar ---------------- */
  var bar = $(".topbar");
  addEventListener("scroll", function () { bar.classList.toggle("scrolled", scrollY > 8); }, { passive: true });

  /* ---------------- render: dados ---------------- */
  // pipeline
  var P = window.PIPELINE || [];
  var rail = $(".pipe-rail");
  P.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pipe-node";
    b.setAttribute("role", "tab");
    b.innerHTML = '<span class="dot">0' + (i + 1) + '</span><span class="lbl">' + esc(s.nome) + "</span>";
    b.addEventListener("click", function () { go(i, true); });
    rail.appendChild(b);
  });

  // ADRs
  var adrList = $("#adrList");
  (window.DECISOES || []).forEach(function (d, i) {
    var li = document.createElement("li");
    li.className = "adr-item reveal" + (i === 0 ? " open" : "");
    li.style.setProperty("--d", (i * 0.06) + "s");
    li.innerHTML =
      '<button class="adr-btn" type="button" aria-expanded="' + (i === 0) + '">' +
        '<span class="adr-id">' + esc(d.id) + '</span>' +
        '<span class="adr-t">' + esc(d.titulo) + '</span>' +
        '<span class="adr-plus" aria-hidden="true"></span>' +
      '</button>' +
      '<div class="adr-body"><div class="adr-inner"><div class="adr-grid">' +
        '<div><b>contexto</b>' + esc(d.contexto) + '</div>' +
        '<div class="dec"><b>decisão</b>' + esc(d.decisao) + '</div>' +
        '<div><b>descartado</b>' + esc(d.descartado) + '</div>' +
      '</div></div></div>';
    adrList.appendChild(li);
  });
  adrList.addEventListener("click", function (e) {
    var btn = e.target.closest(".adr-btn");
    if (!btn) return;
    var li = btn.parentElement, open = !li.classList.contains("open");
    li.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
  });

  // projetos
  var arrow = '<svg viewBox="0 0 16 16"><path d="M5 3l5 5-5 5"/></svg>';
  var list = $("#projectList");
  (window.PROJETOS || []).forEach(function (p, i) {
    var li = document.createElement("li");
    li.className = "ep reveal" + (p.destaque ? " open" : "");
    li.style.setProperty("--d", (i * 0.05) + "s");
    var links = '<a href="' + esc(p.repo) + '" target="_blank" rel="noopener">código ↗</a>';
    if (p.demo) links = '<a href="' + esc(p.demo) + '" target="_blank" rel="noopener">' + esc(p.demoLabel || "demo") + ' ↗</a>' + links;
    li.innerHTML =
      '<button class="ep-head" type="button" aria-expanded="' + !!p.destaque + '">' +
        '<span class="verb ' + esc(p.metodo) + '">' + esc(p.metodo) + '</span>' +
        '<span class="ep-title"><span class="ep-route">' + esc(p.rota) + '</span><span class="ep-name">' + esc(p.nome) + '</span></span>' +
        (p.destaque ? '<span class="ep-badge">' + esc(p.badge || "em produção") + '</span>' : '<span></span>') +
        '<span class="ep-arrow" aria-hidden="true">' + arrow + '</span>' +
      '</button>' +
      '<div class="ep-body"><div class="ep-inner"><div class="ep-content">' +
        '<div><p>' + esc(p.resumo) + '</p><div class="tags">' +
          p.stack.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("") +
        '</div></div>' +
        '<div class="ep-links">' + links + '</div>' +
      '</div></div></div>';
    list.appendChild(li);
  });
  list.addEventListener("click", function (e) {
    var btn = e.target.closest(".ep-head");
    if (!btn) return;
    var li = btn.parentElement, open = !li.classList.contains("open");
    li.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
  });

  // stack
  var sg = $("#stackGrid");
  (window.STACK || []).forEach(function (g, i) {
    var col = document.createElement("div");
    col.className = "stack-col reveal";
    col.style.setProperty("--d", (i * 0.07) + "s");
    col.innerHTML = "<h3>" + esc(g.grupo) + "</h3><ul>" + g.itens.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    sg.appendChild(col);
  });

  // badges e certificados
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var fmtData = function (s) { var p = String(s).split("-"); return MESES[+p[1] - 1] + "/" + p[0]; };

  var bl = $("#badgeList");
  (window.BADGES || []).forEach(function (b, i) {
    var a = document.createElement("a");
    a.className = "badge reveal";
    a.href = b.url; a.target = "_blank"; a.rel = "noopener";
    a.style.setProperty("--d", (i * 0.08) + "s");
    a.innerHTML =
      '<span class="badge-img"><img src="' + esc(b.img) + '" alt="Badge ' + esc(b.titulo) + '" loading="lazy" width="300" height="300"></span>' +
      '<span class="badge-body">' +
        '<span class="badge-k">badge · ' + fmtData(b.data) + '</span>' +
        '<span class="badge-t">' + esc(b.titulo) + '</span>' +
        '<span class="badge-d">' + esc(b.desc) + '</span>' +
        '<span class="badge-v">ver no Coursera ↗</span>' +
      '</span>';
    bl.appendChild(a);
  });

  var cl = $("#certList");
  (window.CERTIFICADOS || []).forEach(function (c, i) {
    var li = document.createElement("li");
    li.className = "cert reveal";
    li.style.setProperty("--d", (i % 4 * 0.06) + "s");
    li.innerHTML =
      '<span class="cert-n">' + String(i + 1).padStart(2, "0") + '</span>' +
      '<span class="cert-org">' + esc(c.emissor) + '</span>' +
      '<h3>' + esc(c.titulo) + '</h3>' +
      '<div class="tags">' + (c.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("") + '</div>' +
      '<span class="cert-foot">' +
        '<span>' + fmtData(c.data) + '</span>' +
        '<span class="cert-links">' +
          '<a href="assets/certs/' + esc(c.id) + '.pdf" target="_blank" rel="noopener">PDF</a>' +
          '<a href="https://coursera.org/verify/' + esc(c.id) + '" target="_blank" rel="noopener">verificar ↗</a>' +
        '</span>' +
      '</span>';
    cl.appendChild(li);
  });

  /* ---------------- vídeos: tocam só quando visíveis ---------------- */
  var vio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting) {
        if (v.preload === "none") { v.preload = "auto"; }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else { v.pause(); }
    });
  }, { threshold: 0.25 });
  document.querySelectorAll(".clip-media video").forEach(function (v) { vio.observe(v); });

  /* ---------------- lightbox ---------------- */
  var lb = $("#lightbox"), stage = $(".lb-stage", lb), cap = $(".lb-cap", lb);
  function openLB(fig) {
    var v = fig.querySelector("video"), img = fig.querySelector("img");
    stage.innerHTML = "";
    if (v) {
      var nv = document.createElement("video");
      nv.src = v.querySelector("source").src; nv.controls = true; nv.autoplay = true; nv.loop = true; nv.muted = true; nv.playsInline = true; nv.disablePictureInPicture = true;
      stage.appendChild(nv);
    } else if (img) {
      var ni = new Image(); ni.src = img.src; ni.alt = img.alt; stage.appendChild(ni);
    }
    var fc = fig.querySelector("figcaption");
    cap.innerHTML = fc ? fc.innerHTML : "";
    if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
    document.documentElement.classList.add("lb-open");
  }
  function closeLB() { if (lb.close) lb.close(); else lb.removeAttribute("open"); }
  lb.addEventListener("close", function () { stage.innerHTML = ""; document.documentElement.classList.remove("lb-open"); });
  $(".lb-close", lb).addEventListener("click", closeLB);
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLB(); });
  document.querySelectorAll("[data-media], [data-img]").forEach(function (fig) {
    fig.tabIndex = 0;
    fig.setAttribute("role", "button");
    fig.setAttribute("aria-label", "Ampliar: " + (fig.querySelector("figcaption") || {}).textContent);
    fig.addEventListener("click", function () { openLB(fig); });
    fig.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLB(fig); } });
  });

  /* ---------------- reveal + contadores ---------------- */
  // atraso em cascata para elementos irmãos do hero
  document.querySelectorAll(".hero .reveal").forEach(function (el, i) {
    if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", (0.08 + i * 0.09) + "s");
  });

  function countUp(el) {
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || "0", 10);
    var fmt = function (v) { return v.toFixed(dec).replace(".", ","); };
    if (to === 0) { el.textContent = fmt(to); return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(to * e);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add("in");
      el.querySelectorAll(".count").forEach(countUp);
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------------- terminal do hero ---------------- */
  var term = $("#termCode");
  var cmd = "curl -s localhost:3000/v1/me | jq";
  var resp = [
    '<span class="h">HTTP/1.1 200 OK</span>  <span class="c">· 34ms</span>',
    "{",
    '  <span class="k">"nome"</span>: <span class="s">"Marcio Freire"</span>,',
    '  <span class="k">"cargo"</span>: <span class="s">"Desenvolvedor Back-end"</span>,',
    '  <span class="k">"estagio"</span>: {',
    '    <span class="k">"projeto"</span>: <span class="s">"Granorte"</span>,',
    '    <span class="k">"via"</span>: <span class="s">"Oxygeni / CEUMA"</span>,',
    '    <span class="k">"entrega"</span>: <span class="s">"vídeo → evento JSON"</span>',
    "  },",
    '  <span class="k">"stack"</span>: [<span class="s">"Java"</span>, <span class="s">"Spring Boot"</span>, <span class="s">"Python"</span>, <span class="s">"PostgreSQL"</span>],',
    '  <span class="k">"testes_no_ci"</span>: <span class="n">true</span>,',
    '  <span class="k">"procurando"</span>: <span class="s">"vaga de back-end"</span>',
    "}"
  ];
  var prompt = '<span class="p">❯</span> ';
  function finalTerm() { return prompt + esc(cmd) + "\n" + resp.join("\n") + "\n\n" + prompt + '<span class="term-cursor"></span>'; }
  {
    var i = 0;
    setTimeout(function typeCmd() {
      term.innerHTML = prompt + esc(cmd.slice(0, i)) + '<span class="term-cursor"></span>';
      if (i++ < cmd.length) return setTimeout(typeCmd, 32 + Math.random() * 45);
      var j = 0;
      setTimeout(function addLine() {
        term.innerHTML = prompt + esc(cmd) + "\n" + resp.slice(0, j).join("\n") + (j < resp.length ? '\n<span class="term-cursor"></span>' : "");
        if (j++ < resp.length) return setTimeout(addLine, j === 1 ? 380 : 55);
        term.innerHTML = finalTerm();
      }, 260);
    }, 900);
  }

  /* ---------------- pipeline ---------------- */
  var nodes = rail.querySelectorAll(".pipe-node");
  var prog = $(".pipe-progress");
  var cur = -1, timer = null, playing = true, visible = false;
  var playBtn = $("#pipePlay");

  function go(i, manual) {
    cur = i;
    var s = P[i];
    nodes.forEach(function (n, k) {
      n.classList.toggle("active", k === i);
      n.classList.toggle("done", k < i);
      n.setAttribute("aria-selected", k === i);
    });
    // a barra termina no centro do nó ativo
    var r = nodes[i].querySelector(".dot").getBoundingClientRect();
    var rr = rail.getBoundingClientRect();
    prog.style.width = (r.left + r.width / 2 - rr.left) + "px";

    var txt = $(".pipe-text"), out = $(".pipe-out");
    [txt, out].forEach(function (el) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
    $("#pipeStep").textContent = "ETAPA 0" + (i + 1) + " / 0" + P.length;
    $("#pipeTitle").textContent = s.titulo;
    $("#pipeDesc").textContent = s.desc;
    $("#pipeTech").textContent = s.tech;
    $("#pipeOut").innerHTML = s.out;
    if (manual) { setPlaying(false); }
  }
  function setPlaying(v) {
    playing = v;
    playBtn.textContent = v ? "⏸ pausar" : "▶ reproduzir";
    playBtn.setAttribute("aria-pressed", v);
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && visible) timer = setTimeout(function () { go((cur + 1) % P.length); schedule(); }, 4200);
  }
  playBtn.addEventListener("click", function () { setPlaying(!playing); });
  if (P.length) go(0);
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; schedule(); }, { threshold: 0.35 }).observe($("#pipeline"));
  addEventListener("resize", function () { if (cur >= 0) { var keep = playing; go(cur); playing = keep; } });

  /* ---------------- rota ativa no menu ---------------- */
  var links = document.querySelectorAll(".routes a");
  var map = {};
  links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
  var activeIO = new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (e.isIntersecting && map[e.target.id]) {
        links.forEach(function (a) { a.classList.remove("active"); });
        map[e.target.id].classList.add("active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(map).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) activeIO.observe(el);
  });
})();
