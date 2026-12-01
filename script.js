/* ============================================================
   Safe Place for Rabbits
   Мягкие анимации и три маленькие игры — без библиотек
   ============================================================ */
(function () {
  "use strict";

  var HEART_PATH =
    "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 " +
    "7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 " +
    "19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

  var HEART_COLORS = ["#d79aa6", "#e8b3bd", "#c98593", "#eec3c9"];

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function heartSVG() {
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      HEART_PATH +
      '"/></svg>'
    );
  }

  function plural(n, one, few, many) {
    var m10 = n % 10;
    var m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }

  /* ---------- Год в подвале ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Тень у шапки ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Мобильное меню ---------- */
  var nav = document.getElementById("nav");
  var navToggle = document.querySelector(".nav-toggle");

  if (nav && navToggle) {
    var setNav = function (open) {
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    };

    navToggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNav(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) setNav(false);
    });
  }

  /* ---------- Появление блоков при прокрутке ---------- */
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Сердечки на фоне ---------- */
  var heartsBg = document.getElementById("hearts-bg");

  if (heartsBg && !reduceMotion.matches) {
    var heartCount = window.innerWidth < 700 ? 9 : 14;

    for (var h = 0; h < heartCount; h++) {
      var bgHeart = document.createElement("span");
      var bgSize = 10 + Math.random() * 14;

      bgHeart.className = "bg-heart";
      bgHeart.style.left = Math.random() * 100 + "%";
      bgHeart.style.width = bgSize.toFixed(1) + "px";
      bgHeart.style.height = bgSize.toFixed(1) + "px";
      bgHeart.style.color = HEART_COLORS[h % HEART_COLORS.length];
      bgHeart.style.setProperty("--dur", (20 + Math.random() * 18).toFixed(1) + "s");
      bgHeart.style.setProperty("--delay", "-" + (Math.random() * 32).toFixed(1) + "s");
      bgHeart.style.setProperty("--sway", (Math.random() * 90 - 45).toFixed(0) + "px");
      bgHeart.style.setProperty("--o", (0.12 + Math.random() * 0.2).toFixed(2));
      bgHeart.innerHTML = heartSVG();
      heartsBg.appendChild(bgHeart);
    }
  }

  /* ---------- Вкладки о кроликах ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  if (tabs.length) {
    var panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    });

    var activateTab = function (index, focus) {
      tabs.forEach(function (tab, i) {
        var isActive = i === index;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-selected", isActive ? "true" : "false");
        tab.tabIndex = isActive ? 0 : -1;

        if (panels[i]) {
          panels[i].hidden = !isActive;
          panels[i].classList.toggle("is-active", isActive);
        }
      });

      if (focus) tabs[index].focus();
    };

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(index, false);
      });

      tab.addEventListener("keydown", function (event) {
        var next = null;

        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;

        if (next !== null) {
          event.preventDefault();
          activateTab(next, true);
        }
      });
    });
  }

  /* ---------- Общее: летящее сердечко ---------- */
  function spawnHeart(layer, x, y) {
    if (!layer) return;

    var size = 14 + Math.random() * 12;
    var heart = document.createElement("span");

    heart.className = "heart-pop";
    heart.setAttribute("aria-hidden", "true");
    heart.style.left = x + "px";
    heart.style.top = y + "px";
    heart.style.setProperty("--size", size.toFixed(0) + "px");
    heart.style.setProperty("--dx", (Math.random() * 70 - 35).toFixed(0) + "px");
    heart.style.setProperty("--dy", (-50 - Math.random() * 55).toFixed(0) + "px");
    heart.style.setProperty("--r", (Math.random() * 30 - 15).toFixed(0) + "deg");
    heart.style.setProperty("--c", HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]);
    heart.innerHTML = heartSVG();

    layer.appendChild(heart);
    heart.addEventListener("animationend", function () {
      heart.remove();
    });
  }

  /* ---------- Погладь кролика ---------- */
  var petZone = document.getElementById("pet-zone");
  var petCountEl = document.getElementById("pet-count");
  var petNoteEl = document.getElementById("pet-note");

  if (petZone && petCountEl) {
    var pets = 0;
    var lastPetTime = 0;

    var updatePetNote = function (n) {
      if (n === 1) petNoteEl.textContent = "кажется, ему нравится";
      else if (n === 10) petNoteEl.textContent = "он зажмурился";
      else if (n === 25) petNoteEl.textContent = "тихо мурчит…";
      else if (n === 50) petNoteEl.textContent = "засыпает — тише";
    };

    var petAt = function (x, y) {
      spawnHeart(petZone, x, y);
      pets++;
      petZone.classList.add("is-touched");
      petCountEl.textContent = pets + " " + plural(pets, "поглаживание", "поглаживания", "поглаживаний");
      updatePetNote(pets);
    };

    petZone.addEventListener("pointerdown", function (event) {
      var rect = petZone.getBoundingClientRect();
      lastPetTime = performance.now();
      petAt(event.clientX - rect.left, event.clientY - rect.top);
    });

    petZone.addEventListener("pointermove", function (event) {
      if (event.buttons !== 1) return;
      if (performance.now() - lastPetTime < 120) return;

      var rect = petZone.getBoundingClientRect();
      lastPetTime = performance.now();
      petAt(event.clientX - rect.left, event.clientY - rect.top);
    });

    // Активация с клавиатуры (Enter или пробел)
    petZone.addEventListener("click", function (event) {
      if (event.detail !== 0) return;
      var rect = petZone.getBoundingClientRect();
      petAt(rect.width / 2, rect.height / 2);
    });
  }

  /* ---------- Накорми кролика ---------- */
  var feedZone = document.getElementById("feed-zone");
  var feedHearts = document.getElementById("feed-hearts");
  var feedCountEl = document.getElementById("feed-count");
  var feedNoteEl = document.getElementById("feed-note");
  var treats = document.querySelectorAll(".treat");

  if (feedZone && feedHearts && feedCountEl && treats.length) {
    var fed = 0;
    var feedNotes = ["спасибо!", "очень вкусно", "он доволен", "ещё кусочек?"];

    var finishFeed = function () {
      fed++;
      feedCountEl.textContent = fed + " " + plural(fed, "угощение", "угощения", "угощений");
      feedNoteEl.textContent = feedNotes[(fed - 1) % feedNotes.length];

      var rect = feedZone.getBoundingClientRect();

      for (var i = 0; i < 3; i++) {
        spawnHeart(
          feedHearts,
          rect.width / 2 + (Math.random() * 90 - 45),
          rect.height * 0.42 + (Math.random() * 50 - 25)
        );
      }

      feedZone.classList.add("is-nibbling");
      window.setTimeout(function () {
        feedZone.classList.remove("is-nibbling");
      }, 700);
    };

    treats.forEach(function (treat) {
      treat.addEventListener("click", function () {
        var icon = treat.querySelector("svg");
        if (!icon) return;

        var from = treat.getBoundingClientRect();
        var to = feedZone.getBoundingClientRect();
        var startX = from.left + from.width / 2;
        var startY = from.top + from.height / 2;
        var endX = to.left + to.width / 2;
        var endY = to.top + to.height * 0.5;

        var fly = document.createElement("span");
        fly.className = "flying-treat";
        fly.setAttribute("aria-hidden", "true");
        fly.innerHTML = icon.outerHTML;
        fly.style.left = startX + "px";
        fly.style.top = startY + "px";
        fly.style.transform = "translate(-50%, -50%) scale(1)";
        document.body.appendChild(fly);

        if (fly.animate && !reduceMotion.matches) {
          var flight = fly.animate(
            [
              {
                transform: "translate(-50%, -50%) scale(1) rotate(0deg)",
                opacity: 1
              },
              {
                transform:
                  "translate(calc(-50% + " +
                  ((endX - startX) * 0.5).toFixed(0) +
                  "px), calc(-50% + " +
                  ((endY - startY) * 0.5 - 22).toFixed(0) +
                  "px)) scale(1.08) rotate(-8deg)",
                opacity: 1,
                offset: 0.55
              },
              {
                transform:
                  "translate(calc(-50% + " +
                  (endX - startX).toFixed(0) +
                  "px), calc(-50% + " +
                  (endY - startY).toFixed(0) +
                  "px)) scale(0.42) rotate(10deg)",
                opacity: 0.15
              }
            ],
            { duration: 720, easing: "cubic-bezier(0.3, 0.7, 0.3, 1)", fill: "forwards" }
          );

          flight.onfinish = function () {
            fly.remove();
            finishFeed();
          };
        } else {
          fly.remove();
          finishFeed();
        }
      });
    });
  }

  /* ---------- Поиграй с кроликом ---------- */
  var gameZone = document.getElementById("game-zone");
  var gameField = document.getElementById("game-field");
  var gameCountEl = document.getElementById("game-count");
  var gameNoteEl = document.getElementById("game-note");

  if (gameZone && gameField && gameCountEl) {
    var caught = 0;
    var gameVisible = false;
    var spawnTimer = null;

    var gameNotes = ["ещё!", "ловко!", "он доволен", "как здорово"];

    var burstAt = function (x, y) {
      var burst = document.createElement("span");

      burst.className = "heart-burst";
      burst.setAttribute("aria-hidden", "true");
      burst.style.left = x + "px";
      burst.style.top = y + "px";
      burst.style.setProperty("--size", (14 + Math.random() * 10).toFixed(0) + "px");
      burst.style.setProperty("--dx", (Math.random() * 44 - 22).toFixed(0) + "px");
      burst.style.setProperty("--dy", (-20 - Math.random() * 26).toFixed(0) + "px");
      burst.style.setProperty("--c", HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]);
      burst.innerHTML = heartSVG();

      gameField.appendChild(burst);
      burst.addEventListener("animationend", function () {
        burst.remove();
      });
    };

    var updateGameCount = function () {
      gameCountEl.textContent =
        caught + " " + plural(caught, "сердечко", "сердечка", "сердечек");
    };

    var spawnGameHeart = function () {
      if (!gameVisible) return;
      if (gameField.querySelectorAll(".game-heart").length >= 5) return;

      var heart = document.createElement("span");
      var size = 18 + Math.random() * 14;

      heart.className = "game-heart";
      heart.style.setProperty("--x", (10 + Math.random() * 80).toFixed(0) + "%");
      heart.style.setProperty("--s", size.toFixed(0) + "px");
      heart.style.setProperty("--d", (4.6 + Math.random() * 2.4).toFixed(1) + "s");
      heart.style.setProperty("--rise", (gameZone.clientHeight + 70).toFixed(0) + "px");
      heart.style.setProperty("--c", HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]);
      heart.innerHTML = heartSVG();

      if (reduceMotion.matches) {
        heart.style.setProperty("--y", (18 + Math.random() * 60).toFixed(0) + "%");
      }

      heart.addEventListener("click", function (event) {
        event.stopPropagation();

        var rect = heart.getBoundingClientRect();
        var fieldRect = gameField.getBoundingClientRect();

        burstAt(
          rect.left - fieldRect.left + rect.width / 2,
          rect.top - fieldRect.top + rect.height / 2
        );
        heart.remove();

        caught++;
        updateGameCount();
        gameZone.classList.add("is-played");

        if (caught % 8 === 0) {
          gameNoteEl.textContent = "бинки! кролик скачет от счастья";

          for (var i = 0; i < 5; i++) {
            burstAt(
              Math.random() * gameZone.clientWidth,
              Math.random() * gameZone.clientHeight * 0.6
            );
          }

          gameZone.classList.add("is-celebrating");
          window.setTimeout(function () {
            gameZone.classList.remove("is-celebrating");
          }, 1000);
        } else {
          gameNoteEl.textContent = gameNotes[(caught - 1) % gameNotes.length];
        }

        if (reduceMotion.matches) spawnGameHeart();
      });

      gameField.appendChild(heart);

      if (!reduceMotion.matches) {
        heart.addEventListener("animationend", function () {
          heart.remove();
        });
      }
    };

    var scheduleSpawn = function () {
      window.clearTimeout(spawnTimer);
      if (!gameVisible || reduceMotion.matches || document.hidden) return;

      spawnTimer = window.setTimeout(function () {
        spawnGameHeart();
        scheduleSpawn();
      }, 850 + Math.random() * 700);
    };

    var startGame = function () {
      if (reduceMotion.matches) {
        for (var i = 0; i < 4; i++) spawnGameHeart();
      } else {
        spawnGameHeart();
        window.setTimeout(spawnGameHeart, 350);
        scheduleSpawn();
      }
    };

    if ("IntersectionObserver" in window) {
      var gameObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            gameVisible = entry.isIntersecting;

            if (gameVisible) {
              startGame();
            } else {
              window.clearTimeout(spawnTimer);
              gameField.innerHTML = "";
            }
          });
        },
        { threshold: 0.15 }
      );

      gameObserver.observe(gameZone);
    } else {
      gameVisible = true;
      startGame();
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        window.clearTimeout(spawnTimer);
      } else if (gameVisible) {
        scheduleSpawn();
      }
    });
  }
})();
