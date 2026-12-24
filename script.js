
/* ==================================
   NOVA STUDIO — INTERACTIVE ENGINE
================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ==============================
     1. PAGE LOADER
  ============================== */

  const loader = $("#loader");

  window.addEventListener("load", () => {
    setTimeout(() => {
      loader?.classList.add("loaded");
    }, 500);
  });

  // Sécurité si le chargement est déjà terminé
  if (document.readyState === "complete") {
    loader?.classList.add("loaded");
  }

  /* ==============================
     2. HEADER SCROLL EFFECT
  ============================== */

  const header = $("#header");

  function updateHeader() {
    header?.classList.toggle(
      "scrolled",
      window.scrollY > 40
    );
  }

  window.addEventListener("scroll", updateHeader, {
    passive: true
  });

  updateHeader();

  /* ==============================
     3. MOBILE NAVIGATION
  ============================== */

  const menuToggle = $("#menuToggle");
  const navigation = $("#navigation");

  function closeMenu() {
    navigation?.classList.remove("open");
    menuToggle?.classList.remove("active");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Ouvrir le menu");
    document.body.classList.remove("menu-open");
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");

    menuToggle.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Fermer le menu" : "Ouvrir le menu"
    );

    document.body.classList.toggle("menu-open", isOpen);
  });

  $$(".nav-link").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });

  /* ==============================
     4. CUSTOM CURSOR
  ============================== */

  const cursorGlow = $(".cursor-glow");
  const cursorDot = $(".cursor-dot");

  const hasFinePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  if (hasFinePointer && !reduceMotion) {

    let mouseX = -500;
    let mouseY = -500;
    let glowX = mouseX;
    let glowY = mouseY;

    document.addEventListener("mousemove", event => {
      mouseX = event.clientX;
      mouseY = event.clientY;

      if (cursorDot) {
        cursorDot.style.display = "block";
        cursorDot.style.left = `${mouseX - 3}px`;
        cursorDot.style.top = `${mouseY - 3}px`;
      }
    });

    function animateCursor() {
      glowX += (mouseX - glowX) * 0.07;
      glowY += (mouseY - glowY) * 0.07;

      if (cursorGlow) {
        cursorGlow.style.left = `${glowX}px`;
        cursorGlow.style.top = `${glowY}px`;
      }

      requestAnimationFrame(animateCursor);
    }

    animateCursor();
  }

  /* ==============================
     5. SCROLL REVEAL
  ============================== */

  const revealElements = $$(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion) {

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {

        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });

      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {
    revealElements.forEach(element => {
      element.classList.add("visible");
    });
  }

  /* ==============================
     6. ANIMATED COUNTERS
  ============================== */

  const counters = $$("[data-count]");
  const startedCounters = new WeakSet();

  function animateCounter(element) {

    if (startedCounters.has(element)) return;

    startedCounters.add(element);

    const target = Number(element.dataset.count);
    const suffix = element.dataset.suffix || "";

    if (!Number.isFinite(target)) return;

    if (reduceMotion) {
      element.textContent = target + suffix;
      return;
    }

    const duration = 1600;
    const start = performance.now();

    function updateCounter(now) {

      const progress = Math.min(
        (now - start) / duration,
        1
      );

      // Accélération progressive
      const ease = 1 - Math.pow(1 - progress, 4);

      const current = Math.floor(target * ease);

      element.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent = target + suffix;
      }
    }

    requestAnimationFrame(updateCounter);
  }

  if ("IntersectionObserver" in window) {

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }

        });

      },
      { threshold: 0.6 }
    );

    counters.forEach(counter => {
      counterObserver.observe(counter);
    });

  } else {
    counters.forEach(animateCounter);
  }

  /* ==============================
     7. 3D CARD TILT EFFECT
  ============================== */

  if (hasFinePointer && !reduceMotion) {

    $$(".tilt-card").forEach(card => {

      card.addEventListener("mousemove", event => {

        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;

        card.style.transform = `
          perspective(1000px)
          rotateX(${rotateX}deg)
          rotateY(${rotateY}deg)
          translateY(-5px)
        `;

      });

      card.addEventListener("mouseleave", () => {
        card.style.transform =
          "perspective(1000px) rotateX(0) rotateY(0)";
      });

    });

  }

  /* ==============================
     8. ACTIVE NAVIGATION
  ============================== */

  const sections = $$("main section[id]");
  const navLinks = $$(".nav-link");

  if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(
      entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            navLinks.forEach(link => {
              const active =
                link.getAttribute("href") ===
                `#${entry.target.id}`;

              link.classList.toggle("active", active);
            });

          }

        });

      },
      {
        rootMargin: "-35% 0px -55% 0px"
      }
    );

    sections.forEach(section => {
      sectionObserver.observe(section);
    });
  }

  /* ==============================
     9. CONTACT FORM
  ============================== */

  const contactForm = $("#contactForm");
  const feedback = $("#formFeedback");

  contactForm?.addEventListener("submit", event => {

    event.preventDefault();

    if (!contactForm.reportValidity()) return;

    const name = $("#name").value.trim();
    const email = $("#email").value.trim();
    const message = $("#message").value.trim();

    if (name.length < 2 || message.length < 10) {
      feedback.textContent =
        "Veuillez vérifier les informations saisies.";
      return;
    }

    const subject = encodeURIComponent(
      `Nouveau projet de ${name}`
    );

    const body = encodeURIComponent(
      `Nom : ${name}\n` +
      `Email : ${email}\n\n` +
      `Projet :\n${message}`
    );

    // Remplace cette adresse par ton véritable email
    const destination = "contact@novastudio.fr";

    feedback.textContent =
      "Ouverture de votre application de messagerie...";

    const mailto =
      `mailto:${destination}?subject=${subject}&body=${body}`;

    window.location.href = mailto;

  });

  /* ==============================
     10. SMOOTH SCROLL
  ============================== */

  $$('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = $(targetId);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });

    });

  });

  /* ==============================
     11. PAGE READY
  ============================== */

  document.body.classList.add("js-ready");

  console.info(
    "%c NOVA STUDIO ",
    "background:#a78bfa;color:#08080d;padding:8px;font-weight:bold"
  );

  console.info("Digital beyond limits.");

});
