/* ==========================================================================
   CENIT Studio — Intersection Observer Scroll Reveals
   ========================================================================== */

(function (app) {
  "use strict";

  function initReveal() {
    document.documentElement.classList.remove("no-js");

    const revealItems = document.querySelectorAll(".reveal");
    if (!revealItems.length) return;

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = el.getAttribute("data-delay");
          if (delay) {
            el.style.setProperty("--reveal-delay", delay + "ms");
          }
          el.classList.add("is-visible");
          obs.unobserve(el);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  app.initReveal = initReveal;
})(window.CenitApp = window.CenitApp || {});
