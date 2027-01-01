// GM Masum Billah — Portfolio v3
// Small, calm enhancements only: mobile menu, gentle scroll reveal,
// active nav link, footer year. Content works without JavaScript.

document.documentElement.classList.add("js");

(function () {
  "use strict";

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile menu
  var menuButton = document.getElementById("menuButton");
  var mainNav = document.getElementById("mainNav");
  if (menuButton && mainNav) {
    menuButton.addEventListener("click", function () {
      var open = mainNav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", open ? "true" : "false");
      menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mainNav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open menu");
      });
    });
  }

  // Highlight the nav link for the section in view
  var sections = ["about", "experience", "skills", "projects", "gallery", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var navLinks = {};
  if (mainNav) {
    mainNav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      navLinks[link.getAttribute("href").slice(1)] = link;
    });
  }
  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          Object.values(navLinks).forEach(function (l) { l.classList.remove("active"); });
          var link = navLinks[entry.target.id];
          if (link) link.classList.add("active");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  // Gallery: hidden until Gallery in top navigation is clicked
  var gallerySection = document.getElementById("gallery");
  var galleryToggle = document.getElementById("galleryToggle");
  if (gallerySection && galleryToggle) {
    if (new URLSearchParams(location.search).get("gallery")==="1"){gallerySection.hidden=false;galleryToggle.setAttribute("aria-expanded","true");galleryToggle.classList.add("active");setTimeout(function(){gallerySection.scrollIntoView();},50);}
    galleryToggle.addEventListener("click", function () {
      var willShow = gallerySection.hidden;
      gallerySection.hidden = !willShow;
      galleryToggle.setAttribute("aria-expanded", willShow ? "true" : "false");
      galleryToggle.classList.toggle("active", willShow);
      if (willShow) gallerySection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // Gallery lightbox
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
  var lightbox = document.getElementById("lightbox");
  if (galleryItems.length && lightbox) {
    var lbImg = document.getElementById("lightboxImg");
    var lbCaption = document.getElementById("lightboxCaption");
    var lbCount = document.getElementById("lightboxCount");
    var lbClose = document.getElementById("lightboxClose");
    var lbPrev = document.getElementById("lightboxPrev");
    var lbNext = document.getElementById("lightboxNext");
    var current = 0;
    var lastFocused = null;

    function show(index) {
      current = (index + galleryItems.length) % galleryItems.length;
      var item = galleryItems[current];
      var img = item.querySelector("img");
      lbImg.src = img.getAttribute("src");
      lbImg.alt = img.getAttribute("alt") || "";
      lbCaption.textContent = item.getAttribute("data-caption") || "";
      lbCount.textContent = (current + 1) + " / " + galleryItems.length;
    }
    function open(index) {
      lastFocused = document.activeElement;
      show(index);
      lightbox.hidden = false;
      document.body.classList.add("lightbox-open");
      lbClose.focus();
    }
    function close() {
      lightbox.hidden = true;
      document.body.classList.remove("lightbox-open");
      lbImg.removeAttribute("src");
      if (lastFocused) lastFocused.focus();
    }

    galleryItems.forEach(function (item, i) {
      item.addEventListener("click", function () { open(i); });
    });
    lbClose.addEventListener("click", close);
    lbPrev.addEventListener("click", function () { show(current - 1); });
    lbNext.addEventListener("click", function () { show(current + 1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
    });
    // Basic touch swipe
    var touchX = null;
    lightbox.addEventListener("touchstart", function (e) {
      touchX = e.changedTouches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (dx > 50) show(current - 1);
      else if (dx < -50) show(current + 1);
      touchX = null;
    }, { passive: true });
  }
})();
