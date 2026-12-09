
/* ==========================================
   MASTERMIND CLOUD
   PREMIUM INTERACTIVE APPLICATION
========================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  // ICON INITIALIZATION
  function refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  refreshIcons();

  // CURRENT YEAR
  const yearElement = document.getElementById("currentYear");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // THEME SYSTEM
  const themeButton = document.getElementById("themeButton");
  const themePanel = document.getElementById("themePanel");
  const closeThemeButton = document.getElementById("closeThemeButton");
  const backdrop = document.getElementById("panelBackdrop");
  const themeOptions = document.querySelectorAll(".theme-option");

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

    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem("mastermind_cloud_theme", theme);
    } catch (error) {
      console.warn("Theme preference could not be saved.");
    }

    themeOptions.forEach(option => {
      option.classList.toggle(
        "active",
        option.dataset.theme === theme
      );
    });
  }

  let savedTheme = "dark";

  try {
    savedTheme =
      localStorage.getItem("mastermind_cloud_theme") || "dark";
  } catch (error) {
    console.warn("Saved theme unavailable.");
  }

  applyTheme(savedTheme);

  function openThemePanel() {
    themePanel?.classList.add("active");
    backdrop?.classList.add("active");

    themePanel?.setAttribute("aria-hidden", "false");
  }

  function closeThemePanel() {
    themePanel?.classList.remove("active");
    backdrop?.classList.remove("active");

    themePanel?.setAttribute("aria-hidden", "true");
  }

  themeButton?.addEventListener("click", openThemePanel);
  closeThemeButton?.addEventListener("click", closeThemePanel);
  backdrop?.addEventListener("click", closeThemePanel);

  themeOptions.forEach(option => {
    option.addEventListener("click", () => {
      applyTheme(option.dataset.theme);
    });
  });

  // ESCAPE KEY
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeThemePanel();
    }
  });

  // ANIMATED PARTICLES
  const particleContainer = document.getElementById("particles");

  function createParticles() {
    if (!particleContainer) return;

    const particleCount = window.innerWidth < 600 ? 16 : 30;

    particleContainer.innerHTML = "";

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("span");

      particle.className = "live-particle";

      const size = Math.random() * 4 + 2;
      const left = Math.random() * 100;
      const duration = Math.random() * 12 + 8;
      const delay = Math.random() * 10;

      particle.style.cssText = `
        position: absolute;
        left: ${left}%;
        bottom: -20px;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: var(--primary);
        opacity: .55;
        box-shadow: 0 0 12px var(--primary);
        animation: particleRise ${duration}s linear ${delay}s infinite;
        pointer-events: none;
      `;

      particleContainer.appendChild(particle);
    }
  }

  createParticles();

  // PARTICLE ANIMATION STYLES
  if (!document.getElementById("liveAnimationStyles")) {
    const style = document.createElement("style");

    style.id = "liveAnimationStyles";

    style.textContent = `
      @keyframes particleRise {
        0% {
          transform: translate3d(0, 0, 0);
          opacity: 0;
        }

        15% {
          opacity: .55;
        }

        85% {
          opacity: .35;
        }

        100% {
          transform: translate3d(35px, -110vh, 0);
          opacity: 0;
        }
      }

      .video-open-button {
        position: relative;
        overflow: hidden;
      }

      .video-card {
        will-change: transform;
      }

      .hero-visual {
        perspective: 900px;
      }
    `;

    document.head.appendChild(style);
  }

  // RIPPLE EFFECT
  function addRipple(event) {
    const button = event.currentTarget;

    if (button.disabled) return;

    const rect = button.getBoundingClientRect();

    const ripple = document.createElement("span");

    ripple.className = "ripple-effect";

    const diameter = Math.max(rect.width, rect.height);

    ripple.style.width = `${diameter}px`;
    ripple.style.height = `${diameter}px`;

    ripple.style.left =
      `${event.clientX - rect.left - diameter / 2}px`;

    ripple.style.top =
      `${event.clientY - rect.top - diameter / 2}px`;

    button.appendChild(ripple);

    ripple.addEventListener("animationend", () => {
      ripple.remove();
    });
  }

  document.querySelectorAll(
    ".primary-button, .secondary-button, .theme-button, .video-open-button"
  ).forEach(button => {
    button.addEventListener("click", addRipple);
  });

  // VIDEO CARD INTERACTION
  const videoCards = document.querySelectorAll(".video-card");

  videoCards.forEach((card, index) => {
    card.style.animationDelay = `${index * 0.15}s`;

    const thumbnail = card.querySelector(".video-thumbnail");

    if (thumbnail) {
      thumbnail.addEventListener("mouseenter", () => {
        card.classList.add("card-hovered");
      });

      thumbnail.addEventListener("mouseleave", () => {
        card.classList.remove("card-hovered");
      });
    }
  });

  // VIDEO COUNT
  const videoCount = document.getElementById("videoCount");

  if (videoCount) {
    const count = document.querySelectorAll(".video-card").length;

    videoCount.textContent = String(count).padStart(2, "0");
  }

  // LIBRARY COUNT
  const libraryCount = document.querySelector(".library-count span");

  if (libraryCount) {
    const count = document.querySelectorAll(".video-card").length;

    libraryCount.textContent =
      `${String(count).padStart(2, "0")} VIDEO${count === 1 ? "" : "S"}`;
  }

  // EMPTY LIBRARY STATE
  const emptyState = document.getElementById("emptyState");

  if (emptyState) {
    const count = document.querySelectorAll(".video-card").length;

    emptyState.hidden = count !== 0;
  }

  // SMOOTH SCROLL
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  });

  // REVEAL ANIMATION
  const revealElements = document.querySelectorAll(
    ".section-heading, .video-card, .footer-content"
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach(element => {
      element.classList.add("reveal-element");
      observer.observe(element);
    });

    const revealStyle = document.createElement("style");

    revealStyle.textContent = `
      .reveal-element {
        opacity: 0;
        transform: translateY(22px);
        transition: opacity .7s ease, transform .7s ease;
      }

      .reveal-element.revealed {
        opacity: 1;
        transform: translateY(0);
      }

      @media (prefers-reduced-motion: reduce) {
        .reveal-element {
          opacity: 1;
          transform: none;
        }
      }
    `;

    document.head.appendChild(revealStyle);
  }

  // REDUCED MOTION SUPPORT
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  if (reducedMotion.matches && particleContainer) {
    particleContainer.innerHTML = "";
  }

  // FINAL ICON REFRESH
  refreshIcons();

  console.log(
    "%c MASTERMIND CLOUD ",
    "background:linear-gradient(90deg,#648cff,#a56bff);color:white;padding:10px 18px;border-radius:8px;font-weight:bold;"
  );

  console.log(
    "%c Premium Cloud Experience Initialized ",
    "color:#648cff;font-weight:bold;"
  );

});
