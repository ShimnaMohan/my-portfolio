/* ==========================================================================
   Shimna | DevOps Engineer - Interactive Scripts
   Pure Vanilla JavaScript (No external frameworks or libraries)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initStarfield();
  initNavigation();
  initScrollSpy();
  initProjectFilters();
  initContactForm();
  initFooterYear();
});

/**
 * Animated Deep Space Starfield on Canvas
 */
function initStarfield() {
  const canvas = document.getElementById("starfield");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stars = [];
  let animationFrameId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    createStars();
  }

  function createStars() {
    const starCount = Math.min(180, Math.floor((canvas.width * canvas.height) / 9500));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 0.75 + 0.2,
      twinkleSpeed: Math.random() * 0.015 + 0.004,
      driftY: Math.random() * 0.14 + 0.03,
      hue: Math.random() > 0.85 ? "185" : "215"
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const star of stars) {
      if (!prefersReducedMotion) {
        star.alpha += star.twinkleSpeed;
        if (star.alpha > 0.95 || star.alpha < 0.15) {
          star.twinkleSpeed *= -1;
        }
        star.y -= star.driftY;
        if (star.y < -2) {
          star.y = canvas.height + 2;
          star.x = Math.random() * canvas.width;
        }
      }

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${star.hue}, 100%, 88%, ${star.alpha.toFixed(2)})`;
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      animationFrameId = requestAnimationFrame(drawFrame);
    }
  }

  resizeCanvas();
  drawFrame();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      resizeCanvas();
      drawFrame();
    }, 150);
  });
}

/**
 * Mobile Navigation Toggle & Header Scroll State
 */
function initNavigation() {
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = document.querySelectorAll(".nav-link");

  function closeMenu() {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("open");
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      primaryNav.classList.toggle("open", !isExpanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  if (header) {
    const updateHeaderState = () => {
      header.classList.toggle("scrolled", window.scrollY > 24);
    };
    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });
  }
}

/**
 * Highlight Active Section Link on Scroll
 */
function initScrollSpy() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          const isMatch = link.getAttribute("href") === `#${activeId}`;
          link.classList.toggle("active", isMatch);
        });
      });
    },
    {
      rootMargin: "-35% 0px -55% 0px",
      threshold: 0
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/**
 * Project Category Filtering
 */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  if (!filterButtons.length || !projectCards.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";

      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const shouldShow = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });
}

/**
 * Contact Form Validation & Feedback
 */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const messageError = document.getElementById("message-error");
  const feedback = document.getElementById("form-feedback");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function clearErrors() {
    nameError.textContent = "";
    emailError.textContent = "";
    messageError.textContent = "";
    feedback.textContent = "";
    feedback.className = "form-feedback";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();

    let isValid = true;
    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();

    if (nameVal.length < 2) {
      nameError.textContent = "Please enter your name (at least 2 characters).";
      isValid = false;
    }

    if (!emailPattern.test(emailVal)) {
      emailError.textContent = "Please enter a valid email address.";
      isValid = false;
    }

    if (messageVal.length < 10) {
      messageError.textContent = "Please include a brief message (at least 10 characters).";
      isValid = false;
    }

    if (!isValid) {
      feedback.textContent = "Please resolve the highlighted fields before transmitting.";
      feedback.classList.add("error");
      return;
    }

    feedback.textContent = `Transmission received, ${nameVal}. Thank you for reaching out — Shimna will respond shortly.`;
    feedback.classList.add("success");
    form.reset();
  });
}

/**
 * Dynamic Copyright Year
 */
function initFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
