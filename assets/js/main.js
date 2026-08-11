(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html = document.documentElement;

  /* ============================================================
     FUNDO DE PARTÍCULAS (canvas) — puramente decorativo.
     Roda de forma independente das animações de scroll, então
     uma falha aqui nunca afeta a visibilidade do conteúdo.
     ============================================================ */
  var canvas = document.getElementById("bgCanvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var W, H, DPR = Math.min(window.devicePixelRatio || 1, 2);
  var particles = [];
  var isDark = false;
  var mouse = { x: -9999, y: -9999 };

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var count = Math.max(26, Math.min(60, Math.round((W * H) / 26000)));
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        r: Math.random() * 1.5 + 1,
      });
    }
  }

  function drawParticles() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, W, H);
    var lineColor = isDark ? "rgba(120,170,255," : "rgba(20,110,245,";
    var dotColor = isDark ? "#7FB2FF" : "#146EF5";
    var maxDist = 150;

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20;
      if (p.y > H + 20) p.y = -20;
      var dxm = p.x - mouse.x, dym = p.y - mouse.y;
      var dm = Math.sqrt(dxm * dxm + dym * dym);
      if (dm < 150 && dm > 0.001) {
        p.x += (dxm / dm) * 0.5;
        p.y += (dym / dm) * 0.5;
      }
    }
    for (var i = 0; i < particles.length; i++) {
      for (var j = i + 1; j < particles.length; j++) {
        var a = particles[i], b = particles[j];
        var dx = a.x - b.x, dy = a.y - b.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          var op = (1 - dist / maxDist) * (isDark ? 0.22 : 0.09);
          ctx.strokeStyle = lineColor + op + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      ctx.beginPath();
      ctx.fillStyle = dotColor;
      ctx.globalAlpha = isDark ? 0.85 : 0.4;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (!reduceMotion) requestAnimationFrame(drawParticles);
  }

  if (canvas && ctx) {
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    if (!reduceMotion) requestAnimationFrame(drawParticles);
    else drawParticles();
    window.addEventListener(
      "mousemove",
      function (e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );
    window.addEventListener("mouseleave", function () {
      mouse.x = -9999;
      mouse.y = -9999;
    });
  }

  /* Spotlight que segue o cursor */
  var spotlight = document.getElementById("spotlight");
  if (spotlight && !reduceMotion) {
    window.addEventListener(
      "mousemove",
      function (e) {
        spotlight.style.transform =
          "translate(" + (e.clientX - 260) + "px," + (e.clientY - 260) + "px)";
      },
      { passive: true }
    );
  }

  /* ============================================================
     HEADER: estado de scroll + detecção de seção clara/escura
     ============================================================ */
  var header = document.getElementById("site-header");
  var darkSections = document.querySelectorAll(".theme-dark-section, .cogni-pin, .cta-final");

  function refreshHeaderTheme() {
    if (!header) return;
    var scrollY = window.scrollY;
    header.classList.toggle("scrolled", scrollY > 12);
    var dark = false;
    darkSections.forEach(function (sec) {
      var rect = sec.getBoundingClientRect();
      if (rect.top < 90 && rect.bottom > 90) dark = true;
    });
    header.classList.toggle("theme-dark", dark);
    if (dark !== isDark) {
      isDark = dark;
      if (canvas) canvas.style.opacity = dark ? "1" : ".7";
    }
  }
  window.addEventListener("scroll", refreshHeaderTheme, { passive: true });
  refreshHeaderTheme();

  /* ============================================================
     MENU MOBILE
     ============================================================ */
  var burger = document.getElementById("burgerBtn");
  var panel = document.getElementById("mobilePanel");
  function closeMenu() {
    if (!panel || !burger) return;
    panel.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }
  if (burger && panel) {
    burger.addEventListener("click", function () {
      var open = panel.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    document.querySelectorAll(".mnav-link").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* ============================================================
     INTERAÇÃO DO CARTÃO DA COGNI
     ============================================================ */
  var resolveBtn = document.getElementById("cogniResolve");
  if (resolveBtn) {
    resolveBtn.addEventListener("click", function () {
      var items = document.querySelectorAll("#cogniList .cogni-item");
      items.forEach(function (item, i) {
        setTimeout(function () {
          item.classList.add("resolved");
        }, i * 140);
      });
      resolveBtn.textContent = "Tudo resolvido ✓";
      resolveBtn.disabled = true;
      resolveBtn.style.opacity = ".7";
      resolveBtn.style.cursor = "default";
    });
  }

  /* ============================================================
     ANIMAÇÕES DE SCROLL
     Regra de segurança: o CSS já deixa TUDO visível por padrão.
     Só adicionamos a classe "anim-ready" (que ativa os estados
     ocultos via CSS) depois de confirmar que gsap + ScrollTrigger
     carregaram. Se o CDN falhar por qualquer motivo, o site
     continua 100% visível e funcional, apenas sem as animações.
     ============================================================ */
  var gsapReady = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  if (!gsapReady || reduceMotion) {
    // Sem GSAP (ou movimento reduzido pedido pelo usuário): garante
    // que qualquer estado auxiliar fique neutro e encerra aqui.
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  html.classList.add("anim-ready");

  function revealOnce(selector, opts) {
    var els = gsap.utils.toArray(selector);
    els.forEach(function (el, i) {
      ScrollTrigger.create({
        trigger: el,
        start: (opts && opts.start) || "top 85%",
        once: true,
        onEnter: function () {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: (opts && opts.duration) || 0.9,
            delay: opts && opts.stagger ? i * opts.stagger : 0,
            ease: "power3.out",
          });
        },
      });
    });
  }

  /* Hero: entrada e leve esmaecimento ao rolar (elemento único,
     sem colisão com nenhuma outra animação) */
  gsap.timeline({ delay: 0.15 })
    .from(".hero-title .word span", { yPercent: 120, opacity: 0, duration: 0.9, ease: "power4.out", stagger: 0.05 })
    .from(".hero-sub", { y: 20, opacity: 0, duration: 0.7, ease: "power3.out" }, "-=.5")
    .from(".hero-ctas", { y: 16, opacity: 0, duration: 0.6, ease: "power3.out" }, "-=.45")
    .from(".scroll-cue", { opacity: 0, duration: 0.6 }, "-=.3");

  gsap.to(".hero-content", {
    y: -50,
    opacity: 0.18,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });

  /* Problema: cartões convergindo (uma vez, ao entrar na tela) */
  var chips = gsap.utils.toArray(".p-chip");
  var startOffsets = [
    [-180, -30], [180, 40], [-120, 90], [150, -80], [-220, 80], [120, -110],
  ];
  if (window.innerWidth > 700) {
    chips.forEach(function (chip, i) {
      var off = startOffsets[i % startOffsets.length];
      gsap.set(chip, { x: off[0], y: off[1], opacity: 0 });
    });
    ScrollTrigger.create({
      trigger: "#problemVisual",
      start: "top 75%",
      once: true,
      onEnter: function () {
        gsap.to(chips, { x: 0, y: 0, opacity: 1, duration: 1, ease: "power2.out", stagger: 0.07 });
      },
    });
  }
  revealOnce(".clarity-tag", { start: "top 90%" });

  /* O que fazemos: linha vertical preenchendo + passos */
  ScrollTrigger.create({
    trigger: "#flowList",
    start: "top 75%",
    once: true,
    onEnter: function () {
      document.getElementById("flowList").classList.add("in");
      var steps = document.querySelectorAll("#flowList .flow-step");
      steps.forEach(function (step, i) {
        setTimeout(function () {
          step.classList.add("in");
        }, i * 160);
      });
    },
  });

  /* Visão: texto em máscara + grid pontilhado */
  gsap.utils.toArray(".m-line span").forEach(function (line) {
    gsap.fromTo(
      line,
      { yPercent: 110, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        ease: "power3.out",
        duration: 0.9,
        scrollTrigger: { trigger: line, start: "top 88%", once: true },
      }
    );
  });
  ScrollTrigger.create({
    trigger: "#visionGrid",
    start: "top 85%",
    once: true,
    onEnter: function () {
      document.getElementById("visionGrid").classList.add("in");
    },
  });

  /* Ecossistema */
  gsap.set(".eco-center", { scale: 0.85, opacity: 0 });
  ScrollTrigger.create({
    trigger: "#ecoWrap",
    start: "top 80%",
    once: true,
    onEnter: function () {
      gsap.to(".eco-center", { scale: 1, opacity: 1, duration: 0.8, ease: "power2.out" });
    },
  });
  revealOnce(".eco-card", { start: "top 88%", stagger: 0.1, duration: 0.7 });

  /* Cogni: único momento com pin — o título recua, o painel assume o palco.
     Conteúdo interno do painel (lista + botão) é revelado por um trigger
     independente, então nunca depende do progresso exato do scrub. */
  gsap.set("#cogniStage", { scale: 0.85, y: 30, opacity: 0 });
  if (window.innerWidth > 900) {
    gsap.timeline({
      scrollTrigger: { trigger: "#cogni", start: "top top", end: "+=90%", scrub: true, pin: true },
    })
      .to("#cogniTitleCard", { scale: 1.12, opacity: 0, duration: 0.4, ease: "power2.in" }, 0)
      .to("#cogniStage", { scale: 1, y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.3);
  } else {
    // Em telas menores, sem pin — apenas um fade/scale simples ao entrar.
    ScrollTrigger.create({
      trigger: "#cogni",
      start: "top 70%",
      once: true,
      onEnter: function () {
        gsap.to("#cogniStage", { scale: 1, y: 0, opacity: 1, duration: 0.8, ease: "power3.out" });
        gsap.to("#cogniTitleCard", { opacity: 1, duration: 0.5 });
      },
    });
    gsap.set("#cogniTitleCard", { opacity: 0 });
  }
  ScrollTrigger.create({
    trigger: "#cogniStage",
    start: "top 70%",
    once: true,
    onEnter: function () {
      gsap.from("#cogniList .cogni-item", { opacity: 0, y: 14, duration: 0.4, stagger: 0.08, ease: "power2.out" });
      gsap.from(".cogni-resolve", { opacity: 0, y: 10, duration: 0.4, delay: 0.35 });
      gsap.from(".cogni-caption", { opacity: 0, y: 10, duration: 0.5, delay: 0.5 });
    },
  });

  /* Pilares */
  revealOnce(".pillar", { start: "top 88%", stagger: 0.1, duration: 0.7 });

  /* Futuro: parallax decorativo (não crítico para leitura) */
  gsap.to("#blobA", { y: 100, x: 30, ease: "none", scrollTrigger: { trigger: ".future", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.to("#blobB", { y: -80, x: -20, ease: "none", scrollTrigger: { trigger: ".future", start: "top bottom", end: "bottom top", scrub: true } });
  revealOnce(".future h2, .future .section-text", { start: "top 78%", stagger: 0.1 });

  /* Pugli + Cogni: sequência simples ao entrar */
  ScrollTrigger.create({
    trigger: "#chainList",
    start: "top 78%",
    once: true,
    onEnter: function () {
      var chain = document.getElementById("chainList");
      chain.classList.add("in");
      gsap.to(chain.querySelectorAll(".chain-node"), { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out", stagger: 0.35 });
    },
  });

  /* CTA final */
  revealOnce(".cta-final h2, .cta-final .section-text, .cta-final .hero-ctas", { start: "top 75%", stagger: 0.12 });

  window.addEventListener("load", function () {
    ScrollTrigger.refresh();
  });
})();
