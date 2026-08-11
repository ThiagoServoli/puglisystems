(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html = document.documentElement;

  /* ============ FUNDO DE PARTÍCULAS (decorativo) ============ */
  var canvas = document.getElementById("bgCanvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var W, H, DPR = Math.min(window.devicePixelRatio || 1, 2);
  var particles = [];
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
    var count = Math.max(22, Math.min(50, Math.round((W * H) / 30000)));
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.14,
        r: Math.random() * 1.4 + 0.8,
      });
    }
  }

  function drawParticles() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, W, H);
    var maxDist = 140;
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
      if (dm < 140 && dm > 0.001) {
        p.x += (dxm / dm) * 0.45;
        p.y += (dym / dm) * 0.45;
      }
    }
    for (var i = 0; i < particles.length; i++) {
      for (var j = i + 1; j < particles.length; j++) {
        var a = particles[i], b = particles[j];
        var dx = a.x - b.x, dy = a.y - b.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          var op = (1 - dist / maxDist) * 0.16;
          ctx.strokeStyle = "rgba(57,255,136," + op + ")";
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
      ctx.fillStyle = "#39FF88";
      ctx.globalAlpha = 0.55;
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
    window.addEventListener("mousemove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener("mouseleave", function () { mouse.x = -9999; mouse.y = -9999; });
  }

  var spotlight = document.getElementById("spotlight");
  if (spotlight && !reduceMotion) {
    window.addEventListener("mousemove", function (e) {
      spotlight.style.transform = "translate(" + (e.clientX - 280) + "px," + (e.clientY - 280) + "px)";
    }, { passive: true });
  }

  /* ============ HEADER ============ */
  var header = document.getElementById("site-header");
  function refreshHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", refreshHeader, { passive: true });
  refreshHeader();

  /* ============ MENU MOBILE ============ */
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
    document.querySelectorAll(".mnav-link").forEach(function (a) { a.addEventListener("click", closeMenu); });
  }

  /* ============ SLIDER DE AUTONOMIA ============ */
  var slider = document.getElementById("autoSlider");
  var sliderLabelLeft = document.getElementById("sliderLabelLeft");
  var sliderLabelRight = document.getElementById("sliderLabelRight");
  if (slider && sliderLabelLeft && sliderLabelRight) {
    slider.addEventListener("input", function () {
      var v = Number(slider.value);
      sliderLabelLeft.classList.toggle("active-label", v < 50);
      sliderLabelRight.classList.toggle("active-label", v >= 50);
    });
  }

  /* ============ ANIMAÇÕES DE SCROLL (com fallback seguro) ============ */
  var gsapReady = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (!gsapReady || reduceMotion) return;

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
            opacity: 1, y: 0, scale: 1,
            duration: (opts && opts.duration) || 0.8,
            delay: opts && opts.stagger ? i * opts.stagger : 0,
            ease: "power3.out",
          });
        },
      });
    });
  }

  /* Hero */
  gsap.timeline({ delay: 0.15 })
    .from(".hero-title .word span", { yPercent: 120, opacity: 0, duration: 0.9, ease: "power4.out", stagger: 0.05 })
    .from(".hero-sub", { y: 20, opacity: 0, duration: 0.7, ease: "power3.out" }, "-=.5")
    .from(".hero-ctas", { y: 16, opacity: 0, duration: 0.6, ease: "power3.out" }, "-=.45")
    .from(".scroll-cue", { opacity: 0, duration: 0.6 }, "-=.3");

  gsap.to(".hero-content", {
    y: -40, opacity: 0.15, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });

  /* Problema: caos */
  var chaosChips = gsap.utils.toArray(".chaos-chip");
  var chaosOffsets = [[-160, -40], [170, 50], [-110, 100], [140, -90], [-200, 90], [110, -120], [60, 130], [-60, -110]];
  if (window.innerWidth > 760) {
    chaosChips.forEach(function (chip, i) {
      var off = chaosOffsets[i % chaosOffsets.length];
      gsap.set(chip, { x: off[0], y: off[1], opacity: 0, rotate: (Math.random() - 0.5) * 14 });
    });
    ScrollTrigger.create({
      trigger: "#chaosVisual", start: "top 75%", once: true,
      onEnter: function () { gsap.to(chaosChips, { x: 0, y: 0, opacity: 1, rotate: 0, duration: 1, ease: "power2.out", stagger: 0.06 }); },
    });
  }
  revealOnce(".chaos-result", { start: "top 90%" });

  /* Transformação: flow vertical */
  ScrollTrigger.create({
    trigger: "#flowDark", start: "top 75%", once: true,
    onEnter: function () {
      document.getElementById("flowDark").classList.add("in");
      var steps = document.querySelectorAll("#flowDark .flow-dark-step");
      steps.forEach(function (step, i) { setTimeout(function () { step.classList.add("in"); }, i * 160); });
    },
  });

  /* Comparação chatbot x cogni */
  revealOnce(".compare-card", { start: "top 85%", stagger: 0.12 });

  /* Como funciona */
  revealOnce(".step-card", { start: "top 88%", stagger: 0.1 });

  /* Um dia com a Cogni */
  gsap.utils.toArray(".day-item").forEach(function (item) {
    ScrollTrigger.create({
      trigger: item, start: "top 80%", once: true,
      onEnter: function () { item.classList.add("in"); },
    });
  });

  /* O que ela faz */
  revealOnce(".task-card", { start: "top 90%", stagger: 0.06, duration: 0.6 });

  /* Cogni toma ação */
  ScrollTrigger.create({
    trigger: "#actionChain", start: "top 78%", once: true,
    onEnter: function () { document.getElementById("actionChain").classList.add("in"); },
  });

  /* Funcionário digital */
  revealOnce(".feed-row", { start: "top 88%", stagger: 0.08, duration: 0.6 });

  /* Dashboard */
  revealOnce(".dash-stat", { start: "top 85%", stagger: 0.08 });
  revealOnce(".dash-row", { start: "top 92%", stagger: 0.05, duration: 0.5 });

  /* Inteligência */
  revealOnce(".intel-chip", { start: "top 90%", stagger: 0.04, duration: 0.5 });

  /* Controle */
  revealOnce(".control-level", { start: "top 88%", stagger: 0.1 });
  revealOnce(".slider-block", { start: "top 88%" });

  /* Segurança */
  revealOnce(".security-item", { start: "top 90%", stagger: 0.08, duration: 0.6 });

  /* Resultado */
  revealOnce(".result-section h2, .result-section .section-text", { start: "top 80%", stagger: 0.1 });

  /* CTA final */
  revealOnce(".cta-final h2, .cta-final .section-text, .cta-final .hero-ctas", { start: "top 78%", stagger: 0.12 });

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
