
/* ==================================================
   MASTERMIND CLOUD SERVER
   PREMIUM CYBER-TECH JAVASCRIPT
================================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* ================================================
     INITIAL SETTINGS
  ================================================ */

  const root = document.documentElement;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const isMobile = window.matchMedia(
    "(max-width: 768px)"
  ).matches;

  /* ================================================
     LUCIDE ICONS
  ================================================ */

  function refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  refreshIcons();

  /* ================================================
     CURRENT YEAR
  ================================================ */

  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  /* ================================================
     PAGE LOADER
  ================================================ */

  const pageLoader = document.getElementById("pageLoader");

  function hideLoader() {
    if (!pageLoader) return;

    pageLoader.classList.add("loaded");

    setTimeout(() => {
      pageLoader.style.display = "none";
    }, 800);
  }

  if (document.readyState === "complete") {
    setTimeout(hideLoader, 500);
  } else {
    window.addEventListener("load", () => {
      setTimeout(hideLoader, 500);
    }, { once: true });
  }

  // Fallback in case an external resource loads slowly.
  setTimeout(hideLoader, 3500);

  /* ================================================
     THEME SYSTEM
  ================================================ */

  const themeToggle = document.getElementById("themeToggle");
  const themePanel = document.getElementById("themePanel");

  const themeButtons = document.querySelectorAll(
    ".theme-option[data-theme]"
  );

  const availableThemes = [
    "dark",
    "light",
    "ocean",
    "purple",
    "emerald",
    "sunset"
  ];

  function applyTheme(theme) {
    if (!availableThemes.includes(theme)) {
      theme = "dark";
    }

    root.setAttribute("data-theme", theme);

    try {
      localStorage.setItem("mastermind-theme", theme);
    } catch (error) {
      console.warn("Theme preference storage unavailable.");
    }

    themeButtons.forEach((button) => {
      const selected =
        button.getAttribute("data-theme") === theme;

      button.classList.toggle("selected", selected);

      if (selected) {
        button.setAttribute("aria-pressed", "true");
      } else {
        button.setAttribute("aria-pressed", "false");
      }
    });
  }

  let savedTheme = "dark";

  try {
    savedTheme =
      localStorage.getItem("mastermind-theme") || "dark";
  } catch (error) {
    console.warn("Could not read saved theme.");
  }

  applyTheme(savedTheme);

  function closeThemePanel() {
    if (!themePanel) return;

    themePanel.classList.remove("active");

    if (themeToggle) {
      themeToggle.setAttribute("aria-expanded", "false");
    }
  }

  function toggleThemePanel() {
    if (!themePanel) return;

    const isOpen = themePanel.classList.toggle("active");

    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    }
  }

  if (themeToggle && themePanel) {
    themeToggle.setAttribute("aria-expanded", "false");

    themeToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleThemePanel();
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

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const theme = button.getAttribute("data-theme");

      applyTheme(theme);
      closeThemePanel();
    });
  });

  /* ================================================
     BACKGROUND PARTICLES
  ================================================ */

  const particleContainer = document.querySelector(
    ".bg-particles"
  );

  function createParticles() {
    if (!particleContainer || reducedMotion) return;

    particleContainer.innerHTML = "";

    const count = isMobile ? 14 : 32;

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const particle = document.createElement("span");

      particle.className = "particle";

      const size = 2 + Math.random() * 3;

      particle.style.left = Math.random() * 100 + "%";
      particle.style.width = size + "px";
      particle.style.height = size + "px";

      particle.style.animationDuration =
        9 + Math.random() * 17 + "s";

      particle.style.animationDelay =
        -(Math.random() * 20) + "s";

      fragment.appendChild(particle);
    }

    particleContainer.appendChild(fragment);
  }

  createParticles();

  /* ================================================
     MOUSE PARALLAX
  ================================================ */

  const heroVisual = document.getElementById("heroVisual");

  const cloudCore = document.querySelector(".cloud-core");

  const visualGlow = document.querySelector(".visual-glow");

  let parallaxFrame = null;

  if (
    heroVisual &&
    cloudCore &&
    !isMobile &&
    !reducedMotion
  ) {
    heroVisual.addEventListener("mousemove", (event) => {
      const rect = heroVisual.getBoundingClientRect();

      const x =
        (event.clientX - rect.left) / rect.width - 0.5;

      const y =
        (event.clientY - rect.top) / rect.height - 0.5;

      if (parallaxFrame) {
        cancelAnimationFrame(parallaxFrame);
      }

      parallaxFrame = requestAnimationFrame(() => {
        cloudCore.style.transform =
          `translate3d(${x * 15}px, ${y * 15}px, 0) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;

        if (visualGlow) {
          visualGlow.style.transform =
            `translate3d(${x * 25}px, ${y * 25}px, 0)`;
        }

        parallaxFrame = null;
      });
    });

    heroVisual.addEventListener("mouseleave", () => {
      if (parallaxFrame) {
        cancelAnimationFrame(parallaxFrame);
        parallaxFrame = null;
      }

      cloudCore.style.transform = "";
      
      if (visualGlow) {
        visualGlow.style.transform = "";
      }
    });
  }

  /* ================================================
     BUTTON RIPPLE EFFECT
  ================================================ */

  const rippleButtons = document.querySelectorAll(
    ".primary-btn, .secondary-btn"
  );

  rippleButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      if (reducedMotion) return;

      const rect = button.getBoundingClientRect();

      const ripple = document.createElement("span");

      ripple.className = "ripple";

      ripple.style.left =
        event.clientX - rect.left + "px";

      ripple.style.top =
        event.clientY - rect.top + "px";

      button.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 700);
    });
  });

  /* ================================================
     SMOOTH SCROLLING
  ================================================ */

  document.querySelectorAll('a[href^="#"]').forEach(
    (link) => {
      link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") {
          event.preventDefault();

          window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth"
          });

          return;
        }

        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start"
        });
      });
    }
  );

  /* ================================================
     SCROLL REVEAL
  ================================================ */

  const revealElements = document.querySelectorAll(
    ".section-heading, .about-content, .footer-content"
  );

  if (
    "IntersectionObserver" in window &&
    !reducedMotion
  ) {
    revealElements.forEach((element) => {
      element.classList.add("reveal-hidden");
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-hidden");

            entry.target.classList.add("reveal-visible");

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach((element) => {
      element.classList.add("reveal-visible");
    });
  }

  /* ================================================
     BACK TO TOP
  ================================================ */

  const backToTop = document.getElementById("backToTop");

  if (backToTop) {
    function updateBackToTop() {
      const shouldShow = window.scrollY > 350;

      backToTop.classList.toggle("visible", shouldShow);
    }

    window.addEventListener(
      "scroll",
      updateBackToTop,
      { passive: true }
    );

    updateBackToTop();

    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth"
      });
    });
  }

  /* ================================================
     PAGE VISIBILITY
  ================================================ */

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      document.body.classList.add("page-hidden");
    } else {
      document.body.classList.remove("page-hidden");
    }
  });

  /* ================================================
     FINAL INITIALIZATION
  ================================================ */

  refreshIcons();

  console.log(
    "%c MASTERMIND CLOUD SERVER ",
    "background:#ff174f;color:#fff;padding:10px 16px;border-radius:7px;font-weight:900;"
  );

  console.log(
    "%c Premium Cyber Interface Initialized ",
    "color:#ff527c;font-weight:bold;"
  );

});
