
/* =====================================================
   MASTERMIND CLOUD SERVER
   Complete JavaScript - 40 Theme Support
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* ELEMENTS */
  const body = document.body;
  const themeToggle = document.getElementById("themeToggle");
  const themePanel = document.getElementById("themePanel");
  const themeOptions = document.querySelectorAll(".theme-option");
  const pageLoader = document.getElementById("pageLoader");
  const backToTop = document.getElementById("backToTop");
  const year = document.getElementById("year");
  const heroVisual = document.getElementById("heroVisual");

  /* ICONS */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  refreshIcons();

  /* FOOTER YEAR */
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  /* =====================================================
     THEME SYSTEM
     ===================================================== */

  const DEFAULT_THEME = "cyber-blue";

  const validThemes = new Set(
    Array.from(themeOptions)
      .map((button) => button.dataset.theme)
      .filter(Boolean)
  );

  function setTheme(themeName, save = true) {
    const theme = validThemes.has(themeName)
      ? themeName
      : DEFAULT_THEME;

    body.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-theme", theme);

    themeOptions.forEach((button) => {
      const active = button.dataset.theme === theme;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (save) {
      try {
        localStorage.setItem("mastermind-cloud-theme", theme);
      } catch (error) {
        console.warn("Theme storage is unavailable.");
      }
    }

    const themeMeta = document.querySelector(
      'meta[name="theme-color"]'
    );

    if (themeMeta) {
      const background = getComputedStyle(body)
        .getPropertyValue("--bg")
        .trim();

      if (background) {
        themeMeta.setAttribute("content", background);
      }
    }
  }

  /* LOAD SAVED THEME */
  let savedTheme = DEFAULT_THEME;

  try {
    savedTheme =
      localStorage.getItem("mastermind-cloud-theme") ||
      DEFAULT_THEME;
  } catch (error) {
    savedTheme = DEFAULT_THEME;
  }

  setTheme(savedTheme, false);

  /* THEME BUTTONS */
  themeOptions.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedTheme = button.dataset.theme;
      setTheme(selectedTheme, true);
    });
  });

  /* =====================================================
     THEME PANEL OPEN / CLOSE
     ===================================================== */

  function openThemePanel() {
    if (!themePanel) return;

    themePanel.classList.add("active", "show");

    if (themeToggle) {
      themeToggle.classList.add("active");
      themeToggle.setAttribute("aria-expanded", "true");
    }
  }

  function closeThemePanel() {
    if (!themePanel) return;

    themePanel.classList.remove("active", "show");

    if (themeToggle) {
      themeToggle.classList.remove("active");
      themeToggle.setAttribute("aria-expanded", "false");
    }
  }

  if (themeToggle && themePanel) {
    themeToggle.addEventListener("click", (event) => {
      event.stopPropagation();

      const isOpen =
        themePanel.classList.contains("active") ||
        themePanel.classList.contains("show");

      if (isOpen) {
        closeThemePanel();
      } else {
        openThemePanel();
      }
    });

    themePanel.addEventListener("click", (event) => {
      event.stopPropagation();
    });

    document.addEventListener("click", (event) => {
      if (
        !themePanel.contains(event.target) &&
        !themeToggle.contains(event.target)
      ) {
        closeThemePanel();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeThemePanel();
      }
    });
  }

  /* =====================================================
     PAGE LOADER
     ===================================================== */

  let loaderHidden = false;

  function hidePageLoader() {
    if (!pageLoader || loaderHidden) return;

    loaderHidden = true;

    pageLoader.classList.add("loaded");
    pageLoader.classList.add("hide");

    window.setTimeout(() => {
      pageLoader.style.display = "none";
    }, 700);
  }

  window.addEventListener("load", hidePageLoader);

  window.setTimeout(hidePageLoader, 2500);

  /* =====================================================
     BACK TO TOP
     ===================================================== */

  function updateBackToTop() {
    if (!backToTop) return;

    const visible = window.scrollY > 350;

    backToTop.classList.toggle("show", visible);
    backToTop.classList.toggle("active", visible);
  }

  window.addEventListener(
    "scroll",
    updateBackToTop,
    { passive: true }
  );

  updateBackToTop();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  /* =====================================================
     SCROLL REVEAL
     ===================================================== */

  const revealElements = document.querySelectorAll(
    [
      ".hero-content",
      ".hero-visual",
      ".section-heading",
      ".about-text",
      ".about-visual",
      ".stat-item",
      ".floating-card"
    ].join(",")
  );

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(
              "revealed",
              "visible"
            );

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach((element) => {
      element.classList.add("scroll-reveal");
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach((element) => {
      element.classList.add("revealed", "visible");
    });
  }

  /* =====================================================
     BACKGROUND PARTICLES
     ===================================================== */

  const particleContainer =
    document.querySelector(".bg-particles");

  if (
    particleContainer &&
    particleContainer.children.length === 0
  ) {
    const particleCount =
      window.innerWidth < 600 ? 22 : 38;

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("span");

      particle.className = "particle";
      particle.setAttribute("aria-hidden", "true");

      particle.style.left =
        `${Math.random() * 100}%`;

      particle.style.top =
        `${Math.random() * 100}%`;

      particle.style.animationDelay =
        `${Math.random() * 8}s`;

      particle.style.animationDuration =
        `${6 + Math.random() * 9}s`;

      fragment.appendChild(particle);
    }

    particleContainer.appendChild(fragment);
  }

  /* =====================================================
     HERO PARALLAX
     ===================================================== */

  if (
    heroVisual &&
    window.matchMedia("(pointer: fine)").matches
  ) {
    let animationFrame = null;

    document.addEventListener("mousemove", (event) => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      animationFrame = requestAnimationFrame(() => {
        const x =
          (event.clientX / window.innerWidth - 0.5) * 10;

        const y =
          (event.clientY / window.innerHeight - 0.5) * 10;

        heroVisual.style.transform =
          `translate3d(${x}px, ${y}px, 0)`;
      });
    });

    document.addEventListener("mouseleave", () => {
      heroVisual.style.transform = "";
    });
  }

  /* =====================================================
     BUTTON RIPPLE EFFECT
     ===================================================== */

  document
    .querySelectorAll(".primary-btn, .secondary-btn")
    .forEach((button) => {

      button.addEventListener("click", (event) => {
        const rect = button.getBoundingClientRect();

        const size = Math.max(
          rect.width,
          rect.height
        );

        const ripple = document.createElement("span");

        ripple.className = "button-ripple";

        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;

        ripple.style.left =
          `${event.clientX - rect.left - size / 2}px`;

        ripple.style.top =
          `${event.clientY - rect.top - size / 2}px`;

        button.appendChild(ripple);

        window.setTimeout(() => {
          ripple.remove();
        }, 650);
      });
    });

  /* INITIALIZE */
  refreshIcons();

});
