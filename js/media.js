/* ==========================================================================
   CENIT Studio — Media Lazy Loading, Video Players, Filters & Lightbox
   ========================================================================== */

(function (app) {
  "use strict";

  function hydrateVideo(video) {
    if (!video || video.dataset.loaded === "true") return;
    const sources = video.querySelectorAll("source[data-src]");
    if (sources.length) {
      sources.forEach(function (source) {
        const src = source.getAttribute("data-src");
        if (src) source.setAttribute("src", src);
      });
      video.dataset.loaded = "true";
      video.load();
      return;
    }

    const src = video.getAttribute("data-src");
    if (!src) return;
    video.src = src;
    video.dataset.loaded = "true";
    video.load();
  }

  function safePlay(video) {
    if (!video) return;
    const promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(function () {
        // Ignore browser autoplay restrictions gracefully
      });
    }
  }

  function initHeroVideo() {
    const heroVideo = document.querySelector("[data-hero-video]");
    if (!heroVideo) return;

    heroVideo.muted = true;
    heroVideo.playsInline = true;
    safePlay(heroVideo);

    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              safePlay(heroVideo);
            } else {
              heroVideo.pause();
            }
          });
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(heroVideo);
    }
  }

  function initPortfolioMedia() {
    const filterButtons = document.querySelectorAll("[data-filter]");
    const workItems = document.querySelectorAll("[data-work-item]");
    const countLabel = document.querySelector("[data-portfolio-count]");

    function pauseAllVideos(exceptVideo) {
      workItems.forEach(function (item) {
        const vid = item.querySelector("video");
        if (!vid || vid === exceptVideo) return;
        vid.pause();
        item.classList.remove("is-playing");
        item.dataset.manualPlay = "false";
      });
    }

    // Lightbox setup
    const lightbox = document.querySelector("[data-lightbox]");
    const lightboxStage = document.querySelector("[data-lightbox-stage]");
    const lightboxTitle = document.querySelector("[data-lightbox-title]");
    const lightboxSubtitle = document.querySelector("[data-lightbox-subtitle]");
    const lightboxClose = document.querySelector("[data-lightbox-close]");
    let lastFocusedElement = null;

    function closeLightbox() {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      const activeVideo = lightboxStage ? lightboxStage.querySelector("video") : null;
      if (activeVideo) {
        activeVideo.pause();
        activeVideo.removeAttribute("src");
        activeVideo.load();
      }
      if (lightboxStage) lightboxStage.innerHTML = "";
      lightbox.removeAttribute("data-orientation");
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    }

    function openLightbox(item) {
      if (!lightbox || !lightboxStage) return;
      lastFocusedElement = document.activeElement;
      pauseAllVideos(null);

      const type = item.getAttribute("data-media-type");
      const title = item.getAttribute("data-title") || "";
      const subtitle = item.getAttribute("data-subtitle") || "";

      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxSubtitle) lightboxSubtitle.textContent = subtitle;
      lightboxStage.innerHTML = "";

      const sourceStage = item.querySelector("[data-work-stage]");
      const isInitialPortrait =
        sourceStage &&
        (sourceStage.classList.contains("work-item__stage--reel") ||
          sourceStage.classList.contains("work-item__stage--portrait"));
      lightbox.setAttribute("data-orientation", isInitialPortrait ? "portrait" : "landscape");

      if (type === "video") {
        const sourceVideo = item.querySelector("video");
        const poster = sourceVideo ? sourceVideo.getAttribute("poster") || "" : "";

        const player = document.createElement("video");
        if (poster) player.poster = poster;
        player.controls = true;
        player.autoplay = true;
        player.loop = true;
        player.playsInline = true;

        player.addEventListener("loadedmetadata", function () {
          if (!player.videoWidth || !player.videoHeight) return;
          lightbox.setAttribute(
            "data-orientation",
            player.videoHeight > player.videoWidth ? "portrait" : "landscape"
          );
        });

        const sourceNodes = sourceVideo ? sourceVideo.querySelectorAll("source") : [];
        if (sourceNodes.length) {
          sourceNodes.forEach(function (node) {
            const url = node.getAttribute("src") || node.getAttribute("data-src");
            if (!url) return;
            const srcEl = document.createElement("source");
            srcEl.src = url;
            srcEl.type = node.getAttribute("type") || "video/mp4";
            player.appendChild(srcEl);
          });
        } else if (sourceVideo) {
          const singleSrc = sourceVideo.getAttribute("data-src") || sourceVideo.src;
          if (singleSrc) player.src = singleSrc;
        }

        lightboxStage.appendChild(player);
        safePlay(player);
      } else {
        const sourceImg = item.querySelector("img");
        const img = document.createElement("img");
        img.addEventListener("load", function () {
          if (!img.naturalWidth || !img.naturalHeight) return;
          lightbox.setAttribute(
            "data-orientation",
            img.naturalHeight > img.naturalWidth ? "portrait" : "landscape"
          );
        });
        img.src = sourceImg ? sourceImg.getAttribute("data-full-src") || sourceImg.src : "";
        img.alt = sourceImg ? sourceImg.alt : title;
        lightboxStage.appendChild(img);
      }

      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
      if (lightboxClose) lightboxClose.focus();
    }

    if (lightbox && lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
      lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) closeLightbox();
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeLightbox();
      });
    }

    // Bind inline video playback & lightbox actions on each work item
    const supportsHover =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    workItems.forEach(function (item) {
      const stage = item.querySelector("[data-work-stage]");
      const video = item.querySelector("video");
      const playBtn = item.querySelector("[data-action='play']");
      const muteBtn = item.querySelector("[data-action='mute']");
      const expandBtns = item.querySelectorAll("[data-action='lightbox']");

      expandBtns.forEach(function (btn) {
        btn.addEventListener("click", function (event) {
          event.stopPropagation();
          openLightbox(item);
        });
      });

      if (!video) {
        if (stage) {
          stage.addEventListener("click", function (event) {
            if (event.target.closest("a[href]")) return;
            openLightbox(item);
          });
        }
        return;
      }

      function togglePlay(event) {
        if (event) event.stopPropagation();
        hydrateVideo(video);

        if (video.paused) {
          pauseAllVideos(video);
          item.dataset.manualPlay = "true";
          item.classList.add("is-playing");
          safePlay(video);
        } else {
          video.pause();
          item.dataset.manualPlay = "false";
          item.classList.remove("is-playing");
        }
      }

      if (playBtn) {
        playBtn.addEventListener("click", togglePlay);
      }

      if (stage) {
        stage.addEventListener("click", togglePlay);

        if (supportsHover) {
          stage.addEventListener("mouseenter", function () {
            if (item.dataset.manualPlay === "true") return;
            hydrateVideo(video);
            video.muted = true;
            item.classList.add("is-playing");
            safePlay(video);
          });

          stage.addEventListener("mouseleave", function () {
            if (item.dataset.manualPlay === "true") return;
            video.pause();
            item.classList.remove("is-playing");
          });
        }
      }

      if (muteBtn) {
        muteBtn.addEventListener("click", function (event) {
          event.stopPropagation();
          hydrateVideo(video);
          video.muted = !video.muted;
          const hasIcon = Boolean(muteBtn.querySelector("svg"));
          if (!hasIcon) {
            muteBtn.textContent = video.muted ? "Audio off" : "Audio on";
          }
          muteBtn.classList.toggle("is-unmuted", !video.muted);
          muteBtn.setAttribute("aria-pressed", String(!video.muted));
          muteBtn.setAttribute("aria-label", video.muted ? "Activar audio" : "Silenciar audio");
          muteBtn.setAttribute("title", video.muted ? "Audio off" : "Audio on");
          if (video.paused) {
            pauseAllVideos(video);
            item.dataset.manualPlay = "true";
            item.classList.add("is-playing");
            safePlay(video);
          }
        });
      }
    });

    // Mobile 1-per-view Portfolio Carousel (synced with filters, videos & lightbox)
    const track = document.querySelector("[data-portfolio-track]");
    const carousel = track ? track.closest(".portfolio-carousel") : null;
    const prevBtn = document.querySelector("[data-portfolio-prev]");
    const nextBtn = document.querySelector("[data-portfolio-next]");
    const navWrap = document.querySelector("[data-portfolio-nav]");
    const dotsContainer = document.querySelector("[data-portfolio-dots]");
    const carouselCounter = document.querySelector("[data-portfolio-carousel-counter]");

    const MOBILE_BP = 680;
    const AUTOPLAY_MS = 5000;
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let activeSlide = 0;
    let portfolioRaf = null;
    let portfolioTimer = null;
    let portfolioInView = true;
    let portfolioUserPaused = false;
    let portfolioDraggedDist = 0;

    function isPortfolioCarousel() {
      return window.innerWidth < MOBILE_BP;
    }

    function getVisibleWorks() {
      return Array.from(workItems).filter(function (item) {
        return !item.classList.contains("is-hidden");
      });
    }

    function isAnyPortfolioVideoPlaying() {
      return Array.from(workItems).some(function (item) {
        return item.classList.contains("is-playing");
      });
    }

    function isLightboxOpen() {
      return Boolean(lightbox && lightbox.classList.contains("is-open"));
    }

    function stopPortfolioAutoplay() {
      if (portfolioTimer) {
        window.clearInterval(portfolioTimer);
        portfolioTimer = null;
      }
    }

    function startPortfolioAutoplay() {
      stopPortfolioAutoplay();
      const visible = getVisibleWorks();
      if (
        prefersReducedMotion ||
        !isPortfolioCarousel() ||
        visible.length <= 1 ||
        !portfolioInView ||
        portfolioUserPaused ||
        isAnyPortfolioVideoPlaying() ||
        isLightboxOpen() ||
        document.hidden
      ) {
        return;
      }
      portfolioTimer = window.setInterval(function () {
        if (
          !isPortfolioCarousel() ||
          isAnyPortfolioVideoPlaying() ||
          isLightboxOpen() ||
          document.hidden
        ) {
          return;
        }
        scrollToWorkSlide(activeSlide + 1);
      }, AUTOPLAY_MS);
    }

    function syncPortfolioControls(index) {
      const visible = getVisibleWorks();
      const total = visible.length;
      const showControls = total > 1;

      if (prevBtn) prevBtn.classList.toggle("is-hidden", !showControls);
      if (nextBtn) nextBtn.classList.toggle("is-hidden", !showControls);
      if (navWrap) navWrap.classList.toggle("is-hidden", !showControls);

      if (!total) return;
      activeSlide = ((index % total) + total) % total;

      if (dotsContainer) {
        const dotBtns = dotsContainer.querySelectorAll(".portfolio-dot");
        dotBtns.forEach(function (dot, i) {
          const active = i === activeSlide;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-current", String(active));
        });
      }

      if (carouselCounter) {
        carouselCounter.textContent =
          String(activeSlide + 1).padStart(2, "0") +
          " / " +
          String(total).padStart(2, "0");
      }
    }

    function getClosestWorkSlide() {
      if (!track) return 0;
      const visible = getVisibleWorks();
      if (!visible.length) return 0;
      const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
      let closest = 0;
      let minDist = Infinity;

      visible.forEach(function (item, idx) {
        const rect = item.getBoundingClientRect();
        const itemCenter = rect.left + rect.width / 2;
        const dist = Math.abs(itemCenter - trackCenter);
        if (dist < minDist) {
          minDist = dist;
          closest = idx;
        }
      });

      return closest;
    }

    function scrollToWorkSlide(index, instant) {
      if (!track) return;
      const visible = getVisibleWorks();
      if (!visible.length) return;
      const targetIndex = ((index % visible.length) + visible.length) % visible.length;
      const targetItem = visible[targetIndex];
      if (!targetItem) return;

      pauseAllVideos(null);
      track.scrollTo({
        left: targetItem.offsetLeft,
        behavior: instant ? "auto" : "smooth",
      });
      syncPortfolioControls(targetIndex);
    }

    function rebuildPortfolioDots() {
      if (!dotsContainer) return;
      const visible = getVisibleWorks();
      dotsContainer.innerHTML = "";

      visible.forEach(function (item, idx) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "portfolio-dot" + (idx === 0 ? " is-active" : "");
        btn.setAttribute("aria-label", "Ver trabajo " + (idx + 1) + ": " + (item.getAttribute("data-title") || ""));
        btn.setAttribute("aria-current", String(idx === 0));
        btn.addEventListener("click", function () {
          scrollToWorkSlide(idx);
          startPortfolioAutoplay();
        });
        dotsContainer.appendChild(btn);
      });

      syncPortfolioControls(0);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        scrollToWorkSlide(activeSlide - 1);
        startPortfolioAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        scrollToWorkSlide(activeSlide + 1);
        startPortfolioAutoplay();
      });
    }

    if (track) {
      const pauseTarget = carousel || track;

      pauseTarget.addEventListener("mouseenter", function () {
        portfolioUserPaused = true;
        stopPortfolioAutoplay();
      });

      pauseTarget.addEventListener("mouseleave", function () {
        portfolioUserPaused = false;
        startPortfolioAutoplay();
      });

      // Touch swipe left <-> right
      let pTouchStartX = 0;
      let pTouchStartY = 0;
      let pTouchDeltaX = 0;

      track.addEventListener(
        "touchstart",
        function (event) {
          if (!isPortfolioCarousel() || !event.touches.length) return;
          portfolioUserPaused = true;
          stopPortfolioAutoplay();
          pTouchStartX = event.touches[0].clientX;
          pTouchStartY = event.touches[0].clientY;
          pTouchDeltaX = 0;
        },
        { passive: true }
      );

      track.addEventListener(
        "touchmove",
        function (event) {
          if (!isPortfolioCarousel() || !event.touches.length) return;
          const dx = event.touches[0].clientX - pTouchStartX;
          const dy = event.touches[0].clientY - pTouchStartY;
          if (Math.abs(dx) > Math.abs(dy)) {
            pTouchDeltaX = dx;
          }
        },
        { passive: true }
      );

      track.addEventListener(
        "touchend",
        function () {
          if (!isPortfolioCarousel()) return;
          if (Math.abs(pTouchDeltaX) >= 45) {
            scrollToWorkSlide(pTouchDeltaX < 0 ? activeSlide + 1 : activeSlide - 1);
          } else {
            syncPortfolioControls(getClosestWorkSlide());
          }
          pTouchDeltaX = 0;
          portfolioUserPaused = false;
          startPortfolioAutoplay();
        },
        { passive: true }
      );

      // Mouse drag support in narrow mobile viewports / DevTools
      let pMouseDown = false;
      let pDragStartX = 0;
      let pDragStartScroll = 0;

      track.addEventListener("mousedown", function (event) {
        if (!isPortfolioCarousel() || event.button !== 0) return;
        pMouseDown = true;
        portfolioUserPaused = true;
        stopPortfolioAutoplay();
        pDragStartX = event.pageX;
        pDragStartScroll = track.scrollLeft;
        portfolioDraggedDist = 0;
        track.classList.add("is-dragging");
      });

      window.addEventListener("mousemove", function (event) {
        if (!pMouseDown) return;
        const walk = event.pageX - pDragStartX;
        portfolioDraggedDist = Math.abs(walk);
        track.scrollLeft = pDragStartScroll - walk;
      });

      window.addEventListener("mouseup", function (event) {
        if (!pMouseDown) return;
        pMouseDown = false;
        track.classList.remove("is-dragging");
        const delta = event.pageX - pDragStartX;
        if (Math.abs(delta) >= 45) {
          scrollToWorkSlide(delta < 0 ? activeSlide + 1 : activeSlide - 1);
        } else {
          scrollToWorkSlide(getClosestWorkSlide());
        }
        portfolioUserPaused = false;
        startPortfolioAutoplay();
      });

      track.addEventListener(
        "click",
        function (event) {
          if (portfolioDraggedDist > 8) {
            event.preventDefault();
            event.stopPropagation();
            portfolioDraggedDist = 0;
          }
        },
        true
      );

      track.addEventListener(
        "scroll",
        function () {
          if (!isPortfolioCarousel() || portfolioRaf) return;
          portfolioRaf = window.requestAnimationFrame(function () {
            portfolioRaf = null;
            syncPortfolioControls(getClosestWorkSlide());
          });
        },
        { passive: true }
      );

      if ("IntersectionObserver" in window) {
        const pVisObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              portfolioInView = entry.isIntersecting;
              if (portfolioInView) {
                startPortfolioAutoplay();
              } else {
                stopPortfolioAutoplay();
              }
            });
          },
          { threshold: 0.2 }
        );
        pVisObserver.observe(pauseTarget);
      }

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          stopPortfolioAutoplay();
        } else {
          startPortfolioAutoplay();
        }
      });

      window.addEventListener("resize", function () {
        const nowMobile = isPortfolioCarousel();
        if (nowMobile !== lastMobileMode) {
          lastMobileMode = nowMobile;
          applyFilter(activeCategory);
          return;
        }
        syncPortfolioControls(getClosestWorkSlide());
        startPortfolioAutoplay();
      });
    }

    // Category filter & desktop "Ver todo" expand/collapse (1 per category on desktop, full horizontal carousel on mobile)
    const moreWrap = document.querySelector("[data-portfolio-more]");
    const toggleBtn = document.querySelector("[data-portfolio-toggle]");
    const toggleLabel = document.querySelector("[data-portfolio-toggle-label]");
    let activeCategory = "all";
    let isExpanded = false;
    let lastMobileMode = isPortfolioCarousel();

    function applyFilter(category, options) {
      const animateReveal = Boolean(options && options.animateReveal);
      const mobileCarousel = isPortfolioCarousel();
      const showAll = mobileCarousel || isExpanded;
      const seenCategories = new Set();
      let visibleCount = 0;
      let totalMatching = 0;
      let collapsedCount = 0;

      workItems.forEach(function (item) {
        const itemCategory = item.getAttribute("data-category") || "";
        const matchesCategory = category === "all" || itemCategory === category;
        let shouldShow = false;

        if (matchesCategory) {
          totalMatching += 1;
          if (!seenCategories.has(itemCategory)) {
            seenCategories.add(itemCategory);
            collapsedCount += 1;
            shouldShow = true;
          } else if (showAll) {
            shouldShow = true;
          }
        }

        const wasHidden = item.classList.contains("is-hidden");
        item.classList.toggle("is-hidden", !shouldShow);
        item.classList.remove("is-just-revealed");

        if (!shouldShow) {
          const vid = item.querySelector("video");
          if (vid && !vid.paused) {
            vid.pause();
            item.classList.remove("is-playing");
            item.dataset.manualPlay = "false";
          }
        } else {
          visibleCount += 1;
          item.classList.add("is-visible");
          if (animateReveal && wasHidden) {
            item.classList.add("is-just-revealed");
          }
        }
      });

      const hasMore = !mobileCarousel && totalMatching > collapsedCount;
      if (moreWrap) {
        moreWrap.classList.toggle("is-hidden", !hasMore);
      }
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-expanded", String(isExpanded));
      }
      if (toggleLabel) {
        toggleLabel.textContent = isExpanded ? "Ver menos" : "Ver todo";
      }

      if (countLabel) {
        const paddedVisible = String(visibleCount).padStart(2, "0");
        const paddedTotal = String(totalMatching).padStart(2, "0");
        if (visibleCount < totalMatching) {
          countLabel.textContent = paddedVisible + " de " + paddedTotal + " piezas";
        } else {
          countLabel.textContent = paddedVisible + (visibleCount === 1 ? " pieza" : " piezas");
        }
      }

      rebuildPortfolioDots();
      if (mobileCarousel) {
        scrollToWorkSlide(0, true);
      }
      startPortfolioAutoplay();
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const category = button.getAttribute("data-filter") || "all";
        activeCategory = category;
        isExpanded = false;
        filterButtons.forEach(function (btn) {
          const active = btn === button;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        applyFilter(category);
      });
    });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        const collapsing = isExpanded;
        const prevBtnTop = collapsing ? toggleBtn.getBoundingClientRect().top : 0;

        isExpanded = !isExpanded;
        applyFilter(activeCategory, { animateReveal: isExpanded });

        if (collapsing) {
          const newBtnTop = toggleBtn.getBoundingClientRect().top;
          const deltaY = newBtnTop - prevBtnTop;
          if (deltaY !== 0) {
            window.scrollTo({
              top: Math.max(0, window.scrollY + deltaY),
              behavior: "auto",
            });
          }
        }
      });
    }

    applyFilter("all");
  }

  function initServicesCarousel() {
    const track = document.querySelector("[data-services-track]");
    const carousel = track ? track.closest(".services-carousel") : null;
    const prevBtn = document.querySelector("[data-services-prev]");
    const nextBtn = document.querySelector("[data-services-next]");
    const dots = Array.from(document.querySelectorAll("[data-service-dot]"));
    const counter = document.querySelector("[data-services-counter]");

    if (!track) return;
    const cards = Array.from(track.querySelectorAll(".service-card"));
    if (!cards.length) return;

    const AUTOPLAY_MS = 5000;
    const DESKTOP_BP = 1024;
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let activeIndex = 0;
    let rafId = null;
    let autoplayTimer = null;
    let isInView = true;
    let isUserPaused = false;

    function isCarouselMode() {
      return window.innerWidth < DESKTOP_BP;
    }

    function getClosestIndex() {
      const trackRect = track.getBoundingClientRect();
      let closest = 0;
      let minDist = Infinity;

      cards.forEach(function (card, index) {
        const dist = Math.abs(card.getBoundingClientRect().left - trackRect.left);
        if (dist < minDist) {
          minDist = dist;
          closest = index;
        }
      });

      return closest;
    }

    function syncControls(index) {
      activeIndex = ((index % cards.length) + cards.length) % cards.length;

      dots.forEach(function (dot, i) {
        const isActive = i === activeIndex;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-current", String(isActive));
      });

      if (counter) {
        counter.textContent =
          String(activeIndex + 1).padStart(2, "0") +
          " / " +
          String(cards.length).padStart(2, "0");
      }
    }

    function scrollToCard(index) {
      const targetIndex = ((index % cards.length) + cards.length) % cards.length;
      const card = cards[targetIndex];
      if (!card) return;
      const styles = window.getComputedStyle(track);
      const padLeft = parseFloat(styles.paddingLeft) || 0;
      track.scrollTo({
        left: Math.max(0, card.offsetLeft - padLeft),
        behavior: "smooth",
      });
      syncControls(targetIndex);
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function startAutoplay() {
      stopAutoplay();
      if (prefersReducedMotion || !isCarouselMode() || !isInView || isUserPaused || document.hidden) {
        return;
      }
      autoplayTimer = window.setInterval(function () {
        if (!isCarouselMode() || document.hidden) return;
        scrollToCard(activeIndex + 1);
      }, AUTOPLAY_MS);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        scrollToCard(activeIndex - 1);
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        scrollToCard(activeIndex + 1);
        startAutoplay();
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        const idx = Number(dot.getAttribute("data-service-dot"));
        if (!Number.isNaN(idx)) {
          scrollToCard(idx);
          startAutoplay();
        }
      });
    });

    // Pause autoplay while user touches or hovers the carousel
    const pauseTarget = carousel || track;
    pauseTarget.addEventListener("mouseenter", function () {
      isUserPaused = true;
      stopAutoplay();
    });
    pauseTarget.addEventListener("mouseleave", function () {
      isUserPaused = false;
      startAutoplay();
    });

    // Touch swipe (finger left <-> right) with clean snap + loop at edges
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDeltaX = 0;

    track.addEventListener(
      "touchstart",
      function (event) {
        if (!isCarouselMode() || !event.touches.length) return;
        isUserPaused = true;
        stopAutoplay();
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        touchDeltaX = 0;
      },
      { passive: true }
    );

    track.addEventListener(
      "touchmove",
      function (event) {
        if (!isCarouselMode() || !event.touches.length) return;
        const dx = event.touches[0].clientX - touchStartX;
        const dy = event.touches[0].clientY - touchStartY;
        if (Math.abs(dx) > Math.abs(dy)) {
          touchDeltaX = dx;
        }
      },
      { passive: true }
    );

    track.addEventListener(
      "touchend",
      function () {
        if (!isCarouselMode()) return;
        const SWIPE_THRESHOLD = 45;
        if (Math.abs(touchDeltaX) >= SWIPE_THRESHOLD) {
          if (touchDeltaX < 0) {
            scrollToCard(activeIndex + 1);
          } else {
            scrollToCard(activeIndex - 1);
          }
        } else {
          syncControls(getClosestIndex());
        }
        touchDeltaX = 0;
        isUserPaused = false;
        startAutoplay();
      },
      { passive: true }
    );

    // Mouse drag-to-scroll for narrow viewports / DevTools testing
    let isMouseDown = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let draggedDistance = 0;

    track.addEventListener("mousedown", function (event) {
      if (!isCarouselMode() || event.button !== 0) return;
      isMouseDown = true;
      isUserPaused = true;
      stopAutoplay();
      dragStartX = event.pageX;
      dragStartScroll = track.scrollLeft;
      draggedDistance = 0;
      track.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", function (event) {
      if (!isMouseDown) return;
      const walk = event.pageX - dragStartX;
      draggedDistance = Math.abs(walk);
      track.scrollLeft = dragStartScroll - walk;
    });

    window.addEventListener("mouseup", function (event) {
      if (!isMouseDown) return;
      isMouseDown = false;
      track.classList.remove("is-dragging");
      const delta = event.pageX - dragStartX;
      if (Math.abs(delta) >= 45) {
        scrollToCard(delta < 0 ? activeIndex + 1 : activeIndex - 1);
      } else {
        scrollToCard(getClosestIndex());
      }
      isUserPaused = false;
      startAutoplay();
    });

    track.addEventListener(
      "click",
      function (event) {
        if (draggedDistance > 8) {
          event.preventDefault();
          event.stopPropagation();
          draggedDistance = 0;
        }
      },
      true
    );

    track.addEventListener(
      "scroll",
      function () {
        if (rafId) return;
        rafId = window.requestAnimationFrame(function () {
          rafId = null;
          syncControls(getClosestIndex());
        });
      },
      { passive: true }
    );

    if ("IntersectionObserver" in window) {
      const visibilityObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            isInView = entry.isIntersecting;
            if (isInView) {
              startAutoplay();
            } else {
              stopAutoplay();
            }
          });
        },
        { threshold: 0.2 }
      );
      visibilityObserver.observe(pauseTarget);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });

    window.addEventListener("resize", function () {
      syncControls(getClosestIndex());
      startAutoplay();
    });

    syncControls(0);
    startAutoplay();
  }

  app.initMedia = function () {
    initHeroVideo();
    initServicesCarousel();
    initPortfolioMedia();
  };
})(window.CenitApp = window.CenitApp || {});
