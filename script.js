/* GM Masum Billah — Portfolio v2 interactions */
(function () {
  "use strict";
  var params = new URLSearchParams(location.search);
  var noAnim = params.has("noanim");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (noAnim) document.body.classList.add("no-anim");
  var animate = !noAnim && !reduced;

  /* ---------- split hero name into chars ---------- */
  document.querySelectorAll("[data-split]").forEach(function (line, li) {
    var text = line.textContent;
    line.textContent = "";
    line.setAttribute("aria-hidden", "true");
    text.split("").forEach(function (ch, i) {
      var s = document.createElement("span");
      s.className = "char";
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.style.animationDelay = (0.15 + li * 0.22 + i * 0.045) + "s";
      line.appendChild(s);
    });
  });

  /* ---------- nav ---------- */
  var nav = document.getElementById("nav");
  var progress = document.getElementById("scrollProgress");
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("scrolled", y > 24);
    var max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    var tl = document.querySelector(".timeline");
    var tp = document.getElementById("timelineProgress");
    if (tl && tp) {
      var r = tl.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
      tp.style.height = p * 100 + "%";
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toggle = document.getElementById("navToggle");
  var mobileNav = document.getElementById("mobileNav");
  toggle.addEventListener("click", function () {
    var open = mobileNav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  mobileNav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { mobileNav.classList.remove("open"); });
  });

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (animate && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- animated counters ---------- */
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (!animate) { el.textContent = target; return; }
    var start = null, dur = 1500;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll("[data-count]");
  if (animate && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- terminal typing ---------- */
  var typed = document.getElementById("typedLine");
  var phrases = [
    "teaching networking in Bangla",
    "monitoring the network, 24/7",
    "keeping Bangladesh connected",
    "next episode drops at 4:50 PM"
  ];
  if (typed) {
    if (!animate) {
      typed.textContent = phrases[0];
    } else {
      var pi = 0, ci = 0, deleting = false;
      (function type() {
        var word = phrases[pi];
        typed.textContent = word.slice(0, ci);
        var delay = deleting ? 32 : 62;
        if (!deleting && ci === word.length) { delay = 2100; deleting = true; }
        else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 420; }
        else ci += deleting ? -1 : 1;
        setTimeout(type, delay);
      })();
    }
  }

  /* ---------- cursor glow + card glow tracking ---------- */
  var glow = document.getElementById("cursorGlow");
  if (animate && matchMedia("(pointer:fine)").matches) {
    addEventListener("pointermove", function (e) {
      glow.style.left = e.clientX + "px";
      glow.style.top = e.clientY + "px";
    }, { passive: true });
  } else if (glow) { glow.remove(); }

  document.querySelectorAll(".card,.skill-card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- magnetic buttons ---------- */
  if (animate && matchMedia("(pointer:fine)").matches) {
    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + x * 0.18 + "px," + y * 0.28 + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  /* ---------- network topology canvas ---------- */
  var canvas = document.getElementById("topoCanvas");
  if (canvas) {
    var ctx = canvas.getContext("2d");
    var W, H, nodes = [], packets = [], mouse = { x: -9999, y: -9999 };
    var LINK = 150;

    function resize() {
      var hero = canvas.parentElement;
      W = canvas.width = hero.clientWidth;
      H = canvas.height = hero.clientHeight;
      var count = Math.min(90, Math.max(34, Math.floor(W * H / 22000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.8 + 1.1,
          hub: Math.random() < 0.09
        });
      }
    }
    function spawnPacket() {
      if (packets.length > 26 || nodes.length < 2) return;
      var a = nodes[Math.floor(Math.random() * nodes.length)];
      var best = null, bd = 1e9;
      nodes.forEach(function (n) {
        if (n === a) return;
        var d = Math.hypot(n.x - a.x, n.y - a.y);
        if (d < LINK && d < bd) { bd = d; best = n; }
      });
      if (best) packets.push({ a: a, b: best, t: 0, speed: 0.006 + Math.random() * 0.01 });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var i, j, n, m, d;
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        if (animate) {
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > W) n.vx *= -1;
          if (n.y < 0 || n.y > H) n.vy *= -1;
          var md = Math.hypot(n.x - mouse.x, n.y - mouse.y);
          if (md < 130 && md > 0.1) {
            n.x += (n.x - mouse.x) / md * 0.55;
            n.y += (n.y - mouse.y) / md * 0.55;
          }
        }
      }
      for (i = 0; i < nodes.length; i++) {
        for (j = i + 1; j < nodes.length; j++) {
          n = nodes[i]; m = nodes[j];
          d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < LINK) {
            ctx.strokeStyle = "rgba(56,189,248," + (0.16 * (1 - d / LINK)).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
          }
        }
        n = nodes[i];
        var md2 = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (md2 < 190) {
          ctx.strokeStyle = "rgba(163,230,53," + (0.3 * (1 - md2 / 190)).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      if (animate && Math.random() < 0.14) spawnPacket();
      packets = packets.filter(function (p) { return p.t <= 1; });
      packets.forEach(function (p) {
        p.t += p.speed;
        var x = p.a.x + (p.b.x - p.a.x) * p.t;
        var y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = "rgba(163,230,53,.95)";
        ctx.shadowColor = "rgba(163,230,53,.9)"; ctx.shadowBlur = 9;
        ctx.beginPath(); ctx.arc(x, y, 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      });
      nodes.forEach(function (n) {
        ctx.fillStyle = n.hub ? "rgba(163,230,53,.95)" : "rgba(125,211,252,.8)";
        if (n.hub) { ctx.shadowColor = "rgba(163,230,53,.8)"; ctx.shadowBlur = 12; }
        ctx.beginPath(); ctx.arc(n.x, n.y, n.hub ? 3 : n.r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      });
      if (animate) requestAnimationFrame(draw);
    }
    resize();
    /* seed packets so even a static frame shows traffic */
    for (var s = 0; s < 16; s++) { spawnPacket(); }
    packets.forEach(function (p) { p.t = Math.random() * 0.9; });
    draw();
    var resizeTimer;
    addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { resize(); if (!animate) draw(); }, 180);
    });
    canvas.parentElement.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener("pointerleave", function () {
      mouse.x = -9999; mouse.y = -9999;
    });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
})();
