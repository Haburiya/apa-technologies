document.addEventListener("DOMContentLoaded", function () {
  var header = document.querySelector("header");
  var navLinks = document.querySelector("header .nav-links");
  var nav = document.querySelector("header nav");

  /* 1. Footer year */
  var year = document.getElementById("year");
  if (year) year.textContent = "\u00A9 " + new Date().getFullYear();

  /* 2. Mobile menu button (created automatically) */
  if (nav && navLinks) {
    var toggle = document.createElement("button");
    toggle.className = "menu-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Open menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = "&#9776;";
    nav.appendChild(toggle);

    var closeMenu = function () {
      navLinks.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.innerHTML = "&#9776;";
    };

    toggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.innerHTML = open ? "&#10005;" : "&#9776;";
    });

    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* 3. Smooth scroll, leaving room for the header */
  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute("href").slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    var offset = header ? header.offsetHeight : 0;
    var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: top, behavior: "smooth" });
    history.replaceState(null, "", "#" + id);
  });

  /* 4. Header shadow + back-to-top button */
  var topBtn = document.createElement("button");
  topBtn.className = "to-top";
  topBtn.type = "button";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.innerHTML = "&uarr;";
  document.body.appendChild(topBtn);

  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function onScroll() {
    var y = window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 10);
    topBtn.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 5. Highlight the nav link for the section on screen */
  if ("IntersectionObserver" in window && navLinks) {
    var sections = ["Services", "Machines", "Contact"]
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.querySelectorAll("a").forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-40% 0px -50% 0px" });

    sections.forEach(function (s) { spy.observe(s); });
  }

  /* 6. Fade cards in as they scroll into view */
  var reveals = document.querySelectorAll(".box, .box-2, .container-4, .container-5");
  if ("IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var reveal = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    reveals.forEach(function (el) {
      el.classList.add("reveal");
      reveal.observe(el);
    });
  }
    /* Close the phone menu if the window grows back to desktop size */
  window.addEventListener("resize", function () {
    if (window.innerWidth > 768 && typeof closeMenu === "function") closeMenu();
  });

  /* Close the phone menu when you tap outside it */
  document.addEventListener("click", function (e) {
    if (typeof closeMenu === "function" && navLinks && navLinks.classList.contains("open") &&
        !e.target.closest("header nav")) {
      closeMenu();
    }
  });

  /* Make the phone number tappable */
  var callBtn = document.querySelector(".btn-primary");
  if (callBtn && /call now/i.test(callBtn.textContent)) {
    callBtn.setAttribute("href", "tel:0542558391");
  }
  document.querySelectorAll(".container-5 p").forEach(function (p) {
    if (/^Phone:/i.test(p.textContent)) {
      p.innerHTML = 'Phone: <a href="tel:0542558391">054 255 8391</a>';
    }
  });

  /* Lazy-load images further down the page */
  document.querySelectorAll(".box img, .box-2 img").forEach(function (img) {
    img.setAttribute("loading", "lazy");
  });

  /* If a picture is missing or broken, show a neutral box instead of a broken icon */
  document.querySelectorAll("img").forEach(function (img) {
    function markMissing() { img.classList.add("img-missing"); }
    if (img.complete && img.naturalWidth === 0) markMissing();
    img.addEventListener("error", markMissing);
  });
});