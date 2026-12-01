/* ============================================================
   Правосудная кара
   Меню, вкладки, появление секций, цифровой фон
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(pointer: fine)");

  /* ---------- Год ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Прелоадер ---------- */
  var preloader = document.getElementById("preloader");
  if (preloader) {
    var hidePreloader = function () {
      preloader.classList.add("is-done");
      window.setTimeout(function () {
        if (preloader && preloader.parentNode) preloader.remove();
      }, 900);
    };

    if (document.readyState === "complete") {
      window.setTimeout(hidePreloader, 420);
    } else {
      window.addEventListener("load", function () {
        window.setTimeout(hidePreloader, 420);
      });
    }

    // Подстраховка, если load не сработал вовремя
    window.setTimeout(hidePreloader, 3200);
  }

  /* ---------- Шапка и индикатор прокрутки ---------- */
  var header = document.getElementById("site-header");
  var progressBar = document.querySelector("#scroll-progress i");
  var ticking = false;

  function onScrollFrame() {
    var top = window.pageYOffset || document.documentElement.scrollTop;

    if (header) {
      header.classList.toggle("is-scrolled", top > 8);
    }

    if (progressBar) {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var progress = docHeight > 0 ? Math.min(top / docHeight, 1) : 0;
      progressBar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    }

    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  onScrollFrame();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Мобильное меню ---------- */
  var nav = document.getElementById("nav");
  var navToggle = document.getElementById("nav-toggle");

  if (nav && navToggle) {
    var setNav = function (open) {
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
      document.body.classList.toggle("nav-open", open);
    };

    navToggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      setNav(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNav(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) setNav(false);
    });
  }

  /* ---------- Появление при прокрутке ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (revealItems.length) {
    if ("IntersectionObserver" in window && !reduceMotion.matches) {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
      );

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    }
  }

  /* ---------- Активный пункт меню ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var spySections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (spySections.length && "IntersectionObserver" in window) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = "#" + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-current", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-38% 0px -50% 0px", threshold: 0 }
    );

    spySections.forEach(function (section) {
      spyObserver.observe(section);
    });
  }

  /* ---------- Вкладки услуг ---------- */
  var tabsRoot = document.querySelector("[data-tabs]");

  if (tabsRoot) {
    var tabs = Array.prototype.slice.call(tabsRoot.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    });
    var indicator = tabsRoot.querySelector(".service-tabs-indicator");
    var tabsList = tabsRoot.querySelector('[role="tablist"]');
    var horizontalTabs = window.matchMedia("(max-width: 900px)");

    var syncOrientation = function () {
      if (tabsList) {
        tabsList.setAttribute(
          "aria-orientation",
          horizontalTabs.matches ? "horizontal" : "vertical"
        );
      }
    };

    syncOrientation();
    if (typeof horizontalTabs.addEventListener === "function") {
      horizontalTabs.addEventListener("change", syncOrientation);
    }

    var moveIndicator = function (tab) {
      if (!indicator || !tab || !tabsList) return;
      if (window.innerWidth <= 900) return;
      var offset = tab.offsetTop - parseFloat(getComputedStyle(tabsList).paddingTop || "0");
      indicator.style.transform = "translateY(" + Math.max(offset, 0) + "px)";
      indicator.style.height = tab.offsetHeight + "px";
    };

    var activateTab = function (index, focus) {
      tabs.forEach(function (tab, i) {
        var active = i === index;
        var panel = panels[i];

        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;

        if (panel) {
          panel.hidden = !active;
          panel.classList.toggle("is-active", active);
        }
      });

      if (focus && tabs[index]) tabs[index].focus();
      moveIndicator(tabs[index]);
    };

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(index, false);
      });

      tab.addEventListener("keydown", function (event) {
        var next = null;

        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          next = (index + 1) % tabs.length;
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          next = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          next = 0;
        } else if (event.key === "End") {
          next = tabs.length - 1;
        }

        if (next !== null) {
          event.preventDefault();
          activateTab(next, true);
        }
      });
    });

    // Ставим индикатор после загрузки шрифтов и при изменении размера
    var refreshIndicator = function () {
      var active = tabsRoot.querySelector(".service-tab.is-active");
      moveIndicator(active);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshIndicator);
    }
    window.addEventListener("load", refreshIndicator);
    window.addEventListener("resize", refreshIndicator);

    if ("ResizeObserver" in window && tabsList) {
      new ResizeObserver(refreshIndicator).observe(tabsList);
    }

    refreshIndicator();
  }

  /* ---------- Цифровой дождь на фоне ---------- */
  var canvas = document.getElementById("rain");

  if (canvas && canvas.getContext && !reduceMotion.matches) {
    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var dpr = 1;
    var columns = [];
    var fontSize = 13;
    var lastFrame = 0;
    var rafId = null;

    var setupRain = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;

      if (!width || !height) return;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fontSize = width < 640 ? 11 : 13;
      var count = Math.ceil(width / (fontSize * 1.9));
      columns = [];

      for (var i = 0; i < count; i++) {
        columns.push({
          x: i * fontSize * 1.9 + 4,
          y: Math.random() * height,
          speed: fontSize * (0.55 + Math.random() * 0.55)
        });
      }
    };

    var drawRain = function (time) {
      if (document.hidden) {
        rafId = null;
        return;
      }

      if (time - lastFrame > 58) {
        ctx.clearRect(0, 0, width, height);
        ctx.font = fontSize + 'px "JetBrains Mono", Consolas, monospace';

        for (var i = 0; i < columns.length; i++) {
          var drop = columns[i];
          var bright = Math.random() > 0.94;

          ctx.fillStyle = bright
            ? "rgba(147, 226, 255, 0.34)"
            : "rgba(94, 200, 255, 0.13)";
          ctx.fillText(Math.random() > 0.5 ? "1" : "0", drop.x, drop.y);

          drop.y += drop.speed;

          if (drop.y > height + 20 && Math.random() > 0.975) {
            drop.y = Math.random() * -height * 0.4;
            drop.x = Math.random() * width;
          }
        }

        lastFrame = time;
      }

      rafId = window.requestAnimationFrame(drawRain);
    };

    var startRain = function () {
      if (rafId !== null || reduceMotion.matches) return;
      setupRain();
      rafId = window.requestAnimationFrame(drawRain);
    };

    var stopRain = function () {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        setupRain();
        ctx.clearRect(0, 0, width, height);
      }, 180);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopRain();
      } else {
        startRain();
      }
    });

    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", function (event) {
        if (event.matches) {
          stopRain();
          ctx.clearRect(0, 0, width * dpr, height * dpr);
        } else {
          startRain();
        }
      });
    }

    startRain();
  }

  /* ---------- Лёгкий параллакс логотипа ---------- */
  var parallax = document.querySelector("[data-parallax]");
  var hero = document.querySelector(".hero");

  if (parallax && hero && finePointer.matches && !reduceMotion.matches) {
    var heroRect = null;
    var parallaxFrame = null;
    var targetX = 0;
    var targetY = 0;

    var applyParallax = function () {
      parallax.style.setProperty("--tx", targetX.toFixed(1) + "px");
      parallax.style.setProperty("--ty", targetY.toFixed(1) + "px");
      parallaxFrame = null;
    };

    hero.addEventListener("pointermove", function (event) {
      if (!heroRect) heroRect = hero.getBoundingClientRect();
      var x = (event.clientX - heroRect.left) / heroRect.width - 0.5;
      var y = (event.clientY - heroRect.top) / heroRect.height - 0.5;

      targetX = Math.max(-1, Math.min(1, x)) * 13;
      targetY = Math.max(-1, Math.min(1, y)) * 13;

      if (!parallaxFrame) {
        parallaxFrame = window.requestAnimationFrame(applyParallax);
      }
    });

    hero.addEventListener("pointerleave", function () {
      targetX = 0;
      targetY = 0;
      if (!parallaxFrame) {
        parallaxFrame = window.requestAnimationFrame(applyParallax);
      }
    });

    window.addEventListener("resize", function () {
      heroRect = null;
    });
  }

  /* ---------- Подсветка карточек за курсором ---------- */
  var glowCards = Array.prototype.slice.call(
    document.querySelectorAll(".owner-card, .contact-card, .cta-panel")
  );

  if (finePointer.matches) {
    glowCards.forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", event.clientX - rect.left + "px");
        card.style.setProperty("--my", event.clientY - rect.top + "px");
      });
    });
  }
})();
