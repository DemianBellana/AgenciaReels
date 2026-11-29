/* ==========================================================================
   CENIT Studio — Navigation, Sticky Header, Smooth Scroll & Mobile Drawer
   ========================================================================== */

(function (app) {
  "use strict";

  function initNavigation() {
    const header = document.querySelector("[data-header]");
    const menuToggle = document.querySelector("[data-menu-toggle]");
    const drawer = document.querySelector("[data-mobile-drawer]");
    const drawerLinks = drawer ? drawer.querySelectorAll("a") : [];
    const navLinks = document.querySelectorAll(".nav-link[href^='#']");
    const serviceTriggers = document.querySelectorAll("[data-select-service]");

    // Sticky white header compact state on scroll
    function syncHeaderState() {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 36);
      if (window.scrollY < 160) {
        navLinks.forEach(function (link) {
          link.classList.remove("is-active");
        });
      }
    }

    syncHeaderState();
    window.addEventListener("scroll", syncHeaderState, { passive: true });

    // Mobile drawer helpers
    function setDrawerOpen(isOpen) {
      if (!menuToggle || !drawer) return;
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
      drawer.classList.toggle("is-open", isOpen);
      drawer.setAttribute("aria-hidden", String(!isOpen));
      if (header) {
        header.classList.toggle("is-menu-open", isOpen);
      }
      document.body.classList.toggle("no-scroll", isOpen);
    }

    if (menuToggle && drawer) {
      menuToggle.addEventListener("click", function () {
        const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
        setDrawerOpen(!currentlyOpen);
      });

      drawerLinks.forEach(function (link) {
        link.addEventListener("click", function () {
          setDrawerOpen(false);
        });
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && drawer.classList.contains("is-open")) {
          setDrawerOpen(false);
          menuToggle.focus();
        }
      });

      window.addEventListener("resize", function () {
        if (window.innerWidth >= 900 && drawer.classList.contains("is-open")) {
          setDrawerOpen(false);
        }
      });
    }

    // Smooth scrolling with fixed-header offset
    document.querySelectorAll("a[href^='#']").forEach(function (anchor) {
      anchor.addEventListener("click", function (event) {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();
        const headerOffset = header ? header.offsetHeight : 72;
        const top = target.getBoundingClientRect().top + window.scrollY - headerOffset + 2;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: "smooth",
        });
      });
    });

    // Pre-select service when clicking from a service card
    serviceTriggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        const serviceValue = trigger.getAttribute("data-select-service");
        const serviceSelect = document.getElementById("servicio");
        if (serviceSelect && serviceValue) {
          serviceSelect.value = serviceValue;
          serviceSelect.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });
    });

    // Active section tracking in navbar
    const sections = Array.from(navLinks)
      .map(function (link) {
        return document.querySelector(link.getAttribute("href"));
      })
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            const id = "#" + entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          });
        },
        {
          rootMargin: "-40% 0px -48% 0px",
          threshold: 0,
        }
      );

      sections.forEach(function (section) {
        observer.observe(section);
      });
    }
  }

  app.initNavigation = initNavigation;
})(window.CenitApp = window.CenitApp || {});
