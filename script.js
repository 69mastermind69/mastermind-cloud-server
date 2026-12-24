
/* =========================================
   MASTERMIND CLOUD SERVER
   Premium JavaScript
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  // ICONS
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // CURRENT YEAR
  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // THEME SYSTEM
  const themeToggle = document.querySelector(".theme-toggle");
  const themePanel = document.querySelector(".theme-panel");
  const themeButtons = document.querySelectorAll(
    "[data-theme]"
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

    document.documentElement.setAttribute(
      "data-theme",
      theme
    );

    try {
      localStorage.setItem("mastermind-theme", theme);
    } catch (error) {
      console.warn("Theme preference could not be saved.");
    }
  }

  let savedTheme = "dark";

  try {
    savedTheme =
      localStorage.getItem("mastermind-theme") || "dark";
  } catch (error) {
    console.warn("Theme storage is unavailable.");
  }

  applyTheme(savedTheme);

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedTheme = button.getAttribute("data-theme");

      if (selectedTheme) {
        applyTheme(selectedTheme);
      }

      if (themePanel) {
        themePanel.classList.remove(
          "active",
          "open",
          "show"
        );
      }
    });
  });

  if (themeToggle && themePanel) {
    themeToggle.addEventListener("click", (event) => {
      event.stopPropagation();

      const isOpen =
        themePanel.classList.contains("active") ||
        themePanel.classList.contains("open") ||
        themePanel.classList.contains("show");

      themePanel.classList.toggle("active", !isOpen);
    });

    document.addEventListener("click", (event) => {
      if (
        !themePanel.contains(event.target) &&
        !themeToggle.contains(event.target)
      ) {
        themePanel.classList.remove(
          "active",
          "open",
          "show"
        );
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        themePanel.classList.remove(
          "active",
          "open",
          "show"
        );
      }
    });
  }

  // BACKGROUND PARTICLES
  const particleContainer = document.querySelector(
    ".bg-particles"
  );

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (particleContainer && !reducedMotion) {
    const particleCount =
      window.innerWidth < 768 ? 16 : 30;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("span");

      particle.className = "particle";

      particle.style.left = Math.random() * 100 + "%";
      particle.style.animationDuration =
        8 + Math.random() * 15 + "s";

      particle.style.animationDelay =
        Math.random() * 12 + "s";

      const size = 2 + Math.random() * 3;

      particle.style.width = size + "px";
      particle.style.height = size + "px";

      particleContainer.appendChild(particle);
    }
  }

  // BUTTON RIPPLE EFFECT
  const rippleButtons = document.querySelectorAll(
    ".primary-btn, .secondary-btn, .btn"
  );

  rippleButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const rect = button.getBoundingClientRect();

      const ripple = document.createElement("span");

      ripple.className = "ripple";

      ripple.style.left =
        event.clientX - rect.left + "px";

      ripple.style.top =
        event.clientY - rect.top + "px";

      button.style.position = "relative";
      button.style.overflow = "hidden";

      button.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 700);
    });
  });

  // SMOOTH ANCHOR SCROLLING
  document.querySelectorAll('a[href^="#"]').forEach(
    (link) => {
      link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (target) {
          event.preventDefault();

          target.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start"
          });
        }
      });
    }
  );

  // SCROLL REVEAL
  const revealElements = document.querySelectorAll(
    ".section-heading, .about-content, .footer-content"
  );

  if ("IntersectionObserver" in window && !reducedMotion) {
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
  }

  // REFRESH ICONS
  if (window.lucide) {
    window.lucide.createIcons();
  }

  console.log(
    "%c MASTERMIND CLOUD SERVER ",
    "background:#ff174f;color:white;padding:8px 14px;border-radius:6px;font-weight:bold;"
  );

  console.log("Premium interface initialized.");
});
